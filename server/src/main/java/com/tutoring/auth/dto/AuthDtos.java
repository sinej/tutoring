package com.tutoring.auth.dto;

import com.tutoring.student.Student;
import com.tutoring.teacher.Teacher;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record SignupRequest(
            @NotBlank(message = "이메일을 입력하세요.")
            @Email(message = "올바른 이메일 형식이 아닙니다.")
            String email,
            @NotBlank(message = "비밀번호를 입력하세요.")
            @Size(min = 8, max = 72, message = "비밀번호는 8자 이상이어야 합니다.")
            String password,
            @NotBlank(message = "이름을 입력하세요.")
            String name) {
    }

    public record LoginRequest(
            @NotBlank(message = "이메일을 입력하세요.")
            @Email(message = "올바른 이메일 형식이 아닙니다.")
            String email,
            @NotBlank(message = "비밀번호를 입력하세요.")
            String password) {
    }

    public record RefreshRequest(
            @NotBlank(message = "리프레시 토큰이 필요합니다.")
            String refreshToken) {
    }

    public record StudentLoginRequest(
            @NotBlank(message = "아이디를 입력하세요.")
            String username,
            @NotBlank(message = "비밀번호를 입력하세요.")
            String password) {
    }

    public record StudentSummary(Long id, String name, String grade, String username) {
        public static StudentSummary from(Student student) {
            return new StudentSummary(
                    student.getId(), student.getName(), student.getGrade(), student.getUsername());
        }
    }

    public record StudentTokenResponse(
            String accessToken,
            String refreshToken,
            long expiresIn,
            StudentSummary student) {
    }

    public record TeacherResponse(Long id, String email, String name) {
        public static TeacherResponse from(Teacher teacher) {
            return new TeacherResponse(teacher.getId(), teacher.getEmail(), teacher.getName());
        }
    }

    public record TokenResponse(
            String accessToken,
            String refreshToken,
            long expiresIn,
            TeacherResponse teacher) {
    }
}
