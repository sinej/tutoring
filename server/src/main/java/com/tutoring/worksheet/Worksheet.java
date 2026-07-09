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
import jakarta.persistence.OrderColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "worksheets")
public class Worksheet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "teacher_id", nullable = false, updatable = false)
    private Long teacherId;

    @Column(nullable = false)
    private String title;

    // 학습지에 담긴 문제 id 목록. position 컬럼으로 순서를 보존한다.
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "worksheet_problems", joinColumns = @JoinColumn(name = "worksheet_id"))
    @OrderColumn(name = "position")
    @Column(name = "problem_id", nullable = false)
    private List<Long> problemIds = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Worksheet() {
    }

    public Worksheet(Long teacherId, String title, List<Long> problemIds) {
        this.teacherId = teacherId;
        this.title = title;
        this.problemIds = new ArrayList<>(problemIds);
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

    public String getTitle() {
        return title;
    }

    public List<Long> getProblemIds() {
        return problemIds;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
