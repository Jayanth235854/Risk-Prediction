package com.smartedu.dto;

import com.smartedu.model.Role;
import lombok.Data;

@Data
public class SignupRequest {
    private String username;
    private String email;
    private String password;
    private Role role;
    private String name; // For student record if needed
}
