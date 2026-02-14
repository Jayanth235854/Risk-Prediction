package com.smartedu.controller;

import com.smartedu.dto.*;
import com.smartedu.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody SignupRequest signupRequest) {
        ApiResponse response = authService.registerUser(signupRequest);
        if (response.getSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("code"); // "code" to match URL param name or just use otp

        if (email == null || otp == null) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Email and Code are required"));
        }

        ApiResponse response = authService.verifyEmail(email, otp);
        if (response.getSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping("/generate-otp")
    public ResponseEntity<?> generateOtp(@RequestBody LoginRequest loginRequest) {
        ApiResponse response = authService.generateOtp(loginRequest);
        if (response.getSuccess()) {
            return ResponseEntity.ok(response.getMessage()); // Return string to match snippet somewhat, or ApiResponse
        } else {
            return ResponseEntity.status(401).body(response.getMessage());
        }
    }

    @PostMapping("/signin")
    public ResponseEntity<?> signin(@RequestBody java.util.Map<String, String> data) {
        System.out.println("DEBUG: Signin Body: " + data);
        try {
            String identifier = data.get("identifier");
            if (identifier == null) {
                identifier = data.get("email"); // Fallback
            }
            String password = data.get("password");
            String otp = data.get("otp");

            JwtAuthenticationResponse response = authService.signin(identifier, password, otp);

            // Match snippet return format: Map with token and message
            java.util.Map<String, String> result = new java.util.HashMap<>();
            result.put("accessToken", response.getAccessToken());
            result.put("role", response.getRole());
            result.put("message", "Login successful");

            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            System.out.println("DEBUG: Login Failed: " + e.getMessage());
            return ResponseEntity.status(401).body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PostMapping("/forgot-password/send-otp")
    public ResponseEntity<?> sendForgotOtp(@RequestBody java.util.Map<String, String> request) {
        String username = request.get("username"); // Can be rollNo or email
        ApiResponse response = authService.sendPasswordResetOtp(username);
        if (response.getSuccess()) {
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.badRequest().body(response);
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<?> resetPassword(@RequestBody java.util.Map<String, String> request) {
        String username = request.get("username");
        String otp = request.get("otp");
        String newPassword = request.get("newPassword");

        ApiResponse response = authService.resetPassword(username, otp, newPassword);
        if (response.getSuccess()) {
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.badRequest().body(response);
    }

    @PostMapping("/parent/generate-otp")
    public ResponseEntity<?> generateParentOtp(@RequestBody LoginRequest loginRequest) {
        ApiResponse response = authService.generateParentOtp(loginRequest);
        if (response.getSuccess()) {
            return ResponseEntity.ok(response.getMessage());
        } else {
            return ResponseEntity.status(401).body(response.getMessage());
        }
    }

    @PostMapping("/parent/signin")
    public ResponseEntity<?> signinParent(@RequestBody java.util.Map<String, String> data) {
        System.out.println("DEBUG: Parent Signin Body: " + data);
        try {
            String identifier = data.get("identifier");
            if (identifier == null) {
                identifier = data.get("email");
            }
            String password = data.get("password");
            String otp = data.get("otp");

            JwtAuthenticationResponse response = authService.signinParent(identifier, password, otp);

            java.util.Map<String, String> result = new java.util.HashMap<>();
            result.put("accessToken", response.getAccessToken());
            result.put("role", response.getRole());
            result.put("message", "Parent Login successful");

            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            System.out.println("DEBUG: Parent Login Failed: " + e.getMessage());
            return ResponseEntity.status(401).body(new ApiResponse(false, e.getMessage()));
        }
    }
}
