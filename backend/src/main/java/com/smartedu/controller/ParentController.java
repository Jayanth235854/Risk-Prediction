package com.smartedu.controller;

import com.smartedu.model.Student;
import com.smartedu.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/parent")
@PreAuthorize("hasAuthority('ROLE_PARENT')")
public class ParentController {

    @Autowired
    private StudentService studentService;

    @GetMapping("/my-child-data")
    public ResponseEntity<?> getMyChildData() {
        // Principal Name is now the Student Roll Number (set by
        // CustomUserDetailsService)
        String studentRollNumber = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getName();
        System.out.println("DEBUG: Fetching child data for Roll Number: " + studentRollNumber);

        // Fetch student directly by Roll Number
        Student student = studentService.getStudentByRollNumber(studentRollNumber);

        if (student == null) {
            System.out.println("DEBUG: No student found for Roll: " + studentRollNumber);
            return ResponseEntity.status(404).body("No student record found for your login.");
        }

        System.out.println("DEBUG: Found Child: " + student.getName() + " (" + student.getRollNumber() + ")");
        return ResponseEntity.ok(student);
    }
}
