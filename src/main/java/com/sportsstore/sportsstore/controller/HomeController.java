package com.sportsstore.sportsstore.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sportsstore.sportsstore.model.Product;
import com.sportsstore.sportsstore.repository.ProductRepository;

import jakarta.servlet.http.HttpSession;

import java.util.List;

@RestController
public class HomeController {

    @Autowired
    private ProductRepository productRepository;

    // Lista todos os produtos visíveis no catálogo.
    @GetMapping("/products")
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Devolve os dados usados na página de detalhe do produto.
    @GetMapping("/products/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Cria produtos apenas quando a sessão pertence ao admin.
    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@RequestBody Product product, HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        if (!isValidProduct(product)) {
            return ResponseEntity.badRequest().build();
        }

        product.setId(null);
        normalizeProduct(product);
        return ResponseEntity.status(HttpStatus.CREATED).body(productRepository.save(product));
    }

    // Atualiza os dados principais de um produto existente.
    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product, HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        if (!isValidProduct(product)) {
            return ResponseEntity.badRequest().build();
        }

        return productRepository.findById(id)
                .map(existingProduct -> {
                    existingProduct.setName(product.getName());
                    existingProduct.setCategory(product.getCategory());
                    existingProduct.setPrice(product.getPrice());
                    existingProduct.setImageUrl(product.getImageUrl());
                    existingProduct.setStock(product.getStock());
                    normalizeProduct(existingProduct);
                    return ResponseEntity.ok(productRepository.save(existingProduct));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Atualiza apenas o stock, útil para gestão rápida no backoffice.
    @PatchMapping("/products/{id}/stock")
    public ResponseEntity<Product> updateProductStock(@PathVariable Long id, @RequestParam Integer stock, HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        if (stock == null || stock < 0) {
            return ResponseEntity.badRequest().build();
        }

        return productRepository.findById(id)
                .map(product -> {
                    product.setStock(stock);
                    return ResponseEntity.ok(productRepository.save(product));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // Remove produtos do catálogo, protegido para evitar alterações por clientes.
    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id, HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        if (!productRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        productRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Pesquisa textual por nome.
    @GetMapping("/search")
    public List<Product> searchProducts(@RequestParam String query) {
        return productRepository.findByNameContainingIgnoreCase(query);
    }

    // Filtro por categoria/modalidade.
    @GetMapping("/filter")
    public List<Product> filterByCategory(@RequestParam String category) {
        return productRepository.findByCategoryIgnoreCase(category);
    }

    // Validação mínima para impedir produtos incompletos ou stock/preço inválidos.
    private boolean isValidProduct(Product product) {
        return product != null
                && hasText(product.getName())
                && hasText(product.getCategory())
                && hasText(product.getImageUrl())
                && product.getPrice() != null
                && product.getPrice() >= 0
                && product.getStock() != null
                && product.getStock() >= 0;
    }

    // Remove espaços extra antes de guardar dados recebidos do frontend.
    private void normalizeProduct(Product product) {
        product.setName(product.getName().trim());
        product.setCategory(product.getCategory().trim());
        product.setImageUrl(product.getImageUrl().trim());
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    // A permissão de administração é determinada pela sessão criada no login.
    private boolean isAdmin(HttpSession session) {
        return Boolean.TRUE.equals(session.getAttribute(AuthController.SESSION_ADMIN));
    }
}
