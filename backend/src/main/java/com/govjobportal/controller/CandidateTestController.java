package com.govjobportal.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.AttemptResultResponse;
import com.govjobportal.dto.AttemptSummaryResponse;
import com.govjobportal.dto.StartAttemptResponse;
import com.govjobportal.dto.SubmitAttemptRequest;
import com.govjobportal.service.MockTestService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/candidate")
public class CandidateTestController {

    private final MockTestService mockTestService;

    public CandidateTestController(MockTestService mockTestService) {
        this.mockTestService = mockTestService;
    }

    @PostMapping("/mock-tests/{testId}/start")
    @ResponseStatus(HttpStatus.CREATED)
    public StartAttemptResponse start(@AuthenticationPrincipal Long userId, @PathVariable Long testId) {
        return mockTestService.startAttempt(userId, testId);
    }

    @PostMapping("/attempts/{attemptId}/submit")
    public AttemptResultResponse submit(@AuthenticationPrincipal Long userId, @PathVariable Long attemptId,
                                        @Valid @RequestBody SubmitAttemptRequest request) {
        return mockTestService.submit(userId, attemptId, request);
    }

    @GetMapping("/attempts")
    public List<AttemptSummaryResponse> history(@AuthenticationPrincipal Long userId) {
        return mockTestService.getHistory(userId);
    }

    @GetMapping("/attempts/{attemptId}")
    public AttemptResultResponse result(@AuthenticationPrincipal Long userId, @PathVariable Long attemptId) {
        return mockTestService.getResult(userId, attemptId);
    }
}
