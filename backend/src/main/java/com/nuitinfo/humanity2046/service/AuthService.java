package com.nuitinfo.humanity2046.service;

import com.nuitinfo.humanity2046.config.JwtService;
import com.nuitinfo.humanity2046.domain.Role;
import com.nuitinfo.humanity2046.domain.UserAccount;
import com.nuitinfo.humanity2046.dto.ApiDtos.AuthResponse;
import com.nuitinfo.humanity2046.dto.ApiDtos.LoginRequest;
import com.nuitinfo.humanity2046.dto.ApiDtos.RegisterRequest;
import com.nuitinfo.humanity2046.dto.ApiDtos.UserSummary;
import com.nuitinfo.humanity2046.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserAccountRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
        UserAccountRepository userRepo,
        PasswordEncoder passwordEncoder,
        JwtService jwtService
    ) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest req) {
        if (userRepo.existsByEmailIgnoreCase(req.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }
        UserAccount user = new UserAccount();
        user.setEmail(req.email().trim().toLowerCase());
        user.setDisplayName(req.displayName().trim());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.VISITOR);
        userRepo.save(user);

        String token = jwtService.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        return new AuthResponse(token, toSummary(user));
    }

    public AuthResponse login(LoginRequest req) {
        UserAccount user = userRepo.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name(), user.getId());
        return new AuthResponse(token, toSummary(user));
    }

    public UserSummary toSummary(UserAccount user) {
        return new UserSummary(
            user.getId(),
            user.getEmail(),
            user.getDisplayName(),
            user.getRole(),
            user.getCreatedAt()
        );
    }
}
