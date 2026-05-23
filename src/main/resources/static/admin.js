const productForm = document.querySelector("#productForm");
const productId = document.querySelector("#productId");
const nameInput = document.querySelector("#name");
const categoryInput = document.querySelector("#category");
const priceInput = document.querySelector("#price");
const stockInput = document.querySelector("#stock");
const imageUrlInput = document.querySelector("#imageUrl");
const productsTable = document.querySelector("#productsTable");
const adminCount = document.querySelector("#adminCount");
const adminSearch = document.querySelector("#adminSearch");
const categoryOptions = document.querySelector("#categoryOptions");
const formMessage = document.querySelector("#formMessage");
const resetForm = document.querySelector("#resetForm");

const totalRevenue = document.querySelector("#totalRevenue");
const revenueToday = document.querySelector("#revenueToday");
const revenueThisWeek = document.querySelector("#revenueThisWeek");
const revenueThisMonth = document.querySelector("#revenueThisMonth");
const orderCount = document.querySelector("#orderCount");
const averageOrder = document.querySelector("#averageOrder");
const totalItems = document.querySelector("#totalItems");

const topProducts = document.querySelector("#topProducts");
const leastProducts = document.querySelector("#leastProducts");
const bestCustomers = document.querySelector("#bestCustomers");
const recentSales = document.querySelector("#recentSales");
const recentSalesCount = document.querySelector("#recentSalesCount");

let products = [];

const formatter = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
});

function showMessage(message, isError = false) {
    formMessage.textContent = message;
    formMessage.classList.toggle("is-error", isError);
}

function clearForm() {
    productForm.reset();
    productId.value = "";
    showMessage("");
    nameInput.focus();
}

function getFormProduct() {
    return {
        name: nameInput.value.trim(),
        category: categoryInput.value.trim(),
        price: Number(priceInput.value),
        stock: Number(stockInput.value),
        imageUrl: imageUrlInput.value.trim()
    };
}

function renderCategoryOptions() {
    const categories = [...new Set(products.map((product) => product.category))]
        .sort((a, b) => a.localeCompare(b, "pt"));

    categoryOptions.innerHTML = categories
        .map((category) => `<option value="${category}"></option>`)
        .join("");
}

function renderTable() {
    const query = adminSearch.value.trim().toLowerCase();
    const visible = products.filter((product) => {
        const text = `${product.name} ${product.category}`.toLowerCase();
        return text.includes(query);
    });

    adminCount.textContent = `${visible.length} de ${products.length} produto${products.length === 1 ? "" : "s"}`;
    productsTable.innerHTML = visible
        .map((product) => {
            const stock = product.stock ?? 0;
            const stockClass = stock === 0 ? "is-out" : stock <= 5 ? "is-low" : "";

            return `
                <tr>
                    <td>
                        <div class="admin-product-cell">
                            <img src="${product.imageUrl}" alt="${product.name}" loading="lazy">
                            <strong>${product.name}</strong>
                        </div>
                    </td>
                    <td>${product.category}</td>
                    <td>${formatter.format(product.price)}</td>
                    <td><span class="stock-pill ${stockClass}">${stock}</span></td>
                    <td>
                        <div class="table-actions">
                            <button class="secondary-button" type="button" data-edit="${product.id}">Editar</button>
                            <button class="secondary-button danger-button" type="button" data-delete="${product.id}">Remover</button>
                        </div>
                    </td>
                </tr>
            `;
        })
        .join("");
}

async function loadProducts() {
    const response = await fetch("/products");
    products = await response.json();
    renderCategoryOptions();
    renderTable();
}

// Desenha listas pequenas das estatísticas sem duplicar HTML.
function renderInsightList(element, rows, emptyMessage, renderRow) {
    const safeRows = rows ?? [];

    if (safeRows.length === 0) {
        element.innerHTML = `<p class="result-count">${emptyMessage}</p>`;
        return;
    }

    element.innerHTML = safeRows.map(renderRow).join("");
}

// Carrega faturação, vendas, produtos mais/menos vendidos e melhores clientes.
async function loadStats() {
    const response = await fetch("/admin/stats");
    if (!response.ok) {
        return;
    }

    const stats = await response.json();

    const recentOrdersRows = stats.recentOrders ?? [];
    const topProductsRows = stats.topProducts ?? [];
    const leastProductsRows = stats.leastProducts ?? [];
    const bestCustomersRows = stats.bestCustomers ?? [];

    totalRevenue.textContent = formatter.format(stats.totalRevenue ?? 0);
    revenueToday.textContent = formatter.format(stats.revenueToday ?? 0);
    revenueThisWeek.textContent = formatter.format(stats.revenueThisWeek ?? 0);
    revenueThisMonth.textContent = formatter.format(stats.revenueThisMonth ?? 0);

    orderCount.textContent = stats.orderCount ?? 0;
    averageOrder.textContent = formatter.format(stats.averageOrderValue ?? 0);
    totalItems.textContent = stats.totalItems ?? 0;

    recentSalesCount.textContent = `${recentOrdersRows.length} venda${recentOrdersRows.length === 1 ? "" : "s"} recentes`;

    renderInsightList(topProducts, topProductsRows, "Ainda sem vendas.", (product) => `
        <div class="insight-row">
            <span>${product.name}</span>
            <strong>${product.quantitySold} un. · ${formatter.format(product.revenue)}</strong>
        </div>
    `);

    renderInsightList(leastProducts, leastProductsRows, "Ainda não existem produtos.", (product) => `
        <div class="insight-row">
            <span>${product.name}</span>
            <strong>${product.quantitySold} un. · ${formatter.format(product.revenue)}</strong>
        </div>
    `);

    renderInsightList(bestCustomers, bestCustomersRows, "Ainda sem clientes com compras.", (customer) => `
        <div class="insight-row">
            <span>${customer.customerName}</span>
            <strong>${customer.orders} compra${customer.orders === 1 ? "" : "s"} · ${formatter.format(customer.totalSpent)}</strong>
        </div>
    `);

    renderInsightList(recentSales, recentOrdersRows, "Ainda não existem vendas.", (order) => `
        <div class="insight-row">
            <span>Fatura #${order.id} · ${order.customerName}</span>
            <strong>${formatter.format(order.total)}</strong>
        </div>
    `);
}

// Só permite usar o backoffice se a sessão for de administrador.
async function requireAdmin() {
    const response = await fetch("/auth/me");
    if (!response.ok) {
        window.location.href = "/";
        return false;
    }

    const session = await response.json();
    if (!session.admin) {
        window.location.href = "/shop.html";
        return false;
    }

    return true;
}

async function logout() {
    await fetch("/auth/logout", {
        method: "POST"
    });
    window.location.href = "/";
}

// Cria ou atualiza produtos conforme exista id escondido no formulário.
async function saveProduct(event) {
    event.preventDefault();

    const product = getFormProduct();
    const id = productId.value;
    const url = id ? `/products/${id}` : "/products";
    const method = id ? "PUT" : "POST";

    const response = await fetch(url, {
        method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(product)
    });

    if (!response.ok) {
        showMessage("Não foi possível guardar o produto. Verifica os campos.", true);
        return;
    }

    showMessage(id ? "Produto atualizado." : "Produto criado.");
    clearForm();

    await loadProducts();
    await loadStats();
}

// Preenche o formulário com os dados da linha escolhida.
function editProduct(id) {
    const product = products.find((item) => item.id === Number(id));
    if (!product) {
        return;
    }

    productId.value = product.id;
    nameInput.value = product.name;
    categoryInput.value = product.category;
    priceInput.value = product.price;
    stockInput.value = product.stock ?? 0;
    imageUrlInput.value = product.imageUrl;
    showMessage("A editar produto existente.");
    nameInput.focus();
}

async function deleteProduct(id) {
    const product = products.find((item) => item.id === Number(id));
    if (!product || !confirm(`Remover "${product.name}"?`)) {
        return;
    }

    const response = await fetch(`/products/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        showMessage("Não foi possível remover o produto.", true);
        return;
    }

    showMessage("Produto removido.");
    clearForm();

    await loadProducts();
    await loadStats();
}

productsTable.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    if (editButton) {
        editProduct(editButton.dataset.edit);
    }

    if (deleteButton) {
        deleteProduct(deleteButton.dataset.delete);
    }
});

adminSearch.addEventListener("input", renderTable);
resetForm.addEventListener("click", clearForm);
productForm.addEventListener("submit", saveProduct);

document.querySelector(".nav-actions").insertAdjacentHTML(
    "beforeend",
    '<button class="secondary-button" type="button" id="logoutButton">Sair</button>'
);

document.querySelector("#logoutButton").addEventListener("click", logout);

requireAdmin().then((allowed) => {
    if (allowed) {
        loadProducts();
        loadStats();
    }
});