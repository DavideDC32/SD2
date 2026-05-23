CREATE DATABASE IF NOT EXISTS sportsstore
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- Utilizador usado pela aplicação Spring Boot
CREATE USER IF NOT EXISTS 'sportsuser'@'localhost' IDENTIFIED BY 'sportspass';
ALTER USER 'sportsuser'@'localhost' IDENTIFIED BY 'sportspass';
GRANT ALL PRIVILEGES ON sportsstore.* TO 'sportsuser'@'localhost';
FLUSH PRIVILEGES;

USE sportsstore;

SET NAMES utf8mb4;

-- =========================================================
-- Tabela de clientes
-- =========================================================
CREATE TABLE IF NOT EXISTS customers (
    id BIGINT NOT NULL AUTO_INCREMENT,
    username VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    admin BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (id),
    UNIQUE KEY uk_customers_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- Tabela de produtos
-- =========================================================
CREATE TABLE IF NOT EXISTS product (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    price DOUBLE NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_product_name (name),
    KEY idx_product_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- Tabela de encomendas/vendas
-- =========================================================
CREATE TABLE IF NOT EXISTS store_orders (
    id BIGINT NOT NULL AUTO_INCREMENT,
    customer_id BIGINT NULL,
    customer_name VARCHAR(255) NULL,
    created_at DATETIME(6) NULL,
    payment_method VARCHAR(255) DEFAULT 'Pagamento no momento da entrega',
    subtotal DOUBLE NULL,
    shipping DOUBLE NULL,
    total DOUBLE NULL,
    PRIMARY KEY (id),
    KEY idx_store_orders_customer_id (customer_id),
    KEY idx_store_orders_created_at (created_at),
    CONSTRAINT fk_store_orders_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers (id)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- Tabela dos itens de cada encomenda
-- Guarda uma cópia dos dados do produto no momento da compra.
-- Assim, a fatura continua correta mesmo que o produto seja editado depois.
-- =========================================================
CREATE TABLE IF NOT EXISTS store_order_item (
    id BIGINT NOT NULL AUTO_INCREMENT,
    order_id BIGINT NULL,
    product_id BIGINT NULL,
    product_name VARCHAR(255) NULL,
    category VARCHAR(255) NULL,
    unit_price DOUBLE NULL,
    quantity INT NULL,
    line_total DOUBLE NULL,
    PRIMARY KEY (id),
    KEY idx_store_order_item_order_id (order_id),
    KEY idx_store_order_item_product_id (product_id),
    CONSTRAINT fk_store_order_item_order
        FOREIGN KEY (order_id)
        REFERENCES store_orders (id)
        ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =========================================================
-- Utilizadores iniciais
-- Passwords geradas com SHA-256 no formato:
-- LOWER(username) + ':' + password
-- =========================================================
INSERT INTO customers (username, password_hash, admin)
VALUES ('admin', SHA2(CONCAT(LOWER('admin'), ':', 'admin'), 256), b'1')
ON DUPLICATE KEY UPDATE username = username;

INSERT INTO customers (username, password_hash, admin)
VALUES ('cliente', SHA2(CONCAT(LOWER('cliente'), ':', '1234'), 256), b'0')
ON DUPLICATE KEY UPDATE username = username;

-- Credenciais de teste:
-- Admin:   admin / admin
-- Cliente: cliente / 1234

-- =========================================================
-- Produtos iniciais
-- Os INSERTs abaixo evitam duplicados pelo nome do produto.
-- =========================================================
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Chuteiras Strike FG Adulto', 'Futebol', 49.99, 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Chuteiras Strike FG Adulto')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Bola de Futebol Pro Match', 'Futebol', 24.90, 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Bola de Futebol Pro Match')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Luvas Guarda-Redes Grip Control', 'Futebol', 29.99, 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Luvas Guarda-Redes Grip Control')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Caneleiras Flex Adulto', 'Futebol', 12.90, 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Caneleiras Flex Adulto')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Sapatilhas RunFlow Homem', 'Running', 79.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Sapatilhas RunFlow Homem')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Casaco Corta-Vento Running', 'Running', 39.99, 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Casaco Corta-Vento Running')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Relógio GPS Pace 2', 'Running', 119.00, 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80', 8
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Relógio GPS Pace 2')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Cinto de Hidratação Trail', 'Running', 21.90, 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Cinto de Hidratação Trail')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Halteres Ajustáveis 20 kg', 'Fitness', 69.90, 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Halteres Ajustáveis 20 kg')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Tapete de Treino Confort', 'Fitness', 17.50, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Tapete de Treino Confort')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Elásticos de Resistência Pack 3', 'Fitness', 14.90, 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Elásticos de Resistência Pack 3')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Banco de Musculação Dobrável', 'Fitness', 89.99, 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80', 28
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Banco de Musculação Dobrável')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Bicicleta Urbana Motion 700', 'Ciclismo', 329.00, 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80', 8
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Bicicleta Urbana Motion 700')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Capacete Ciclismo AeroFit', 'Ciclismo', 34.99, 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Capacete Ciclismo AeroFit')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Luzes LED Bicicleta Pack', 'Ciclismo', 18.50, 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Luzes LED Bicicleta Pack')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Bidon Isotérmico 650 ml', 'Ciclismo', 9.90, 'https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Bidon Isotérmico 650 ml')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Mochila Trekking 30L', 'Outdoor', 44.90, 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Mochila Trekking 30L')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Tenda Compacta 2 Pessoas', 'Outdoor', 89.00, 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Tenda Compacta 2 Pessoas')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Bastões de Caminhada Trail', 'Outdoor', 24.99, 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Bastões de Caminhada Trail')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Saco-Cama Trek Light', 'Outdoor', 54.90, 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=80', 14
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Saco-Cama Trek Light')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Bola Basquetebol Street 7', 'Basquetebol', 22.50, 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Bola Basquetebol Street 7')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Sapatilhas Court Jump', 'Basquetebol', 84.99, 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Sapatilhas Court Jump')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Óculos de Natação ClearFit', 'Natação', 16.90, 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Óculos de Natação ClearFit')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Touca Silicone Race', 'Natação', 7.50, 'https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Touca Silicone Race')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Raquete Padel Control 500', 'Padel', 74.90, 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Raquete Padel Control 500')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Pack Bolas Padel x3', 'Padel', 8.90, 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Pack Bolas Padel x3')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Bloco Yoga Cortiça', 'Yoga', 11.90, 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Bloco Yoga Cortiça')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Tapete Yoga Eco Grip', 'Yoga', 26.50, 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=900&q=80', 20
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Tapete Yoga Eco Grip')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Shaker Proteína 700 ml', 'Nutrição', 6.90, 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=900&q=80', 60
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Shaker Proteína 700 ml')
);
INSERT INTO product (name, category, price, image_url, stock)
SELECT 'Pack Barras Energia Frutos', 'Nutrição', 12.50, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80', 60
WHERE NOT EXISTS (
    SELECT 1 FROM product WHERE LOWER(name) = LOWER('Pack Barras Energia Frutos')
);
