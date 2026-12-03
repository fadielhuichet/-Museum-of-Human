package com.nuitinfo.humanity2046.controller;

import com.nuitinfo.humanity2046.domain.UserAccount;
import com.nuitinfo.humanity2046.dto.ApiDtos.AuthResponse;
import com.nuitinfo.humanity2046.dto.ApiDtos.LoginRequest;
import com.nuitinfo.humanity2046.dto.ApiDtos.RegisterRequest;
import com.nuitinfo.humanity2046.dto.ApiDtos.UserSummary;
import com.nuitinfo.humanity2046.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        return authService.register(req);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @GetMapping("/me")
    public UserSummary me(@AuthenticationPrincipal UserAccount user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        return authService.toSummary(user);
    }
}
