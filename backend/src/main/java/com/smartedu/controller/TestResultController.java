package com.smartedu.controller;

import com.smartedu.dto.TestResultRequest;
import com.smartedu.model.TestResult;
import com.smartedu.service.TestResultService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/test-results")
@CrossOrigin(origins = "http://localhost:5173")
public class TestResultController {

    @Autowired
    private TestResultService testResultService;

    @PostMapping
    public ResponseEntity<TestResult> saveTestResult(@RequestBody TestResultRequest request) {
        TestResult savedResult = testResultService.saveTestResult(
                request.getRollNumber(),
                request.getScore(),
                request.getTotalQuestions(),
                request.getTestDate(),
                request.getStartTime(),
                request.getEndTime());
        return ResponseEntity.ok(savedResult);
    }

    @GetMapping("/student/{rollNumber}")
    public ResponseEntity<List<TestResult>> getTestHistory(@PathVariable String rollNumber) {
        List<TestResult> history = testResultService.getTestResultsByRollNumber(rollNumber);
        return ResponseEntity.ok(history);
    }
}
