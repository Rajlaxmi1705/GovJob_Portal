package com.govjobportal.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.*;
import com.govjobportal.model.ApplicationStatus;
import com.govjobportal.service.ApplicationService;
import com.govjobportal.service.JobService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/recruiter")
public class RecruiterJobController {

    private final JobService jobService;
    private final ApplicationService applicationService;

    public RecruiterJobController(JobService jobService, ApplicationService applicationService) {
        this.jobService = jobService;
        this.applicationService = applicationService;
    }

    @GetMapping("/jobs")
    public List<RecruiterJobResponse> myJobs(@AuthenticationPrincipal Long userId) {
        return jobService.getRecruiterJobs(userId);
    }

    @GetMapping("/jobs/{id}")
    public JobResponse getJob(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return jobService.getRecruiterJob(userId, id);
    }

    /** publish=false saves a draft; publish=true makes it visible to candidates immediately. */
    @PostMapping("/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse createJob(@AuthenticationPrincipal Long userId, @Valid @RequestBody JobRequest request,
                                 @RequestParam(defaultValue = "false") boolean publish) {
        return jobService.createJob(userId, request, publish);
    }

    @PutMapping("/jobs/{id}")
    public JobResponse updateJob(@AuthenticationPrincipal Long userId, @PathVariable Long id,
                                 @Valid @RequestBody JobRequest request) {
        return jobService.updateJob(userId, id, request);
    }

    @PatchMapping("/jobs/{id}/status")
    public JobResponse changeStatus(@AuthenticationPrincipal Long userId, @PathVariable Long id,
                                    @Valid @RequestBody JobStatusRequest request) {
        return jobService.changeStatus(userId, id, request.status());
    }

    @DeleteMapping("/jobs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJob(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        jobService.deleteJob(userId, id);
    }

    // ------------------------------------------------------------ applicants

    @GetMapping("/jobs/{jobId}/applicants")
    public List<ApplicantResponse> applicants(@AuthenticationPrincipal Long userId, @PathVariable Long jobId,
                                              @RequestParam(required = false) ApplicationStatus status) {
        return applicationService.getApplicantsForJob(userId, jobId, status);
    }

    @GetMapping("/applications/{id}")
    public ApplicantDetailResponse applicantDetail(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return applicationService.getApplicantDetail(userId, id);
    }

    @PatchMapping("/applications/{id}/status")
    public ApplicantResponse updateStatus(@AuthenticationPrincipal Long userId, @PathVariable Long id,
                                          @Valid @RequestBody ApplicationStatusRequest request) {
        return applicationService.updateStatus(userId, id, request);
    }

    @GetMapping("/applications/{id}/resume")
    public ResponseEntity<Resource> applicantResume(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return DownloadResponses.pdf(applicationService.getApplicantResume(userId, id));
    }
}
