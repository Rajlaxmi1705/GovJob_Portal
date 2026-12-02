package com.govjobportal.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.*;
import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.*;
import com.govjobportal.repository.MockTestAttemptRepository;
import com.govjobportal.repository.MockTestRepository;
import com.govjobportal.repository.RecruiterProfileRepository;
import com.govjobportal.repository.UserRepository;

/**
 * Correct answers never leave the server before submission:
 * startAttempt() returns QuestionView (no answer field) and submit() grades on the server.
 */
@Service
public class MockTestService {

    private static final Set<String> VALID_OPTIONS = Set.of("A", "B", "C", "D");

    private final MockTestRepository testRepository;
    private final MockTestAttemptRepository attemptRepository;
    private final UserRepository userRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final NotificationService notificationService;

    public MockTestService(MockTestRepository testRepository, MockTestAttemptRepository attemptRepository,
                           UserRepository userRepository, RecruiterProfileRepository recruiterProfileRepository,
                           NotificationService notificationService) {
        this.testRepository = testRepository;
        this.attemptRepository = attemptRepository;
        this.userRepository = userRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.notificationService = notificationService;
    }

    // ------------------------------------------------------------- everyone

    @Transactional(readOnly = true)
    public List<MockTestSummaryResponse> listTests() {
        return testRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toSummaryResponse).toList();
    }

    // ------------------------------------------------------------- recruiter

    @Transactional(readOnly = true)
    public List<MockTestSummaryResponse> listMyTests(Long recruiterId) {
        return testRepository.findByCreatedByIdOrderByCreatedAtDesc(recruiterId).stream()
                .map(this::toSummaryResponse).toList();
    }

    @Transactional
    public MockTestSummaryResponse createTest(Long recruiterId, MockTestCreateRequest request) {
        MockTest test = new MockTest();
        test.setTitle(request.title().trim());
        test.setCategory(request.category());
        test.setDescription(TextUtils.clean(request.description()));
        test.setDurationMinutes(request.durationMinutes());
        test.setCreatedBy(userRepository.getReferenceById(recruiterId));

        for (QuestionRequest q : request.questions()) {
            MockQuestion question = new MockQuestion();
            question.setQuestionText(q.questionText().trim());
            question.setOptionA(q.optionA().trim());
            question.setOptionB(q.optionB().trim());
            question.setOptionC(q.optionC().trim());
            question.setOptionD(q.optionD().trim());
            question.setCorrectOption(q.correctOption());
            question.setExplanation(TextUtils.clean(q.explanation()));
            test.addQuestion(question);
        }
        return toSummaryResponse(testRepository.save(test));
    }

    @Transactional
    public void deleteTest(Long recruiterId, Long testId) {
        MockTest test = testRepository.findByIdAndCreatedById(testId, recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Mock test not found"));
        if (attemptRepository.existsByMockTestId(testId)) {
            throw new ConflictException("Candidates have already taken this test, so it cannot be deleted");
        }
        testRepository.delete(test);
    }

    // ------------------------------------------------------------- candidate

    @Transactional
    public StartAttemptResponse startAttempt(Long candidateId, Long testId) {
        MockTest test = testRepository.findById(testId)
                .orElseThrow(() -> new ResourceNotFoundException("Mock test not found"));
        if (test.getQuestions().isEmpty()) {
            throw new BadRequestException("This test has no questions yet");
        }

        MockTestAttempt attempt = new MockTestAttempt();
        attempt.setCandidate(userRepository.getReferenceById(candidateId));
        attempt.setMockTest(test);
        attempt.setStartedAt(LocalDateTime.now());
        attemptRepository.save(attempt);

        List<QuestionView> questions = new ArrayList<>();
        int number = 1;
        for (MockQuestion q : test.getQuestions()) {
            questions.add(new QuestionView(q.getId(), number++, q.getQuestionText(),
                    q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD()));
        }
        return new StartAttemptResponse(attempt.getId(), test.getId(), test.getTitle(), test.getDurationMinutes(),
                test.isSample(), attempt.getStartedAt(), questions);
    }

    @Transactional
    public AttemptResultResponse submit(Long candidateId, Long attemptId, SubmitAttemptRequest request) {
        MockTestAttempt attempt = findOwnAttempt(candidateId, attemptId);
        if (attempt.getSubmittedAt() != null) {
            throw new ConflictException("This attempt has already been submitted");
        }

        Map<Long, String> answers = request.answers();
        int correct = 0, wrong = 0, unanswered = 0;

        for (MockQuestion question : attempt.getMockTest().getQuestions()) {
            String selected = answers.get(question.getId());
            selected = selected == null ? null : selected.trim().toUpperCase();
            if (selected != null && !VALID_OPTIONS.contains(selected)) {
                selected = null; // ignore anything that isn't A-D
            }

            boolean isCorrect = selected != null && selected.equals(question.getCorrectOption());
            if (selected == null) {
                unanswered++;
            } else if (isCorrect) {
                correct++;
            } else {
                wrong++;
            }

            AttemptAnswer answer = new AttemptAnswer();
            answer.setQuestion(question);
            answer.setSelectedOption(selected);
            answer.setCorrect(isCorrect);
            attempt.addAnswer(answer);
        }

        int total = correct + wrong + unanswered;
        attempt.setTotalQuestions(total);
        attempt.setCorrectCount(correct);
        attempt.setWrongCount(wrong);
        attempt.setUnansweredCount(unanswered);
        attempt.setPercentage(total == 0 ? 0.0 : Math.round(correct * 1000.0 / total) / 10.0);
        attempt.setSubmittedAt(LocalDateTime.now());

        notificationService.notify(attempt.getCandidate(), NotificationType.TEST_RESULT,
                "You scored " + correct + "/" + total + " in \"" + attempt.getMockTest().getTitle() + "\".",
                "/candidate/mock-tests/results/" + attempt.getId());

        return toResult(attempt);
    }

    @Transactional(readOnly = true)
    public AttemptResultResponse getResult(Long candidateId, Long attemptId) {
        MockTestAttempt attempt = findOwnAttempt(candidateId, attemptId);
        if (attempt.getSubmittedAt() == null) {
            throw new BadRequestException("This test has not been submitted yet");
        }
        return toResult(attempt);
    }

    @Transactional(readOnly = true)
    public List<AttemptSummaryResponse> getHistory(Long candidateId) {
        return attemptRepository.findByCandidateIdAndSubmittedAtIsNotNullOrderBySubmittedAtDesc(candidateId).stream()
                .map(MockTestService::toSummary)
                .toList();
    }

    private MockTestAttempt findOwnAttempt(Long candidateId, Long attemptId) {
        return attemptRepository.findByIdAndCandidateId(attemptId, candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Attempt not found"));
    }

    // ---------------------------------------------------------------- mapping

    public static AttemptSummaryResponse toSummary(MockTestAttempt a) {
        return new AttemptSummaryResponse(a.getId(), a.getMockTest().getId(), a.getMockTest().getTitle(),
                a.getCorrectCount(), a.getTotalQuestions(), a.getPercentage(), a.getSubmittedAt());
    }

    private AttemptResultResponse toResult(MockTestAttempt attempt) {
        List<QuestionReview> review = new ArrayList<>();
        int number = 1;
        for (AttemptAnswer answer : attempt.getAnswers()) {
            MockQuestion q = answer.getQuestion();
            review.add(new QuestionReview(q.getId(), number++, q.getQuestionText(),
                    q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD(),
                    answer.getSelectedOption(), q.getCorrectOption(), answer.isCorrect(), q.getExplanation()));
        }
        MockTest test = attempt.getMockTest();
        return new AttemptResultResponse(attempt.getId(), test.getId(), test.getTitle(), test.isSample(),
                attempt.getTotalQuestions(), attempt.getCorrectCount(), attempt.getWrongCount(),
                attempt.getUnansweredCount(), attempt.getPercentage(),
                attempt.getStartedAt(), attempt.getSubmittedAt(), review);
    }

    private MockTestSummaryResponse toSummaryResponse(MockTest test) {
        String createdBy = test.isSample() || test.getCreatedBy() == null
                ? "GovConnect sample"
                : recruiterProfileRepository.findByUserId(test.getCreatedBy().getId())
                        .map(RecruiterProfile::getOrganizationName).orElse("Recruiter");
        return new MockTestSummaryResponse(test.getId(), test.getTitle(), test.getCategory(), test.getDescription(),
                test.getDurationMinutes(), test.getQuestions().size(), test.isSample(), createdBy);
    }
}
