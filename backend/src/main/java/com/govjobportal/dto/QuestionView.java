package com.govjobportal.dto;

/** A question as the candidate sees it during a test. Deliberately has no correct answer field. */
public record QuestionView(Long id, int number, String questionText,
                           String optionA, String optionB, String optionC, String optionD) {
}
