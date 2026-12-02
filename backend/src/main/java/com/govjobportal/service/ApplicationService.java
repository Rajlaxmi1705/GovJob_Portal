package com.govjobportal.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.*;
import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.*;

@Service
public class ApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final EducationRepository educationRepository;
    private final NotificationService notificationService;
    private final FileStorageService fileStorageService;

    public ApplicationService(JobApplicationRepository applicationRepository, JobRepository jobRepository,
                              UserRepository userRepository, CandidateProfileRepository candidateProfileRepository,
                              EducationRepository educationRepository, NotificationService notificationService,
                              FileStorageService fileStorageService) {
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.educationRepository = educationRepository;
        this.notificationService = notificationService;
        this.fileStorageService = fileStorageService;
    }

    // --------------------------------------------------------------- candidate

    @Transactional
    public ApplicationResponse apply(Long candidateId, Long jobId, ApplyRequest request) {
        Job job = jobRepository.findById(jobId)
                .filter(j -> j.getStatus() != JobStatus.DRAFT)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getApplicationMode() == ApplicationMode.EXTERNAL) {
            throw new BadRequestException("This job is applied for on the official website, not through GovConnect");
        }
        if (!JobWindowCalculator.isAcceptingApplications(job, LocalDate.now())) {
            throw new BadRequestException("This job is not accepting applications right now");
        }
        if (applicationRepository.existsByCandidateIdAndJobId(candidateId, jobId)) {
            throw new ConflictException("You have already applied for this job");
        }

        User candidate = userRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        JobApplication application = new JobApplication();
        application.setCandidate(candidate);
        application.setJob(job);
        application.setStatus(ApplicationStatus.APPLIED);
        application.setCoverNote(request == null ? null : TextUtils.clean(request.coverNote()));
        applicationRepository.save(application);

        notificationService.notify(job.getRecruiter(), NotificationType.NEW_APPLICANT,
                candidate.getFullName() + " applied for \"" + job.getTitle() + "\".",
                "/recruiter/jobs/" + job.getId() + "/applicants");

        return toResponse(application);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications(Long candidateId) {
        return applicationRepository.findByCandidateIdOrderByAppliedAtDesc(candidateId).stream()
                .map(ApplicationService::toResponse)
                .toList();
    }

    @Transactional
    public ApplicationResponse withdraw(Long candidateId, Long applicationId) {
        JobApplication application = applicationRepository.findByIdAndCandidateId(applicationId, candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        ApplicationStatus status = application.getStatus();
        if (status == ApplicationStatus.SELECTED || status == ApplicationStatus.REJECTED
                || status == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("This application can no longer be withdrawn");
        }
        application.setStatus(ApplicationStatus.WITHDRAWN);
        return toResponse(application);
    }

    // --------------------------------------------------------------- recruiter

    @Transactional(readOnly = true)
    public List<ApplicantResponse> getApplicantsForJob(Long recruiterId, Long jobId, ApplicationStatus statusFilter) {
        jobRepository.findByIdAndRecruiterId(jobId, recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        List<JobApplication> applications = applicationRepository.findByJobIdOrderByAppliedAtDesc(jobId).stream()
                .filter(app -> statusFilter == null || app.getStatus() == statusFilter)
                .toList();
        return toApplicantResponses(applications);
    }

    @Transactional(readOnly = true)
    public ApplicantDetailResponse getApplicantDetail(Long recruiterId, Long applicationId) {
        JobApplication application = findRecruiterApplication(recruiterId, applicationId);
        Long candidateId = application.getCandidate().getId();
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId).orElse(null);

        List<EducationResponse> educations = educationRepository.findByCandidateIdOrderByPassingYearDesc(candidateId)
                .stream().map(EducationResponse::from).toList();

        return new ApplicantDetailResponse(
                toApplicantResponse(application, profile),
                profile == null ? null : profile.getDateOfBirth(),
                profile == null ? null : profile.getGender(),
                profile == null ? null : profile.getGraduationYear(),
                application.getCoverNote(),
                application.getRecruiterNote(),
                educations);
    }

    @Transactional
    public ApplicantResponse updateStatus(Long recruiterId, Long applicationId, ApplicationStatusRequest request) {
        JobApplication application = findRecruiterApplication(recruiterId, applicationId);
        ApplicationStatus newStatus = request.status();

        if (application.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("The candidate has withdrawn this application");
        }
        if (newStatus == ApplicationStatus.APPLIED || newStatus == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Recruiters can set Under review, Shortlisted, Rejected or Selected");
        }

        boolean statusChanged = application.getStatus() != newStatus;
        String newNote = request.note() == null ? application.getRecruiterNote() : TextUtils.clean(request.note());
        boolean noteChanged = !java.util.Objects.equals(newNote, application.getRecruiterNote());

        application.setStatus(newStatus);
        application.setRecruiterNote(newNote);

        // Tell the candidate about a new status, or about a new message such as interview details.
        if (statusChanged || noteChanged) {
            String jobTitle = application.getJob().getTitle();
            String message = statusChanged
                    ? "Your application " + applicationNumber(application.getId()) + " for \"" + jobTitle
                            + "\" is now: " + TextUtils.readable(newStatus) + "."
                    : "The recruiter added a message to your application for \"" + jobTitle + "\".";
            notificationService.notify(application.getCandidate(), NotificationType.APPLICATION_UPDATE,
                    message, "/candidate/applications");
        }

        CandidateProfile profile = candidateProfileRepository.findByUserId(application.getCandidate().getId()).orElse(null);
        return toApplicantResponse(application, profile);
    }

    /** A recruiter may download a resume only for someone who applied to one of their jobs. */
    @Transactional(readOnly = true)
    public FileDownload getApplicantResume(Long recruiterId, Long applicationId) {
        JobApplication application = findRecruiterApplication(recruiterId, applicationId);
        CandidateProfile profile = candidateProfileRepository.findByUserId(application.getCandidate().getId())
                .filter(p -> p.getResumePath() != null)
                .orElseThrow(() -> new ResourceNotFoundException("This candidate has not uploaded a resume"));
        return new FileDownload(fileStorageService.load(profile.getResumePath()), profile.getResumeOriginalName());
    }

    private JobApplication findRecruiterApplication(Long recruiterId, Long applicationId) {
        return applicationRepository.findById(applicationId)
                .filter(app -> app.getJob().getRecruiter().getId().equals(recruiterId))
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
    }

    // ----------------------------------------------------------------- mapping

    public static String applicationNumber(Long id) {
        return String.format("GJP-%06d", id);
    }

    public static ApplicationResponse toResponse(JobApplication app) {
        Job job = app.getJob();
        return new ApplicationResponse(app.getId(), applicationNumber(app.getId()), job.getId(), job.getTitle(),
                job.getOrganizationName(), job.getLocation(), job.getLastDate(), app.getStatus(),
                app.getRecruiterNote(), app.getAppliedAt(), app.getUpdatedAt());
    }

    /** Loads all candidate profiles in one query instead of one query per applicant. */
    public List<ApplicantResponse> toApplicantResponses(List<JobApplication> applications) {
        Set<Long> candidateIds = applications.stream().map(app -> app.getCandidate().getId()).collect(Collectors.toSet());
        Map<Long, CandidateProfile> profiles = candidateIds.isEmpty() ? Map.of()
                : candidateProfileRepository.findByUserIdIn(candidateIds).stream()
                        .collect(Collectors.toMap(p -> p.getUser().getId(), Function.identity(), (a, b) -> a));

        return applications.stream()
                .map(app -> toApplicantResponse(app, profiles.get(app.getCandidate().getId())))
                .toList();
    }

    private ApplicantResponse toApplicantResponse(JobApplication app, CandidateProfile profile) {
        User candidate = app.getCandidate();
        Job job = app.getJob();
        return new ApplicantResponse(app.getId(), applicationNumber(app.getId()), job.getId(), job.getTitle(),
                candidate.getId(), candidate.getFullName(), candidate.getEmail(), candidate.getPhone(),
                profile == null ? null : profile.getHighestEducation(),
                profile == null ? null : profile.getStream(),
                profile == null ? null : profile.getState(),
                profile == null ? null : profile.getCity(),
                profile == null ? null : profile.getSkills(),
                profile != null && profile.getResumePath() != null,
                app.getStatus(), app.getAppliedAt());
    }
}
