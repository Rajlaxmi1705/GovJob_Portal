package com.govjobportal.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.*;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.JobApplicationRepository;
import com.govjobportal.repository.JobRepository;
import com.govjobportal.repository.RecruiterProfileRepository;

@Service
public class RecruiterService {

    private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMM yyyy");

    private final RecruiterProfileRepository profileRepository;
    private final JobRepository jobRepository;
    private final JobApplicationRepository applicationRepository;
    private final ApplicationService applicationService;

    public RecruiterService(RecruiterProfileRepository profileRepository, JobRepository jobRepository,
                            JobApplicationRepository applicationRepository, ApplicationService applicationService) {
        this.profileRepository = profileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.applicationService = applicationService;
    }

    @Transactional(readOnly = true)
    public RecruiterProfileResponse getProfile(Long userId) {
        return toResponse(findProfile(userId));
    }

    @Transactional
    public RecruiterProfileResponse updateProfile(Long userId, RecruiterProfileRequest r) {
        RecruiterProfile profile = findProfile(userId);
        profile.getUser().setFullName(r.fullName().trim());
        profile.getUser().setPhone(r.phone());
        profile.setOrganizationName(r.organizationName().trim());
        profile.setOrganizationType(r.organizationType().trim());
        profile.setDesignation(TextUtils.clean(r.designation()));
        profile.setWebsite(TextUtils.clean(r.website()));
        profile.setAddress(TextUtils.clean(r.address()));
        return toResponse(profile);
    }

    /** Every number here is counted from the database for this recruiter only. */
    @Transactional(readOnly = true)
    public RecruiterDashboardResponse getDashboard(Long recruiterId) {
        LocalDate today = LocalDate.now();
        List<Job> jobs = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(recruiterId);
        List<JobApplication> applications = applicationRepository.findByJobRecruiterIdOrderByAppliedAtDesc(recruiterId);

        long draft = 0, active = 0, closed = 0, closingSoon = 0;
        for (Job job : jobs) {
            String window = JobWindowCalculator.calculate(job, today);
            if (job.getStatus() == JobStatus.DRAFT) {
                draft++;
            } else if (window.equals("CLOSED")) {
                closed++;
            } else {
                active++;
                if (window.equals("CLOSING_SOON")) {
                    closingSoon++;
                }
            }
        }

        Map<ApplicationStatus, Long> byStatus = applications.stream()
                .collect(Collectors.groupingBy(JobApplication::getStatus, Collectors.counting()));
        long pending = byStatus.getOrDefault(ApplicationStatus.APPLIED, 0L)
                + byStatus.getOrDefault(ApplicationStatus.UNDER_REVIEW, 0L);

        List<ChartPoint> statusDistribution = new ArrayList<>();
        for (ApplicationStatus status : ApplicationStatus.values()) {
            long count = byStatus.getOrDefault(status, 0L);
            if (count > 0) {
                statusDistribution.add(new ChartPoint(TextUtils.readable(status), count));
            }
        }

        Map<Long, Long> perJob = applications.stream()
                .collect(Collectors.groupingBy(app -> app.getJob().getId(), Collectors.counting()));
        List<ChartPoint> applicantsPerJob = jobs.stream()
                .filter(job -> job.getStatus() != JobStatus.DRAFT)
                .map(job -> new ChartPoint(shorten(job.getTitle()), perJob.getOrDefault(job.getId(), 0L)))
                .sorted(Comparator.comparingLong(ChartPoint::value).reversed())
                .limit(8)
                .toList();

        // Applications received in each of the last 6 months, including empty months.
        Map<YearMonth, Long> perMonth = applications.stream()
                .collect(Collectors.groupingBy(app -> YearMonth.from(app.getAppliedAt()), Collectors.counting()));
        List<ChartPoint> monthly = new ArrayList<>();
        YearMonth current = YearMonth.from(today);
        for (int i = 5; i >= 0; i--) {
            YearMonth month = current.minusMonths(i);
            monthly.add(new ChartPoint(month.format(MONTH_LABEL), perMonth.getOrDefault(month, 0L)));
        }

        return new RecruiterDashboardResponse(
                jobs.size(), active, draft, closed, closingSoon,
                applications.size(), pending,
                byStatus.getOrDefault(ApplicationStatus.SHORTLISTED, 0L),
                byStatus.getOrDefault(ApplicationStatus.REJECTED, 0L),
                byStatus.getOrDefault(ApplicationStatus.SELECTED, 0L),
                applicantsPerJob, statusDistribution, monthly,
                applicationService.toApplicantResponses(applications.stream().limit(5).toList()));
    }

    private String shorten(String title) {
        return title.length() <= 28 ? title : title.substring(0, 26) + "…";
    }

    private RecruiterProfile findProfile(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found"));
    }

    private RecruiterProfileResponse toResponse(RecruiterProfile p) {
        User u = p.getUser();
        return new RecruiterProfileResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(),
                p.getOrganizationName(), p.getOrganizationType(), p.getDesignation(), p.getWebsite(),
                p.getAddress(), p.isVerified());
    }
}
