package com.govjobportal.controller;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.govjobportal.dto.*;
import com.govjobportal.service.CandidateService;

import jakarta.validation.Valid;

/**
 * Everything under /api/candidate requires the CANDIDATE role.
 * The user id always comes from the JWT (@AuthenticationPrincipal), never from the URL,
 * so a candidate cannot read someone else's profile by changing an id.
 */
@RestController
@RequestMapping("/api/candidate")
public class CandidateProfileController {

    private final CandidateService candidateService;

    public CandidateProfileController(CandidateService candidateService) {
        this.candidateService = candidateService;
    }

    @GetMapping("/dashboard")
    public CandidateDashboardResponse dashboard(@AuthenticationPrincipal Long userId) {
        return candidateService.getDashboard(userId);
    }

    @GetMapping("/profile")
    public CandidateProfileResponse getProfile(@AuthenticationPrincipal Long userId) {
        return candidateService.getProfile(userId);
    }

    @PutMapping("/profile")
    public CandidateProfileResponse updateProfile(@AuthenticationPrincipal Long userId,
                                                  @Valid @RequestBody CandidateProfileRequest request) {
        return candidateService.updateProfile(userId, request);
    }

    @PostMapping(value = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CandidateProfileResponse uploadResume(@AuthenticationPrincipal Long userId,
                                                 @RequestParam("file") MultipartFile file) {
        return candidateService.uploadResume(userId, file);
    }

    @GetMapping("/resume")
    public ResponseEntity<Resource> downloadResume(@AuthenticationPrincipal Long userId) {
        return DownloadResponses.pdf(candidateService.getOwnResume(userId));
    }

    @GetMapping("/educations")
    public List<EducationResponse> getEducations(@AuthenticationPrincipal Long userId) {
        return candidateService.getEducations(userId);
    }

    @PostMapping("/educations")
    @ResponseStatus(HttpStatus.CREATED)
    public EducationResponse addEducation(@AuthenticationPrincipal Long userId,
                                          @Valid @RequestBody EducationRequest request) {
        return candidateService.addEducation(userId, request);
    }

    @PutMapping("/educations/{id}")
    public EducationResponse updateEducation(@AuthenticationPrincipal Long userId, @PathVariable Long id,
                                             @Valid @RequestBody EducationRequest request) {
        return candidateService.updateEducation(userId, id, request);
    }

    @DeleteMapping("/educations/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEducation(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        candidateService.deleteEducation(userId, id);
    }
}
