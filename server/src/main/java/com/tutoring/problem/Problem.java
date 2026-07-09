package com.tutoring.problem;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "problems")
public class Problem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "teacher_id", nullable = false, updatable = false)
    private Long teacherId;

    @Column(nullable = false)
    private String grade;

    @Column(nullable = false)
    private String unit;

    @Column(nullable = false)
    private String difficulty;

    @Column(nullable = false)
    private String content;

    @Column(nullable = false)
    private String answer;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Problem() {
    }

    public Problem(Long teacherId, String grade, String unit, String difficulty, String content, String answer) {
        this.teacherId = teacherId;
        this.grade = grade;
        this.unit = unit;
        this.difficulty = difficulty;
        this.content = content;
        this.answer = answer;
    }

    public void update(String grade, String unit, String difficulty, String content, String answer) {
        this.grade = grade;
        this.unit = unit;
        this.difficulty = difficulty;
        this.content = content;
        this.answer = answer;
    }

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Long getTeacherId() {
        return teacherId;
    }

    public String getGrade() {
        return grade;
    }

    public String getUnit() {
        return unit;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public String getContent() {
        return content;
    }

    public String getAnswer() {
        return answer;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
