package com.govjobportal.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.govjobportal.model.Job;
import com.govjobportal.model.JobCategory;
import com.govjobportal.model.JobStatus;

/** JpaSpecificationExecutor lets JobService build the search query from optional filters. */
public interface JobRepository extends JpaRepository<Job, Long>, JpaSpecificationExecutor<Job> {

    List<Job> findByRecruiterIdOrderByCreatedAtDesc(Long recruiterId);

    /** Used for every recruiter edit: the job is only found if this recruiter owns it. */
    Optional<Job> findByIdAndRecruiterId(Long id, Long recruiterId);

    long countByStatus(JobStatus status);

    long countByStatusAndLastDateGreaterThanEqual(JobStatus status, LocalDate date);

    List<Job> findTop6ByStatusAndLastDateGreaterThanEqualOrderByPublishedAtDesc(JobStatus status, LocalDate date);

    List<Job> findTop6ByStatusAndCategoryAndLastDateGreaterThanEqualOrderByPublishedAtDesc(
            JobStatus status, JobCategory category, LocalDate date);

    List<Job> findTop50ByStatusAndLastDateGreaterThanEqualOrderByPublishedAtDesc(JobStatus status, LocalDate date);
}
