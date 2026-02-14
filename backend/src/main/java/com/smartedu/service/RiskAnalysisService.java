package com.smartedu.service;

import com.smartedu.model.Student;
import com.smartedu.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RiskAnalysisService {

    @Autowired
    private StudentRepository studentRepository;

    public List<Student> analyzeAllStudents() {
        List<Student> students = studentRepository.findAll();
        for (Student s : students) {
            calculateRisk(s);
        }
        return studentRepository.saveAll(students);
    }

    // Heuristic "AI" Model for MVP
    // In a real iteration, this would be replaced by a Python/TensorFlow model
    // inference
    private void calculateRisk(Student student) {
        // 1. Attendance Risk (Lower attendance = Higher risk)
        double attendance = student.getAttendancePct() != null ? student.getAttendancePct() : 0.0;
        double attendanceRisk = (100 - attendance) * 0.5;

        // 2. Grades Risk (Lower grades = Higher risk)
        double averageGrade = parseAverageGrade(student.getGrades());
        double gradeRisk = (100 - averageGrade) * 0.3;

        // 3. Behavior Risk (Lower score = Higher risk, assuming 10 is best)
        int behavior = student.getBehaviorScore() != null ? student.getBehaviorScore() : 5;
        double behaviorRisk = (10 - behavior) * 5.0; // Max 50 if score is 0

        double totalRisk = attendanceRisk + gradeRisk + behaviorRisk;

        // Cap at 100
        totalRisk = Math.max(0, Math.min(100, totalRisk));

        student.setRiskScore(totalRisk);

        // Classify Risk
        if (totalRisk >= 75) {
            student.setRiskCategory("High");
        } else if (totalRisk >= 30) {
            student.setRiskCategory("Medium");
        } else {
            student.setRiskCategory("Low");
        }
    }

    private double parseAverageGrade(String gradesStr) {
        // Very basic mock parser. Expects "Math:80, Sci:90" or just returns 60.0
        if (gradesStr == null || gradesStr.isEmpty())
            return 50.0;
        try {
            // If string is just a number
            return Double.parseDouble(gradesStr);
        } catch (NumberFormatException e) {
            // Retrieve first number found or default
            return 60.0;
        }
    }
}
