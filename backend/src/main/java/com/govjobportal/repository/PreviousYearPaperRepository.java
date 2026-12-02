package com.govjobportal.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.govjobportal.model.PreviousYearPaper;

public interface PreviousYearPaperRepository
        extends JpaRepository<PreviousYearPaper, Long>, JpaSpecificationExecutor<PreviousYearPaper> {

    List<PreviousYearPaper> findByUploadedByIdOrderByCreatedAtDesc(Long userId);

    Optional<PreviousYearPaper> findByIdAndUploadedById(Long id, Long userId);
}
