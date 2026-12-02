package com.govjobportal.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.*;
import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.*;

@Service
public class JobService {

    private static final int MAX_PAGE_SIZE = 50;

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;

    public JobService(JobRepository jobRepository, UserRepository userRepository,
                      RecruiterProfileRepository recruiterProfileRepository,
                      JobApplicationRepository applicationRepository,
                      SavedJobRepository savedJobRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.applicationRepository = applicationRepository;
        this.savedJobRepository = savedJobRepository;
    }

    // ------------------------------------------------------------------ public

    @Transactional(readOnly = true)
    public PageResponse<JobResponse> searchJobs(JobSearchCriteria criteria, int page, int size, String sort) {
        Sort order = "deadline".equals(sort)
                ? Sort.by(Sort.Direction.ASC, "lastDate")
                : Sort.by(Sort.Direction.DESC, "publishedAt");
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), MAX_PAGE_SIZE), order);

        Page<Job> result = jobRepository.findAll(buildSearchSpec(criteria), pageable);
        return PageResponse.of(result, toResponses(result.getContent()));
    }

    /** Builds the WHERE clause step by step. Each filter is only added when the user set it. */
    private Specification<Job> buildSearchSpec(JobSearchCriteria c) {
        LocalDate today = LocalDate.now();

        Specification<Job> spec = (root, query, cb) -> cb.equal(root.get("status"), JobStatus.PUBLISHED);

        if (!Boolean.TRUE.equals(c.includeClosed())) {
            Specification<Job> notExpired = (root, query, cb) ->
                    cb.greaterThanOrEqualTo(root.<LocalDate>get("lastDate"), today);
            spec = spec.and(notExpired);
        }
        if (TextUtils.hasText(c.keyword())) {
            String like = "%" + c.keyword().trim().toLowerCase() + "%";
            Specification<Job> keyword = (root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.<String>get("title")), like),
                    cb.like(cb.lower(root.<String>get("organizationName")), like),
                    cb.like(cb.lower(root.<String>get("department")), like),
                    cb.like(cb.lower(root.<String>get("skills")), like));
            spec = spec.and(keyword);
        }
        if (c.category() != null) {
            Specification<Job> category = (root, query, cb) -> cb.equal(root.get("category"), c.category());
            spec = spec.and(category);
        }
        if (c.education() != null) {
            // A graduate can apply to 10th, 12th, diploma and graduate-level jobs.
            List<EducationLevel> accepted = Arrays.stream(EducationLevel.values())
                    .filter(level -> level.ordinal() <= c.education().ordinal())
                    .toList();
            Specification<Job> education = (root, query, cb) -> root.get("minimumEducation").in(accepted);
            spec = spec.and(education);
        }
        if (TextUtils.hasText(c.location())) {
            String like = "%" + c.location().trim().toLowerCase() + "%";
            Specification<Job> location = (root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.<String>get("location")), like),
                    cb.like(cb.lower(root.<String>get("state")), like));
            spec = spec.and(location);
        }
        if (c.jobType() != null) {
            Specification<Job> jobType = (root, query, cb) -> cb.equal(root.get("jobType"), c.jobType());
            spec = spec.and(jobType);
        }
        if (c.applicationMode() != null) {
            Specification<Job> mode = (root, query, cb) -> cb.equal(root.get("applicationMode"), c.applicationMode());
            spec = spec.and(mode);
        }
        if (c.closingWithinDays() != null && c.closingWithinDays() > 0) {
            LocalDate limit = today.plusDays(c.closingWithinDays());
            Specification<Job> closing = (root, query, cb) ->
                    cb.lessThanOrEqualTo(root.<LocalDate>get("lastDate"), limit);
            spec = spec.and(closing);
        }
        return spec;
    }

    /** Public job details. Drafts are hidden from everyone except their owner. */
    @Transactional(readOnly = true)
    public JobResponse getPublicJob(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .filter(j -> j.getStatus() != JobStatus.DRAFT)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        return toResponse(job);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> latestOpenJobs() {
        return toResponses(jobRepository.findTop6ByStatusAndLastDateGreaterThanEqualOrderByPublishedAtDesc(
                JobStatus.PUBLISHED, LocalDate.now()));
    }

    // --------------------------------------------------------------- recruiter

    @Transactional(readOnly = true)
    public List<RecruiterJobResponse> getRecruiterJobs(Long recruiterId) {
        List<Job> jobs = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(recruiterId);

        // One query for all applications, then count per job in memory.
        Map<Long, Long> applicantCounts = applicationRepository.findByJobRecruiterIdOrderByAppliedAtDesc(recruiterId)
                .stream()
                .collect(Collectors.groupingBy(app -> app.getJob().getId(), Collectors.counting()));

        LocalDate today = LocalDate.now();
        return jobs.stream()
                .map(job -> new RecruiterJobResponse(job.getId(), job.getTitle(), job.getCategory(), job.getStatus(),
                        JobWindowCalculator.calculate(job, today), job.getApplicationMode(),
                        job.getApplicationStartDate(), job.getLastDate(), job.getPublishedAt(),
                        applicantCounts.getOrDefault(job.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public JobResponse getRecruiterJob(Long recruiterId, Long jobId) {
        return toResponse(findOwnedJob(recruiterId, jobId));
    }

    @Transactional
    public JobResponse createJob(Long recruiterId, JobRequest request, boolean publish) {
        validateJobRequest(request);
        User recruiter = userRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        Job job = new Job();
        job.setRecruiter(recruiter);
        copyRequestToJob(request, job);
        job.setStatus(JobStatus.DRAFT);
        if (publish) {
            publish(job);
        }
        return toResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse updateJob(Long recruiterId, Long jobId, JobRequest request) {
        validateJobRequest(request);
        Job job = findOwnedJob(recruiterId, jobId);
        if (job.getApplicationMode() != request.applicationMode() && applicationRepository.existsByJobId(jobId)) {
            throw new BadRequestException("The application method cannot change after candidates have applied");
        }
        copyRequestToJob(request, job);
        return toResponse(job);
    }

    @Transactional
    public JobResponse changeStatus(Long recruiterId, Long jobId, JobStatus newStatus) {
        Job job = findOwnedJob(recruiterId, jobId);

        switch (newStatus) {
            case PUBLISHED -> publish(job);
            case CLOSED -> {
                if (job.getStatus() == JobStatus.DRAFT) {
                    throw new BadRequestException("A draft cannot be closed. Delete it instead.");
                }
                job.setStatus(JobStatus.CLOSED);
            }
            case DRAFT -> {
                if (applicationRepository.existsByJobId(jobId)) {
                    throw new BadRequestException("This job already has applicants, so it cannot go back to draft");
                }
                job.setStatus(JobStatus.DRAFT);
            }
        }
        return toResponse(job);
    }

    @Transactional
    public void deleteJob(Long recruiterId, Long jobId) {
        Job job = findOwnedJob(recruiterId, jobId);
        if (applicationRepository.existsByJobId(jobId)) {
            throw new ConflictException("This job has applicants and cannot be deleted. Close it instead.");
        }
        savedJobRepository.deleteByJobId(jobId);
        jobRepository.delete(job);
    }

    /** Ownership check: another recruiter's job simply "does not exist" for this recruiter (404, not 403). */
    private Job findOwnedJob(Long recruiterId, Long jobId) {
        return jobRepository.findByIdAndRecruiterId(jobId, recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
    }

    private void publish(Job job) {
        if (job.getLastDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("The last date has already passed. Update the dates before publishing.");
        }
        job.setStatus(JobStatus.PUBLISHED);
        if (job.getPublishedAt() == null) {
            job.setPublishedAt(LocalDateTime.now());
        }
    }

    /** Rules that involve more than one field, which annotations cannot express. */
    private void validateJobRequest(JobRequest r) {
        if (r.lastDate().isBefore(r.applicationStartDate())) {
            throw new BadRequestException("Last date cannot be before the application start date");
        }
        if (r.minAge() != null && r.maxAge() != null && r.minAge() > r.maxAge()) {
            throw new BadRequestException("Minimum age cannot be greater than maximum age");
        }
        if (r.applicationMode() == ApplicationMode.EXTERNAL && !TextUtils.hasText(r.externalApplyUrl())) {
            throw new BadRequestException("External jobs need the official application link");
        }
    }

    private void copyRequestToJob(JobRequest r, Job job) {
        job.setTitle(r.title().trim());
        job.setOrganizationName(r.organizationName().trim());
        job.setDepartment(TextUtils.clean(r.department()));
        job.setCategory(r.category());
        job.setDescription(r.description().trim());
        job.setMinimumEducation(r.minimumEducation());
        job.setQualificationDetails(TextUtils.clean(r.qualificationDetails()));
        job.setSkills(TextUtils.clean(r.skills()));
        job.setExperience(TextUtils.clean(r.experience()));
        job.setLocation(r.location().trim());
        job.setState(TextUtils.clean(r.state()));
        job.setVacancies(r.vacancies());
        job.setSalary(TextUtils.clean(r.salary()));
        job.setMinAge(r.minAge());
        job.setMaxAge(r.maxAge());
        job.setAgeRelaxation(TextUtils.clean(r.ageRelaxation()));
        job.setSelectionProcess(TextUtils.clean(r.selectionProcess()));
        job.setApplicationFee(TextUtils.clean(r.applicationFee()));
        job.setJobType(r.jobType());
        job.setApplicationMode(r.applicationMode());
        job.setOfficialNotificationUrl(TextUtils.clean(r.officialNotificationUrl()));
        job.setExternalApplyUrl(r.applicationMode() == ApplicationMode.EXTERNAL ? TextUtils.clean(r.externalApplyUrl()) : null);
        job.setApplicationStartDate(r.applicationStartDate());
        job.setLastDate(r.lastDate());
    }

    // ----------------------------------------------------------------- mapping

    public JobResponse toResponse(Job job) {
        return toResponses(List.of(job)).get(0);
    }

    /** Maps jobs to DTOs, looking up all recruiters' verification flags in one query. */
    public List<JobResponse> toResponses(List<Job> jobs) {
        if (jobs.isEmpty()) {
            return List.of();
        }
        Set<Long> recruiterIds = jobs.stream().map(job -> job.getRecruiter().getId()).collect(Collectors.toSet());
        Map<Long, Boolean> verified = recruiterProfileRepository.findByUserIdIn(recruiterIds).stream()
                .collect(Collectors.toMap(p -> p.getUser().getId(), RecruiterProfile::isVerified, (a, b) -> a));

        return jobs.stream()
                .map(job -> JobResponse.from(job, verified.getOrDefault(job.getRecruiter().getId(), false)))
                .toList();
    }
}
