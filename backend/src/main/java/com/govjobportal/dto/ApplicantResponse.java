package com.govjobportal.dto;

import java.time.LocalDateTime;

import com.govjobportal.model.ApplicationStatus;
import com.govjobportal.model.EducationLevel;

public record ApplicantResponse(
        Long applicationId, String applicationNumber, Long jobId, String jobTitle,
        Long candidateId, String candidateName, String email, String phone,
        EducationLevel highestEducation, String stream, String state, String city, String skills,
        boolean hasResume, ApplicationStatus status, LocalDateTime appliedAt
) {
}
