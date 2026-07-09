package com.tutoring.problem.dto;

import com.tutoring.problem.Problem;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.time.Instant;

public final class ProblemDtos {

    private ProblemDtos() {
    }

    public record ProblemRequest(
            @NotBlank(message = "학년을 입력하세요.")
            @Pattern(regexp = "초[1-6]|중[1-3]|고[1-3]", message = "학년은 초1~고3 형식이어야 합니다.")
            String grade,
            @NotBlank(message = "단원을 입력하세요.")
            String unit,
            @NotBlank(message = "난이도를 입력하세요.")
            @Pattern(regexp = "하|중하|중|상|최상", message = "난이도는 하/중하/중/상/최상 중 하나여야 합니다.")
            String difficulty,
            @NotBlank(message = "문제 내용을 입력하세요.")
            String content,
            @NotBlank(message = "정답을 입력하세요.")
            String answer) {
    }

    public record ProblemResponse(
            Long id,
            String grade,
            String unit,
            String difficulty,
            String content,
            String answer,
            Instant createdAt) {

        public static ProblemResponse from(Problem problem) {
            return new ProblemResponse(
                    problem.getId(),
                    problem.getGrade(),
                    problem.getUnit(),
                    problem.getDifficulty(),
                    problem.getContent(),
                    problem.getAnswer(),
                    problem.getCreatedAt());
        }
    }
}
