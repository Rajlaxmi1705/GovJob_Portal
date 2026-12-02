package com.govjobportal.dto;

public record RecruiterProfileResponse(
        Long id, String fullName, String email, String phone, String organizationName,
        String organizationType, String designation, String website, String address, boolean verified
) {
}
