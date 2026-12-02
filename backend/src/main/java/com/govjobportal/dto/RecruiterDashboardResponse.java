package com.govjobportal.dto;

import java.util.List;

public record RecruiterDashboardResponse(
        long totalJobs, long activeJobs, long draftJobs, long closedJobs, long closingSoon,
        long totalApplicants, long pending, long shortlisted, long rejected, long selected,
        List<ChartPoint> applicantsPerJob, List<ChartPoint> statusDistribution,
        List<ChartPoint> monthlyApplications, List<ApplicantResponse> recentApplicants
) {
}
