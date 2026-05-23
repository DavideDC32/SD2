package com.sportsstore.sportsstore.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.sportsstore.sportsstore.model.Customer;
import com.sportsstore.sportsstore.repository.CustomerRepository;
import com.sportsstore.sportsstore.security.PasswordHasher;

import jakarta.servlet.http.HttpSession;

@RestController
public class AuthController {

    // Chaves usadas para guardar a identidade do utilizador na sessão HTTP.
    public static final String SESSION_USER_ID = "userId";
    public static final String SESSION_USERNAME = "username";
    public static final String SESSION_ADMIN = "admin";

    private final CustomerRepository customerRepository;

    public AuthController(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Cria uma conta de cliente normal e inicia logo a sessão.
    @PostMapping("/auth/register")
    public ResponseEntity<SessionResponse> register(@RequestBody AuthRequest request, HttpSession session) {
        // O nome "admin" fica reservado para o acesso administrativo especial.
        if (!isValid(request) || "admin".equalsIgnoreCase(request.username())) {
            return ResponseEntity.badRequest().build();
        }

        String username = request.username().trim();
        if (customerRepository.existsByUsernameIgnoreCase(username)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        Customer customer = customerRepository.save(new Customer(
                username,
                PasswordHasher.hash(username, request.password()),
                false));

        setSession(session, customer.getId(), customer.getUsername(), false);
        return ResponseEntity.status(HttpStatus.CREATED).body(new SessionResponse(customer.getUsername(), false));
    }

    // Autentica clientes guardados na BD ou o admin fixo admin/admin.
    @PostMapping("/auth/login")
    public ResponseEntity<SessionResponse> login(@RequestBody AuthRequest request, HttpSession session) {
        if (!isValid(request)) {
            return ResponseEntity.badRequest().build();
        }

        String username = request.username().trim();
        // Atalho pedido para a cadeira: entrar como administrador com admin/admin.
        if ("admin".equalsIgnoreCase(username) && "admin".equals(request.password())) {
            setSession(session, 0L, "admin", true);
            return ResponseEntity.ok(new SessionResponse("admin", true));
        }

        return customerRepository.findByUsernameIgnoreCase(username)
                .filter(customer -> customer.getPasswordHash().equals(PasswordHasher.hash(customer.getUsername(), request.password())))
                .map(customer -> {
                    setSession(session, customer.getId(), customer.getUsername(), customer.isAdmin());
                    return ResponseEntity.ok(new SessionResponse(customer.getUsername(), customer.isAdmin()));
                })
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    // Termina a sessão atual no servidor.
    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.noContent().build();
    }

    // Permite ao frontend confirmar se existe sessão ativa e qual é o perfil.
    @GetMapping("/auth/me")
    public ResponseEntity<SessionResponse> me(HttpSession session) {
        String username = (String) session.getAttribute(SESSION_USERNAME);
        Boolean admin = (Boolean) session.getAttribute(SESSION_ADMIN);

        if (username == null || admin == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.ok(new SessionResponse(username, admin));
    }

    // Centraliza a escrita da sessão para login e registo.
    private void setSession(HttpSession session, Long userId, String username, boolean admin) {
        session.setAttribute(SESSION_USER_ID, userId);
        session.setAttribute(SESSION_USERNAME, username);
        session.setAttribute(SESSION_ADMIN, admin);
    }

    private boolean isValid(AuthRequest request) {
        return request != null
                && hasText(request.username())
                && hasText(request.password());
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    public record AuthRequest(String username, String password) {
    }

    public record SessionResponse(String username, boolean admin) {
    }
}
