package com.govjobportal.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.govjobportal.model.MockTest;

public interface MockTestRepository extends JpaRepository<MockTest, Long> {

    List<MockTest> findAllByOrderByCreatedAtDesc();

    List<MockTest> findByCreatedByIdOrderByCreatedAtDesc(Long userId);

    Optional<MockTest> findByIdAndCreatedById(Long id, Long userId);

    boolean existsBySampleTrue();
}
