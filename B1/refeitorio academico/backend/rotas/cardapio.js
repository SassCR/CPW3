
const express = require('express')
const router = express.Router()
const db = require('../database')

function verificarLogin(req, res, next) {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({
            mensagem: 'Faça login para continuar.'
        })
    }

    next()
}

function verificarPermissao(req, res, next) {
    if (!['ADMIN', 'NUTRICIONISTA'].includes(req.user.tipo_usuario)) {
        return res.status(403).json({
            mensagem: 'Acesso permitido somente ao administrador ou nutricionista.'
        })
    }

    next()
}

router.get('/', verificarLogin, (req, res) => {
    db.all('SELECT * FROM cardapio', [], (erro, dados) => {
        if (erro) {
            return res.status(500).json({ mensagem: 'Erro ao buscar refeições.' })
        }

        res.json(dados)
    })
})

router.post('/', verificarLogin, verificarPermissao, (req, res) => {
    const { nome_refeicao, descricao, data_refeicao, horario, categoria, alergenos, tags_dieta } = req.body

    if (!nome_refeicao || !data_refeicao || !horario) {
        return res.status(400).json({
            mensagem: 'Preencha o nome, a data e o horário da refeição.'
        })
    }

    db.run(
        `INSERT INTO cardapio (nome_refeicao, descricao, data_refeicao, horario, categoria, alergenos, tags_dieta)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nome_refeicao, descricao, data_refeicao, horario, categoria, alergenos, tags_dieta],
        function (erro) {
            if (erro) {
                return res.status(500).json({ mensagem: 'Erro ao cadastrar refeição.' })
            }

            res.status(201).json({ mensagem: 'Refeição cadastrada!', id: this.lastID })
        }
    )
})

router.put('/:id', verificarLogin, verificarPermissao, (req, res) => {
    const { nome_refeicao, descricao, data_refeicao, horario, categoria, alergenos, tags_dieta } = req.body

    if (!nome_refeicao || !data_refeicao || !horario) {
        return res.status(400).json({
            mensagem: 'Preencha o nome, a data e o horário da refeição.'
        })
    }

    db.run(
        `UPDATE cardapio
         SET nome_refeicao = ?, descricao = ?, data_refeicao = ?, horario = ?, categoria = ?, alergenos = ?, tags_dieta = ?
         WHERE id = ?`,
        [nome_refeicao, descricao, data_refeicao, horario, categoria, alergenos, tags_dieta, req.params.id],
        function (erro) {
            if (erro) {
                return res.status(500).json({ mensagem: 'Erro ao atualizar refeição.' })
            }

            if (this.changes === 0) {
                return res.status(404).json({ mensagem: 'Refeição não encontrada.' })
            }

            res.json({ mensagem: 'Refeição atualizada!' })
        }
    )
})

router.delete('/:id', verificarLogin, verificarPermissao, (req, res) => {
    db.run(
        'DELETE FROM cardapio WHERE id = ?',
        [req.params.id],
        function (erro) {
            if (erro) {
                return res.status(500).json({ mensagem: 'Erro ao excluir refeição.' })
            }

            if (this.changes === 0) {
                return res.status(404).json({ mensagem: 'Refeição não encontrada.' })
            }

            res.json({ mensagem: 'Refeição excluída!' })
        }
    )
})

module.exports = router
