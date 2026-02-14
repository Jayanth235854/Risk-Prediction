package com.smartedu.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class TestResultRequest {
    private String rollNumber;
    private Integer score;
    private Integer totalQuestions;
    private LocalDate testDate;
    private LocalTime startTime;
    private LocalTime endTime;
}
