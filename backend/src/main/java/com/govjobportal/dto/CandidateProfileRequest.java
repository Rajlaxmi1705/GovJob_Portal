package com.govjobportal.dto;

import java.time.LocalDate;

import com.govjobportal.model.EducationLevel;
import com.govjobportal.model.JobCategory;

import jakarta.validation.constraints.*;

public record CandidateProfileRequest(
        @NotBlank(message = "Full name is required") @Size(max = 100) String fullName,
        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number") String phone,
        @Past(message = "Date of birth must be in the past") LocalDate dateOfBirth,
        @Size(max = 20) String gender,
        @Size(max = 60) String state,
        @Size(max = 80) String city,
        EducationLevel highestEducation,
        @Size(max = 100) String stream,
        @Min(value = 1950, message = "Enter a valid year") @Max(value = 2100, message = "Enter a valid year") Integer graduationYear,
        JobCategory preferredCategory,
        @Size(max = 500) String skills
) {
}
