package com.govjobportal.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.govjobportal.dto.AttemptResultResponse;
import com.govjobportal.dto.SubmitAttemptRequest;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.model.*;
import com.govjobportal.repository.MockTestAttemptRepository;
import com.govjobportal.repository.MockTestRepository;
import com.govjobportal.repository.RecruiterProfileRepository;
import com.govjobportal.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class MockTestServiceTest {

    @Mock private MockTestRepository testRepository;
    @Mock private MockTestAttemptRepository attemptRepository;
    @Mock private UserRepository userRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks private MockTestService mockTestService;

    private MockTestAttempt attemptWithThreeQuestions() {
        MockTest test = new MockTest();
        test.setId(7L);
        test.setTitle("Practice");
        test.addQuestion(question(1L, "C"));
        test.addQuestion(question(2L, "C"));
        test.addQuestion(question(3L, "A"));

        User candidate = new User();
        candidate.setId(5L);

        MockTestAttempt attempt = new MockTestAttempt();
        attempt.setId(20L);
        attempt.setCandidate(candidate);
        attempt.setMockTest(test);
        attempt.setStartedAt(LocalDateTime.now().minusMinutes(5));
        return attempt;
    }

    private MockQuestion question(Long id, String correct) {
        MockQuestion q = new MockQuestion();
        q.setId(id);
        q.setQuestionText("Question " + id);
        q.setOptionA("a");
        q.setOptionB("b");
        q.setOptionC("c");
        q.setOptionD("d");
        q.setCorrectOption(correct);
        return q;
    }

    @Test
    void submitIsGradedOnTheServer() {
        MockTestAttempt attempt = attemptWithThreeQuestions();
        when(attemptRepository.findByIdAndCandidateId(20L, 5L)).thenReturn(Optional.of(attempt));

        // Q1 correct, Q2 wrong (lower-case input is normalised), Q3 skipped.
        AttemptResultResponse result = mockTestService.submit(5L, 20L,
                new SubmitAttemptRequest(Map.of(1L, "C", 2L, "a")));

        assertThat(result.correctCount()).isEqualTo(1);
        assertThat(result.wrongCount()).isEqualTo(1);
        assertThat(result.unansweredCount()).isEqualTo(1);
        assertThat(result.percentage()).isEqualTo(33.3);
        assertThat(result.review()).hasSize(3);
        assertThat(result.review().get(1).selectedOption()).isEqualTo("A");
        assertThat(attempt.getSubmittedAt()).isNotNull();
    }

    @Test
    void invalidOptionsCountAsUnanswered() {
        MockTestAttempt attempt = attemptWithThreeQuestions();
        when(attemptRepository.findByIdAndCandidateId(20L, 5L)).thenReturn(Optional.of(attempt));

        AttemptResultResponse result = mockTestService.submit(5L, 20L,
                new SubmitAttemptRequest(Map.of(1L, "Z", 3L, "A")));

        assertThat(result.correctCount()).isEqualTo(1);
        assertThat(result.unansweredCount()).isEqualTo(2);
    }

    @Test
    void attemptCannotBeSubmittedTwice() {
        MockTestAttempt attempt = attemptWithThreeQuestions();
        attempt.setSubmittedAt(LocalDateTime.now());
        when(attemptRepository.findByIdAndCandidateId(20L, 5L)).thenReturn(Optional.of(attempt));

        assertThatThrownBy(() -> mockTestService.submit(5L, 20L, new SubmitAttemptRequest(Map.of())))
                .isInstanceOf(ConflictException.class);
    }
}
