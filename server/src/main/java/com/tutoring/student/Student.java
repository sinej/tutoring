package com.tutoring.student;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "students")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 집계 루트 간 참조는 연관관계 대신 id로 유지한다 (teacher를 탐색할 일이 없음)
    @Column(name = "teacher_id", nullable = false, updatable = false)
    private Long teacherId;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String grade;

    private String school;

    private String phone;

    private String memo;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Student() {
    }

    public Student(Long teacherId, String name, String grade, String school, String phone, String memo) {
        this.teacherId = teacherId;
        this.name = name;
        this.grade = grade;
        this.school = school;
        this.phone = phone;
        this.memo = memo;
    }

    public void update(String name, String grade, String school, String phone, String memo) {
        this.name = name;
        this.grade = grade;
        this.school = school;
        this.phone = phone;
        this.memo = memo;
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

    public String getName() {
        return name;
    }

    public String getGrade() {
        return grade;
    }

    public String getSchool() {
        return school;
    }

    public String getPhone() {
        return phone;
    }

    public String getMemo() {
        return memo;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
