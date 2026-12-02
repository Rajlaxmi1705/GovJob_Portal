package com.govjobportal.dto;

import com.govjobportal.model.JobCategory;

public record MockTestSummaryResponse(
        Long id, String title, JobCategory category, String description, Integer durationMinutes,
        int questionCount, boolean sample, String createdBy
) {
}
