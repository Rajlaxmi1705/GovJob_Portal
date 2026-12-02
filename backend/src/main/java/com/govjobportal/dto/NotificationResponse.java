package com.govjobportal.dto;

import java.time.LocalDateTime;

import com.govjobportal.model.Notification;
import com.govjobportal.model.NotificationType;

public record NotificationResponse(Long id, NotificationType type, String message, String link,
                                   boolean read, LocalDateTime createdAt) {

    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(n.getId(), n.getType(), n.getMessage(), n.getLink(), n.isRead(), n.getCreatedAt());
    }
}
