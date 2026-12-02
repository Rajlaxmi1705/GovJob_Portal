package com.govjobportal.dto;

import java.util.List;
import java.util.Map;

public record CandidateDashboardResponse(
        String fullName, int profileCompletion, long savedJobs, long totalApplications,
        Map<String, Long> applicationsByStatus, List<ApplicationResponse> recentApplications,
        List<JobResponse> recommendedJobs, List<JobResponse> upcomingDeadlines,
        List<AttemptSummaryResponse> recentAttempts, long unreadNotifications
) {
}
