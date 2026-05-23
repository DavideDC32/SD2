package com.sportsstore.sportsstore.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sportsstore.sportsstore.model.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByNameContainingIgnoreCase(String name);

    List<Product> findByCategoryIgnoreCase(String category);

    boolean existsByNameIgnoreCase(String name);
}
