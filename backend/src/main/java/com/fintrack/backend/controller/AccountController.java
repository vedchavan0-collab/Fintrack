
package com.fintrack.backend.controller;

import com.fintrack.backend.entity.Account;
import com.fintrack.backend.entity.User;
import com.fintrack.backend.repository.UserRepository;
import com.fintrack.backend.service.AccountService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;
    private final UserRepository userRepository;

    public AccountController(
            AccountService accountService,
            UserRepository userRepository) {
        this.accountService = accountService;
        this.userRepository = userRepository;
    }

    private Optional<String> getUserId(Authentication authentication) {

        if (authentication == null) {
            return Optional.empty();
        }

        return userRepository.findByEmail(
                authentication.getName().trim().toLowerCase()
        ).map(User::getId);
    }

    // Add account
    @PostMapping
    public ResponseEntity<?> addAccount(
            @Valid @RequestBody Account account,
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        Account savedAccount =
                accountService.addAccount(account, userId.get());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedAccount);
    }

    // Get logged-in user's accounts
    @GetMapping
    public ResponseEntity<?> getAllAccounts(
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        List<Account> accounts =
                accountService.getAllAccounts(userId.get());

        return ResponseEntity.ok(accounts);
    }

    // Delete account
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAccount(
            @PathVariable String id,
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        boolean deleted =
                accountService.deleteAccount(id, userId.get());

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
