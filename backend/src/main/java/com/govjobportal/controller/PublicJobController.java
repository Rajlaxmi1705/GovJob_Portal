package com.govjobportal.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.*;
import com.govjobportal.service.JobService;
import com.govjobportal.service.StatsService;

/** Public endpoints: anyone can browse jobs without logging in. */
@RestController
@RequestMapping("/api")
public class PublicJobController {

    private final JobService jobService;
    private final StatsService statsService;

    public PublicJobController(JobService jobService, StatsService statsService) {
        this.jobService = jobService;
        this.statsService = statsService;
    }

    /** Example: GET /api/jobs?keyword=clerk&category=BANKING&education=GRADUATE&sort=deadline&page=0 */
    @GetMapping("/jobs")
    public PageResponse<JobResponse> searchJobs(@ModelAttribute JobSearchCriteria criteria,
                                                @RequestParam(defaultValue = "0") int page,
                                                @RequestParam(defaultValue = "12") int size,
                                                @RequestParam(defaultValue = "latest") String sort) {
        return jobService.searchJobs(criteria, page, size, sort);
    }

    @GetMapping("/jobs/latest")
    public List<JobResponse> latestJobs() {
        return jobService.latestOpenJobs();
    }

    @GetMapping("/jobs/{id}")
    public JobResponse getJob(@PathVariable Long id) {
        return jobService.getPublicJob(id);
    }

    @GetMapping("/stats")
    public PlatformStatsResponse stats() {
        return statsService.getStats();
    }
}
