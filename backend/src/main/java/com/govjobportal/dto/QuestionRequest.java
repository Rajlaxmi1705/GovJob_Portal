package com.govjobportal.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record QuestionRequest(
        @NotBlank(message = "Question text is required") @Size(max = 2000) String questionText,
        @NotBlank(message = "Option A is required") @Size(max = 300) String optionA,
        @NotBlank(message = "Option B is required") @Size(max = 300) String optionB,
        @NotBlank(message = "Option C is required") @Size(max = 300) String optionC,
        @NotBlank(message = "Option D is required") @Size(max = 300) String optionD,
        @NotBlank(message = "Correct option is required")
        @Pattern(regexp = "[ABCD]", message = "Correct option must be A, B, C or D") String correctOption,
        @Size(max = 2000) String explanation
) {
}
