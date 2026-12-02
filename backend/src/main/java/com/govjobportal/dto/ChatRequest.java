package com.govjobportal.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatRequest(
        @NotBlank(message = "Message is required") @Size(max = 1000, message = "Message can be at most 1000 characters") String message,
        @Size(max = 20) List<@Valid ChatMessage> history
) {
}
