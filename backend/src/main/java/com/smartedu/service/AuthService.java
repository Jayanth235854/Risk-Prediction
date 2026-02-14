package com.smartedu.service;

import com.smartedu.dto.*;
import com.smartedu.model.*;
import com.smartedu.repository.*;
import com.smartedu.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Transactional
    public ApiResponse registerUser(SignupRequest signupRequest) {
        if (userRepository.existsByUsername(signupRequest.getUsername())) {
            return new ApiResponse(false, "Username is already taken!");
        }
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            return new ApiResponse(false, "Email is already taken!");
        }

        User user = new User();
        user.setUsername(signupRequest.getUsername());
        user.setEmail(signupRequest.getEmail());
        user.setPasswordHash(passwordEncoder.encode(signupRequest.getPassword()));
        user.setRole(signupRequest.getRole() != null ? signupRequest.getRole() : Role.ROLE_STAFF); // Default to Staff
        user.setEnabled(false); // Disabled until verification

        userRepository.save(user);

        // Generate OTP for Verification
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        user.setOtpExpiryDate(LocalDateTime.now().plusHours(2)); // 2 hours for email verification
        userRepository.save(user);

        // Send Email with OTP Link
        String confirmationUrl = "http://localhost:3000/verify?email=" + user.getEmail() + "&code=" + otp;
        emailService.sendEmail(user.getEmail(), "Account Verification",
                "Welcome to Smart Education Platform!\n\n" +
                        "Please click the link below to verify your account:\n" +
                        confirmationUrl );

        return new ApiResponse(true, "User registered successfully. Check email for verification link.");
    }

    @Transactional
    public ApiResponse verifyEmail(String email, String otp) {
        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return new ApiResponse(false, "User not found");
        }

        if (user.isEnabled()) {
            return new ApiResponse(true, "Account already verified");
        }

        if (user.getOtp() == null || !user.getOtp().equals(otp)) {
            return new ApiResponse(false, "Invalid verification code");
        }

        if (user.getOtpExpiryDate().isBefore(LocalDateTime.now())) {
            return new ApiResponse(false, "Verification code expired");
        }

        user.setEnabled(true);
        user.setOtp(null); // Clear OTP
        userRepository.save(user);

        return new ApiResponse(true, "Account verified successfully.");
    }

    @Transactional
    public ApiResponse generateOtp(LoginRequest loginRequest) {
        String username = loginRequest.getRollNumber();
        if (username == null || username.trim().isEmpty()) {
            username = loginRequest.getEmail();
        }
        if (username == null || username.trim().isEmpty()) {
            return new ApiResponse(false, "Roll Number or Email is required");
        }
        username = username.trim();
        System.out.println("DEBUG: generateOtp called for: " + username);

        final String finalUsername = username;
        User user = userRepository.findByUsername(finalUsername)
                .or(() -> userRepository.findByEmail(finalUsername))
                .orElse(null);

        if (user == null) {
            // Lazy Provisioning: Check if Student exists but User is missing/mismatched
            com.smartedu.model.Student student = studentRepository.findByRollNumber(username).orElse(null);

            if (student != null) {
                System.out.println("DEBUG: Auto-provisioning User for Student: " + username);

                // Check if email already exists in User table to avoid Unique Constraint
                // Violation
                user = userRepository.findByEmail(student.getEmail()).orElse(null);

                if (user != null) {
                    // Link existing email account to this Roll Number
                    System.out.println("DEBUG: Found existing user by email. Updating Username/RollNo.");
                    user.setUsername(student.getRollNumber().trim());
                } else {
                    // Create fresh user
                    user = new User();
                    user.setUsername(student.getRollNumber().trim());
                    user.setEmail(student.getEmail().trim());
                    user.setPasswordHash(passwordEncoder.encode("1234")); // Default Password
                    user.setRole(Role.ROLE_STUDENT);
                }

                user.setEnabled(true);
                userRepository.save(user);
                System.out.println("DEBUG: Auto-provisioned User saved.");
            } else {
                System.out.println("DEBUG: User not found for " + username);
                return new ApiResponse(false, "Invalid credentials or user not found");
            }
        }

        // Check password matching
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPasswordHash())) {
            return new ApiResponse(false, "Invalid credentials");
        }

        if (!user.isEnabled()) {
            return new ApiResponse(false, "Account not verified. User not enabled.");
        }

        // Generate OTP
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        user.setOtpExpiryDate(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        // Send OTP to the registered EMAIL, even if they logged in with RollNo
        emailService.sendEmail(user.getEmail(), "Your Login OTP", "Your OTP is: " + otp);
        System.out.println("DEBUG: Generated OTP for " + user.getUsername() + " (" + user.getEmail() + "): " + otp);

        return new ApiResponse(true, "OTP sent to your registered email.");
    }

    @Transactional
    public JwtAuthenticationResponse signin(String identifier, String password, String otp) {
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (!user.isEnabled()) {
            throw new RuntimeException("Account not enabled");
        }

        // OTP Check (Required for everyone for now, as per original logic)
        if (otp == null || otp.isBlank()) {
            throw new RuntimeException("OTP required");
        }

        String trimmedOtp = otp.trim();
        if (user.getOtp() == null || !user.getOtp().equals(trimmedOtp)) {
            System.out.println("DEBUG: OTP Mismatch for " + user.getUsername());
            System.out.println("Expected: " + user.getOtp());
            System.out.println("Received: " + trimmedOtp);
            throw new RuntimeException("Invalid OTP");
        }

        if (user.getOtpExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }

        // Clear OTP
        user.setOtp(null);
        userRepository.save(user);

        // Authenticate
        Authentication authentication = new UsernamePasswordAuthenticationToken(user.getUsername(), null,
                java.util.Collections.singletonList(
                        new org.springframework.security.core.authority.SimpleGrantedAuthority(user.getRole().name())));

        SecurityContextHolder.getContext().setAuthentication(authentication);

        System.out.println("DEBUG: Generating Token directly for username: " + user.getUsername());
        String jwt = tokenProvider.generateToken(user.getUsername());
        System.out.println("DEBUG: Generated Token: " + jwt);
        return new JwtAuthenticationResponse(jwt, user.getRole().name());
    }

    @Transactional
    public ApiResponse sendPasswordResetOtp(String usernameInput) {
        String username = usernameInput.trim();
        System.out.println("DEBUG: sendPasswordResetOtp called for: " + username);
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElse(null);

        if (user == null) {
            System.out.println("DEBUG: User not found for reset: " + username);
            return new ApiResponse(false, "User not found");
        }

        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        user.setOtp(otp);
        user.setOtpExpiryDate(LocalDateTime.now().plusMinutes(10)); // 10 mins for reset
        userRepository.save(user);

        emailService.sendEmail(user.getEmail(), "Password Reset OTP",
                "Your OTP to reset password is: " + otp + "\nIt expires in 10 minutes.");

        return new ApiResponse(true, "OTP sent to registered email: " + user.getEmail());
    }

    @Autowired
    private com.smartedu.repository.ParentRepository parentRepository;

    @Transactional
    public ApiResponse generateParentOtp(LoginRequest loginRequest) {
        // Input 'email' is actually Student Roll Number for Parent Login
        String rollNumber = loginRequest.getRollNumber();
        if (rollNumber == null || rollNumber.trim().isEmpty()) {
            rollNumber = loginRequest.getEmail();
        }
        if (rollNumber != null)
            rollNumber = rollNumber.trim();
        System.out.println("DEBUG: generateParentOtp called for Student Roll: " + rollNumber);

        com.smartedu.model.Student student = studentRepository.findByRollNumber(rollNumber).orElse(null);
        if (student == null) {
            return new ApiResponse(false, "Student with this Roll Number not found.");
        }

        String parentEmail = student.getParentEmail();
        if (parentEmail == null || parentEmail.isEmpty()) {
            return new ApiResponse(false, "No parent email linked to this student.");
        }

        com.smartedu.model.Parent parent = parentRepository.findByEmail(parentEmail).orElse(null);

        if (parent == null) {
            System.out.println("DEBUG: Creating new Parent account for email: " + parentEmail);
            parent = new com.smartedu.model.Parent();
            parent.setEmail(parentEmail);
            parent.setPasswordHash(passwordEncoder.encode("1234")); // Default
            parent.setEnabled(true);
            parentRepository.save(parent);
        }

        // Check password (validating against Parent Account)
        if (!passwordEncoder.matches(loginRequest.getPassword(), parent.getPasswordHash())) {
            return new ApiResponse(false, "Invalid credentials or default password.");
        }

        // Generate OTP
        String otp = String.format("%06d", new java.util.Random().nextInt(999999));
        parent.setOtp(otp);
        parent.setOtpExpiryDate(LocalDateTime.now().plusMinutes(5));
        parentRepository.save(parent);

        emailService.sendEmail(parent.getEmail(), "Parent Login OTP",
                "Login for Child (" + student.getName() + ")\nYour OTP is: " + otp);

        return new ApiResponse(true, "OTP sent to registered parent email (" + maskEmail(parentEmail) + ")");
    }

    private String maskEmail(String email) {
        if (email == null)
            return "";
        int atIndex = email.indexOf('@');
        if (atIndex <= 2)
            return email;
        return email.substring(0, 2) + "***" + email.substring(atIndex);
    }

    @Transactional
    public JwtAuthenticationResponse signinParent(String rollNumber, String password, String otp) {
        // Resolve Parent via Student Roll Number
        com.smartedu.model.Student student = studentRepository.findByRollNumber(rollNumber)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        String parentEmail = student.getParentEmail();
        com.smartedu.model.Parent parent = parentRepository.findByEmail(parentEmail)
                .orElseThrow(() -> new RuntimeException("Parent account not found"));

        if (!passwordEncoder.matches(password, parent.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        if (otp == null || !otp.trim().equals(parent.getOtp())) {
            throw new RuntimeException("Invalid OTP");
        }

        if (parent.getOtpExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }

        parent.setOtp(null);
        parentRepository.save(parent);

        // Generate Token
        // Encode "PARENT:" prefix to distinguish from regular Users who might share
        // this email
        // Generate Token
        String jwt = tokenProvider.generateToken("PARENT:" + rollNumber);
        return new JwtAuthenticationResponse(jwt, "ROLE_PARENT");
    }

    @Transactional
    public ApiResponse resetPassword(String username, String otp, String newPassword) {
        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElse(null);

        if (user == null) {
            return new ApiResponse(false, "User not found");
        }

        if (user.getOtp() == null || !user.getOtp().equals(otp)) {
            return new ApiResponse(false, "Invalid OTP");
        }

        if (user.getOtpExpiryDate().isBefore(LocalDateTime.now())) {
            return new ApiResponse(false, "OTP expired");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setOtp(null); // cycle otp
        userRepository.save(user);

        return new ApiResponse(true, "Password changed successfully. Please login with new password.");
    }
}
