package com.govjobportal.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.*;
import com.govjobportal.service.ApplicationService;
import com.govjobportal.service.CandidateService;
import com.govjobportal.service.SavedJobService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/candidate")
public class CandidateJobController {

    private final SavedJobService savedJobService;
    private final ApplicationService applicationService;
    private final CandidateService candidateService;

    public CandidateJobController(SavedJobService savedJobService, ApplicationService applicationService,
                                  CandidateService candidateService) {
        this.savedJobService = savedJobService;
        this.applicationService = applicationService;
        this.candidateService = candidateService;
    }

    @GetMapping("/jobs/{jobId}/eligibility")
    public EligibilityResponse eligibility(@AuthenticationPrincipal Long userId, @PathVariable Long jobId) {
        return candidateService.checkEligibility(userId, jobId);
    }

    // ------------------------------------------------------------ saved jobs

    @GetMapping("/saved-jobs")
    public List<SavedJobResponse> savedJobs(@AuthenticationPrincipal Long userId) {
        return savedJobService.getSavedJobs(userId);
    }

    @GetMapping("/saved-jobs/ids")
    public List<Long> savedJobIds(@AuthenticationPrincipal Long userId) {
        return savedJobService.getSavedJobIds(userId);
    }

    @PostMapping("/saved-jobs/{jobId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void saveJob(@AuthenticationPrincipal Long userId, @PathVariable Long jobId) {
        savedJobService.saveJob(userId, jobId);
    }

    @DeleteMapping("/saved-jobs/{jobId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeSavedJob(@AuthenticationPrincipal Long userId, @PathVariable Long jobId) {
        savedJobService.removeSavedJob(userId, jobId);
    }

    // ---------------------------------------------------------- applications

    @PostMapping("/jobs/{jobId}/apply")
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationResponse apply(@AuthenticationPrincipal Long userId, @PathVariable Long jobId,
                                     @Valid @RequestBody(required = false) ApplyRequest request) {
        return applicationService.apply(userId, jobId, request);
    }

    @GetMapping("/applications")
    public List<ApplicationResponse> myApplications(@AuthenticationPrincipal Long userId) {
        return applicationService.getMyApplications(userId);
    }

    @PatchMapping("/applications/{id}/withdraw")
    public ApplicationResponse withdraw(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        return applicationService.withdraw(userId, id);
    }
}
