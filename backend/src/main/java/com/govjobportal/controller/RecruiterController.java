package com.govjobportal.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.RecruiterDashboardResponse;
import com.govjobportal.dto.RecruiterProfileRequest;
import com.govjobportal.dto.RecruiterProfileResponse;
import com.govjobportal.service.RecruiterService;

import jakarta.validation.Valid;

/** Everything under /api/recruiter requires the RECRUITER role. */
@RestController
@RequestMapping("/api/recruiter")
public class RecruiterController {

    private final RecruiterService recruiterService;

    public RecruiterController(RecruiterService recruiterService) {
        this.recruiterService = recruiterService;
    }

    @GetMapping("/dashboard")
    public RecruiterDashboardResponse dashboard(@AuthenticationPrincipal Long userId) {
        return recruiterService.getDashboard(userId);
    }

    @GetMapping("/profile")
    public RecruiterProfileResponse getProfile(@AuthenticationPrincipal Long userId) {
        return recruiterService.getProfile(userId);
    }

    @PutMapping("/profile")
    public RecruiterProfileResponse updateProfile(@AuthenticationPrincipal Long userId,
                                                  @Valid @RequestBody RecruiterProfileRequest request) {
        return recruiterService.updateProfile(userId, request);
    }
}
