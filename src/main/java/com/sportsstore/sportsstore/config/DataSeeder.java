package com.sportsstore.sportsstore.config;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.sportsstore.sportsstore.model.Product;
import com.sportsstore.sportsstore.repository.ProductRepository;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        // Produtos iniciais para a loja arrancar sempre com catálogo preenchido.
        List<Product> products = List.of(
                new Product("Chuteiras Strike FG Adulto", "Futebol", 49.99,
                        "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=900&q=80"),
                new Product("Bola de Futebol Pro Match", "Futebol", 24.9,
                        "https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=900&q=80"),
                new Product("Luvas Guarda-Redes Grip Control", "Futebol", 29.99,
                        "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=900&q=80"),
                new Product("Caneleiras Flex Adulto", "Futebol", 12.9,
                        "https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=900&q=80"),
                new Product("Sapatilhas RunFlow Homem", "Running", 79.99,
                        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80"),
                new Product("Casaco Corta-Vento Running", "Running", 39.99,
                        "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=900&q=80"),
                new Product("Relógio GPS Pace 2", "Running", 119.0,
                        "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=80"),
                new Product("Cinto de Hidratação Trail", "Running", 21.9,
                        "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80"),
                new Product("Halteres Ajustáveis 20 kg", "Fitness", 69.9,
                        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80"),
                new Product("Tapete de Treino Confort", "Fitness", 17.5,
                        "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80"),
                new Product("Elásticos de Resistência Pack 3", "Fitness", 14.9,
                        "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=80"),
                new Product("Banco de Musculação Dobrável", "Fitness", 89.99,
                        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80"),
                new Product("Bicicleta Urbana Motion 700", "Ciclismo", 329.0,
                        "https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=900&q=80"),
                new Product("Capacete Ciclismo AeroFit", "Ciclismo", 34.99,
                        "https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=80"),
                new Product("Luzes LED Bicicleta Pack", "Ciclismo", 18.5,
                        "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=80"),
                new Product("Bidon Isotérmico 650 ml", "Ciclismo", 9.9,
                        "https://images.unsplash.com/photo-1511994298241-608e28f14fde?auto=format&fit=crop&w=900&q=80"),
                new Product("Mochila Trekking 30L", "Outdoor", 44.9,
                        "https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=900&q=80"),
                new Product("Tenda Compacta 2 Pessoas", "Outdoor", 89.0,
                        "https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=900&q=80"),
                new Product("Bastões de Caminhada Trail", "Outdoor", 24.99,
                        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80"),
                new Product("Saco-Cama Trek Light", "Outdoor", 54.9,
                        "https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=80"),
                new Product("Bola Basquetebol Street 7", "Basquetebol", 22.5,
                        "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80"),
                new Product("Sapatilhas Court Jump", "Basquetebol", 84.99,
                        "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=900&q=80"),
                new Product("Óculos de Natação ClearFit", "Natação", 16.9,
                        "https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=900&q=80"),
                new Product("Touca Silicone Race", "Natação", 7.5,
                        "https://images.unsplash.com/photo-1519315901367-f34ff9154487?auto=format&fit=crop&w=900&q=80"),
                new Product("Raquete Padel Control 500", "Padel", 74.9,
                        "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=900&q=80"),
                new Product("Pack Bolas Padel x3", "Padel", 8.9,
                        "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=900&q=80"),
                new Product("Bloco Yoga Cortiça", "Yoga", 11.9,
                        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=80"),
                new Product("Tapete Yoga Eco Grip", "Yoga", 26.5,
                        "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=900&q=80"),
                new Product("Shaker Proteína 700 ml", "Nutrição", 6.9,
                        "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=900&q=80"),
                new Product("Pack Barras Energia Frutos", "Nutrição", 12.5,
                        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80"));

        // Atualiza produtos antigos que tenham sido criados antes do campo stock existir.
        productRepository.findAll().stream()
                .filter(product -> product.getStock() == null)
                .forEach(product -> {
                    product.setStock(defaultStockFor(product));
                    productRepository.save(product);
                });

        // Evita duplicar produtos quando a aplicação arranca várias vezes.
        products.stream()
                .filter(product -> !productRepository.existsByNameIgnoreCase(product.getName()))
                .peek(product -> product.setStock(defaultStockFor(product)))
                .forEach(productRepository::save);
    }

    // Define stock inicial diferente conforme o tipo/preço do produto.
    private int defaultStockFor(Product product) {
        if (product.getPrice() != null && product.getPrice() >= 100) {
            return 8;
        }

        return switch (product.getCategory()) {
            case "Nutrição" -> 60;
            case "Futebol", "Running", "Fitness" -> 28;
            case "Ciclismo", "Outdoor" -> 14;
            default -> 20;
        };
    }
}
