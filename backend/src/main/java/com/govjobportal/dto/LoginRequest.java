package com.govjobportal.dto;

import com.govjobportal.model.Role;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** role says which login page was used; the backend checks it matches the account, it never assigns it. */
public record LoginRequest(
        @NotBlank(message = "Email is required") @Email(message = "Enter a valid email") String email,
        @NotBlank(message = "Password is required") String password,
        @NotNull(message = "Role is required") Role role
) {
}
