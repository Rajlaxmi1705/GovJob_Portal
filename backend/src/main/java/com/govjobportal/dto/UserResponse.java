package com.govjobportal.dto;

import com.govjobportal.model.Role;
import com.govjobportal.model.User;

public record UserResponse(Long id, String fullName, String email, String phone, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(), user.getRole());
    }
}
