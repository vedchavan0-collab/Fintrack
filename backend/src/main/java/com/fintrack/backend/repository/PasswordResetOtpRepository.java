
package com.fintrack.backend.repository;

import com.fintrack.backend.entity.PasswordResetOtp;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface PasswordResetOtpRepository
        extends MongoRepository<PasswordResetOtp, String> {

    Optional<PasswordResetOtp> findByEmail(String email);

    void deleteByEmail(String email);
}
