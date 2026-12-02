package com.govjobportal.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import com.govjobportal.model.Job;
import com.govjobportal.model.JobStatus;

/**
 * Works out what a candidate should see for a job's application window.
 * Calculated on every read instead of stored, so it is never out of date.
 */
public final class JobWindowCalculator {

    public static final int CLOSING_SOON_DAYS = 7;

    private JobWindowCalculator() {
    }

    public static String calculate(Job job, LocalDate today) {
        if (job.getStatus() == JobStatus.CLOSED || today.isAfter(job.getLastDate())) {
            return "CLOSED";
        }
        if (today.isBefore(job.getApplicationStartDate())) {
            return "UPCOMING";
        }
        long daysLeft = ChronoUnit.DAYS.between(today, job.getLastDate());
        return daysLeft <= CLOSING_SOON_DAYS ? "CLOSING_SOON" : "OPEN";
    }

    public static boolean isAcceptingApplications(Job job, LocalDate today) {
        String window = calculate(job, today);
        return job.getStatus() == JobStatus.PUBLISHED && (window.equals("OPEN") || window.equals("CLOSING_SOON"));
    }
}
