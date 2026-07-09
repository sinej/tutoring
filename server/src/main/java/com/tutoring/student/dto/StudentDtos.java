package com.tutoring.student.dto;

import com.tutoring.student.Student;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

import java.time.Instant;

public final class StudentDtos {

    private StudentDtos() {
    }

    public record StudentRequest(
            @NotBlank(message = "이름을 입력하세요.")
            String name,
            @NotBlank(message = "학년을 입력하세요.")
            @Pattern(regexp = "초[1-6]|중[1-3]|고[1-3]", message = "학년은 초1~고3 형식이어야 합니다.")
            String grade,
            String school,
            String phone,
            String memo) {
    }

    public record StudentResponse(
            Long id,
            String name,
            String grade,
            String school,
            String phone,
            String memo,
            Instant createdAt) {

        public static StudentResponse from(Student student) {
            return new StudentResponse(
                    student.getId(),
                    student.getName(),
                    student.getGrade(),
                    student.getSchool(),
                    student.getPhone(),
                    student.getMemo(),
                    student.getCreatedAt());
        }
    }
}
