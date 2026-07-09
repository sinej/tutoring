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

    // 채점 결과: problemId -> 정답 여부
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "assignment_results", joinColumns = @JoinColumn(name = "assignment_id"))
    @MapKeyColumn(name = "problem_id")
    @Column(name = "is_correct", nullable = false)
    private Map<Long, Boolean> results = new HashMap<>();

    protected Assignment() {
    }

    public Assignment(Long worksheetId, Long studentId) {
        this.worksheetId = worksheetId;
        this.studentId = studentId;
    }

    public void grade(Map<Long, Boolean> results) {
        this.results.clear();
        this.results.putAll(results);
        this.gradedAt = Instant.now();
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

    public Map<Long, Boolean> getResults() {
        return results;
    }
}
