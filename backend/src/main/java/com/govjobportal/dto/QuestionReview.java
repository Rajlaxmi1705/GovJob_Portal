package com.govjobportal.dto;

public record QuestionReview(
        Long questionId, int number, String questionText,
        String optionA, String optionB, String optionC, String optionD,
        String selectedOption, String correctOption, boolean correct, String explanation
) {
}
