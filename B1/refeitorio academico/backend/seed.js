
const db = require('./database')

const nomes = [
    'Harry Potter',
    'Hermione Granger',
    'Ron Weasley',
    'Darth Vader',
    'Luke Skywalker',
    'Leia Organa',
    'Yoda',
    'Obi-Wan Kenobi',
    'Shrek',
    'Fiona',
    'Burro',
    'Gato de Botas',
    'Po',
    'Mestre Shifu',
    'Tigresa',
    'Soluço',
    'Banguela',
    'Jack Sparrow',
    'Will Turner',
    'Elizabeth Swann',
    'Homem-Aranha',
    'Homem de Ferro',
    'Thor',
    'Hulk',
    'Capitão América',
    'Batman',
    'Coringa',
    'Superman',
    'Mulher-Maravilha',
    'Flash',
    'Woody',
    'Buzz Lightyear',
    'Relâmpago McQueen',
    'Mate',
    'Nemo',
    'Dory',
    'Simba',
    'Mufasa',
    'Timão',
    'Pumba',
    'Elsa',
    'Anna',
    'Olaf',
    'Rapunzel',
    'Mulan',
    'Aladdin',
    'Gênio da Lâmpada',
    'Peter Pan',
    'Wendy',
    'Pinóquio',
    'Pão de Queijo',
    'Xablau',
    'Zé da Batata',
    'Tonhão do Wi-Fi',
    'Juninho do Pix',
    'Cleiton Rasta',
    'Chico Bento',
    'Zé Bonitinho',
    'Robson do Grau',
    'Café sem Açúcar',
    'Wi-Fi da Vizinhança',
    'Mestre do Miojo',
    'Rei do Pastel',
    'Batman de Chinelo',
    'Shrek de Academia',
    'Pombo Correio',
    'Jorge das Couves',
    'Tião do Zap',
    'Fiscal de Merenda',
    'Batata Recheada',
    'Senhor dos Memes',
    'Lorde Farofa',
    'Capitão Cotonete',
    'Doutor Soneca',
    'Mestre do Ctrl C',
    'Pikachu',
    'Sonic',
    'Mario',
    'Luigi',
    'Donkey Kong',
    'Kirby',
    'Link',
    'Zelda',
    'Kratos',
    'Lara Croft',
    'Master Chief',
    'Geralt de Rívia',
    'Wolverine',
    'Deadpool',
    'Thanos',
    'Groot',
    'Rocket Raccoon',
    'Megamente',
    'Gru',
    'Minion Kevin',
    'Minion Stuart',
    'Minion Bob',
    'Pernalonga',
    'Scooby-Doo',
    'Salsicha'
]

db.serialize(() => {
    const inserir = db.prepare(`
        INSERT OR IGNORE INTO usuarios (nome, email, tipo_usuario)
        VALUES (?, ?, ?)
    `)

    nomes.forEach((nome, indice) => {
        const numero = String(indice + 1).padStart(3, '0')
        inserir.run(nome, `aluno${numero}@refeitorio.com`, 'ALUNO')
    })

    inserir.run('Mestre dos Talheres', 'nutricionista1@refeitorio.com', 'NUTRICIONISTA')
    inserir.run('Dona Merendinha', 'nutricionista2@refeitorio.com', 'NUTRICIONISTA')
    inserir.run('Seu Madruga', 'admin@refeitorio.com', 'ADMIN')

    inserir.finalize(() => {
        db.get('SELECT COUNT(*) AS total FROM usuarios', (erro, resultado) => {
            if (erro) {
                console.log('Erro ao consultar usuários:', erro.message)
            } else {
                console.log('Total de usuários no banco:', resultado.total)
                console.log('Cadastro finalizado!')
            }

            db.close()
        })
    })
})
