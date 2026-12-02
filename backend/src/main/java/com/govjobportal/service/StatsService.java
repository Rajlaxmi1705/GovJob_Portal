package com.govjobportal.service;

import java.time.LocalDate;

import org.springframework.stereotype.Service;

import com.govjobportal.dto.PlatformStatsResponse;
import com.govjobportal.model.JobStatus;
import com.govjobportal.model.Role;
import com.govjobportal.repository.JobRepository;
import com.govjobportal.repository.MockTestRepository;
import com.govjobportal.repository.PreviousYearPaperRepository;
import com.govjobportal.repository.UserRepository;

/** Real counts for the landing page. Nothing here is hardcoded. */
@Service
public class StatsService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final PreviousYearPaperRepository paperRepository;
    private final MockTestRepository mockTestRepository;

    public StatsService(JobRepository jobRepository, UserRepository userRepository,
                        PreviousYearPaperRepository paperRepository, MockTestRepository mockTestRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.paperRepository = paperRepository;
        this.mockTestRepository = mockTestRepository;
    }

    public PlatformStatsResponse getStats() {
        return new PlatformStatsResponse(
                jobRepository.countByStatusAndLastDateGreaterThanEqual(JobStatus.PUBLISHED, LocalDate.now()),
                jobRepository.countByStatus(JobStatus.PUBLISHED) + jobRepository.countByStatus(JobStatus.CLOSED),
                userRepository.countByRole(Role.CANDIDATE),
                userRepository.countByRole(Role.RECRUITER),
                paperRepository.count(),
                mockTestRepository.count());
    }
}
