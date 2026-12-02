
const express = require('express')
const router = express.Router()
const db = require('../database')
const PDFDocument = require('pdfkit')

function verificarLogin(req, res, next) {
    if (!req.isAuthenticated || !req.isAuthenticated() || !req.user) {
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

router.use(verificarLogin, verificarPermissao)

router.get('/pdf', (req, res) => {
    const { periodo, data, mes } = req.query

    let consulta = `
        SELECT
            usuarios.nome AS aluno,
            cardapio.nome_refeicao AS refeicao,
            cardapio.data_refeicao AS data,
            cardapio.horario AS horario,
            reservas.status AS status
        FROM reservas
        INNER JOIN usuarios ON usuarios.id = reservas.usuario_id
        INNER JOIN cardapio ON cardapio.id = reservas.cardapio_id
    `

    const parametros = []

    if (periodo === 'diario') {
        if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
            return res.status(400).json({
                mensagem: 'Informe uma data válida.'
            })
        }

        const dataValida = new Date(`${data}T00:00:00`)

        if (
            Number.isNaN(dataValida.getTime()) ||
            dataValida.toISOString().slice(0, 10) !== data
        ) {
            return res.status(400).json({
                mensagem: 'A data informada não existe.'
            })
        }

        consulta += ' WHERE cardapio.data_refeicao = ?'
        parametros.push(data)

    } else if (periodo === 'mensal') {
        if (!mes || !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) {
            return res.status(400).json({
                mensagem: 'Informe um mês válido.'
            })
        }

        consulta += ' WHERE substr(cardapio.data_refeicao, 1, 7) = ?'
        parametros.push(mes)

    } else {
        return res.status(400).json({
            mensagem: 'Informe um período válido.'
        })
    }

    consulta += ' ORDER BY cardapio.data_refeicao, cardapio.horario'

    db.all(consulta, parametros, (erro, reservas) => {
        if (erro) {
            console.log('Erro ao buscar reservas para o relatório:', erro.message)

            return res.status(500).json({
                mensagem: 'Erro ao buscar reservas.'
            })
        }

        const total = reservas.length
        const confirmadas = reservas.filter(r => r.status === 'CONFIRMADA').length
        const presentes = reservas.filter(r => r.status === 'PRESENTE').length
        const canceladas = reservas.filter(r => r.status === 'CANCELADA').length

        const documento = new PDFDocument({
            size: 'A4',
            margin: 40
        })

        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader(
            'Content-Disposition',
            'attachment; filename=relatorio-refeitorio.pdf'
        )

        documento.pipe(res)

        documento.font('Helvetica-Bold')
            .fontSize(18)
            .text('Sistema de Gestão do Refeitório Acadêmico', {
                align: 'center'
            })

        documento.moveDown(0.5)

        documento.font('Helvetica')
            .fontSize(14)
            .text('Relatório de Consumo', {
                align: 'center'
            })

        documento.moveDown()

        const periodoTexto = periodo === 'diario'
            ? `Data: ${data}`
            : `Mês: ${mes}`

        documento.fontSize(11).text(periodoTexto)

        documento.moveDown()

        documento.font('Helvetica-Bold')
            .fontSize(12)
            .text('Resumo')

        documento.font('Helvetica')
            .fontSize(10)

        documento.text(`Total de reservas: ${total}`)
        documento.text(`Reservas confirmadas: ${confirmadas}`)
        documento.text(`Alunos presentes: ${presentes}`)
        documento.text(`Reservas canceladas: ${canceladas}`)

        documento.moveDown()

        documento.font('Helvetica-Bold')
            .fontSize(12)
            .text('Detalhamento das reservas')

        documento.moveDown(0.5)

        const colunas = [
            { titulo: 'Aluno', largura: 105 },
            { titulo: 'Refeição', largura: 125 },
            { titulo: 'Data', largura: 75 },
            { titulo: 'Horário', largura: 65 },
            { titulo: 'Situação', largura: 145 }
        ]

        function desenharCabecalho() {
            const y = documento.y
            let x = 40

            documento.font('Helvetica-Bold').fontSize(9)

            colunas.forEach(coluna => {
                documento.text(coluna.titulo, x + 3, y, {
                    width: coluna.largura - 6
                })

                x += coluna.largura
            })

            documento.moveDown(1.5)

            documento.moveTo(40, documento.y)
                .lineTo(555, documento.y)
                .stroke()

            documento.moveDown(0.5)
        }

        desenharCabecalho()

        if (reservas.length === 0) {
            documento.font('Helvetica')
                .fontSize(10)
                .text('Nenhuma reserva encontrada neste período.')
        } else {
            reservas.forEach(reserva => {
                const valores = [
                    reserva.aluno,
                    reserva.refeicao,
                    reserva.data,
                    reserva.horario,
                    reserva.status
                ]

                documento.font('Helvetica').fontSize(8)

                const alturas = valores.map((valor, indice) => {
                    return documento.heightOfString(String(valor || ''), {
                        width: colunas[indice].largura - 6,
                        ellipsis: true
                    })
                })

                const alturaLinha = Math.max(...alturas) + 8

                if (documento.y + alturaLinha > 780) {
                    documento.addPage()
                    desenharCabecalho()
                }

                const y = documento.y
                let x = 40

                valores.forEach((valor, indice) => {
                    documento.text(String(valor || ''), x + 3, y, {
                        width: colunas[indice].largura - 6,
                        height: alturaLinha,
                        ellipsis: true
                    })

                    x += colunas[indice].largura
                })

                documento.y = y + alturaLinha

                documento.moveTo(40, documento.y)
                    .lineTo(555, documento.y)
                    .stroke()

                documento.moveDown(0.4)
            })
        }

        documento.end()
    })
})

module.exports = router
