package com.smartedu.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id")
    private User user; // Optional: Link to a student login

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String rollNumber;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String parentEmail;

    private String academicLevel; // e.g. "Grade 10"

    private Double attendancePct;

    private String grades; // JSON string or simple description

    private Integer behaviorScore; // 1-10

    private String familyIncome; // Annual Income in INR (temporarily String for migration)

    private Double distanceKm;

    // --- AI Model Features ---

    // --- AI Model Features ---

    // 1. Demographics
    private Integer age;
    private String gender; // Enum: Male, Female, Other
    private String location; // Urban, Rural
    private Integer numSiblings;
    private Boolean singleParent;

    // 2. Socio-Economic
    // familyIncome already exists
    private String parentEducation; // Enum: Primary, Secondary, Graduate, PostGraduate
    private Boolean financialIssues; // Renamed from financialStress

    // 3. Geographic
    // distanceKm already exists
    private Boolean transportAvailable;

    // 4. Academic History
    @ElementCollection
    private java.util.List<com.smartedu.model.SubjectGrade> subjectGrades; // Detailed subject grades

    @ElementCollection
    private java.util.List<Float> currentGrades; // Array of Float

    @ElementCollection
    private java.util.List<Float> historicalGrades; // Array of Float

    @ElementCollection
    private java.util.List<Float> testScores; // Array of Float

    private Integer assignmentCompletionRate; // %
    private String gradeProgression; // Enum: Improving, Stable, Declining

    // 5. Attendance
    private Integer dailyAttendanceRecords; // Total days present
    private Integer numberOfAbsences;
    private Integer lateArrivals;

    // 6. Behavior & Engagement
    private Integer disciplinaryIncidents;
    private Double averageScore; // Calculated average
    private Integer participationClassActivities; // Score 1-10 or %
    private Integer extraCurricularInvolvement; // Score or Count
    // extraCurricular (duplicate) removed
    private Integer homeworkCompletionRate; // Kept for backward compatibility if needed, else rely on
                                            // assignmentCompletionRate
    private String parentEngagement; // Enum: Low, Medium, High

    // 7. Risk Factors
    private Boolean previousDropoutInFamily;
    private Boolean healthIssues;

    // 8. Cognitive
    private Integer iqScore; // 0-100% (Optional, null if not taken)

    // AI Results
    private Boolean isDropoutRisk; // Predicted label
    @Column(length = 2000)
    private String aiRecommendations; // JSON string from AI service

    private Double riskScore; // 0-100
    private String riskCategory; // "Low", "Medium", "High"
}
