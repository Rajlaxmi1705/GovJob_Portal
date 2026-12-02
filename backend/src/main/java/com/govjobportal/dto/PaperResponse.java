package com.govjobportal.dto;

import java.time.LocalDateTime;

import com.govjobportal.model.JobCategory;

public record PaperResponse(
        Long id, String examName, JobCategory category, Integer year, String subject, String language,
        String sourceNote, String originalFileName, Long fileSize, String uploadedBy, LocalDateTime createdAt
) {
}
