package com.tutoring.auth;

import com.tutoring.auth.dto.AuthDtos.LoginRequest;
import com.tutoring.auth.dto.AuthDtos.SignupRequest;
import com.tutoring.auth.dto.AuthDtos.TeacherResponse;
import com.tutoring.auth.dto.AuthDtos.TokenResponse;
import com.tutoring.common.DuplicateEmailException;
import com.tutoring.teacher.Teacher;
import com.tutoring.teacher.TeacherRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private final TeacherRepository teacherRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(
            TeacherRepository teacherRepository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService) {
        this.teacherRepository = teacherRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    public TokenResponse signup(SignupRequest request) {
        if (teacherRepository.existsByEmail(request.email())) {
            throw new DuplicateEmailException();
        }
        Teacher teacher = teacherRepository.save(new Teacher(
                request.email(),
                passwordEncoder.encode(request.password()),
                request.name()));
        return issueTokens(teacher);
    }

    @Transactional(readOnly = true)
    public TokenResponse login(LoginRequest request) {
        Teacher teacher = teacherRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("이메일 또는 비밀번호가 올바르지 않습니다."));
        if (!passwordEncoder.matches(request.password(), teacher.getPasswordHash())) {
            throw new BadCredentialsException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }
        return issueTokens(teacher);
    }

    @Transactional(readOnly = true)
    public TokenResponse refresh(String refreshToken) {
        Long teacherId = tokenService.validateRefreshToken(refreshToken);
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new BadCredentialsException("존재하지 않는 사용자입니다."));
        return issueTokens(teacher);
    }

    @Transactional(readOnly = true)
    public TeacherResponse me(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new BadCredentialsException("존재하지 않는 사용자입니다."));
        return TeacherResponse.from(teacher);
    }

    private TokenResponse issueTokens(Teacher teacher) {
        return new TokenResponse(
                tokenService.createAccessToken(teacher),
                tokenService.createRefreshToken(teacher),
                tokenService.accessTtlSeconds(),
                TeacherResponse.from(teacher));
    }
}
