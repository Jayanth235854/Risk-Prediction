package com.smartedu.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartedu.model.Student;
import com.smartedu.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private RestTemplate restTemplate;

    @Autowired
    private com.smartedu.repository.UserRepository userRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    private final String AI_SERVICE_URL = "http://localhost:5000/predict";

    public Student saveStudent(Student student) {
        // Calculate Risk via AI Service
        try {
            Map<String, Object> requestBody = new HashMap<>();

            // 1. Demographics
            requestBody.put("student_id", String.valueOf(student.getId()));
            requestBody.put("age", student.getAge() != null ? student.getAge() : 15);
            requestBody.put("gender", student.getGender() != null ? student.getGender() : "Male");
            requestBody.put("location", student.getLocation() != null ? student.getLocation() : "Urban");
            requestBody.put("num_siblings", student.getNumSiblings() != null ? student.getNumSiblings() : 1);
            requestBody.put("single_parent", Boolean.TRUE.equals(student.getSingleParent()) ? 1 : 0);

            // 2. Socio-Economic
            // 2. Socio-Economic
            // Auto-detect Financial Issues based on Income (Benchmark: Below 2.5L is Low
            // Income)
            long income = 500000L; // Default
            try {
                String incomeStr = student.getFamilyIncome();
                if (incomeStr != null) {
                    if (incomeStr.equalsIgnoreCase("Low"))
                        income = 150000L;
                    else if (incomeStr.equalsIgnoreCase("Medium"))
                        income = 400000L;
                    else if (incomeStr.equalsIgnoreCase("High"))
                        income = 800000L;
                    else
                        income = Long.parseLong(incomeStr);
                }
            } catch (NumberFormatException e) {
                income = 500000L; // Fallback
            }

            if (income < 250000) {
                student.setFinancialIssues(true);
            }

            requestBody.put("family_income", income);
            requestBody.put("parent_education",
                    student.getParentEducation() != null ? student.getParentEducation() : "Secondary");
            requestBody.put("financial_issues", Boolean.TRUE.equals(student.getFinancialIssues()) ? 1 : 0);

            // 3. Geographic
            requestBody.put("distance_to_school_km", student.getDistanceKm() != null ? student.getDistanceKm() : 1.0);
            requestBody.put("transport_available", Boolean.TRUE.equals(student.getTransportAvailable()) ? 1 : 0);

            // 4. Academic History
            // Calculate simple averages for lists
            double avgCurrent = calculateAverage(student.getCurrentGrades());
            student.setAverageScore(avgCurrent); // Persist average score
            double avgHistorical = calculateAverage(student.getHistoricalGrades());
            double avgTest = calculateAverage(student.getTestScores());

            // Heuristic for subject-specific scores (placeholder logic if lists are
            // generic)
            // Ideally currentGrades would be a Map, but for now we send the average
            requestBody.put("average_score", avgCurrent > 0 ? avgCurrent : 60.0);
            requestBody.put("historical_score", avgHistorical);
            requestBody.put("test_score", avgTest);

            requestBody.put("assignment_completion_rate",
                    student.getAssignmentCompletionRate() != null ? student.getAssignmentCompletionRate() : 80);
            requestBody.put("grade_progression",
                    student.getGradeProgression() != null ? student.getGradeProgression() : "Stable");

            // 5. Attendance
            requestBody.put("attendance_rate", student.getAttendancePct() != null ? student.getAttendancePct() : 90.0);
            requestBody.put("daily_attendance_records",
                    student.getDailyAttendanceRecords() != null ? student.getDailyAttendanceRecords() : 180);
            requestBody.put("number_of_absences",
                    student.getNumberOfAbsences() != null ? student.getNumberOfAbsences() : 5);
            requestBody.put("late_arrivals", student.getLateArrivals() != null ? student.getLateArrivals() : 0);

            // 6. Behavior & Engagement
            requestBody.put("disciplinary_incidents",
                    student.getDisciplinaryIncidents() != null ? student.getDisciplinaryIncidents() : 0);
            requestBody.put("participation_score",
                    student.getParticipationClassActivities() != null ? student.getParticipationClassActivities() : 7);
            requestBody.put("extracurricular_involvement",
                    student.getExtraCurricularInvolvement() != null ? student.getExtraCurricularInvolvement() : 0);
            // requestBody.put("homework_completion_rate", ...); // using
            // assignment_completion_rate above
            requestBody.put("parent_engagement",
                    student.getParentEngagement() != null ? student.getParentEngagement() : "Medium");

            // 7. Risk Factors
            requestBody.put("previous_dropout_in_family",
                    Boolean.TRUE.equals(student.getPreviousDropoutInFamily()) ? 1 : 0);
            requestBody.put("health_issues", Boolean.TRUE.equals(student.getHealthIssues()) ? 1 : 0);

            // 8. Cognitive (New)
            requestBody.put("iq_score", student.getIqScore() != null ? student.getIqScore() : 0); // 0 indicates not
                                                                                                  // taken

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            // Call AI Service
            try {
                String response = restTemplate.postForObject(AI_SERVICE_URL, request, String.class);
                ObjectMapper mapper = new ObjectMapper();
                JsonNode root = mapper.readTree(response);

                if (root.has("prediction")) {
                    JsonNode prediction = root.path("prediction");
                    student.setRiskScore(prediction.path("risk_probability").asDouble());
                    student.setRiskCategory(prediction.path("risk_level").asText());
                    student.setIsDropoutRisk("Yes".equalsIgnoreCase(prediction.path("dropout_risk").asText()));
                }

                if (root.has("recommendations")) {
                    student.setAiRecommendations(root.path("recommendations").toString());
                }

            } catch (Exception e) {
                System.err.println("AI Service Error: " + e.getMessage());
                student.setRiskScore(0.0);
                student.setRiskCategory("AI_ERROR");
            }

        } catch (Exception e) {
            e.printStackTrace();
        }

        Student savedStudent = studentRepository.save(student);
        syncUserAccount(savedStudent);
        return savedStudent;
    }

    private double calculateAverage(List<Float> values) {
        if (values == null || values.isEmpty())
            return 0.0;
        double sum = 0;
        for (Float v : values)
            sum += v;
        double avg = sum / values.size();
        return Math.round(avg * 100.0) / 100.0;
    }

    // Helper to sync user account
    private void syncUserAccount(Student student) {
        if (student.getRollNumber() != null) {
            String userRoll = student.getRollNumber().trim();
            com.smartedu.model.User user = userRepository.findByUsername(userRoll).orElse(null);

            if (user == null) {
                user = new com.smartedu.model.User();
                user.setUsername(userRoll);
                user.setPasswordHash(passwordEncoder.encode("1234"));
                user.setRole(com.smartedu.model.Role.ROLE_STUDENT);
            }
            user.setEmail(student.getEmail() != null ? student.getEmail().trim() : userRoll + "@temp.com");
            user.setEnabled(true);
            try {
                userRepository.save(user);
            } catch (Exception e) {
                System.err.println("Failed to sync User: " + e.getMessage());
            }
        }
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    public Student getStudentByRollNumber(String rollNumber) {
        return studentRepository.findByRollNumber(rollNumber).orElse(null);
    }

    public Student updateStudent(Long id, Student studentDetails) {
        Student student = studentRepository.findById(id).orElse(null);
        if (student != null) {
            // Update simple fields
            student.setName(studentDetails.getName());
            student.setRollNumber(studentDetails.getRollNumber());
            student.setEmail(studentDetails.getEmail());
            student.setParentEmail(studentDetails.getParentEmail());
            student.setAge(studentDetails.getAge());
            student.setGender(studentDetails.getGender());
            student.setAcademicLevel(studentDetails.getAcademicLevel());
            student.setLocation(studentDetails.getLocation());

            // SYNC LOGIC: Subject Grades -> Current Grades
            if (studentDetails.getSubjectGrades() != null) {
                student.setSubjectGrades(studentDetails.getSubjectGrades());

                // Extract scores for AI analysis
                java.util.List<Float> extractedScores = new java.util.ArrayList<>();
                for (com.smartedu.model.SubjectGrade sg : studentDetails.getSubjectGrades()) {
                    if (sg.getScore() != null) {
                        extractedScores.add(sg.getScore().floatValue());
                    }
                }
                student.setCurrentGrades(extractedScores);
            } else if (studentDetails.getCurrentGrades() != null) {
                student.setCurrentGrades(studentDetails.getCurrentGrades());
            }

            if (studentDetails.getHistoricalGrades() != null)
                student.setHistoricalGrades(studentDetails.getHistoricalGrades());
            if (studentDetails.getTestScores() != null)
                student.setTestScores(studentDetails.getTestScores());

            student.setGradeProgression(studentDetails.getGradeProgression());
            student.setAssignmentCompletionRate(studentDetails.getAssignmentCompletionRate());

            student.setAttendancePct(studentDetails.getAttendancePct());
            student.setDailyAttendanceRecords(studentDetails.getDailyAttendanceRecords());
            student.setNumberOfAbsences(studentDetails.getNumberOfAbsences());
            student.setLateArrivals(studentDetails.getLateArrivals());

            student.setDisciplinaryIncidents(studentDetails.getDisciplinaryIncidents());
            student.setParticipationClassActivities(studentDetails.getParticipationClassActivities());
            student.setExtraCurricularInvolvement(studentDetails.getExtraCurricularInvolvement());

            student.setFamilyIncome(studentDetails.getFamilyIncome());
            student.setParentEducation(studentDetails.getParentEducation());
            student.setFinancialIssues(studentDetails.getFinancialIssues());
            student.setNumSiblings(studentDetails.getNumSiblings());
            student.setSingleParent(studentDetails.getSingleParent());

            student.setDistanceKm(studentDetails.getDistanceKm());
            student.setTransportAvailable(studentDetails.getTransportAvailable());
            student.setParentEngagement(studentDetails.getParentEngagement());
            student.setPreviousDropoutInFamily(studentDetails.getPreviousDropoutInFamily());
            student.setHealthIssues(studentDetails.getHealthIssues());

            return saveStudent(student);
        }
        return null;
    }

    public void deleteStudent(Long id) {
        studentRepository.deleteById(id);
    }

    // --- NLP Features ---

    public String analyzeSentiment(String text) {
        String url = "http://localhost:5000/nlp/sentiment";
        Map<String, String> request = new HashMap<>();
        request.put("text", text);
        return restTemplate.postForObject(url, request, String.class);
    }

    public String classifyIntent(String text) {
        String url = "http://localhost:5000/nlp/intent";
        Map<String, String> request = new HashMap<>();
        request.put("text", text);
        return restTemplate.postForObject(url, request, String.class);
    }
}
