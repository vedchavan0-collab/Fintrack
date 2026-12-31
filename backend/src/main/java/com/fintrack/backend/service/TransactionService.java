
package com.fintrack.backend.service;

import com.fintrack.backend.entity.Transaction;
import com.fintrack.backend.repository.TransactionRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    // Add transaction for a specific user
    public Transaction addTransaction(Transaction transaction, String userId) {
        transaction.setId(null);
        transaction.setUserId(userId);

        return transactionRepository.save(transaction);
    }

    // Get only the logged-in user's transactions
    public List<Transaction> getAllTransactions(String userId) {
        return transactionRepository.findByUserId(userId);
    }

    // Get a transaction only if it belongs to the user
    public Optional<Transaction> getTransactionById(
            String id, String userId) {

        return transactionRepository.findByIdAndUserId(id, userId);
    }

    // Update only the user's own transaction
    public Optional<Transaction> updateTransaction(
            String id, Transaction updated, String userId) {

        return transactionRepository.findByIdAndUserId(id, userId)
                .map(existing -> {
                    existing.setTitle(updated.getTitle());
                    existing.setAmount(updated.getAmount());
                    existing.setType(updated.getType());
                    existing.setCategory(updated.getCategory());
                    existing.setDate(updated.getDate());
                    existing.setNotes(updated.getNotes());

                    return transactionRepository.save(existing);
                });
    }

    // Delete only the user's own transaction
    public boolean deleteTransaction(String id, String userId) {

        return transactionRepository.findByIdAndUserId(id, userId)
                .map(transaction -> {
                    transactionRepository.delete(transaction);
                    return true;
                })
                .orElse(false);
    }
}
