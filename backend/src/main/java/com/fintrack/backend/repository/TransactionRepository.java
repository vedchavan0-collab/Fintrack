
package com.fintrack.backend.repository;

import com.fintrack.backend.entity.Transaction;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository
        extends MongoRepository<Transaction, String> {

    // Find all transactions belonging to a user
    List<Transaction> findByUserId(String userId);

    // Find a particular transaction belonging to a user
    Optional<Transaction> findByIdAndUserId(String id, String userId);
}
