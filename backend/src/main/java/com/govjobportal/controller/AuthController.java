package com.govjobportal.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.*;
import com.govjobportal.service.AuthService;

import jakarta.validation.Valid;

/**
 * Two separate register endpoints, so the role comes from the URL and can never be chosen
 * by editing the request body. Logout is handled on the client by deleting the token.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register/candidate")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse registerCandidate(@Valid @RequestBody CandidateRegisterRequest request) {
        return authService.registerCandidate(request);
    }

    @PostMapping("/register/recruiter")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse registerRecruiter(@Valid @RequestBody RecruiterRegisterRequest request) {
        return authService.registerRecruiter(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal Long userId) {
        return authService.getCurrentUser(userId);
    }
}
