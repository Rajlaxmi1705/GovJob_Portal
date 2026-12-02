package com.govjobportal.dto;

import java.util.List;

import com.govjobportal.model.JobCategory;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public record MockTestCreateRequest(
        @NotBlank(message = "Title is required") @Size(max = 150) String title,
        @NotNull(message = "Category is required") JobCategory category,
        @Size(max = 500) String description,
        @NotNull(message = "Duration is required") @Min(value = 1, message = "Duration must be at least 1 minute")
        @Max(value = 180, message = "Duration can be at most 180 minutes") Integer durationMinutes,
        @NotEmpty(message = "Add at least one question") @Size(max = 100, message = "A test can have at most 100 questions")
        List<@Valid QuestionRequest> questions
) {
}
