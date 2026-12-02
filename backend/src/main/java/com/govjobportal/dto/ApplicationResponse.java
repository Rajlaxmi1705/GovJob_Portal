package com.govjobportal.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.govjobportal.model.ApplicationStatus;

public record ApplicationResponse(
        Long id, String applicationNumber, Long jobId, String jobTitle, String organizationName,
        String location, LocalDate lastDate, ApplicationStatus status, String recruiterNote,
        LocalDateTime appliedAt, LocalDateTime updatedAt
) {
}
