package com.tutoring.worksheet;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Entity
@Table(name = "assignments")
public class Assignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "worksheet_id", nullable = false, updatable = false)
    private Long worksheetId;

    @Column(name = "student_id", nullable = false, updatable = false)
    private Long studentId;

    @Column(name = "assigned_at", nullable = false, updatable = false)
    private Instant assignedAt;

    @Column(name = "graded_at")
    private Instant gradedAt;

    // 채점 결과: problemId -> (정오답, 제출 답안)
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "assignment_results", joinColumns = @JoinColumn(name = "assignment_id"))
    @MapKeyColumn(name = "problem_id")
    private Map<Long, AnswerResult> results = new HashMap<>();

    protected Assignment() {
    }

    public Assignment(Long worksheetId, Long studentId) {
        this.worksheetId = worksheetId;
        this.studentId = studentId;
    }

    /** 선생님 수동 채점. 학생이 제출했던 답안 원문은 보존한다. */
    public void gradeManually(Map<Long, Boolean> corrects) {
        Map<Long, AnswerResult> merged = new HashMap<>();
        corrects.forEach((problemId, correct) -> {
            AnswerResult previous = results.get(problemId);
            merged.put(problemId, new AnswerResult(
                    correct, previous != null ? previous.getAnswer() : null));
        });
        results.clear();
        results.putAll(merged);
        gradedAt = Instant.now();
    }

    /** 학생 앱 제출에 의한 자동 채점 결과 반영. */
    public void gradeSubmission(Map<Long, AnswerResult> submission) {
        results.clear();
        results.putAll(submission);
        gradedAt = Instant.now();
    }

    @PrePersist
    void prePersist() {
        if (assignedAt == null) {
            assignedAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Long getWorksheetId() {
        return worksheetId;
    }

    public Long getStudentId() {
        return studentId;
    }

    public Instant getAssignedAt() {
        return assignedAt;
    }

    public Instant getGradedAt() {
        return gradedAt;
    }

    public Map<Long, AnswerResult> getResults() {
        return results;
    }
}
