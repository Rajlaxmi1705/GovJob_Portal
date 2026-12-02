package com.govjobportal.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.govjobportal.dto.MockTestCreateRequest;
import com.govjobportal.dto.MockTestSummaryResponse;
import com.govjobportal.dto.PaperResponse;
import com.govjobportal.dto.PaperUploadRequest;
import com.govjobportal.service.MockTestService;
import com.govjobportal.service.PaperService;

import jakarta.validation.Valid;

/** Recruiters publish learning content: previous-year papers (PDF) and mock tests. */
@RestController
@RequestMapping("/api/recruiter")
public class RecruiterContentController {

    private final PaperService paperService;
    private final MockTestService mockTestService;

    public RecruiterContentController(PaperService paperService, MockTestService mockTestService) {
        this.paperService = paperService;
        this.mockTestService = mockTestService;
    }

    @GetMapping("/papers")
    public List<PaperResponse> myPapers(@AuthenticationPrincipal Long userId) {
        return paperService.getMyPapers(userId);
    }

    @PostMapping(value = "/papers", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PaperResponse uploadPaper(@AuthenticationPrincipal Long userId,
                                     @Valid @ModelAttribute PaperUploadRequest request,
                                     @RequestParam("file") MultipartFile file) {
        return paperService.upload(userId, request, file);
    }

    @DeleteMapping("/papers/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePaper(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        paperService.delete(userId, id);
    }

    @GetMapping("/mock-tests")
    public List<MockTestSummaryResponse> myTests(@AuthenticationPrincipal Long userId) {
        return mockTestService.listMyTests(userId);
    }

    @PostMapping("/mock-tests")
    @ResponseStatus(HttpStatus.CREATED)
    public MockTestSummaryResponse createTest(@AuthenticationPrincipal Long userId,
                                              @Valid @RequestBody MockTestCreateRequest request) {
        return mockTestService.createTest(userId, request);
    }

    @DeleteMapping("/mock-tests/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTest(@AuthenticationPrincipal Long userId, @PathVariable Long id) {
        mockTestService.deleteTest(userId, id);
    }
}
