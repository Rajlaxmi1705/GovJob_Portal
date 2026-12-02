package com.govjobportal.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.AiStatusResponse;
import com.govjobportal.dto.ChatRequest;
import com.govjobportal.dto.ChatResponse;
import com.govjobportal.service.AiService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiService aiService;

    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    /** Lets the UI show "not configured" instead of a chat box that can never answer. */
    @GetMapping("/status")
    public AiStatusResponse status() {
        return aiService.getStatus();
    }

    @PostMapping("/chat")
    public ChatResponse chat(@AuthenticationPrincipal Long userId, @Valid @RequestBody ChatRequest request) {
        return aiService.chat(userId, request);
    }
}
