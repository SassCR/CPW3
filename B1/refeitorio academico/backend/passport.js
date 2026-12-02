
const passport = require('passport')
const GoogleStrategy = require('passport-google-oauth20').Strategy
const db = require('./database')

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: 'http://localhost:3000/auth/google/callback'
}, (accessToken, refreshToken, profile, done) => {
    const email = profile.emails?.[0]?.value
    const nome = profile.displayName || 'Aluno'

    if (!email) {
        return done(null, false)
    }

    db.get(
        'SELECT * FROM usuarios WHERE email = ?',
        [email],
        (erro, usuario) => {
            if (erro) return done(erro)

            if (usuario) {
                db.run(
                    'UPDATE usuarios SET google_id = ? WHERE id = ?',
                    [profile.id, usuario.id],
                    (erro) => {
                        if (erro) return done(erro)

                        usuario.google_id = profile.id
                        done(null, usuario)
                    }
                )
            } else {
                db.run(
                    `INSERT INTO usuarios
                    (nome, email, tipo_usuario, google_id)
                    VALUES (?, ?, 'ALUNO', ?)`,
                    [nome, email, profile.id],
                    function (erro) {
                        if (erro) return done(erro)

                        db.get(
                            'SELECT * FROM usuarios WHERE id = ?',
                            [this.lastID],
                            (erro, novoUsuario) => {
                                if (erro) return done(erro)
                                done(null, novoUsuario)
                            }
                        )
                    }
                )
            }
        }
    )
}))

passport.serializeUser((usuario, done) => {
    done(null, usuario.id)
})

passport.deserializeUser((id, done) => {
    db.get(
        'SELECT * FROM usuarios WHERE id = ?',
        [id],
        (erro, usuario) => {
            done(erro, usuario)
        }
    )
})

module.exports = passport
