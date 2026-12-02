package com.govjobportal.dto;

import java.time.LocalDateTime;
import java.util.List;

public record StartAttemptResponse(Long attemptId, Long testId, String title, Integer durationMinutes,
                                   boolean sample, LocalDateTime startedAt, List<QuestionView> questions) {
}
