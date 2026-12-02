package com.govjobportal.service;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.dto.*;
import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ConflictException;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.CandidateProfile;
import com.govjobportal.model.RecruiterProfile;
import com.govjobportal.model.Role;
import com.govjobportal.model.User;
import com.govjobportal.repository.CandidateProfileRepository;
import com.govjobportal.repository.RecruiterProfileRepository;
import com.govjobportal.repository.UserRepository;
import com.govjobportal.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       CandidateProfileRepository candidateProfileRepository,
                       RecruiterProfileRepository recruiterProfileRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    /** The role is fixed by which endpoint was called, never by a value the client sends. */
    @Transactional
    public AuthResponse registerCandidate(CandidateRegisterRequest request) {
        User user = createUser(request.fullName(), request.email(), request.password(),
                request.confirmPassword(), request.phone(), Role.CANDIDATE);

        CandidateProfile profile = new CandidateProfile();
        profile.setUser(user);
        profile.setDateOfBirth(request.dateOfBirth());
        profile.setState(request.state().trim());
        profile.setCity(request.city().trim());
        profile.setHighestEducation(request.highestEducation());
        profile.setStream(TextUtils.clean(request.stream()));
        candidateProfileRepository.save(profile);

        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    @Transactional
    public AuthResponse registerRecruiter(RecruiterRegisterRequest request) {
        User user = createUser(request.fullName(), request.email(), request.password(),
                request.confirmPassword(), request.phone(), Role.RECRUITER);

        RecruiterProfile profile = new RecruiterProfile();
        profile.setUser(user);
        profile.setOrganizationName(request.organizationName().trim());
        profile.setOrganizationType(request.organizationType().trim());
        profile.setDesignation(TextUtils.clean(request.designation()));
        profile.setWebsite(TextUtils.clean(request.website()));
        profile.setAddress(TextUtils.clean(request.address()));
        recruiterProfileRepository.save(profile);

        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizeEmail(request.email());

        // Checks the BCrypt hash. Throws BadCredentialsException (-> 401) on a wrong email or password.
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.password()));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (user.getRole() != request.role()) {
            String accountType = user.getRole() == Role.CANDIDATE ? "candidate" : "recruiter";
            throw new BadRequestException("This email belongs to a " + accountType
                    + " account. Please use the " + accountType + " login.");
        }
        return new AuthResponse(jwtService.generateToken(user), UserResponse.from(user));
    }

    public UserResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserResponse.from(user);
    }

    private User createUser(String fullName, String rawEmail, String password, String confirmPassword,
                            String phone, Role role) {
        if (!password.equals(confirmPassword)) {
            throw new BadRequestException("Passwords do not match");
        }
        String email = normalizeEmail(rawEmail);
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("An account with this email already exists");
        }

        User user = new User();
        user.setFullName(fullName.trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setPhone(phone);
        user.setRole(role);
        return userRepository.save(user);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }
}
