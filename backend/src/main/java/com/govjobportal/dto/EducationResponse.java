package com.govjobportal.dto;

import com.govjobportal.model.Education;
import com.govjobportal.model.EducationLevel;

public record EducationResponse(Long id, EducationLevel level, String courseName, String institution,
                                String boardOrUniversity, Integer passingYear, Double scorePercent) {

    public static EducationResponse from(Education e) {
        return new EducationResponse(e.getId(), e.getLevel(), e.getCourseName(), e.getInstitution(),
                e.getBoardOrUniversity(), e.getPassingYear(), e.getScorePercent());
    }
}
