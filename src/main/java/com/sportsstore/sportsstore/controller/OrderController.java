package com.sportsstore.sportsstore.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.sportsstore.sportsstore.model.Customer;
import com.sportsstore.sportsstore.model.Product;
import com.sportsstore.sportsstore.model.StoreOrder;
import com.sportsstore.sportsstore.model.StoreOrderItem;
import com.sportsstore.sportsstore.repository.CustomerRepository;
import com.sportsstore.sportsstore.repository.ProductRepository;
import com.sportsstore.sportsstore.repository.StoreOrderRepository;

import jakarta.servlet.http.HttpSession;

@RestController
public class OrderController {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final StoreOrderRepository orderRepository;

    public OrderController(
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            StoreOrderRepository orderRepository) {
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.orderRepository = orderRepository;
    }

    // Finaliza a compra: valida sessão, confirma stock, grava encomenda e baixa stock.
    @PostMapping("/orders")
    @Transactional
    public ResponseEntity<?> createOrder(@RequestBody CheckoutRequest request, HttpSession session) {
        Long customerId = getCustomerId(session);
        if (customerId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new ErrorResponse("O admin não pode finalizar compras."));
        }

        if (request == null || request.items() == null || request.items().isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("O carrinho está vazio."));
        }

        Map<Long, Integer> requestedItems = aggregateItems(request.items());
        if (requestedItems.isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("O carrinho tem produtos inválidos."));
        }

        Customer customer = customerRepository.findById(customerId)
                .orElse(null);

        if (customer == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<Product> products = productRepository.findAllById(requestedItems.keySet());
        if (products.size() != requestedItems.size()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("Um dos produtos já não existe."));
        }

        StoreOrder order = new StoreOrder(customer, customer.getUsername());
        double subtotal = 0;

        // Guardamos uma fotografia do preço/nome no momento da compra.
        // Assim a fatura continua correta mesmo que o produto seja editado depois.
        for (Product product : products) {
            int quantity = requestedItems.get(product.getId());
            int stock = product.getStock() == null ? 0 : product.getStock();

            if (stock < quantity) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(new ErrorResponse("Stock insuficiente para " + product.getName() + "."));
            }

            product.setStock(stock - quantity);

            double unitPrice = roundMoney(product.getPrice());
            double lineTotal = roundMoney(unitPrice * quantity);
            subtotal += lineTotal;

            order.addItem(new StoreOrderItem(
                    product.getId(),
                    product.getName(),
                    product.getCategory(),
                    unitPrice,
                    quantity,
                    lineTotal));
        }

        subtotal = roundMoney(subtotal);
        double shipping = subtotal >= 45 ? 0 : 4.9;
        double total = roundMoney(subtotal + shipping);

        order.setSubtotal(subtotal);
        order.setShipping(shipping);
        order.setTotal(total);

        StoreOrder savedOrder = orderRepository.save(order);
        productRepository.saveAll(products);

        return ResponseEntity.status(HttpStatus.CREATED).body(toOrderResponse(savedOrder));
    }

    // Histórico de compras do cliente autenticado.
    @GetMapping("/orders/my")
    @Transactional(readOnly = true)
    public ResponseEntity<List<OrderResponse>> getMyOrders(HttpSession session) {
        Long customerId = getCustomerId(session);
        if (customerId == null || isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<OrderResponse> orders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(this::toOrderResponse)
                .toList();

        return ResponseEntity.ok(orders);
    }

    // Consulta uma encomenda. O admin pode ver qualquer uma; o cliente só vê as suas.
    @GetMapping("/orders/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long id, HttpSession session) {
        Long customerId = getCustomerId(session);
        if (customerId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (isAdmin(session)) {
            return orderRepository.findById(id)
                    .map(order -> ResponseEntity.ok(toOrderResponse(order)))
                    .orElse(ResponseEntity.notFound().build());
        }

        return orderRepository.findByIdAndCustomerId(id, customerId)
                .map(order -> ResponseEntity.ok(toOrderResponse(order)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/orders/{id}/invoice")
    @Transactional(readOnly = true)
    public ResponseEntity<OrderResponse> getInvoice(@PathVariable Long id, HttpSession session) {
        return getOrder(id, session);
    }

    // Agrega dados para o painel de estatísticas do administrador.
    @GetMapping("/admin/stats")
    @Transactional(readOnly = true)
    public ResponseEntity<StatsResponse> getStats(HttpSession session) {
        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        List<StoreOrder> orders = orderRepository.findAllByOrderByCreatedAtDesc();

        double totalRevenue = roundMoney(orders.stream()
                .mapToDouble(StoreOrder::getTotal)
                .sum());

        int totalItems = orders.stream()
                .flatMap(order -> order.getItems().stream())
                .mapToInt(StoreOrderItem::getQuantity)
                .sum();

        double averageOrderValue = orders.isEmpty() ? 0 : roundMoney(totalRevenue / orders.size());

        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(today.getDayOfWeek().getValue() - 1L);
        LocalDate monthStart = today.withDayOfMonth(1);

        double revenueToday = calculateRevenueBetween(orders, today, today);
        double revenueThisWeek = calculateRevenueBetween(orders, weekStart, today);
        double revenueThisMonth = calculateRevenueBetween(orders, monthStart, today);

        List<ProductStatResponse> topProducts = buildTopProductStats(orders);
        List<ProductStatResponse> leastProducts = buildLeastProductStats(orders);
        List<CustomerStatResponse> bestCustomers = buildCustomerStats(orders);
        List<RevenueByDayResponse> revenueByDay = buildRevenueByDay(orders);

        List<OrderResponse> recentOrders = orders.stream()
                .limit(6)
                .map(this::toOrderResponse)
                .toList();

        return ResponseEntity.ok(new StatsResponse(
                orders.size(),
                totalRevenue,
                averageOrderValue,
                totalItems,
                revenueToday,
                revenueThisWeek,
                revenueThisMonth,
                topProducts,
                leastProducts,
                bestCustomers,
                revenueByDay,
                recentOrders));
    }

    // Junta linhas repetidas do carrinho para evitar comprar o mesmo produto duas vezes separadas.
    private Map<Long, Integer> aggregateItems(List<CheckoutItemRequest> items) {
        Map<Long, Integer> requestedItems = new LinkedHashMap<>();

        for (CheckoutItemRequest item : items) {
            if (item == null || item.productId() == null || item.quantity() == null || item.quantity() <= 0) {
                continue;
            }

            requestedItems.merge(item.productId(), item.quantity(), Integer::sum);
        }

        return requestedItems;
    }

    // Converte a entidade JPA para uma resposta simples em JSON.
    private OrderResponse toOrderResponse(StoreOrder order) {
        List<OrderItemResponse> items = order.getItems()
                .stream()
                .map(item -> new OrderItemResponse(
                        item.getProductId(),
                        item.getProductName(),
                        item.getCategory(),
                        item.getUnitPrice(),
                        item.getQuantity(),
                        item.getLineTotal()))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getCreatedAt(),
                order.getPaymentMethod(),
                order.getSubtotal(),
                order.getShipping(),
                order.getTotal(),
                items);
    }

    // Calcula faturação entre duas datas, inclusive.
    private double calculateRevenueBetween(List<StoreOrder> orders, LocalDate start, LocalDate end) {
        double total = orders.stream()
                .filter(order -> {
                    LocalDate orderDate = order.getCreatedAt().toLocalDate();
                    return !orderDate.isBefore(start) && !orderDate.isAfter(end);
                })
                .mapToDouble(StoreOrder::getTotal)
                .sum();

        return roundMoney(total);
    }

    // Calcula os produtos mais vendidos por quantidade.
    private List<ProductStatResponse> buildTopProductStats(List<StoreOrder> orders) {
        Map<Long, ProductStatAccumulator> stats = buildProductAccumulator(orders);

        return stats.entrySet().stream()
                .map(entry -> new ProductStatResponse(
                        entry.getKey(),
                        entry.getValue().name(),
                        entry.getValue().quantity(),
                        roundMoney(entry.getValue().revenue())))
                .sorted(Comparator.comparing(ProductStatResponse::quantitySold).reversed()
                        .thenComparing(ProductStatResponse::name, String.CASE_INSENSITIVE_ORDER))
                .limit(5)
                .toList();
    }

    // Calcula os produtos menos vendidos. Inclui produtos com 0 vendas.
    private List<ProductStatResponse> buildLeastProductStats(List<StoreOrder> orders) {
        Map<Long, ProductStatAccumulator> stats = buildProductAccumulator(orders);

        return productRepository.findAll()
                .stream()
                .map(product -> {
                    ProductStatAccumulator accumulator = stats.get(product.getId());

                    int quantitySold = accumulator == null ? 0 : accumulator.quantity();
                    double revenue = accumulator == null ? 0 : roundMoney(accumulator.revenue());

                    return new ProductStatResponse(
                            product.getId(),
                            product.getName(),
                            quantitySold,
                            revenue);
                })
                .sorted(Comparator.comparing(ProductStatResponse::quantitySold)
                        .thenComparing(ProductStatResponse::name, String.CASE_INSENSITIVE_ORDER))
                .limit(5)
                .toList();
    }

    // Acumula vendas por produto.
    private Map<Long, ProductStatAccumulator> buildProductAccumulator(List<StoreOrder> orders) {
        Map<Long, ProductStatAccumulator> stats = new LinkedHashMap<>();

        orders.stream()
                .flatMap(order -> order.getItems().stream())
                .forEach(item -> stats
                        .computeIfAbsent(item.getProductId(), id -> new ProductStatAccumulator(item.getProductName()))
                        .add(item.getQuantity(), item.getLineTotal()));

        return stats;
    }

    // Calcula os clientes com maior valor faturado.
    private List<CustomerStatResponse> buildCustomerStats(List<StoreOrder> orders) {
        Map<String, CustomerStatAccumulator> stats = new LinkedHashMap<>();

        orders.forEach(order -> stats
                .computeIfAbsent(order.getCustomerName(), name -> new CustomerStatAccumulator())
                .add(order.getTotal()));

        return stats.entrySet().stream()
                .map(entry -> new CustomerStatResponse(
                        entry.getKey(),
                        entry.getValue().orders(),
                        roundMoney(entry.getValue().revenue())))
                .sorted(Comparator.comparing(CustomerStatResponse::totalSpent).reversed())
                .limit(5)
                .toList();
    }

    // Faturação diária dos últimos dias com vendas.
    private List<RevenueByDayResponse> buildRevenueByDay(List<StoreOrder> orders) {
        Map<LocalDate, Double> revenueByDay = orders.stream()
                .collect(Collectors.groupingBy(
                        order -> order.getCreatedAt().toLocalDate(),
                        LinkedHashMap::new,
                        Collectors.summingDouble(StoreOrder::getTotal)));

        List<RevenueByDayResponse> result = new ArrayList<>();

        revenueByDay.entrySet()
                .stream()
                .sorted(Map.Entry.<LocalDate, Double>comparingByKey().reversed())
                .limit(7)
                .sorted(Map.Entry.comparingByKey())
                .forEach(entry -> result.add(new RevenueByDayResponse(
                        entry.getKey(),
                        roundMoney(entry.getValue()))));

        return result;
    }

    private Long getCustomerId(HttpSession session) {
        return (Long) session.getAttribute(AuthController.SESSION_USER_ID);
    }

    private boolean isAdmin(HttpSession session) {
        return Boolean.TRUE.equals(session.getAttribute(AuthController.SESSION_ADMIN));
    }

    // Arredonda valores monetários para duas casas decimais.
    private double roundMoney(Double value) {
        if (value == null) {
            return 0;
        }

        return Math.round(value * 100.0) / 100.0;
    }

    private static final class ProductStatAccumulator {
        private final String name;
        private int quantity;
        private double revenue;

        private ProductStatAccumulator(String name) {
            this.name = name;
        }

        private void add(int quantity, double revenue) {
            this.quantity += quantity;
            this.revenue += revenue;
        }

        private String name() {
            return name;
        }

        private int quantity() {
            return quantity;
        }

        private double revenue() {
            return revenue;
        }
    }

    private static final class CustomerStatAccumulator {
        private int orders;
        private double revenue;

        private void add(double total) {
            orders++;
            revenue += total;
        }

        private int orders() {
            return orders;
        }

        private double revenue() {
            return revenue;
        }
    }

    public record CheckoutRequest(List<CheckoutItemRequest> items) {
    }

    public record CheckoutItemRequest(Long productId, Integer quantity) {
    }

    public record OrderResponse(
            Long id,
            String customerName,
            LocalDateTime createdAt,
            String paymentMethod,
            Double subtotal,
            Double shipping,
            Double total,
            List<OrderItemResponse> items) {
    }

    public record OrderItemResponse(
            Long productId,
            String productName,
            String category,
            Double unitPrice,
            Integer quantity,
            Double lineTotal) {
    }

    public record ProductStatResponse(
            Long productId,
            String name,
            Integer quantitySold,
            Double revenue) {
    }

    public record CustomerStatResponse(
            String customerName,
            Integer orders,
            Double totalSpent) {
    }

    public record RevenueByDayResponse(
            LocalDate day,
            Double revenue) {
    }

    public record StatsResponse(
            Integer orderCount,
            Double totalRevenue,
            Double averageOrderValue,
            Integer totalItems,
            Double revenueToday,
            Double revenueThisWeek,
            Double revenueThisMonth,
            List<ProductStatResponse> topProducts,
            List<ProductStatResponse> leastProducts,
            List<CustomerStatResponse> bestCustomers,
            List<RevenueByDayResponse> revenueByDay,
            List<OrderResponse> recentOrders) {
    }

    public record ErrorResponse(String message) {
    }
}