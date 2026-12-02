package com.govjobportal.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.govjobportal.dto.ApplicationResponse;
import com.govjobportal.dto.ApplicationStatusRequest;
import com.govjobportal.dto.ApplyRequest;
import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

    @Mock private JobApplicationRepository applicationRepository;
    @Mock private JobRepository jobRepository;
    @Mock private UserRepository userRepository;
    @Mock private CandidateProfileRepository candidateProfileRepository;
    @Mock private EducationRepository educationRepository;
    @Mock private NotificationService notificationService;
    @Mock private FileStorageService fileStorageService;

    @InjectMocks private ApplicationService applicationService;

    private final User recruiter = user(99L, "Recruiter", Role.RECRUITER);
    private final User candidate = user(5L, "Asha Verma", Role.CANDIDATE);

    private static User user(Long id, String name, Role role) {
        User user = new User();
        user.setId(id);
        user.setFullName(name);
        user.setRole(role);
        return user;
    }

    private Job job(ApplicationMode mode, LocalDate lastDate) {
        Job job = new Job();
        job.setId(1L);
        job.setRecruiter(recruiter);
        job.setTitle("Junior Assistant");
        job.setOrganizationName("Sample Board");
        job.setStatus(JobStatus.PUBLISHED);
        job.setApplicationMode(mode);
        job.setApplicationStartDate(LocalDate.now().minusDays(5));
        job.setLastDate(lastDate);
        return job;
    }

    @Test
    void applyCreatesApplicationAndNotifiesRecruiter() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job(ApplicationMode.PORTAL, LocalDate.now().plusDays(30))));
        when(applicationRepository.existsByCandidateIdAndJobId(5L, 1L)).thenReturn(false);
        when(userRepository.findById(5L)).thenReturn(Optional.of(candidate));
        when(applicationRepository.save(any(JobApplication.class))).thenAnswer(invocation -> {
            JobApplication saved = invocation.getArgument(0);
            saved.setId(10L);
            return saved;
        });

        ApplicationResponse response = applicationService.apply(5L, 1L, new ApplyRequest("  I am interested  "));

        assertThat(response.status()).isEqualTo(ApplicationStatus.APPLIED);
        assertThat(response.applicationNumber()).isEqualTo("GJP-000010");
        verify(notificationService).notify(eq(recruiter), eq(NotificationType.NEW_APPLICANT), anyString(), anyString());
    }

    @Test
    void applyIsRejectedForExternalJobs() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job(ApplicationMode.EXTERNAL, LocalDate.now().plusDays(30))));

        assertThatThrownBy(() -> applicationService.apply(5L, 1L, null))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("official website");
        verify(applicationRepository, never()).save(any());
    }

    @Test
    void applyIsRejectedAfterLastDate() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job(ApplicationMode.PORTAL, LocalDate.now().minusDays(1))));

        assertThatThrownBy(() -> applicationService.apply(5L, 1L, null))
                .isInstanceOf(BadRequestException.class);
        verify(applicationRepository, never()).save(any());
    }

    @Test
    void applyTwiceIsRejected() {
        when(jobRepository.findById(1L)).thenReturn(Optional.of(job(ApplicationMode.PORTAL, LocalDate.now().plusDays(30))));
        when(applicationRepository.existsByCandidateIdAndJobId(5L, 1L)).thenReturn(true);

        assertThatThrownBy(() -> applicationService.apply(5L, 1L, null))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void recruiterCannotUpdateApplicationForAnotherRecruitersJob() {
        JobApplication application = new JobApplication();
        application.setId(10L);
        application.setJob(job(ApplicationMode.PORTAL, LocalDate.now().plusDays(30)));
        application.setCandidate(candidate);
        application.setStatus(ApplicationStatus.APPLIED);
        when(applicationRepository.findById(10L)).thenReturn(Optional.of(application));

        Long otherRecruiterId = 42L;
        assertThatThrownBy(() -> applicationService.updateStatus(otherRecruiterId, 10L,
                new ApplicationStatusRequest(ApplicationStatus.SHORTLISTED, null)))
                .isInstanceOf(ResourceNotFoundException.class);
        assertThat(application.getStatus()).isEqualTo(ApplicationStatus.APPLIED);
    }

    @Test
    void shortlistingNotifiesCandidate() {
        JobApplication application = new JobApplication();
        application.setId(10L);
        application.setJob(job(ApplicationMode.PORTAL, LocalDate.now().plusDays(30)));
        application.setCandidate(candidate);
        application.setStatus(ApplicationStatus.APPLIED);
        when(applicationRepository.findById(10L)).thenReturn(Optional.of(application));
        when(candidateProfileRepository.findByUserId(5L)).thenReturn(Optional.empty());

        applicationService.updateStatus(99L, 10L,
                new ApplicationStatusRequest(ApplicationStatus.SHORTLISTED, "Interview on Monday"));

        assertThat(application.getStatus()).isEqualTo(ApplicationStatus.SHORTLISTED);
        assertThat(application.getRecruiterNote()).isEqualTo("Interview on Monday");
        verify(notificationService).notify(eq(candidate), eq(NotificationType.APPLICATION_UPDATE),
                contains("Shortlisted"), eq("/candidate/applications"));
    }
}
