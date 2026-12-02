package com.govjobportal.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.govjobportal.model.MockTestAttempt;

public interface MockTestAttemptRepository extends JpaRepository<MockTestAttempt, Long> {

    List<MockTestAttempt> findByCandidateIdAndSubmittedAtIsNotNullOrderBySubmittedAtDesc(Long candidateId);

    Optional<MockTestAttempt> findByIdAndCandidateId(Long id, Long candidateId);

    boolean existsByMockTestId(Long mockTestId);
}
