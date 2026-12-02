package com.govjobportal.service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.NotificationResponse;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.JobApplicationRepository;
import com.govjobportal.repository.NotificationRepository;
import com.govjobportal.repository.SavedJobRepository;

@Service
public class NotificationService {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("d MMM yyyy");

    private final NotificationRepository notificationRepository;
    private final SavedJobRepository savedJobRepository;
    private final JobApplicationRepository applicationRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               SavedJobRepository savedJobRepository,
                               JobApplicationRepository applicationRepository) {
        this.notificationRepository = notificationRepository;
        this.savedJobRepository = savedJobRepository;
        this.applicationRepository = applicationRepository;
    }

    public void notify(User user, NotificationType type, String message, String link) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(type);
        notification.setMessage(message.length() > 500 ? message.substring(0, 497) + "..." : message);
        notification.setLink(link);
        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotifications(Long userId) {
        return notificationRepository.findTop50ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationResponse::from)
                .toList();
    }

    public long countUnread(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        notification.setRead(true);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.findByUserIdAndReadFalse(userId).forEach(n -> n.setRead(true));
    }

    /**
     * Every day at 9 AM India time: remind candidates about saved jobs closing within 3 days.
     * Each candidate gets at most one reminder per job.
     */
    @Scheduled(cron = "0 0 9 * * *", zone = "Asia/Kolkata")
    @Transactional
    public void sendDeadlineReminders() {
        LocalDate today = LocalDate.now();
        List<SavedJob> closingSoon = savedJobRepository.findByJobStatusAndJobLastDateBetween(
                JobStatus.PUBLISHED, today, today.plusDays(3));

        for (SavedJob saved : closingSoon) {
            Job job = saved.getJob();
            User candidate = saved.getCandidate();
            String link = "/jobs/" + job.getId();

            if (applicationRepository.existsByCandidateIdAndJobId(candidate.getId(), job.getId())
                    || notificationRepository.existsByUserIdAndTypeAndLink(candidate.getId(), NotificationType.DEADLINE, link)) {
                continue;
            }

            String action = job.getApplicationMode() == ApplicationMode.PORTAL
                    ? "You saved this job but have not applied yet."
                    : "Applications are made on the official website.";
            notify(candidate, NotificationType.DEADLINE,
                    "Last date for \"" + job.getTitle() + "\" is " + job.getLastDate().format(DATE_FORMAT) + ". " + action,
                    link);
        }
    }
}
