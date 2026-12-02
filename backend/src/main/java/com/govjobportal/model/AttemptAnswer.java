package com.govjobportal.model;

import jakarta.persistence.*;

@Entity
@Table(name = "attempt_answers")
public class AttemptAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "attempt_id", nullable = false)
    private MockTestAttempt attempt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private MockQuestion question;

    /** Null when the candidate skipped the question. */
    @Column(length = 1)
    private String selectedOption;

    @Column(nullable = false)
    private boolean correct;

    public Long getId() { return id; }
    public MockTestAttempt getAttempt() { return attempt; }
    public void setAttempt(MockTestAttempt attempt) { this.attempt = attempt; }
    public MockQuestion getQuestion() { return question; }
    public void setQuestion(MockQuestion question) { this.question = question; }
    public String getSelectedOption() { return selectedOption; }
    public void setSelectedOption(String selectedOption) { this.selectedOption = selectedOption; }
    public boolean isCorrect() { return correct; }
    public void setCorrect(boolean correct) { this.correct = correct; }
}
