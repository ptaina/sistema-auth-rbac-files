const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Todos os campos são obrigatórios!" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({
          success: false,
          message: "A senha deve ter pelo menos 6 caracteres!",
        });
    }

    const existingUser = userModel.findByUsername(username);
    if (existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Nome de usuário já existe!" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = userModel.addUser({ username, email, passwordHash });

    return res.status(201).json({
      success: true,
      message: "Usuário cadastrado com sucesso!",
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Erro ao cadastrar usuário:", error);
    return res
      .status(500)
      .json({ success: false, message: "Erro interno do servidor" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Usuário e senha são obrigatórios!" });
    }

    const user = userModel.findByUsername(username);
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Credenciais inválidas." });
    }

    const senhaValida = await bcrypt.compare(password, user.passwordHash);
    if (!senhaValida) {
      return res
        .status(401)
        .json({ success: false, message: "Credenciais inválidas." });
    }

    const token = jwt.sign(
      { userId: user.id, userRole: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      success: true,
      message: "Login realizado com sucesso!",
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    return res
      .status(500)
      .json({ success: false, message: "Erro interno do servidor" });
  }
});

module.exports = router;
