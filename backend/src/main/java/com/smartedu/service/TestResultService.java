package com.smartedu.service;

import com.smartedu.model.TestResult;
import com.smartedu.model.Student;
import com.smartedu.repository.TestResultRepository;
import com.smartedu.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class TestResultService {

    @Autowired
    private TestResultRepository testResultRepository;

    @Autowired
    private StudentService studentService;

    public TestResult saveTestResult(String rollNumber, Integer score, Integer totalQuestions, LocalDate testDate,
            LocalTime startTime, LocalTime endTime) {
        Student student = studentService.getStudentByRollNumber(rollNumber);
        if (student == null) {
            throw new RuntimeException("Student not found with roll number: " + rollNumber);
        }

        TestResult testResult = new TestResult();
        testResult.setStudent(student);
        testResult.setScore(score);
        testResult.setTotalQuestions(totalQuestions);
        testResult.setTestDate(testDate);
        testResult.setStartTime(startTime);
        testResult.setEndTime(endTime);

        TestResult savedResult = testResultRepository.save(testResult);

        // Update Student's IQ Score (Percentage) and trigger AI update
        if (totalQuestions > 0) {
            int iqPercentage = (score * 100) / totalQuestions;
            student.setIqScore(iqPercentage);
            studentService.saveStudent(student); // This triggers the AI service call in StudentService
        }

        return savedResult;
    }

    public List<TestResult> getTestResultsByRollNumber(String rollNumber) {
        return testResultRepository.findByStudentRollNumber(rollNumber);
    }
}
