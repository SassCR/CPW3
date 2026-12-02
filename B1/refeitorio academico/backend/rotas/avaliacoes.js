
const express = require('express')
const router = express.Router()
const db = require('../database')

function verificarLogin(req, res, next) {
    if (!req.isAuthenticated || !req.isAuthenticated() || !req.user) {
        return res.status(401).json({
            mensagem: 'Faça login para continuar.'
        })
    }

    next()
}

router.use(verificarLogin)

router.get('/', (req, res) => {
    db.all(`
        SELECT
            avaliacoes.id,
            cardapio.nome_refeicao AS refeicao,
            avaliacoes.nota,
            avaliacoes.comentario
        FROM avaliacoes
        INNER JOIN cardapio ON avaliacoes.cardapio_id = cardapio.id
        ORDER BY avaliacoes.id DESC
    `, [], (erro, avaliacoes) => {
        if (erro) {
            console.log('Erro ao consultar avaliações:', erro.message)

            return res.status(500).json({
                mensagem: 'Erro ao consultar avaliações.'
            })
        }

        res.json(avaliacoes)
    })
})

router.post('/', (req, res) => {
    if (req.user.tipo_usuario !== 'ALUNO') {
        return res.status(403).json({
            mensagem: 'Somente alunos podem cadastrar avaliações.'
        })
    }

    const { cardapio_id, nota, comentario } = req.body

    if (
        !cardapio_id ||
        !Number.isInteger(Number(nota)) ||
        Number(nota) < 1 ||
        Number(nota) > 5
    ) {
        return res.status(400).json({
            mensagem: 'Informe uma refeição e uma nota entre 1 e 5.'
        })
    }

    db.run(
        `INSERT INTO avaliacoes
        (usuario_id, cardapio_id, nota, comentario)
        VALUES (?, ?, ?, ?)`,
        [req.user.id, Number(cardapio_id), Number(nota), comentario || ''],
        function (erro) {
            if (erro) {
                console.log('Erro ao cadastrar avaliação:', erro.message)

                return res.status(400).json({
                    mensagem: 'Não foi possível cadastrar a avaliação.'
                })
            }

            res.status(201).json({
                mensagem: 'Avaliação cadastrada com sucesso!',
                id: this.lastID
            })
        }
    )
})

module.exports = router
