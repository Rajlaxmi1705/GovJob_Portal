package com.govjobportal.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;

import com.govjobportal.model.Job;
import com.govjobportal.model.JobStatus;

class JobWindowCalculatorTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 6, 15);

    private Job job(JobStatus status, LocalDate start, LocalDate last) {
        Job job = new Job();
        job.setStatus(status);
        job.setApplicationStartDate(start);
        job.setLastDate(last);
        return job;
    }

    @Test
    void upcomingBeforeStartDate() {
        assertThat(JobWindowCalculator.calculate(job(JobStatus.PUBLISHED, TODAY.plusDays(2), TODAY.plusDays(30)), TODAY))
                .isEqualTo("UPCOMING");
    }

    @Test
    void openWhenMoreThanSevenDaysLeft() {
        assertThat(JobWindowCalculator.calculate(job(JobStatus.PUBLISHED, TODAY.minusDays(1), TODAY.plusDays(8)), TODAY))
                .isEqualTo("OPEN");
    }

    @Test
    void closingSoonWithinSevenDaysIncludingLastDay() {
        assertThat(JobWindowCalculator.calculate(job(JobStatus.PUBLISHED, TODAY.minusDays(10), TODAY.plusDays(7)), TODAY))
                .isEqualTo("CLOSING_SOON");
        assertThat(JobWindowCalculator.calculate(job(JobStatus.PUBLISHED, TODAY.minusDays(10), TODAY), TODAY))
                .isEqualTo("CLOSING_SOON");
    }

    @Test
    void closedAfterLastDateOrWhenRecruiterClosedIt() {
        assertThat(JobWindowCalculator.calculate(job(JobStatus.PUBLISHED, TODAY.minusDays(10), TODAY.minusDays(1)), TODAY))
                .isEqualTo("CLOSED");
        assertThat(JobWindowCalculator.calculate(job(JobStatus.CLOSED, TODAY.minusDays(10), TODAY.plusDays(20)), TODAY))
                .isEqualTo("CLOSED");
    }

    @Test
    void onlyPublishedOpenJobsAcceptApplications() {
        assertThat(JobWindowCalculator.isAcceptingApplications(
                job(JobStatus.PUBLISHED, TODAY.minusDays(1), TODAY.plusDays(20)), TODAY)).isTrue();
        assertThat(JobWindowCalculator.isAcceptingApplications(
                job(JobStatus.DRAFT, TODAY.minusDays(1), TODAY.plusDays(20)), TODAY)).isFalse();
        assertThat(JobWindowCalculator.isAcceptingApplications(
                job(JobStatus.PUBLISHED, TODAY.plusDays(1), TODAY.plusDays(20)), TODAY)).isFalse();
    }
}
