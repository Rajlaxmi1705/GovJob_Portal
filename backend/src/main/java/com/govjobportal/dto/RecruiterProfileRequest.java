package com.govjobportal.dto;

import jakarta.validation.constraints.*;

public record RecruiterProfileRequest(
        @NotBlank(message = "Name is required") @Size(max = 100) String fullName,
        @NotBlank(message = "Contact number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number") String phone,
        @NotBlank(message = "Organization name is required") @Size(max = 200) String organizationName,
        @NotBlank(message = "Organization type is required") @Size(max = 60) String organizationType,
        @Size(max = 100) String designation,
        @Size(max = 255) @Pattern(regexp = "^$|^https?://.+", message = "Website must start with http:// or https://") String website,
        @Size(max = 500) String address
) {
}
