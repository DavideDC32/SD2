const authForm = document.querySelector("#authForm");
const loginTab = document.querySelector("#loginTab");
const registerTab = document.querySelector("#registerTab");
const authTitle = document.querySelector("#authTitle");
const authSubtitle = document.querySelector("#authSubtitle");
const authSubmit = document.querySelector("#authSubmit");
const authMessage = document.querySelector("#authMessage");
const usernameInput = document.querySelector("#username");
const passwordInput = document.querySelector("#password");

let authMode = "login";

// Alterna a interface entre login e criação de conta.
function setMode(mode) {
    authMode = mode;
    const isLogin = mode === "login";
    loginTab.classList.toggle("is-active", isLogin);
    registerTab.classList.toggle("is-active", !isLogin);
    authTitle.textContent = isLogin ? "Login" : "Criar conta";
    authSubtitle.textContent = isLogin
        ? "Usa o teu nome e password para entrar."
        : "Escolhe um nome e uma password para criar conta.";
    authSubmit.textContent = isLogin ? "Entrar" : "Criar conta";
    authMessage.textContent = "";
    passwordInput.autocomplete = isLogin ? "current-password" : "new-password";
}

function showMessage(message, isError = false) {
    authMessage.textContent = message;
    authMessage.classList.toggle("is-error", isError);
}

// Se já existir sessão, evita mostrar o login novamente.
async function checkExistingSession() {
    const response = await fetch("/auth/me");
    if (!response.ok) {
        return;
    }

    const session = await response.json();
    window.location.href = session.admin ? "/admin.html" : "/shop.html";
}

// Envia credenciais para o backend e redireciona conforme cliente/admin.
async function submitAuth(event) {
    event.preventDefault();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    const response = await fetch(`/auth/${authMode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });

    if (response.status === 409) {
        showMessage("Esse nome já existe. Escolhe outro.", true);
        return;
    }

    if (!response.ok) {
        showMessage(authMode === "login" ? "Nome ou password inválidos." : "Não foi possível criar a conta.", true);
        return;
    }

    const session = await response.json();
    window.location.href = session.admin ? "/admin.html" : "/shop.html";
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));
authForm.addEventListener("submit", submitAuth);

checkExistingSession();
