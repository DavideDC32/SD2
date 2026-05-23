package com.sportsstore.sportsstore.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sportsstore.sportsstore.model.StoreOrder;

public interface StoreOrderRepository extends JpaRepository<StoreOrder, Long> {

    // EntityGraph carrega itens e cliente na mesma consulta lógica, evitando lazy loading no controller.
    @EntityGraph(attributePaths = {"items", "customer"})
    @Query("select distinct o from StoreOrder o order by o.createdAt desc")
    List<StoreOrder> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"items", "customer"})
    @Query("select distinct o from StoreOrder o where o.customer.id = :customerId order by o.createdAt desc")
    List<StoreOrder> findByCustomerIdOrderByCreatedAtDesc(@Param("customerId") Long customerId);

    @EntityGraph(attributePaths = {"items", "customer"})
    Optional<StoreOrder> findByIdAndCustomerId(Long id, Long customerId);
}
