const jwt = require("jsonwebtoken");

function verificarToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Token não fornecido!" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.userRole = decoded.userRole;
    next();
  } catch (error) {
    return res
      .status(403)
      .json({ success: false, message: "Token inválido ou expirado!" });
  }
}

function verificarAdmin(req, res, next) {
  if (req.userRole && req.userRole === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Acesso negado: Administradores apenas.",
  });
}

module.exports = {
  verificarToken,
  verificarAdmin,
};
