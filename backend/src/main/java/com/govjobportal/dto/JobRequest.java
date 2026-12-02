package com.govjobportal.dto;

import java.time.LocalDate;

import com.govjobportal.model.ApplicationMode;
import com.govjobportal.model.EducationLevel;
import com.govjobportal.model.JobCategory;
import com.govjobportal.model.JobType;

import jakarta.validation.constraints.*;

public record JobRequest(
        @NotBlank(message = "Job title is required") @Size(max = 200) String title,
        @NotBlank(message = "Organization name is required") @Size(max = 200) String organizationName,
        @Size(max = 150) String department,
        @NotNull(message = "Category is required") JobCategory category,
        @NotBlank(message = "Description is required") @Size(max = 10000) String description,
        @NotNull(message = "Minimum qualification is required") EducationLevel minimumEducation,
        @Size(max = 5000) String qualificationDetails,
        @Size(max = 500) String skills,
        @Size(max = 100) String experience,
        @NotBlank(message = "Location is required") @Size(max = 150) String location,
        @Size(max = 60) String state,
        @Positive(message = "Vacancies must be a positive number") Integer vacancies,
        @Size(max = 100) String salary,
        @Min(value = 14, message = "Minimum age looks too low") @Max(70) Integer minAge,
        @Min(14) @Max(value = 70, message = "Maximum age looks too high") Integer maxAge,
        @Size(max = 5000) String ageRelaxation,
        @Size(max = 5000) String selectionProcess,
        @Size(max = 150) String applicationFee,
        @NotNull(message = "Job type is required") JobType jobType,
        @NotNull(message = "Application method is required") ApplicationMode applicationMode,
        @Size(max = 500) @Pattern(regexp = "^$|^https?://.+", message = "Notification link must be a full URL") String officialNotificationUrl,
        @Size(max = 500) @Pattern(regexp = "^$|^https?://.+", message = "Application link must be a full URL") String externalApplyUrl,
        @NotNull(message = "Application start date is required") LocalDate applicationStartDate,
        @NotNull(message = "Last date is required") LocalDate lastDate
) {
}
