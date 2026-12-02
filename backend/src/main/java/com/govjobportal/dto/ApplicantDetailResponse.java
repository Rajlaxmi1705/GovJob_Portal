package com.govjobportal.dto;

import java.time.LocalDate;
import java.util.List;

public record ApplicantDetailResponse(
        ApplicantResponse summary, LocalDate dateOfBirth, String gender, Integer graduationYear,
        String coverNote, String recruiterNote, List<EducationResponse> educations
) {
}
