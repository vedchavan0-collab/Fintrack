
package com.fintrack.backend.service;

import com.fintrack.backend.dto.AuthResponse;
import com.fintrack.backend.dto.LoginRequest;
import com.fintrack.backend.dto.RegisterRequest;
import com.fintrack.backend.dto.UpdateProfileRequest;
import com.fintrack.backend.dto.ChangePasswordRequest;
import com.fintrack.backend.dto.ForgotPasswordRequest;
import com.fintrack.backend.dto.VerifyOtpRequest;
import com.fintrack.backend.dto.ResetPasswordRequest;

import com.fintrack.backend.entity.User;
import com.fintrack.backend.entity.PasswordResetOtp;

import com.fintrack.backend.repository.UserRepository;
import com.fintrack.backend.repository.PasswordResetOtpRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public AuthService(
            UserRepository userRepository,
            PasswordResetOtpRepository otpRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailService = emailService;
    }

    public AuthResponse register(RegisterRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email is already registered"
            );
        }

        User user = new User(
                request.getName().trim(),
                email,
                passwordEncoder.encode(request.getPassword())
        );

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser.getEmail());

        return new AuthResponse(
                token,
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail()
        );
    }

    public AuthResponse login(LoginRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Invalid email or password"
                        )
                );

        if (!passwordEncoder.matches(
                request.getPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Invalid email or password"
            );
        }

        String token = jwtService.generateToken(user.getEmail());

        return new AuthResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }

    public AuthResponse getProfile(String authenticatedEmail) {

        String email = authenticatedEmail.trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User account not found"
                        )
                );

        return new AuthResponse(
                null,
                user.getId(),
                user.getName(),
                user.getEmail()
        );
    }

    public AuthResponse updateProfile(
            String authenticatedEmail,
            UpdateProfileRequest request) {

        String currentEmail =
                authenticatedEmail.trim().toLowerCase();

        String newEmail =
                request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(currentEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User account not found"
                        )
                );

        if (userRepository.existsByEmailAndIdNot(
                newEmail, user.getId())) {

            throw new IllegalArgumentException(
                    "This email address is already registered"
            );
        }

        user.setName(request.getName().trim());
        user.setEmail(newEmail);

        User updatedUser = userRepository.save(user);

        String newToken =
                jwtService.generateToken(updatedUser.getEmail());

        return new AuthResponse(
                newToken,
                updatedUser.getId(),
                updatedUser.getName(),
                updatedUser.getEmail()
        );
    }

    public void changePassword(
            String authenticatedEmail,
            ChangePasswordRequest request) {

        String email = authenticatedEmail.trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User account not found"
                        )
                );

        if (!passwordEncoder.matches(
                request.getCurrentPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "New password must be different from current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);
    }

    // Request password reset OTP
    public void requestPasswordReset(ForgotPasswordRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(email)
                .orElse(null);

        // Same outward response for registered and unregistered emails.
        if (user == null) {
            return;
        }

        PasswordResetOtp existing =
                otpRepository.findByEmail(email).orElse(null);

        Instant now = Instant.now();

        if (existing != null &&
                existing.getCreatedAt() != null &&
                existing.getCreatedAt().isAfter(
                        now.minusSeconds(60))) {

            throw new IllegalArgumentException(
                    "Please wait 60 seconds before requesting another OTP"
            );
        }

        String otp = String.format(
                "%06d",
                secureRandom.nextInt(1_000_000)
        );

        // Reuse the existing document when one is already present.
        // Creating a new document for the same email can violate the
        // unique index on PasswordResetOtp.email.
        PasswordResetOtp resetOtp =
                existing != null ? existing : new PasswordResetOtp();

        resetOtp.setEmail(email);
        resetOtp.setOtpHash(passwordEncoder.encode(otp));
        resetOtp.setExpiresAt(now.plus(5, ChronoUnit.MINUTES));
        resetOtp.setCreatedAt(now);
        resetOtp.setAttempts(0);

        otpRepository.save(resetOtp);

        try {
    emailService.sendPasswordResetOtp(email, otp);

} catch (Exception exception) {

    exception.printStackTrace();

    otpRepository.deleteByEmail(email);

    throw new IllegalStateException(
            "Unable to send OTP email. Please try again later.",
            exception
    );
}    
}

    // Verify password reset OTP
    public void verifyPasswordResetOtp(VerifyOtpRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        PasswordResetOtp resetOtp =
                otpRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid or expired OTP"
                                )
                        );

        if (resetOtp.getExpiresAt() == null ||
                !resetOtp.getExpiresAt().isAfter(Instant.now())) {

            otpRepository.deleteByEmail(email);

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP."
            );
        }

        if (resetOtp.getAttempts() >= 5) {
            otpRepository.deleteByEmail(email);

            throw new IllegalArgumentException(
                    "Too many incorrect attempts. Please request a new OTP."
            );
        }

        if (!passwordEncoder.matches(
                request.getOtp(),
                resetOtp.getOtpHash())) {

            resetOtp.setAttempts(resetOtp.getAttempts() + 1);
            otpRepository.save(resetOtp);

            throw new IllegalArgumentException(
                    "Incorrect OTP"
            );
        }
    }

    // Reset password using OTP
    public void resetPassword(ResetPasswordRequest request) {

        String email = request.getEmail().trim().toLowerCase();

        PasswordResetOtp resetOtp =
                otpRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new IllegalArgumentException(
                                        "Invalid or expired OTP"
                                )
                        );

        if (resetOtp.getExpiresAt() == null ||
                !resetOtp.getExpiresAt().isAfter(Instant.now())) {

            otpRepository.deleteByEmail(email);

            throw new IllegalArgumentException(
                    "OTP has expired. Please request a new OTP."
            );
        }

        if (resetOtp.getAttempts() >= 5) {
            otpRepository.deleteByEmail(email);

            throw new IllegalArgumentException(
                    "Too many incorrect attempts. Please request a new OTP."
            );
        }

        if (!passwordEncoder.matches(
                request.getOtp(),
                resetOtp.getOtpHash())) {

            resetOtp.setAttempts(resetOtp.getAttempts() + 1);
            otpRepository.save(resetOtp);

            throw new IllegalArgumentException(
                    "Incorrect OTP"
            );
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User account not found"
                        )
                );

        if (passwordEncoder.matches(
                request.getNewPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "New password must be different from current password"
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.getNewPassword())
        );

        userRepository.save(user);

        otpRepository.deleteByEmail(email);
    }
}
