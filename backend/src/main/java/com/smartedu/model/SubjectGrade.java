package com.smartedu.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubjectGrade {
    private String subjectName;
    private Double score;
    private String grade; // e.g. A, B, C
}
