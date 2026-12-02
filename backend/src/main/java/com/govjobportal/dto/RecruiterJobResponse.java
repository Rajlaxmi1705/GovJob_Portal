package com.govjobportal.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.govjobportal.model.ApplicationMode;
import com.govjobportal.model.JobCategory;
import com.govjobportal.model.JobStatus;

public record RecruiterJobResponse(
        Long id, String title, JobCategory category, JobStatus status, String windowStatus,
        ApplicationMode applicationMode, LocalDate applicationStartDate, LocalDate lastDate,
        LocalDateTime publishedAt, long applicantCount
) {
}
