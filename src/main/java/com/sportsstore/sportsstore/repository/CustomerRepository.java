package com.sportsstore.sportsstore.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sportsstore.sportsstore.model.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByUsernameIgnoreCase(String username);

    boolean existsByUsernameIgnoreCase(String username);
}
