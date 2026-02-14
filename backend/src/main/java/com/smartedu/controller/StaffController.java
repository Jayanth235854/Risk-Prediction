package com.smartedu.controller;

import com.smartedu.model.Student;
import com.smartedu.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/staff")
@PreAuthorize("hasAuthority('ROLE_STAFF') or hasAuthority('ROLE_ADMIN')")
public class StaffController {

    @Autowired
    private StudentService studentService;

    @PostMapping("/students")
    public ResponseEntity<Student> addStudent(@RequestBody Student student) {
        System.out.println("DEBUG: addStudent called with: " + student);
        try {
            Student savedStudent = studentService.saveStudent(student);
            System.out.println("DEBUG: Student saved with ID: " + savedStudent.getId());
            return ResponseEntity.ok(savedStudent);
        } catch (Exception e) {
            System.err.println("DEBUG: addStudent Error: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/students")
    public ResponseEntity<List<Student>> getAllStudents() {
        System.out.println("DEBUG: StaffController.getAllStudents() called.");
        List<Student> students = studentService.getAllStudents();
        System.out.println("DEBUG: Found " + students.size() + " students.");
        return ResponseEntity.ok(students);
    }

    @GetMapping("/students/{id}")
    public ResponseEntity<Student> getStudent(@PathVariable Long id) {
        Student student = studentService.getStudentById(id);
        if (student != null) {
            return ResponseEntity.ok(student);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/students/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @RequestBody Student student) {
        Student updatedStudent = studentService.updateStudent(id, student);
        if (updatedStudent != null) {
            return ResponseEntity.ok(updatedStudent);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/students/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/nlp/sentiment")
    public ResponseEntity<String> analyzeSentiment(@RequestBody String text) {
        return ResponseEntity.ok(studentService.analyzeSentiment(text));
    }

    @PostMapping("/nlp/intent")
    public ResponseEntity<String> classifyIntent(@RequestBody String text) {
        return ResponseEntity.ok(studentService.classifyIntent(text));
    }
}
