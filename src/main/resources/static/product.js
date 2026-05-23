const params = new URLSearchParams(window.location.search);
const productId = Number(params.get("id"));

const productError = document.querySelector("#productError");
const productDetail = document.querySelector("#productDetail");
const navProductName = document.querySelector("#navProductName");
const productImage = document.querySelector("#productImage");
const productCategory = document.querySelector("#productCategory");
const productCategoryLabel = document.querySelector("#productCategoryLabel");
const productName = document.querySelector("#productName");
const productDescription = document.querySelector("#productDescription");
const productRating = document.querySelector("#productRating");
const productPrice = document.querySelector("#productPrice");
const shippingMessage = document.querySelector("#shippingMessage");
const featureList = document.querySelector("#featureList");
const specList = document.querySelector("#specList");
const relatedProducts = document.querySelector("#relatedProducts");
const addToCartButton = document.querySelector("#addToCartButton");
const decreaseQuantity = document.querySelector("#decreaseQuantity");
const increaseQuantity = document.querySelector("#increaseQuantity");
const quantityElement = document.querySelector("#quantity");
const cartCount = document.querySelector("#cartCount");

let product = null;
let products = [];
let quantity = 1;

const formatter = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
});

// Conteúdo comercial extra por categoria, usado na página de detalhe.
const categoryDetails = {
    Futebol: {
        description: "Equipamento pensado para treinos intensos, jogos ao fim de semana e prática regular em relva ou piso sintético.",
        features: ["Boa aderência durante mudanças de direção", "Material resistente ao uso frequente", "Indicado para jogadores recreativos e regulares"],
        specs: {
            "Modalidade": "Futebol",
            "Nível": "Intermédio",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Running: {
        description: "Produto leve e versátil para corrida, caminhada rápida e treinos urbanos com foco em conforto.",
        features: ["Construção leve para reduzir fadiga", "Respirabilidade adequada a treinos longos", "Boa opção para estrada e parque"],
        specs: {
            "Modalidade": "Running",
            "Nível": "Regular",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Fitness: {
        description: "Material funcional para treinar em casa ou no ginásio, com utilização simples e boa relação preço/benefício.",
        features: ["Adequado para treino de força e mobilidade", "Fácil de transportar e arrumar", "Compatível com rotinas de treino variadas"],
        specs: {
            "Modalidade": "Fitness",
            "Nível": "Todos os níveis",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Ciclismo: {
        description: "Equipamento orientado para deslocações, lazer e prática desportiva, com atenção à segurança e durabilidade.",
        features: ["Preparado para utilização regular", "Conforto em percursos urbanos e recreativos", "Componentes fáceis de manter"],
        specs: {
            "Modalidade": "Ciclismo",
            "Nível": "Recreativo",
            "Entrega": "2 a 4 dias",
            "Garantia": "2 anos"
        }
    },
    Outdoor: {
        description: "Produto pensado para caminhadas, campismo e atividades ao ar livre, com foco em autonomia e resistência.",
        features: ["Boa resistência para utilização exterior", "Design prático para transportar", "Indicado para escapadinhas e aventura leve"],
        specs: {
            "Modalidade": "Outdoor",
            "Nível": "Exploração",
            "Entrega": "24h a 72h",
            "Garantia": "2 anos"
        }
    },
    Basquetebol: {
        description: "Equipamento preparado para treino em campo interior ou exterior, com foco em controlo, tração e ritmo de jogo.",
        features: ["Boa resposta em movimentos rápidos", "Indicado para jogo recreativo e treino regular", "Material resistente ao contacto com o piso"],
        specs: {
            "Modalidade": "Basquetebol",
            "Nível": "Intermédio",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Natação: {
        description: "Material simples e confortável para piscina, aulas, treino técnico e prática regular.",
        features: ["Ajuste confortável durante o treino", "Material resistente ao cloro", "Fácil de transportar no saco de desporto"],
        specs: {
            "Modalidade": "Natação",
            "Nível": "Todos os níveis",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Padel: {
        description: "Produtos para jogo rápido e social, pensados para controlo, conforto e evolução técnica.",
        features: ["Boa opção para jogadores em evolução", "Adequado para treino e jogos informais", "Construção equilibrada para controlo"],
        specs: {
            "Modalidade": "Padel",
            "Nível": "Regular",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Yoga: {
        description: "Equipamento confortável para mobilidade, alongamento, pilates e sessões de recuperação.",
        features: ["Superfície estável e confortável", "Fácil de limpar e guardar", "Indicado para treino em casa ou estúdio"],
        specs: {
            "Modalidade": "Yoga",
            "Nível": "Todos os níveis",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    },
    Nutrição: {
        description: "Apoio prático para hidratação, energia e recuperação antes ou depois do treino.",
        features: ["Fácil de levar no saco de treino", "Pensado para rotinas desportivas", "Útil em treinos longos ou dias ativos"],
        specs: {
            "Modalidade": "Nutrição",
            "Nível": "Uso diário",
            "Entrega": "24h a 48h",
            "Garantia": "2 anos"
        }
    }
};

function getCart() {
    return JSON.parse(localStorage.getItem("sportsstore-cart") || "[]");
}

function setCart(cart) {
    localStorage.setItem("sportsstore-cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const count = getCart().reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = count;
}

async function requireSession() {
    const response = await fetch("/auth/me");
    if (!response.ok) {
        window.location.href = "/";
        return false;
    }

    return true;
}

// Adiciona a quantidade escolhida ao carrinho local, respeitando o stock.
function addToCart() {
    if (!product) {
        return;
    }

    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    const stock = product.stock ?? 0;
    const currentQuantity = existing ? existing.quantity : 0;

    if (currentQuantity + quantity > stock) {
        alert("Não há stock suficiente para essa quantidade.");
        return;
    }

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ ...product, quantity });
    }

    setCart(cart);
}

// Mantém a quantidade dentro dos limites permitidos.
function setQuantity(nextQuantity) {
    const stock = product ? product.stock ?? 1 : 1;
    quantity = Math.min(stock, Math.max(1, nextQuantity));
    quantityElement.textContent = quantity;
}

// Preenche a página de detalhe com dados vindos da API e texto da categoria.
function renderDetails() {
    const details = categoryDetails[product.category] || categoryDetails.Fitness;
    const rating = `4.${(product.id % 6) + 2}`;
    const stock = product.stock ?? 0;

    document.title = `${product.name} · Sports Store`;
    navProductName.textContent = product.name;
    productImage.src = product.imageUrl;
    productImage.alt = product.name;
    productCategory.textContent = product.category;
    productCategoryLabel.textContent = product.category;
    productName.textContent = product.name;
    productDescription.textContent = details.description;
    productRating.textContent = `★★★★★ ${rating} / 5`;
    productPrice.textContent = formatter.format(product.price);
    shippingMessage.textContent = stock === 0
        ? "Sem stock neste momento"
        : `${stock} unidades disponíveis · ${product.price >= 45 ? "Envio grátis disponível" : "Envio grátis a partir de 45 €"}`;
    addToCartButton.disabled = stock === 0;
    addToCartButton.textContent = stock === 0 ? "Indisponível" : "Adicionar ao carrinho";
    if (stock === 0) {
        quantity = 0;
        quantityElement.textContent = quantity;
    }

    featureList.innerHTML = details.features
        .map((feature) => `<li>${feature}</li>`)
        .join("");

    specList.innerHTML = Object.entries(details.specs)
        .map(([key, value]) => `<div><dt>${key}</dt><dd>${value}</dd></div>`)
        .join("");
}

// Sugere outros produtos da mesma categoria.
function renderRelated() {
    const related = products
        .filter((item) => item.category === product.category && item.id !== product.id)
        .slice(0, 3);

    relatedProducts.innerHTML = related
        .map((item) => `
            <article class="product-card" data-view="${item.id}" tabindex="0" aria-label="Ver detalhes de ${item.name}">
                <div class="product-media">
                    <img src="${item.imageUrl}" alt="${item.name}" loading="lazy">
                    <span class="badge">${item.category}</span>
                </div>
                <div class="product-body">
                    <span class="product-category">${item.category}</span>
                    <h3>${item.name}</h3>
                    <div class="product-bottom">
                        <span class="price">${formatter.format(item.price)}</span>
                        <a class="secondary-button" href="/product.html?id=${item.id}">Ver detalhes</a>
                    </div>
                </div>
            </article>
        `)
        .join("");
}

// Carrega o produto atual e a lista geral para conseguir mostrar relacionados.
async function loadProduct() {
    if (!productId) {
        productError.classList.add("is-visible");
        return;
    }

    try {
        const [productResponse, productsResponse] = await Promise.all([
            fetch(`/products/${productId}`),
            fetch("/products")
        ]);

        if (!productResponse.ok) {
            productError.classList.add("is-visible");
            return;
        }

        product = await productResponse.json();
        products = await productsResponse.json();

        productDetail.hidden = false;
        renderDetails();
        renderRelated();
    } catch (error) {
        productError.classList.add("is-visible");
    }
}

increaseQuantity.addEventListener("click", () => setQuantity(quantity + 1));
decreaseQuantity.addEventListener("click", () => setQuantity(quantity - 1));
addToCartButton.addEventListener("click", addToCart);

relatedProducts.addEventListener("click", (event) => {
    const card = event.target.closest("[data-view]");
    if (card && !event.target.closest("a")) {
        window.location.href = `/product.html?id=${card.dataset.view}`;
    }
});

updateCartCount();
requireSession().then((authenticated) => {
    if (authenticated) {
        loadProduct();
    }
});
