package com.govjobportal.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.govjobportal.dto.MockTestSummaryResponse;
import com.govjobportal.service.MockTestService;

/** Public list of tests. Taking a test uses /api/candidate/... endpoints. */
@RestController
@RequestMapping("/api/mock-tests")
public class MockTestController {

    private final MockTestService mockTestService;

    public MockTestController(MockTestService mockTestService) {
        this.mockTestService = mockTestService;
    }

    @GetMapping
    public List<MockTestSummaryResponse> listTests() {
        return mockTestService.listTests();
    }
}
