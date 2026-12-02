package com.govjobportal.dto;

import java.time.LocalDateTime;

public record SavedJobResponse(Long savedId, LocalDateTime savedAt, JobResponse job) {
}
