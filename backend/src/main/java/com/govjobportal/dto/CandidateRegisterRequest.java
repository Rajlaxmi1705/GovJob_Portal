package com.govjobportal.dto;

import java.time.LocalDate;

import com.govjobportal.model.EducationLevel;

import jakarta.validation.constraints.*;

public record CandidateRegisterRequest(
        @NotBlank(message = "Full name is required") @Size(max = 100) String fullName,
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") @Size(max = 150) String email,
        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters") String password,
        @NotBlank(message = "Please confirm your password") String confirmPassword,
        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number") String phone,
        @NotNull(message = "Date of birth is required") @Past(message = "Date of birth must be in the past") LocalDate dateOfBirth,
        @NotBlank(message = "State is required") @Size(max = 60) String state,
        @NotBlank(message = "City is required") @Size(max = 80) String city,
        @NotNull(message = "Highest qualification is required") EducationLevel highestEducation,
        @Size(max = 100) String stream
) {
}
