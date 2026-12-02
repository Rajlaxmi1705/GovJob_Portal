package com.govjobportal.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.govjobportal.dto.AuthResponse;
import com.govjobportal.dto.CandidateRegisterRequest;
import com.govjobportal.dto.LoginRequest;
import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.model.CandidateProfile;
import com.govjobportal.model.EducationLevel;
import com.govjobportal.model.Role;
import com.govjobportal.model.User;
import com.govjobportal.repository.CandidateProfileRepository;
import com.govjobportal.repository.RecruiterProfileRepository;
import com.govjobportal.repository.UserRepository;
import com.govjobportal.security.JwtService;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private CandidateProfileRepository candidateProfileRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private AuthenticationManager authenticationManager;
    @Mock private JwtService jwtService;

    @InjectMocks private AuthService authService;

    private CandidateRegisterRequest request(String password, String confirm) {
        return new CandidateRegisterRequest("Asha Verma", "  Asha@Example.com ", password, confirm, "9876543210",
                LocalDate.of(2000, 1, 15), "Bihar", "Patna", EducationLevel.GRADUATE, "B.Sc");
    }

    @Test
    void registerCandidateStoresHashedPasswordAndCreatesProfile() {
        when(userRepository.existsByEmail("asha@example.com")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("hashed-value");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(jwtService.generateToken(any(User.class))).thenReturn("jwt-token");

        AuthResponse response = authService.registerCandidate(request("secret123", "secret123"));

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertThat(saved.getValue().getPassword()).isEqualTo("hashed-value");
        assertThat(saved.getValue().getEmail()).isEqualTo("asha@example.com");
        assertThat(saved.getValue().getRole()).isEqualTo(Role.CANDIDATE);
        verify(candidateProfileRepository).save(any(CandidateProfile.class));
        assertThat(response.token()).isEqualTo("jwt-token");
        assertThat(response.user().role()).isEqualTo(Role.CANDIDATE);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmail("asha@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.registerCandidate(request("secret123", "secret123")))
                .isInstanceOf(ConflictException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void registerRejectsMismatchedPasswords() {
        assertThatThrownBy(() -> authService.registerCandidate(request("secret123", "different1")))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Passwords do not match");
        verifyNoInteractions(userRepository);
    }

    @Test
    void loginRejectsAccountUsedOnTheOtherRolesLoginPage() {
        User user = new User();
        user.setEmail("asha@example.com");
        user.setRole(Role.CANDIDATE);
        when(userRepository.findByEmail("asha@example.com")).thenReturn(Optional.of(user));

        assertThatThrownBy(() -> authService.login(new LoginRequest("Asha@example.com", "secret123", Role.RECRUITER)))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("candidate login");
        verify(jwtService, never()).generateToken(any());
    }

    @Test
    void loginWithWrongPasswordFails() {
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad"));

        assertThatThrownBy(() -> authService.login(new LoginRequest("asha@example.com", "wrong", Role.CANDIDATE)))
                .isInstanceOf(BadCredentialsException.class);
        verify(jwtService, never()).generateToken(any());
    }
}
