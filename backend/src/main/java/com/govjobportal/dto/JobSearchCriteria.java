package com.govjobportal.dto;

import com.govjobportal.model.ApplicationMode;
import com.govjobportal.model.EducationLevel;
import com.govjobportal.model.JobCategory;
import com.govjobportal.model.JobType;

/**
 * Optional filters for the public job search. Every field may be null.
 * education = the candidate's qualification; jobs requiring up to that level are shown.
 */
public record JobSearchCriteria(
        String keyword, JobCategory category, EducationLevel education, String location,
        JobType jobType, ApplicationMode applicationMode, Integer closingWithinDays, Boolean includeClosed
) {
}
