package com.govjobportal.dto;

import java.time.LocalDate;

import com.govjobportal.model.EducationLevel;
import com.govjobportal.model.JobCategory;

public record CandidateProfileResponse(
        Long id, String fullName, String email, String phone, LocalDate dateOfBirth, String gender,
        String state, String city, EducationLevel highestEducation, String stream, Integer graduationYear,
        JobCategory preferredCategory, String skills, String resumeFileName, int profileCompletion
) {
}
