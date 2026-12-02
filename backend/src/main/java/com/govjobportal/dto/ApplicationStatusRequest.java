package com.govjobportal.dto;

import com.govjobportal.model.ApplicationStatus;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApplicationStatusRequest(
        @NotNull(message = "Status is required") ApplicationStatus status,
        @Size(max = 1000, message = "Note can be at most 1000 characters") String note
) {
}
