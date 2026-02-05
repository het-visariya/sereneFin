package com.spring1.demo11.repo;


import com.spring1.demo11.model.FinanceSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface FinanceRepository extends JpaRepository<FinanceSubmission, Long> {
}