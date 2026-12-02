package com.govjobportal.dto;

import com.govjobportal.model.JobCategory;

import jakarta.validation.constraints.*;

public record PaperUploadRequest(
        @NotBlank(message = "Exam name is required") @Size(max = 150) String examName,
        @NotNull(message = "Category is required") JobCategory category,
        @NotNull(message = "Year is required") @Min(value = 1950, message = "Enter a valid year") @Max(value = 2100, message = "Enter a valid year") Integer year,
        @NotBlank(message = "Subject is required") @Size(max = 120) String subject,
        @NotBlank(message = "Language is required") @Size(max = 40) String language,
        @NotBlank(message = "Source is required, e.g. the commission's website") @Size(max = 300) String sourceNote
) {
}
