const cartList = document.querySelector("#cartList");
const emptyCart = document.querySelector("#emptyCart");
const subtotalElement = document.querySelector("#subtotal");
const shippingElement = document.querySelector("#shipping");
const totalElement = document.querySelector("#total");
const checkoutButton = document.querySelector("#checkoutButton");
const checkoutMessage = document.querySelector("#checkoutMessage");

const formatter = new Intl.NumberFormat("pt-PT", {
    style: "currency",
    currency: "EUR"
});

function getCart() {
    return JSON.parse(localStorage.getItem("sportsstore-cart") || "[]");
}

function setCart(cart) {
    localStorage.setItem("sportsstore-cart", JSON.stringify(cart));
}

// O carrinho só pode ser usado por clientes autenticados.
async function requireSession() {
    const response = await fetch("/auth/me");
    if (!response.ok) {
        window.location.href = "/";
        return false;
    }

    return true;
}

// Recalcula totais no browser antes da compra ser confirmada pelo backend.
function renderCart() {
    const cart = getCart();
    const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= 45 ? 0 : 4.9;
    const total = subtotal + shipping;

    emptyCart.classList.toggle("is-visible", cart.length === 0);
    cartList.innerHTML = cart
        .map((item) => `
            <article class="cart-line">
                <img src="${item.imageUrl}" alt="${item.name}">
                <div>
                    <strong>${item.name}</strong>
                    <p>${item.category} · ${formatter.format(item.price)}</p>
                    <div class="quantity">
                        <button type="button" data-decrease="${item.id}" aria-label="Diminuir quantidade">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" data-increase="${item.id}" aria-label="Aumentar quantidade">+</button>
                    </div>
                </div>
                <div class="cart-actions">
                    <strong>${formatter.format(item.price * item.quantity)}</strong>
                    <button class="secondary-button" type="button" data-remove="${item.id}">Remover</button>
                </div>
            </article>
        `)
        .join("");

    subtotalElement.textContent = formatter.format(subtotal);
    shippingElement.textContent = shipping === 0 ? "Grátis" : formatter.format(shipping);
    totalElement.textContent = formatter.format(total);
    checkoutButton.disabled = cart.length === 0;
}

function showCheckoutMessage(message, isError = false) {
    checkoutMessage.textContent = message;
    checkoutMessage.classList.toggle("is-error", isError);
}

// Atualiza quantidades respeitando o stock conhecido no momento em que o produto foi adicionado.
function changeQuantity(productId, amount) {
    const cart = getCart()
        .map((item) => {
            if (item.id !== productId) {
                return item;
            }

            const nextQuantity = item.quantity + amount;
            const maxStock = item.stock ?? nextQuantity;
            return { ...item, quantity: Math.min(nextQuantity, maxStock) };
        })
        .filter((item) => item.quantity > 0);
    setCart(cart);
    renderCart();
}

cartList.addEventListener("click", (event) => {
    const increase = event.target.closest("[data-increase]");
    const decrease = event.target.closest("[data-decrease]");
    const remove = event.target.closest("[data-remove]");

    if (increase) {
        changeQuantity(Number(increase.dataset.increase), 1);
    }

    if (decrease) {
        changeQuantity(Number(decrease.dataset.decrease), -1);
    }

    if (remove) {
        const cart = getCart().filter((item) => item.id !== Number(remove.dataset.remove));
        setCart(cart);
        renderCart();
    }
});

// Transforma o carrinho local numa encomenda real no servidor.
checkoutButton.addEventListener("click", async () => {
    const cart = getCart();
    if (cart.length === 0) {
        return;
    }

    checkoutButton.disabled = true;
    showCheckoutMessage("A finalizar compra...");

    try {
        const response = await fetch("/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                items: cart.map((item) => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: "Não foi possível finalizar a compra." }));
            showCheckoutMessage(error.message || "Não foi possível finalizar a compra.", true);
            checkoutButton.disabled = false;
            return;
        }

        const order = await response.json();
        setCart([]);
        window.location.href = `/orders.html?created=${order.id}`;
    } catch (error) {
        showCheckoutMessage("Não foi possível contactar o servidor.", true);
        checkoutButton.disabled = false;
    }
});

requireSession().then((authenticated) => {
    if (authenticated) {
        renderCart();
    }
});
