
package com.fintrack.backend.controller;

import com.fintrack.backend.entity.Transaction;
import com.fintrack.backend.entity.User;
import com.fintrack.backend.repository.UserRepository;
import com.fintrack.backend.service.TransactionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;
    private final UserRepository userRepository;

    public TransactionController(
            TransactionService transactionService,
            UserRepository userRepository) {

        this.transactionService = transactionService;
        this.userRepository = userRepository;
    }

    // Get the logged-in user's database ID
    private Optional<String> getUserId(Authentication authentication) {

        if (authentication == null) {
            return Optional.empty();
        }

        return userRepository.findByEmail(
                authentication.getName().trim().toLowerCase()
        ).map(User::getId);
    }

    // Add transaction
    @PostMapping
    public ResponseEntity<?> addTransaction(
            @Valid @RequestBody Transaction transaction,
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        Transaction savedTransaction =
                transactionService.addTransaction(
                        transaction, userId.get()
                );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(savedTransaction);
    }

    // Get only the logged-in user's transactions
    @GetMapping
    public ResponseEntity<?> getAllTransactions(
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        List<Transaction> transactions =
                transactionService.getAllTransactions(userId.get());

        return ResponseEntity.ok(transactions);
    }

    // Get transaction by ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getTransactionById(
            @PathVariable String id,
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        return transactionService.getTransactionById(id, userId.get())
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Update transaction
    @PutMapping("/{id}")
    public ResponseEntity<?> updateTransaction(
            @PathVariable String id,
            @Valid @RequestBody Transaction transaction,
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        return transactionService.updateTransaction(
                id, transaction, userId.get()
        )
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Delete transaction
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTransaction(
            @PathVariable String id,
            Authentication authentication) {

        Optional<String> userId = getUserId(authentication);

        if (userId.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Authenticated user not found.");
        }

        boolean deleted = transactionService.deleteTransaction(
                id, userId.get()
        );

        if (!deleted) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.noContent().build();
    }
}
