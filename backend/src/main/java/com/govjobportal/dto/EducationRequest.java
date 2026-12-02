package com.govjobportal.dto;

import com.govjobportal.model.EducationLevel;

import jakarta.validation.constraints.*;

public record EducationRequest(
        @NotNull(message = "Level is required") EducationLevel level,
        @NotBlank(message = "Course name is required") @Size(max = 120) String courseName,
        @NotBlank(message = "Institution is required") @Size(max = 150) String institution,
        @Size(max = 150) String boardOrUniversity,
        @Min(value = 1950, message = "Enter a valid year") @Max(value = 2100, message = "Enter a valid year") Integer passingYear,
        @DecimalMin(value = "0", message = "Score must be 0 to 100") @DecimalMax(value = "100", message = "Score must be 0 to 100") Double scorePercent
) {
}
