package com.govjobportal.dto;

import java.util.Map;

import jakarta.validation.constraints.NotNull;

/** Maps question id to the chosen option ("A".."D"). Skipped questions are simply left out. */
public record SubmitAttemptRequest(@NotNull(message = "Answers are required") Map<Long, String> answers) {
}
