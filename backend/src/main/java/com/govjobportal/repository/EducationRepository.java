package com.govjobportal.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.govjobportal.model.Education;

public interface EducationRepository extends JpaRepository<Education, Long> {

    List<Education> findByCandidateIdOrderByPassingYearDesc(Long candidateId);

    Optional<Education> findByIdAndCandidateId(Long id, Long candidateId);

    boolean existsByCandidateId(Long candidateId);
}
