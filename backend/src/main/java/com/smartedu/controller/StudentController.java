package com.smartedu.controller;

import com.smartedu.model.Student;
import com.smartedu.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/student")
@PreAuthorize("hasAuthority('ROLE_STUDENT')")
public class StudentController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/my-data")
    public ResponseEntity<?> getMyData() {
        String rollNumber = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getName();
        System.out.println("DEBUG: Fetching data for logged-in user (Principal): " + rollNumber);

        Student student = studentService.getStudentByRollNumber(rollNumber);

        if (student == null) {
            System.out.println("DEBUG: No student found with Roll Number: " + rollNumber);
            // Fail-safe: Try by Email if the principal was an email
            student = studentService.getAllStudents().stream()
                    .filter(s -> s.getEmail().equalsIgnoreCase(rollNumber))
                    .findFirst().orElse(null);

            if (student != null)
                System.out.println("DEBUG: Found student by Email fallback.");
        }

        if (student == null) {
            return ResponseEntity.status(404).body("Student profile not found for identifier: " + rollNumber);
        }

        System.out.println(
                "DEBUG: Returning Student Data: Name=" + student.getName() + ", Roll=" + student.getRollNumber());
        return ResponseEntity.ok(student);
    }

    @org.springframework.web.bind.annotation.PostMapping("/nlp/sentiment")
    public ResponseEntity<String> analyzeSentiment(@org.springframework.web.bind.annotation.RequestBody String text) {
        return ResponseEntity.ok(studentService.analyzeSentiment(text));
    }

    @org.springframework.web.bind.annotation.PostMapping("/nlp/intent")
    public ResponseEntity<String> classifyIntent(@org.springframework.web.bind.annotation.RequestBody String text) {
        return ResponseEntity.ok(studentService.classifyIntent(text));
    }
}
