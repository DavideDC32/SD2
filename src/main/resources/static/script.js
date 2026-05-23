const productGrid = document.querySelector("#productGrid");
const resultCount = document.querySelector("#resultCount");
const emptyState = document.querySelector("#emptyState");
const categoryFilter = document.querySelector("#categoryFilter");
const sortProducts = document.querySelector("#sortProducts");
const searchBar = document.querySelector("#searchBar");
const quickChips = document.querySelector("#quickChips");
const sportCards = document.querySelector("#sportCards");
const clearFilters = document.querySelector("#clearFilters");
const cartCount = document.querySelector("#cartCount");
const logoutButton = document.querySelector("#logoutButton");
const sessionUser = document.querySelector("#sessionUser");

const sportIcons = {
    Futebol: "⚽",
    Running: "🏃",
    Fitness: "🏋",
    Ciclismo: "🚲",
    Outdoor: "⛰",
    Basquetebol: "🏀",
    Natação: "🏊",
    Padel: "🎾",
    Yoga: "🧘",
    Nutrição: "🥤"
};

let products = [];
let activeCategory = "Todas";
let activeQuery = "";
let currentSession = null;

const formatter = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
});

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

// Normaliza texto para a pesquisa ignorar acentos e maiúsculas/minúsculas.
function normalize(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function getCategories() {
    return ["Todas", ...new Set(products.map((product) => product.category))];
}

// Renderiza filtros e atalhos a partir das categorias existentes na BD.
function renderFilters() {
    const categories = getCategories();
    categoryFilter.innerHTML = categories
        .map((category) => `<option value="${category}">${category}</option>`)
        .join("");

    quickChips.innerHTML = categories
        .filter((category) => category !== "Todas")
        .map((category) => `<button class="chip" type="button" data-category="${category}">${category}</button>`)
        .join("");

    sportCards.innerHTML = categories
        .filter((category) => category !== "Todas")
        .map((category) => {
            const count = products.filter((product) => product.category === category).length;
            return `
                <button class="sport-card" type="button" data-category="${category}">
                    <span class="sport-icon">${sportIcons[category] || "★"}</span>
                    <strong>${category}</strong>
                    <span>${count} produtos</span>
                </button>
            `;
        })
        .join("");
}

// Aplica categoria, pesquisa e ordenação antes de desenhar os produtos.
function getVisibleProducts() {
    const query = normalize(activeQuery);
    let visible = products.filter((product) => {
        const matchesCategory = activeCategory === "Todas" || product.category === activeCategory;
        const searchable = normalize(`${product.name} ${product.category}`);
        return matchesCategory && searchable.includes(query);
    });

    if (sortProducts.value === "priceAsc") {
        visible = visible.sort((a, b) => a.price - b.price);
    }

    if (sortProducts.value === "priceDesc") {
        visible = visible.sort((a, b) => b.price - a.price);
    }

    if (sortProducts.value === "nameAsc") {
        visible = visible.sort((a, b) => a.name.localeCompare(b.name, "pt"));
    }

    return visible;
}

function renderProducts() {
    const visible = getVisibleProducts();
    resultCount.textContent = `${visible.length} produto${visible.length === 1 ? "" : "s"} encontrados`;
    emptyState.classList.toggle("is-visible", visible.length === 0);

    productGrid.innerHTML = visible
        .map((product) => {
            const stock = product.stock ?? 0;
            const stockClass = stock === 0 ? "is-out" : stock <= 5 ? "is-low" : "";
            const stockText = stock === 0 ? "Sem stock" : stock <= 5 ? `Últimas ${stock} un.` : `${stock} em stock`;

            return `
            <article class="product-card" data-view="${product.id}" tabindex="0" aria-label="Ver detalhes de ${product.name}">
                <div class="product-media">
                    <img src="${product.imageUrl}" alt="${product.name}" loading="lazy">
                    <span class="badge">${product.category}</span>
                </div>
                <div class="product-body">
                    <span class="product-category">${product.category}</span>
                    <h3>${product.name}</h3>
                    <span class="rating">★★★★★ <span aria-label="avaliação média">4.${(product.id % 6) + 2}</span></span>
                    <div class="product-bottom">
                        <span class="price">${formatter.format(product.price)}</span>
                        <span class="stock-pill ${stockClass}">${stockText}</span>
                        <button class="primary-button" type="button" data-add="${product.id}" ${stock === 0 ? "disabled" : ""}>
                            ${stock === 0 ? "Indisponível" : "Adicionar"}
                        </button>
                    </div>
                </div>
            </article>
        `;
        })
        .join("");
}

function setCategory(category) {
    activeCategory = category;
    categoryFilter.value = category;
    document.querySelectorAll(".chip").forEach((chip) => {
        chip.classList.toggle("is-active", chip.dataset.category === category);
    });
    renderProducts();
}

// Adiciona ao carrinho local, mas limita pela quantidade em stock.
function addToCart(productId) {
    const product = products.find((item) => item.id === Number(productId));
    if (!product) {
        return;
    }

    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    const stock = product.stock ?? 0;
    const currentQuantity = existing ? existing.quantity : 0;

    if (currentQuantity >= stock) {
        alert("Não há stock suficiente para adicionar mais unidades deste produto.");
        return;
    }

    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    setCart(cart);
}

async function loadProducts() {
    try {
        const response = await fetch("/products");
        products = await response.json();
        renderFilters();
        renderProducts();
    } catch (error) {
        resultCount.textContent = "Não foi possível carregar os produtos";
        emptyState.classList.add("is-visible");
    }
}

// Confirma a sessão antes de carregar a loja.
async function requireSession() {
    const response = await fetch("/auth/me");
    if (!response.ok) {
        window.location.href = "/";
        return false;
    }

    currentSession = await response.json();
    sessionUser.textContent = currentSession.admin ? "Admin" : currentSession.username;
    return true;
}

async function logout() {
    await fetch("/auth/logout", {
        method: "POST"
    });
    window.location.href = "/";
}

categoryFilter.addEventListener("change", (event) => setCategory(event.target.value));
sortProducts.addEventListener("change", renderProducts);

searchBar.addEventListener("input", (event) => {
    activeQuery = event.target.value;
    renderProducts();
});

quickChips.addEventListener("click", (event) => {
    const category = event.target.dataset.category;
    if (category) {
        setCategory(category);
    }
});

sportCards.addEventListener("click", (event) => {
    const card = event.target.closest("[data-category]");
    if (card) {
        setCategory(card.dataset.category);
        document.querySelector("#catalogTitle").scrollIntoView({ behavior: "smooth", block: "start" });
    }
});

productGrid.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) {
        addToCart(addButton.dataset.add);
        return;
    }

    const card = event.target.closest("[data-view]");
    if (card) {
        window.location.href = `/product.html?id=${card.dataset.view}`;
    }
});

productGrid.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") {
        return;
    }

    const card = event.target.closest("[data-view]");
    if (card) {
        window.location.href = `/product.html?id=${card.dataset.view}`;
    }
});

clearFilters.addEventListener("click", () => {
    activeQuery = "";
    searchBar.value = "";
    sortProducts.value = "featured";
    setCategory("Todas");
});

logoutButton.addEventListener("click", logout);

requireSession().then((authenticated) => {
    if (authenticated) {
        updateCartCount();
        loadProducts();
    }
});
