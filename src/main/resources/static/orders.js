const orderList = document.querySelector("#orderList");
const ordersEmpty = document.querySelector("#ordersEmpty");
const invoicePanel = document.querySelector("#invoicePanel");
const logoutButton = document.querySelector("#logoutButton");
const params = new URLSearchParams(window.location.search);
const createdOrderId = Number(params.get("created"));

let orders = [];

const formatter = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
});

const dateFormatter = new Intl.DateTimeFormat("pt-PT", {
    dateStyle: "short",
    timeStyle: "short"
});

// Clientes veem o histórico; admins voltam ao painel administrativo.
async function requireSession() {
    const response = await fetch("/auth/me");
    if (!response.ok) {
        window.location.href = "/";
        return false;
    }

    const session = await response.json();
    if (session.admin) {
        window.location.href = "/admin.html";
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

// Lista compras já gravadas na base de dados.
function renderOrders() {
    ordersEmpty.classList.toggle("is-visible", orders.length === 0);
    orderList.innerHTML = orders
        .map((order) => `
            <article class="order-card ${order.id === createdOrderId ? "is-new" : ""}" data-order="${order.id}">
                <div>
                    <span class="product-category">Fatura #${order.id}</span>
                    <h2>${dateFormatter.format(new Date(order.createdAt))}</h2>
                    <p>${order.items.length} produto${order.items.length === 1 ? "" : "s"} · ${order.paymentMethod}</p>
                </div>
                <strong>${formatter.format(order.total)}</strong>
            </article>
        `)
        .join("");
}

// Mostra a fatura da encomenda selecionada.
function renderInvoice(order) {
    invoicePanel.innerHTML = `
        <div class="invoice">
            <div class="invoice-head">
                <div>
                    <span class="product-category">Fatura</span>
                    <h2>#${order.id}</h2>
                </div>
                <button class="secondary-button" type="button" id="printInvoice">Imprimir</button>
            </div>

            <dl class="invoice-meta">
                <div><dt>Cliente</dt><dd>${order.customerName}</dd></div>
                <div><dt>Data</dt><dd>${dateFormatter.format(new Date(order.createdAt))}</dd></div>
                <div><dt>Pagamento</dt><dd>${order.paymentMethod}</dd></div>
            </dl>

            <div class="invoice-lines">
                ${order.items.map((item) => `
                    <div>
                        <span>${item.productName}</span>
                        <small>${item.quantity} × ${formatter.format(item.unitPrice)}</small>
                        <strong>${formatter.format(item.lineTotal)}</strong>
                    </div>
                `).join("")}
            </div>

            <div class="summary-row">
                <span>Subtotal</span>
                <strong>${formatter.format(order.subtotal)}</strong>
            </div>
            <div class="summary-row">
                <span>Envio</span>
                <strong>${order.shipping === 0 ? "Grátis" : formatter.format(order.shipping)}</strong>
            </div>
            <div class="summary-row total">
                <span>Total</span>
                <strong>${formatter.format(order.total)}</strong>
            </div>
        </div>
    `;

    document.querySelector("#printInvoice").addEventListener("click", () => window.print());
}

// Busca o histórico do cliente autenticado.
async function loadOrders() {
    const response = await fetch("/orders/my");
    if (!response.ok) {
        window.location.href = "/";
        return;
    }

    orders = await response.json();
    renderOrders();

    if (orders.length > 0) {
        renderInvoice(orders.find((order) => order.id === createdOrderId) || orders[0]);
    }
}

orderList.addEventListener("click", (event) => {
    const card = event.target.closest("[data-order]");
    if (!card) {
        return;
    }

    const order = orders.find((item) => item.id === Number(card.dataset.order));
    if (order) {
        renderInvoice(order);
    }
});

logoutButton.addEventListener("click", logout);

requireSession().then((authenticated) => {
    if (authenticated) {
        loadOrders();
    }
});
