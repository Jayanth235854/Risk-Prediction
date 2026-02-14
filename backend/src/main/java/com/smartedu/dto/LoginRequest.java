package com.smartedu.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String rollNumber;
    private String password;
}
