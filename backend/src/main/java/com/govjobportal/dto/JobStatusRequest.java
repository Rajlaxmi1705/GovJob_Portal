package com.govjobportal.dto;

import com.govjobportal.model.JobStatus;

import jakarta.validation.constraints.NotNull;

public record JobStatusRequest(@NotNull(message = "Status is required") JobStatus status) {
}
