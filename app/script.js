// Alternar entre abas
function showTab(tabName) {
  const tabs = document.querySelectorAll(".tab");
  const containers = document.querySelectorAll(".container");

  tabs.forEach((tab) => tab.classList.remove("active"));
  containers.forEach((container) => container.classList.remove("active"));

  event.target.classList.add("active");
  document.getElementById(tabName).classList.add("active");
}

// Função para mostrar mensagens
function showMessage(elementId, message, type) {
  const messageDiv = document.getElementById(elementId);
  messageDiv.textContent = message;
  messageDiv.className = `message ${type}`;
  messageDiv.style.display = "block";

  setTimeout(() => {
    messageDiv.style.display = "none";
  }, 5000);
}

// Formulário de Cadastro
const cadastroForm = document.getElementById("cadastroForm");
cadastroForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("cadastroMessage", data.message, "success");
      cadastroForm.reset();

      // Mudar para aba de login após 2 segundos
      setTimeout(() => {
        document.querySelectorAll(".tab")[0].click();
      }, 2000);
    } else {
      showMessage("cadastroMessage", "Erro: " + data.message, "error");
    }
  } catch (error) {
    showMessage("cadastroMessage", "Erro na conexão com o servidor", "error");
    console.error("Erro na requisição:", error);
  }
});

// Formulário de Login
const loginForm = document.getElementById("loginForm");
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = document.getElementById("loginUsername").value;
  const password = document.getElementById("loginPassword").value;

  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (response.ok) {
      showMessage("loginMessage", data.message, "success");
      loginForm.reset();

      // Mostrar informações do usuário
      document.getElementById("userId").textContent = data.user.id;
      document.getElementById("userUsername").textContent = data.user.username;
      document.getElementById("userEmail").textContent = data.user.email;
      document.getElementById("userToken").textContent = data.token;
      document.getElementById("userInfo").style.display = "block";

      // Esconder o formulário
      loginForm.style.display = "none";

      // Salvar token (opcional - para usar em outras requisições)
      localStorage.setItem("token", data.token);
    } else {
      showMessage("loginMessage", "Erro: " + data.message, "error");
    }
  } catch (error) {
    showMessage("loginMessage", "Erro na conexão com o servidor", "error");
    console.error("Erro na requisição:", error);
  }
});

// Função de Logout
function logout() {
  localStorage.removeItem("token");
  document.getElementById("userInfo").style.display = "none";
  document.getElementById("loginForm").style.display = "block";
  loginForm.reset();
}
