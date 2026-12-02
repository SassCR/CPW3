# Sistema de Gestão do Refeitório Acadêmico

## Sobre o projeto

Este projeto foi desenvolvido como atividade da disciplina de Construção de Páginas Web III (CPW3), com o objetivo de criar um sistema para facilitar o gerenciamento de um refeitório acadêmico.

O sistema permite que os alunos façam reservas de refeições, consultem o cardápio e realizem avaliações. Também permite que administradores e nutricionistas gerenciem os usuários, as refeições e acompanhem os relatórios.

## Tecnologias utilizadas

- JavaScript
- Node.js
- Express
- React
- HTML e CSS
- Tailwind CSS
- SQLite3
- Google OAuth 2.0
- Express-Session
- PDFKit

## Funcionalidades

- Login utilizando conta Google.
- Controle de acesso para alunos, administradores e nutricionistas.
- Encerramento automático da sessão após 5 minutos de inatividade.
- Painel principal com informações e estatísticas.
- Cadastro, edição, exclusão e consulta de refeições.
- Cadastro e cancelamento de reservas.
- Controle de presença dos alunos.
- Gerenciamento de usuários.
- Avaliação das refeições.
- Geração de relatórios em PDF diários e mensais.
- Interface adaptada para computadores e celulares.

## Como executar o projeto

### 1. Baixar o projeto

Faça o download ou clone o repositório do GitHub.

### 2. Instalar as dependências

Abra o terminal dentro da pasta `backend` e execute:

```bash
npm install
```

Depois, entre na pasta `frontend` e execute:

```bash
npm install
```

### 3. Configurar o backend

Crie o arquivo `.env` dentro da pasta `backend`, com as configurações necessárias:

```env
SESSION_SECRET=sua_chave_secreta
GOOGLE_CLIENT_ID=seu_client_id
GOOGLE_CLIENT_SECRET=seu_client_secret
```

As credenciais do Google OAuth devem ser configuradas no Google Cloud Console.

### 4. Iniciar o sistema

No terminal do backend, execute o comando de inicialização configurado no `package.json`.

No terminal do frontend, execute:

```bash
npm run dev
```

Depois, acesse o endereço informado pelo Vite no terminal.

## Banco de dados

O projeto utiliza SQLite3 para armazenar as informações.

As principais tabelas são:

- usuarios
- cardapio
- reservas
- avaliacoes
- sessoes

O projeto também possui um arquivo `seed.js`, utilizado para cadastrar usuários de teste.

São cadastrados:
- 100 alunos.
- 2 nutricionistas.
- 1 administrador.

## Organização do projeto

- `backend`: contém o servidor, banco de dados e rotas da aplicação.
- `frontend`: contém as páginas e a interface do sistema.
- `seed.js`: realiza o cadastro dos usuários de teste.

## Desenvolvedor

Projeto desenvolvido como atividade acadêmica da disciplina CPW3.

**Sistema de Gestão do Refeitório Acadêmico.**