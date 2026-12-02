package com.govjobportal.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.JobResponse;
import com.govjobportal.dto.SavedJobResponse;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.Job;
import com.govjobportal.model.JobStatus;
import com.govjobportal.model.SavedJob;
import com.govjobportal.model.User;
import com.govjobportal.repository.JobRepository;
import com.govjobportal.repository.SavedJobRepository;
import com.govjobportal.repository.UserRepository;

@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final JobService jobService;

    public SavedJobService(SavedJobRepository savedJobRepository, JobRepository jobRepository,
                           UserRepository userRepository, JobService jobService) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.jobService = jobService;
    }

    @Transactional(readOnly = true)
    public List<SavedJobResponse> getSavedJobs(Long candidateId) {
        List<SavedJob> saved = savedJobRepository.findByCandidateIdOrderBySavedAtDesc(candidateId);
        List<JobResponse> jobs = jobService.toResponses(saved.stream().map(SavedJob::getJob).toList());

        return java.util.stream.IntStream.range(0, saved.size())
                .mapToObj(i -> new SavedJobResponse(saved.get(i).getId(), saved.get(i).getSavedAt(), jobs.get(i)))
                .toList();
    }

    /** Ids only, so the job list page can show which bookmark icons are filled. */
    @Transactional(readOnly = true)
    public List<Long> getSavedJobIds(Long candidateId) {
        return savedJobRepository.findByCandidateIdOrderBySavedAtDesc(candidateId).stream()
                .map(saved -> saved.getJob().getId())
                .toList();
    }

    @Transactional
    public void saveJob(Long candidateId, Long jobId) {
        Job job = jobRepository.findById(jobId)
                .filter(j -> j.getStatus() != JobStatus.DRAFT)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (savedJobRepository.existsByCandidateIdAndJobId(candidateId, jobId)) {
            throw new ConflictException("You have already saved this job");
        }
        User candidate = userRepository.getReferenceById(candidateId);

        SavedJob saved = new SavedJob();
        saved.setCandidate(candidate);
        saved.setJob(job);
        savedJobRepository.save(saved);
    }

    @Transactional
    public void removeSavedJob(Long candidateId, Long jobId) {
        SavedJob saved = savedJobRepository.findByCandidateIdAndJobId(candidateId, jobId)
                .orElseThrow(() -> new ResourceNotFoundException("This job is not in your saved list"));
        savedJobRepository.delete(saved);
    }
}
