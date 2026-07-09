package com.tutoring.auth;

import com.tutoring.auth.dto.AuthDtos.LoginRequest;
import com.tutoring.auth.dto.AuthDtos.RefreshRequest;
import com.tutoring.auth.dto.AuthDtos.SignupRequest;
import com.tutoring.auth.dto.AuthDtos.StudentLoginRequest;
import com.tutoring.auth.dto.AuthDtos.StudentTokenResponse;
import com.tutoring.auth.dto.AuthDtos.TeacherResponse;
import com.tutoring.auth.dto.AuthDtos.TokenResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public TokenResponse signup(@Valid @RequestBody SignupRequest request) {
        return authService.signup(request);
    }

    @PostMapping("/login")
    public TokenResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/student-login")
    public StudentTokenResponse studentLogin(@Valid @RequestBody StudentLoginRequest request) {
        return authService.studentLogin(request);
    }

    @PostMapping("/refresh")
    public Object refresh(@Valid @RequestBody RefreshRequest request) {
        return authService.refresh(request.refreshToken());
    }

    @GetMapping("/me")
    public TeacherResponse me(@AuthenticationPrincipal Jwt jwt) {
        return authService.me(Long.parseLong(jwt.getSubject()));
    }
}
