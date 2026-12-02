package com.govjobportal.dto;

import jakarta.validation.constraints.*;

public record RecruiterRegisterRequest(
        @NotBlank(message = "Name is required") @Size(max = 100) String fullName,
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") @Size(max = 150) String email,
        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters") String password,
        @NotBlank(message = "Please confirm your password") String confirmPassword,
        @NotBlank(message = "Contact number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number") String phone,
        @NotBlank(message = "Organization name is required") @Size(max = 200) String organizationName,
        @NotBlank(message = "Organization type is required") @Size(max = 60) String organizationType,
        @Size(max = 100) String designation,
        @Size(max = 255) @Pattern(regexp = "^$|^https?://.+", message = "Website must start with http:// or https://") String website,
        @Size(max = 500) String address
) {
}
