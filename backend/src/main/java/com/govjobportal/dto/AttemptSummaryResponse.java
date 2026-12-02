package com.govjobportal.dto;

import java.time.LocalDateTime;

public record AttemptSummaryResponse(Long attemptId, Long testId, String testTitle, int correctCount,
                                     int totalQuestions, double percentage, LocalDateTime submittedAt) {
}
