
package com.fintrack.backend.service;

import com.fintrack.backend.entity.Account;
import com.fintrack.backend.repository.AccountRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AccountService {

    private final AccountRepository accountRepository;

    public AccountService(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    // Add a new account
    public Account addAccount(Account account, String userId) {
        account.setId(null);
        account.setUserId(userId);

        return accountRepository.save(account);
    }

    // Get accounts belonging to a particular user
    public List<Account> getAllAccounts(String userId) {
        return accountRepository.findByUserId(userId);
    }

    // Delete an account belonging to a particular user
    public boolean deleteAccount(String id, String userId) {
        Optional<Account> account =
                accountRepository.findById(id);

        if (account.isEmpty()) {
            return false;
        }

        if (!account.get().getUserId().equals(userId)) {
            return false;
        }

        accountRepository.delete(account.get());

        return true;
    }
}
