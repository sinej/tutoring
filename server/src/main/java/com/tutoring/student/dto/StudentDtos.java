package com.tutoring.student.dto;

import com.tutoring.student.Student;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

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

    public record StudentAccountRequest(
            @NotBlank(message = "아이디를 입력하세요.")
            @Pattern(regexp = "[a-z0-9_-]{4,20}", message = "아이디는 영문 소문자/숫자 4~20자여야 합니다.")
            String username,
            @NotBlank(message = "비밀번호를 입력하세요.")
            @Size(min = 8, max = 72, message = "비밀번호는 8자 이상이어야 합니다.")
            String password) {
    }

    public record StudentResponse(
            Long id,
            String name,
            String grade,
            String school,
            String phone,
            String memo,
            String username,
            Instant createdAt) {

        public static StudentResponse from(Student student) {
            return new StudentResponse(
                    student.getId(),
                    student.getName(),
                    student.getGrade(),
                    student.getSchool(),
                    student.getPhone(),
                    student.getMemo(),
                    student.getUsername(),
                    student.getCreatedAt());
        }
    }
}
