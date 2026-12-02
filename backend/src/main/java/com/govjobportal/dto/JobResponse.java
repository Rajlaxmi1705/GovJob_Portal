package com.govjobportal.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.govjobportal.model.*;
import com.govjobportal.service.JobWindowCalculator;

public record JobResponse(
        Long id, String title, String organizationName, String department, JobCategory category,
        String description, EducationLevel minimumEducation, String qualificationDetails, String skills,
        String experience, String location, String state, Integer vacancies, String salary,
        Integer minAge, Integer maxAge, String ageRelaxation, String selectionProcess, String applicationFee,
        JobType jobType, ApplicationMode applicationMode, String officialNotificationUrl, String externalApplyUrl,
        LocalDate applicationStartDate, LocalDate lastDate, JobStatus status,
        /** UPCOMING, OPEN, CLOSING_SOON or CLOSED, calculated from today's date. */
        String windowStatus,
        LocalDateTime publishedAt, boolean recruiterVerified
) {

    public static JobResponse from(Job job, boolean recruiterVerified) {
        return new JobResponse(
                job.getId(), job.getTitle(), job.getOrganizationName(), job.getDepartment(), job.getCategory(),
                job.getDescription(), job.getMinimumEducation(), job.getQualificationDetails(), job.getSkills(),
                job.getExperience(), job.getLocation(), job.getState(), job.getVacancies(), job.getSalary(),
                job.getMinAge(), job.getMaxAge(), job.getAgeRelaxation(), job.getSelectionProcess(), job.getApplicationFee(),
                job.getJobType(), job.getApplicationMode(), job.getOfficialNotificationUrl(), job.getExternalApplyUrl(),
                job.getApplicationStartDate(), job.getLastDate(), job.getStatus(),
                JobWindowCalculator.calculate(job, LocalDate.now()),
                job.getPublishedAt(), recruiterVerified);
    }
}
