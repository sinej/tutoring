package com.tutoring.studentportal.dto;

import jakarta.validation.constraints.NotEmpty;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class StudentPortalDtos {

    private StudentPortalDtos() {
    }

    /** 목록용: 출제받은 학습지 요약. */
    public record MyAssignmentSummary(
            Long id,
            String worksheetTitle,
            int problemCount,
            Instant assignedAt,
            Instant gradedAt,
            Integer correctCount) {
    }

    /** 문제 보기. 정답(answer)은 절대 포함하지 않는다. 채점 후에는 내 답안/정오답이 채워진다. */
    public record MyProblemView(
            Long id,
            String unit,
            String difficulty,
            String content,
            String myAnswer,
            Boolean correct) {
    }

    public record MyAssignmentDetail(
            Long id,
            String worksheetTitle,
            Instant assignedAt,
            Instant gradedAt,
            List<MyProblemView> problems) {
    }

    public record SubmitRequest(
            @NotEmpty(message = "답안이 필요합니다.")
            Map<Long, String> answers) {
    }
}
