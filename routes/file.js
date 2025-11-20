const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { verificarToken, verificarAdmin } = require("../middlewares/auth");

const router = express.Router();

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post("/upload", verificarToken, upload.single("file"), (req, res) => {
  try {
    console.log(`[UPLOAD] Usuário ID ${req.userId} está fazendo upload`);

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Nenhum arquivo foi enviado!" });
    }

    return res.status(200).json({
      success: true,
      message: "Arquivo enviado com sucesso!",
      file: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        path: req.file.path,
      },
      uploadedBy: req.userId,
    });
  } catch (error) {
    console.error("Erro ao fazer upload:", error);
    return res
      .status(500)
      .json({ success: false, message: "Erro ao fazer upload do arquivo" });
  }
});

// Delete seguro: somente admins
router.delete(
  "/delete/:filename",
  verificarToken,
  verificarAdmin,
  (req, res) => {
    const { filename } = req.params;

    if (!filename) {
      return res
        .status(400)
        .json({ success: false, message: "Nome de arquivo não fornecido" });
    }

    const targetPath = path.join(uploadsDir, filename);
    const resolved = path.resolve(targetPath);
    const uploadsResolved = path.resolve(uploadsDir);

    if (!resolved.startsWith(uploadsResolved)) {
      return res
        .status(400)
        .json({ success: false, message: "Caminho inválido" });
    }

    fs.unlink(resolved, (err) => {
      if (err) {
        console.error("Erro ao deletar arquivo:", err);
        if (err.code === "ENOENT") {
          return res
            .status(404)
            .json({ success: false, message: "Arquivo não encontrado" });
        }
        return res
          .status(500)
          .json({ success: false, message: "Erro ao deletar arquivo" });
      }

      return res.json({
        success: true,
        message: "Arquivo deletado com sucesso",
      });
    });
  }
);

module.exports = router;
