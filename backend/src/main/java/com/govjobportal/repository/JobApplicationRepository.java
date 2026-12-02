package com.govjobportal.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.govjobportal.model.JobApplication;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    boolean existsByCandidateIdAndJobId(Long candidateId, Long jobId);

    List<JobApplication> findByCandidateIdOrderByAppliedAtDesc(Long candidateId);

    Optional<JobApplication> findByIdAndCandidateId(Long id, Long candidateId);

    List<JobApplication> findByJobIdOrderByAppliedAtDesc(Long jobId);

    /** All applications to any job owned by this recruiter. */
    List<JobApplication> findByJobRecruiterIdOrderByAppliedAtDesc(Long recruiterId);

    long countByCandidateId(Long candidateId);

    boolean existsByJobId(Long jobId);
}
