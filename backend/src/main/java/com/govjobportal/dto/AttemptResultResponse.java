package com.govjobportal.dto;

import java.time.LocalDateTime;
import java.util.List;

public record AttemptResultResponse(
        Long attemptId, Long testId, String testTitle, boolean sample,
        int totalQuestions, int correctCount, int wrongCount, int unansweredCount, double percentage,
        LocalDateTime startedAt, LocalDateTime submittedAt, List<QuestionReview> review
) {
}
