const express = require("express");
const app = express();
const port = 3000;
const bcrypt = require("bcrypt");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const userModel = require("./models/userModels");
require("dotenv").config();

// Configuração do CORS
app.use(cors({ origin: "*" }));
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Vamos nessa!!!");
});

// Middleware para analisar JSON
function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ message: "Acesso negado: Token ausente" });
  }
  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: "Token inválido ou expirado" });
    }
    req.userId = decoded.userId;
    next();
  });
}

// Rota para gerar hash de senha
app.post("/hash-teste", async (req, res) => {
  const senha = req.body.senha;
  // Gerar o hash da senha usando bcrypt
  const salt = await bcrypt.genSalt(10);
  const hashSenha = await bcrypt.hash(senha, salt);
  // Retornar o hash da senha como resposta
  res.json({ hash: hashSenha });
});

//rota  de registro de usuario
app.post("/register", async (req, res) => {
  const { username, email, password } = req.body;
  // Verificar se o usuário já existe
  if (userModel.findUserByUsername(username)) {
    return res.status(400).json({ message: "Usuário já existe" });
  }
  // Gerar o hash da senha
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  // Adicionar o novo usuário ao "banco de dados"
  const newUser = userModel.addUser({ username, email, passwordHash });
  res
    .status(201)
    .json({ message: "Usuário registrado com sucesso", user: newUser });
});

//login de usuario
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // Buscar usuário
  const user = userModel.findUserByUsername(username);
  if (!user) {
    return res.status(400).json({ message: "Credenciais inválidas" });
  }

  // Verificar senha
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ message: "Credenciais inválidas" });
  }
  // Gerar token JWT
  const payload = { userId: user.id, username: user.username };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });

  res.json({
    message: "Login realizado com sucesso",
    token: token,
    user: { id: user.id, username: user.username, email: user.email },
  });
});

// Rota protegida que requer autenticação
app.get("/perfil", verificarToken, (req, res) => {
  res.json({
    message: "Acesso autorizado",
    userId: req.userId,
  });
});

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});
