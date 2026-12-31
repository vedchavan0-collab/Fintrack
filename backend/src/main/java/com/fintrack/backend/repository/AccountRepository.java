
package com.fintrack.backend.repository;

import com.fintrack.backend.entity.Account;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface AccountRepository extends MongoRepository<Account, String> {

    List<Account> findByUserId(String userId);

    void deleteByIdAndUserId(String id, String userId);
}
