package com.govjobportal.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.govjobportal.model.JobStatus;
import com.govjobportal.model.SavedJob;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    List<SavedJob> findByCandidateIdOrderBySavedAtDesc(Long candidateId);

    Optional<SavedJob> findByCandidateIdAndJobId(Long candidateId, Long jobId);

    boolean existsByCandidateIdAndJobId(Long candidateId, Long jobId);

    long countByCandidateId(Long candidateId);

    void deleteByJobId(Long jobId);

    /** Saved jobs whose deadline falls in a date range, for reminder notifications. */
    List<SavedJob> findByJobStatusAndJobLastDateBetween(JobStatus status, LocalDate from, LocalDate to);
}
