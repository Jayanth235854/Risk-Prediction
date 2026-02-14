package com.smartedu.repository;

import com.smartedu.model.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TestResultRepository extends JpaRepository<TestResult, Long> {
    List<TestResult> findByStudentRollNumber(String rollNumber);
}
