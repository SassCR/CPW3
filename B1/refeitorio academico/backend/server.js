
const express = require('express')
const cors = require('cors')
const session = require('express-session')
const SQLiteStore = require('connect-sqlite3')(session)
const path = require('path')

require('dotenv').config({ path: path.join(__dirname, '.env') })

const passport = require('./passport')
const db = require('./database')

const usuariosRoutes = require('./rotas/usuarios')
const cardapioRoutes = require('./rotas/cardapio')
const reservasRoutes = require('./rotas/reservas')
const avaliacoesRoutes = require('./rotas/avaliacoes')
const relatoriosRoutes = require('./rotas/relatorios')

const app = express()

app.use(express.json())

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))

app.use(session({
    store: new SQLiteStore({
        db: 'sessoes.db',
        dir: __dirname
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: false,
        maxAge: 1 * 60 * 1000,
        sameSite: 'lax'
    }
}))

app.use(passport.initialize())
app.use(passport.session())

function verificarLogin(req, res, next) {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({
            mensagem: 'Faça login para continuar.'
        })
    }

    next()
}

function verificarEquipe(req, res, next) {
    if (!['ADMIN', 'NUTRICIONISTA'].includes(req.user.tipo_usuario)) {
        return res.status(403).json({
            mensagem: 'Acesso permitido somente à equipe do refeitório.'
        })
    }

    next()
}

app.get('/', (req, res) => {
    res.send('Servidor do Refeitório Acadêmico funcionando!')
})

app.get('/teste-sessao', (req, res) => {
    req.session.visitas = (req.session.visitas || 0) + 1

    res.json({
        mensagem: 'Sessão funcionando!',
        visitas: req.session.visitas
    })
})

app.get('/auth/google', passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account'
}))

app.get('/auth/google/callback',
    passport.authenticate('google', {
        failureRedirect: 'http://localhost:5173/?erro=acesso'
    }),
    (req, res) => {
        res.redirect('http://localhost:5173/')
    }
)

app.get('/auth/usuario', (req, res) => {
    if (!req.isAuthenticated || !req.isAuthenticated()) {
        return res.status(401).json({
            mensagem: 'Usuário não autenticado.'
        })
    }

    res.json({
        id: req.user.id,
        nome: req.user.nome,
        email: req.user.email,
        tipo_usuario: req.user.tipo_usuario
    })
})

app.post('/auth/logout', (req, res, next) => {
    req.logout((erro) => {
        if (erro) return next(erro)

        req.session.destroy((erro) => {
            if (erro) return next(erro)

            res.clearCookie('connect.sid')
            res.json({
                mensagem: 'Logout realizado com sucesso!'
            })
        })
    })
})

app.get('/dashboard', verificarLogin, (req, res) => {
    const equipe = ['ADMIN', 'NUTRICIONISTA'].includes(req.user.tipo_usuario)

    const consulta = `
        SELECT
            (SELECT COUNT(*) FROM cardapio) AS totalRefeicoes,
            (
                SELECT COUNT(*)
                FROM reservas
                WHERE (? = 1 OR usuario_id = ?)
            ) AS totalReservas,
            (SELECT AVG(nota) FROM avaliacoes) AS mediaAvaliacoes,
            (
                SELECT saldo
                FROM usuarios
                WHERE id = ?
            ) AS saldo
    `

    db.get(
        consulta,
        [equipe ? 1 : 0, req.user.id, req.user.id],
        (erro, dados) => {
            if (erro) {
                console.log('Erro no painel:', erro.message)

                return res.status(500).json({
                    mensagem: 'Erro ao buscar dados do painel.'
                })
            }

            db.all(`
                SELECT
                    cardapio.nome_refeicao AS refeicao,
                    COUNT(reservas.id) AS total
                FROM cardapio
                LEFT JOIN reservas
                    ON reservas.cardapio_id = cardapio.id
                    AND (? = 1 OR reservas.usuario_id = ?)
                GROUP BY cardapio.id
                ORDER BY cardapio.data_refeicao DESC
                LIMIT 7
            `, [equipe ? 1 : 0, req.user.id], (erro, reservas) => {
                if (erro) {
                    return res.status(500).json({
                        mensagem: 'Erro ao buscar reservas.'
                    })
                }

                db.all(`
                    SELECT nota, COUNT(*) AS total
                    FROM avaliacoes
                    GROUP BY nota
                    ORDER BY nota
                `, [], (erro, avaliacoes) => {
                    if (erro) {
                        return res.status(500).json({
                            mensagem: 'Erro ao buscar avaliações.'
                        })
                    }

                    db.get(`
                        SELECT nome_refeicao, descricao, horario
                        FROM cardapio
                        WHERE data_refeicao = date('now', 'localtime')
                        ORDER BY horario
                        LIMIT 1
                    `, [], (erro, pratoDoDia) => {
                        if (erro) {
                            return res.status(500).json({
                                mensagem: 'Erro ao buscar prato do dia.'
                            })
                        }

                        res.json({
                            totalRefeicoes: dados.totalRefeicoes,
                            totalReservas: dados.totalReservas,
                            mediaAvaliacoes: dados.mediaAvaliacoes
                                ? Number(dados.mediaAvaliacoes.toFixed(1))
                                : 0,
                            saldo: dados.saldo || 0,
                            reservasPorRefeicao: reservas,
                            avaliacoesPorNota: avaliacoes,
                            pratoDoDia
                        })
                    })
                })
            })
        }
    )
})

app.use('/usuarios', usuariosRoutes)
app.use('/cardapio', cardapioRoutes)
app.use('/reservas', reservasRoutes)
app.use('/avaliacoes', avaliacoesRoutes)
app.use('/relatorios', relatoriosRoutes)

app.listen(3000, () => {
    console.log('Servidor rodando http://localhost:3000')
})
