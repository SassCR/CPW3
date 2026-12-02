
const express = require('express')
const router = express.Router()
const db = require('../database')

function verificarAdmin(req, res, next) {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({
            mensagem: 'Faça login para continuar.'
        })
    }

    if (req.user.tipo_usuario !== 'ADMIN') {
        return res.status(403).json({
            mensagem: 'Acesso permitido somente ao administrador.'
        })
    }

    next()
}

router.use(verificarAdmin)

router.get('/', (req, res) => {
    db.all(
        'SELECT id, nome, email, tipo_usuario, saldo FROM usuarios',
        [],
        (erro, usuarios) => {
            if (erro) {
                return res.status(500).json({
                    mensagem: 'Erro ao consultar usuários'
                })
            }

            res.json(usuarios)
        }
    )
})

router.post('/', (req, res) => {
    const { nome, email, tipo_usuario } = req.body

    const tiposPermitidos = ['ALUNO', 'NUTRICIONISTA', 'ADMIN']

    if (!nome || !email || !tiposPermitidos.includes(tipo_usuario)) {
        return res.status(400).json({
            mensagem: 'Informe nome, e-mail e um tipo de usuário válido.'
        })
    }

    db.run(
        `INSERT INTO usuarios (nome, email, tipo_usuario)
         VALUES (?, ?, ?)`,
        [nome, email, tipo_usuario],
        function (erro) {
            if (erro) {
                return res.status(400).json({
                    mensagem: 'Erro ao cadastrar usuário: ' + erro.message
                })
            }

            res.status(201).json({
                mensagem: 'Usuário cadastrado com sucesso!',
                id: this.lastID
            })
        }
    )
})

router.put('/:id', (req, res) => {
    const { id } = req.params
    const { nome, email, tipo_usuario } = req.body

    const tiposPermitidos = ['ALUNO', 'NUTRICIONISTA', 'ADMIN']

    if (!nome || !email || !tiposPermitidos.includes(tipo_usuario)) {
        return res.status(400).json({
            mensagem: 'Informe nome, e-mail e um tipo de usuário válido.'
        })
    }

    if (Number(id) === req.user.id && tipo_usuario !== 'ADMIN') {
        return res.status(400).json({
            mensagem: 'Você não pode retirar seu próprio acesso de administrador.'
        })
    }

    db.run(
        `UPDATE usuarios
         SET nome = ?, email = ?, tipo_usuario = ?
         WHERE id = ?`,
        [nome, email, tipo_usuario, id],
        function (erro) {
            if (erro) {
                return res.status(400).json({
                    mensagem: 'Erro ao editar usuário: ' + erro.message
                })
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    mensagem: 'Usuário não encontrado'
                })
            }

            res.json({
                mensagem: 'Usuário atualizado com sucesso!'
            })
        }
    )
})

router.delete('/:id', (req, res) => {
    const { id } = req.params

    if (Number(id) === req.user.id) {
        return res.status(400).json({
            mensagem: 'Você não pode excluir sua própria conta.'
        })
    }

    db.run(
        'DELETE FROM usuarios WHERE id = ?',
        [id],
        function (erro) {
            if (erro) {
                return res.status(400).json({
                    mensagem: 'Erro ao excluir usuário: ' + erro.message
                })
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    mensagem: 'Usuário não encontrado'
                })
            }

            res.json({
                mensagem: 'Usuário excluído com sucesso!'
            })
        }
    )
})

module.exports = router
