// src/main/java/com/spring1/demo11/service/FinanceService.java
package com.spring1.demo11.service;

import com.spring1.demo11.model.FinanceSubmission;
import com.spring1.demo11.repo.FinanceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FinanceService {

    private final FinanceRepository repo;

    public FinanceService(FinanceRepository repo) {
        this.repo = repo;
    }

    @Transactional
    public FinanceSubmission save(FinanceSubmission submission) {
        return repo.save(submission);
    }
}
