package com.govjobportal.dto;

import jakarta.validation.constraints.Size;

public record ApplyRequest(@Size(max = 1000, message = "Cover note can be at most 1000 characters") String coverNote) {
}
