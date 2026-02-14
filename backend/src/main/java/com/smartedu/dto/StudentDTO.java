package com.smartedu.dto;

import lombok.Data;

@Data
public class StudentDTO {
    private Long id;
    private String name;
    private Integer age;
    private String gender;
    private String location;

    // Academic
    private String academicLevel;
    private Double attendancePct;
    private Double averageScore;
    private Double mathScore;
    private Double scienceScore;
    private Double languageScore;
    private Double socialScore;
    private String gradeTrend;

    // Socio-Economic
    private String familyIncome;
    private String parentEducation;
    private Integer numSiblings;
    private Integer singleParent;
    private Integer financialStress;

    // Engagement & Behavior
    private Integer disciplinaryIncidents;
    private Double maxParticipationScore; // participationScore
    private Double homeworkCompletionRate;
    private String parentEngagement;
    private Integer extracurricularActivities;

    // Risk Indicators
    private Integer previousDropoutInFamily;
    private Integer healthIssues;
    private Double distanceKm;
    private Integer transportAvailable;

    // AI Results
    private Double riskScore;
    private String riskCategory;
    private String aiRecommendations;
    private Boolean isDropoutRisk;
}
