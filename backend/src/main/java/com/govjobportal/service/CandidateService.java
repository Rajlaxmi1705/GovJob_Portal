package com.govjobportal.service;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.govjobportal.dto.*;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.*;

@Service
public class CandidateService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository profileRepository;
    private final EducationRepository educationRepository;
    private final JobRepository jobRepository;
    private final SavedJobRepository savedJobRepository;
    private final JobApplicationRepository applicationRepository;
    private final MockTestAttemptRepository attemptRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final JobService jobService;

    public CandidateService(UserRepository userRepository, CandidateProfileRepository profileRepository,
                            EducationRepository educationRepository, JobRepository jobRepository,
                            SavedJobRepository savedJobRepository, JobApplicationRepository applicationRepository,
                            MockTestAttemptRepository attemptRepository, FileStorageService fileStorageService,
                            NotificationService notificationService, JobService jobService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.educationRepository = educationRepository;
        this.jobRepository = jobRepository;
        this.savedJobRepository = savedJobRepository;
        this.applicationRepository = applicationRepository;
        this.attemptRepository = attemptRepository;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
        this.jobService = jobService;
    }

    // ----------------------------------------------------------------- profile

    @Transactional(readOnly = true)
    public CandidateProfileResponse getProfile(Long userId) {
        return toProfileResponse(findProfile(userId));
    }

    @Transactional
    public CandidateProfileResponse updateProfile(Long userId, CandidateProfileRequest r) {
        CandidateProfile profile = findProfile(userId);
        User user = profile.getUser();
        user.setFullName(r.fullName().trim());
        user.setPhone(r.phone());

        profile.setDateOfBirth(r.dateOfBirth());
        profile.setGender(TextUtils.clean(r.gender()));
        profile.setState(TextUtils.clean(r.state()));
        profile.setCity(TextUtils.clean(r.city()));
        profile.setHighestEducation(r.highestEducation());
        profile.setStream(TextUtils.clean(r.stream()));
        profile.setGraduationYear(r.graduationYear());
        profile.setPreferredCategory(r.preferredCategory());
        profile.setSkills(TextUtils.clean(r.skills()));
        return toProfileResponse(profile);
    }

    @Transactional
    public CandidateProfileResponse uploadResume(Long userId, MultipartFile file) {
        CandidateProfile profile = findProfile(userId);
        String newPath = fileStorageService.storePdf(file, "resumes");
        String oldPath = profile.getResumePath();

        profile.setResumePath(newPath);
        profile.setResumeOriginalName(file.getOriginalFilename());
        fileStorageService.delete(oldPath);
        return toProfileResponse(profile);
    }

    @Transactional(readOnly = true)
    public FileDownload getOwnResume(Long userId) {
        CandidateProfile profile = findProfile(userId);
        if (profile.getResumePath() == null) {
            throw new ResourceNotFoundException("You have not uploaded a resume yet");
        }
        return new FileDownload(fileStorageService.load(profile.getResumePath()), profile.getResumeOriginalName());
    }

    // --------------------------------------------------------------- education

    @Transactional(readOnly = true)
    public List<EducationResponse> getEducations(Long userId) {
        return educationRepository.findByCandidateIdOrderByPassingYearDesc(userId).stream()
                .map(EducationResponse::from)
                .toList();
    }

    @Transactional
    public EducationResponse addEducation(Long userId, EducationRequest request) {
        Education education = new Education();
        education.setCandidate(userRepository.getReferenceById(userId));
        copyEducation(request, education);
        return EducationResponse.from(educationRepository.save(education));
    }

    @Transactional
    public EducationResponse updateEducation(Long userId, Long educationId, EducationRequest request) {
        Education education = findEducation(userId, educationId);
        copyEducation(request, education);
        return EducationResponse.from(education);
    }

    @Transactional
    public void deleteEducation(Long userId, Long educationId) {
        educationRepository.delete(findEducation(userId, educationId));
    }

    private Education findEducation(Long userId, Long educationId) {
        return educationRepository.findByIdAndCandidateId(educationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Education record not found"));
    }

    private void copyEducation(EducationRequest r, Education e) {
        e.setLevel(r.level());
        e.setCourseName(r.courseName().trim());
        e.setInstitution(r.institution().trim());
        e.setBoardOrUniversity(TextUtils.clean(r.boardOrUniversity()));
        e.setPassingYear(r.passingYear());
        e.setScorePercent(r.scorePercent());
    }

    // --------------------------------------------------------------- dashboard

    @Transactional(readOnly = true)
    public CandidateDashboardResponse getDashboard(Long userId) {
        CandidateProfile profile = findProfile(userId);
        LocalDate today = LocalDate.now();

        List<JobApplication> applications = applicationRepository.findByCandidateIdOrderByAppliedAtDesc(userId);
        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            long count = applications.stream().filter(a -> a.getStatus() == status).count();
            if (count > 0) {
                byStatus.put(status.name(), count);
            }
        }

        List<JobResponse> upcomingDeadlines = jobService.toResponses(
                savedJobRepository.findByCandidateIdOrderBySavedAtDesc(userId).stream()
                        .map(SavedJob::getJob)
                        .filter(job -> job.getStatus() == JobStatus.PUBLISHED)
                        .filter(job -> !job.getLastDate().isBefore(today) && !job.getLastDate().isAfter(today.plusDays(14)))
                        .sorted(Comparator.comparing(Job::getLastDate))
                        .limit(5)
                        .toList());

        List<AttemptSummaryResponse> attempts = attemptRepository
                .findByCandidateIdAndSubmittedAtIsNotNullOrderBySubmittedAtDesc(userId).stream()
                .limit(8)
                .map(MockTestService::toSummary)
                .toList();

        return new CandidateDashboardResponse(
                profile.getUser().getFullName(),
                calculateCompletion(profile),
                savedJobRepository.countByCandidateId(userId),
                applications.size(),
                byStatus,
                applications.stream().limit(5).map(ApplicationService::toResponse).toList(),
                recommendJobs(profile, today),
                upcomingDeadlines,
                attempts,
                notificationService.countUnread(userId));
    }

    /** Open jobs in the preferred category (or the latest ones) that the candidate's qualification meets. */
    private List<JobResponse> recommendJobs(CandidateProfile profile, LocalDate today) {
        List<Job> candidates = profile.getPreferredCategory() != null
                ? jobRepository.findTop6ByStatusAndCategoryAndLastDateGreaterThanEqualOrderByPublishedAtDesc(
                        JobStatus.PUBLISHED, profile.getPreferredCategory(), today)
                : List.of();
        if (candidates.isEmpty()) {
            candidates = jobRepository.findTop6ByStatusAndLastDateGreaterThanEqualOrderByPublishedAtDesc(JobStatus.PUBLISHED, today);
        }
        EducationLevel level = profile.getHighestEducation();
        return jobService.toResponses(candidates.stream()
                .filter(job -> level == null || job.getMinimumEducation().ordinal() <= level.ordinal())
                .toList());
    }

    // ------------------------------------------------------------- eligibility

    /** A quick, honest check against the posting's basic criteria. It does not replace the official notification. */
    @Transactional(readOnly = true)
    public EligibilityResponse checkEligibility(Long userId, Long jobId) {
        CandidateProfile profile = findProfile(userId);
        Job job = jobRepository.findById(jobId)
                .filter(j -> j.getStatus() != JobStatus.DRAFT)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        LocalDate today = LocalDate.now();
        List<EligibilityCheck> checks = new ArrayList<>();

        EducationLevel level = profile.getHighestEducation();
        if (level == null) {
            checks.add(new EligibilityCheck("Qualification", "UNKNOWN", "Add your highest qualification to your profile"));
        } else if (level.ordinal() >= job.getMinimumEducation().ordinal()) {
            checks.add(new EligibilityCheck("Qualification", "PASS",
                    "Your " + TextUtils.readable(level) + " meets the minimum of " + TextUtils.readable(job.getMinimumEducation())));
        } else {
            checks.add(new EligibilityCheck("Qualification", "FAIL",
                    "Requires at least " + TextUtils.readable(job.getMinimumEducation())));
        }

        if (job.getMinAge() == null && job.getMaxAge() == null) {
            checks.add(new EligibilityCheck("Age", "UNKNOWN", "This posting does not state an age limit"));
        } else if (profile.getDateOfBirth() == null) {
            checks.add(new EligibilityCheck("Age", "UNKNOWN", "Add your date of birth to your profile"));
        } else {
            int age = Period.between(profile.getDateOfBirth(), today).getYears();
            boolean ok = (job.getMinAge() == null || age >= job.getMinAge())
                    && (job.getMaxAge() == null || age <= job.getMaxAge());
            String range = (job.getMinAge() == null ? "no minimum" : job.getMinAge())
                    + " to " + (job.getMaxAge() == null ? "no maximum" : job.getMaxAge());
            checks.add(new EligibilityCheck("Age", ok ? "PASS" : "FAIL",
                    "You are " + age + "; the posting allows " + range + " (relaxations may apply)"));
        }

        String window = JobWindowCalculator.calculate(job, today);
        switch (window) {
            case "UPCOMING" -> checks.add(new EligibilityCheck("Application window", "UNKNOWN",
                    "Applications open on " + job.getApplicationStartDate()));
            case "CLOSED" -> checks.add(new EligibilityCheck("Application window", "FAIL", "Applications are closed"));
            default -> checks.add(new EligibilityCheck("Application window", "PASS",
                    "Open until " + job.getLastDate()));
        }

        boolean likelyEligible = checks.stream().noneMatch(c -> c.result().equals("FAIL"));
        return new EligibilityResponse(likelyEligible, checks,
                "This compares your profile with the basic criteria in this posting. "
                        + "The official notification decides final eligibility, including age relaxations.");
    }

    // ----------------------------------------------------------------- helpers

    private CandidateProfile findProfile(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found"));
    }

    /** Percentage of 12 profile items that are filled in. */
    int calculateCompletion(CandidateProfile p) {
        Object[] items = {
                p.getUser().getPhone(), p.getDateOfBirth(), p.getGender(), p.getState(), p.getCity(),
                p.getHighestEducation(), p.getStream(), p.getGraduationYear(), p.getPreferredCategory(),
                p.getSkills(), p.getResumePath()
        };
        int filled = 0;
        for (Object item : items) {
            if (item != null) {
                filled++;
            }
        }
        if (educationRepository.existsByCandidateId(p.getUser().getId())) {
            filled++;
        }
        return Math.round(filled * 100f / (items.length + 1));
    }

    private CandidateProfileResponse toProfileResponse(CandidateProfile p) {
        User u = p.getUser();
        return new CandidateProfileResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                p.getDateOfBirth(), p.getGender(), p.getState(), p.getCity(), p.getHighestEducation(),
                p.getStream(), p.getGraduationYear(), p.getPreferredCategory(), p.getSkills(),
                p.getResumeOriginalName(), calculateCompletion(p));
    }
}
