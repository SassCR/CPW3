const express = require("express");
const router = express.Router();
const db = require("../database");

function verificarLogin(req, res, next) {
  if (!req.isAuthenticated || !req.isAuthenticated()) {
    return res.status(401).json({
      mensagem: "Faça login para continuar.",
    });
  }
  next();
}

function verificarEquipe(req, res, next) {
  if (!["ADMIN", "NUTRICIONISTA"].includes(req.user.tipo_usuario)) {
    return res.status(403).json({
      mensagem: "Acesso permitido somente à equipe do refeitório.",
    });
  }
  next();
}

router.use(verificarLogin);

router.get("/", (req, res) => {
  let sql = `
        SELECT
            reservas.id,
            usuarios.nome AS aluno,
            cardapio.nome_refeicao AS refeicao,
            cardapio.data_refeicao,
            cardapio.horario,
            reservas.status,
            reservas.data_reserva
        FROM reservas
        INNER JOIN usuarios ON reservas.usuario_id = usuarios.id
        INNER JOIN cardapio ON reservas.cardapio_id = cardapio.id
    `;
  const parametros = [];

  if (req.user.tipo_usuario === "ALUNO") {
    sql += " WHERE reservas.usuario_id = ?";
    parametros.push(req.user.id);
  } else if (!["ADMIN", "NUTRICIONISTA"].includes(req.user.tipo_usuario)) {
    return res.status(403).json({
      mensagem: "Você não tem permissão para consultar reservas.",
    });
  }

  sql += " ORDER BY reservas.id DESC";

  db.all(sql, parametros, (erro, reservas) => {
    if (erro) {
      console.log("Erro ao consultar reservas:", erro.message);
      return res.status(500).json({
        mensagem: erro.message,
      });
    }
    res.json(reservas);
  });
});

router.post("/", (req, res) => {
  if (req.user.tipo_usuario !== "ALUNO") {
    return res.status(403).json({
      mensagem: "Somente alunos podem realizar reservas.",
    });
  }

  const { cardapio_id } = req.body;

  if (
    !cardapio_id ||
    !Number.isInteger(Number(cardapio_id)) ||
    Number(cardapio_id) <= 0
  ) {
    return res.status(400).json({
      mensagem: "Informe uma refeição válida.",
    });
  }

  db.run(
    `INSERT INTO reservas (usuario_id, cardapio_id)
         VALUES (?, ?)`,
    [req.user.id, Number(cardapio_id)],
    function (erro) {
      if (erro) {
        console.log("Erro ao realizar reserva:", erro.message);
        return res.status(400).json({
          mensagem: erro.message,
        });
      }
      res.status(201).json({
        mensagem: "Reserva realizada com sucesso!",
        id: this.lastID,
      });
    },
  );
});

router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { cardapio_id } = req.body;

  if (
    !cardapio_id ||
    !Number.isInteger(Number(cardapio_id)) ||
    Number(cardapio_id) <= 0
  ) {
    return res.status(400).json({
      mensagem: "Informe uma refeição válida.",
    });
  }

  let sql = `
        UPDATE reservas
        SET cardapio_id = ?
        WHERE id = ? AND status = 'CONFIRMADA'
    `;
  const parametros = [Number(cardapio_id), id];

  if (req.user.tipo_usuario === "ALUNO") {
    sql += " AND usuario_id = ?";
    parametros.push(req.user.id);
  } else if (!["ADMIN", "NUTRICIONISTA"].includes(req.user.tipo_usuario)) {
    return res.status(403).json({
      mensagem: "Você não tem permissão para editar reservas.",
    });
  }

  db.run(sql, parametros, function (erro) {
    if (erro) {
      console.log("Erro ao editar reserva:", erro.message);
      return res.status(400).json({
        mensagem: erro.message,
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        mensagem: "Reserva não encontrada ou não pode ser editada.",
      });
    }

    res.json({
      mensagem: "Reserva atualizada com sucesso!",
    });
  });
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;

  let sql = `
        DELETE FROM reservas
        WHERE id = ? AND status = 'CONFIRMADA'
    `;
  const parametros = [id];

  if (req.user.tipo_usuario === "ALUNO") {
    sql += " AND usuario_id = ?";
    parametros.push(req.user.id);
  } else if (!["ADMIN", "NUTRICIONISTA"].includes(req.user.tipo_usuario)) {
    return res.status(403).json({
      mensagem: "Você não tem permissão para excluir reservas.",
    });
  }

  db.run(sql, parametros, function (erro) {
    if (erro) {
      console.log("Erro ao excluir reserva:", erro.message);
      return res.status(400).json({
        mensagem: erro.message,
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        mensagem: "Reserva não encontrada ou não pode ser excluída.",
      });
    }

    res.json({
      mensagem: "Reserva excluída com sucesso!",
    });
  });
});

router.put("/:id/cancelar", (req, res) => {
  const { id } = req.params;

  let sql = `
        UPDATE reservas
        SET status = 'CANCELADA'
        WHERE id = ? AND status = 'CONFIRMADA'
    `;
  const parametros = [id];

  if (req.user.tipo_usuario === "ALUNO") {
    sql += " AND usuario_id = ?";
    parametros.push(req.user.id);
  } else if (!["ADMIN", "NUTRICIONISTA"].includes(req.user.tipo_usuario)) {
    return res.status(403).json({
      mensagem: "Você não tem permissão para cancelar reservas.",
    });
  }

  db.run(sql, parametros, function (erro) {
    if (erro) {
      console.log("Erro ao cancelar reserva:", erro.message);
      return res.status(400).json({
        mensagem: erro.message,
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        mensagem: "Reserva não encontrada ou já cancelada.",
      });
    }

    res.json({
      mensagem: "Reserva cancelada com sucesso!",
    });
  });
});

router.put("/:id/presenca", verificarEquipe, (req, res) => {
  const { id } = req.params;

  db.run(
    `UPDATE reservas
         SET status = 'PRESENTE'
         WHERE id = ? AND status = 'CONFIRMADA'`,
    [id],
    function (erro) {
      if (erro) {
        console.log("Erro ao registrar presença:", erro.message);
        return res.status(400).json({
          mensagem: erro.message,
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          mensagem: "Reserva não encontrada ou não está confirmada.",
        });
      }

      res.json({
        mensagem: "Presença registrada com sucesso!",
      });
    },
  );
});

module.exports = router;
