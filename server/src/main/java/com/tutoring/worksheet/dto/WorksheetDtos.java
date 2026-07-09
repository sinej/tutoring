package com.tutoring.worksheet.dto;

import com.tutoring.worksheet.Assignment;
import com.tutoring.worksheet.Worksheet;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class WorksheetDtos {

    private WorksheetDtos() {
    }

    public record WorksheetRequest(
            @NotBlank(message = "제목을 입력하세요.")
            String title,
            @NotEmpty(message = "문제를 1개 이상 선택하세요.")
            List<Long> problemIds) {
    }

    public record WorksheetResponse(
            Long id,
            String title,
            List<Long> problemIds,
            Instant createdAt) {

        public static WorksheetResponse from(Worksheet worksheet) {
            return new WorksheetResponse(
                    worksheet.getId(),
                    worksheet.getTitle(),
                    List.copyOf(worksheet.getProblemIds()),
                    worksheet.getCreatedAt());
        }
    }

    public record AssignRequest(
            @NotEmpty(message = "학생을 1명 이상 선택하세요.")
            List<Long> studentIds) {
    }

    public record GradeRequest(
            @NotEmpty(message = "채점 결과가 필요합니다.")
            Map<Long, Boolean> results) {
    }

    public record AssignmentResponse(
            Long id,
            Long worksheetId,
            Long studentId,
            Instant assignedAt,
            Instant gradedAt,
            Map<Long, Boolean> results,
            Map<Long, String> answers) {

        public static AssignmentResponse from(Assignment assignment) {
            Map<Long, Boolean> results = new HashMap<>();
            Map<Long, String> answers = new HashMap<>();
            assignment.getResults().forEach((problemId, result) -> {
                results.put(problemId, result.isCorrect());
                if (result.getAnswer() != null) {
                    answers.put(problemId, result.getAnswer());
                }
            });
            return new AssignmentResponse(
                    assignment.getId(),
                    assignment.getWorksheetId(),
                    assignment.getStudentId(),
                    assignment.getAssignedAt(),
                    assignment.getGradedAt(),
                    results,
                    answers);
        }
    }
}
