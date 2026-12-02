import { useEffect, useState, useRef } from "react";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [tipoUsuario, setTipoUsuario] = useState("ALUNO");
  const [editandoId, setEditandoId] = useState(null);

  const formularioRef = useRef(null);

  function carregarUsuarios() {
    fetch("http://localhost:3000/usuarios", {
      credentials: "include",
    })
      .then((resposta) => {
        if (!resposta.ok)
          throw new Error("Não foi possível carregar os usuários.");
        return resposta.json();
      })
      .then((dados) => setUsuarios(dados))
      .catch((erro) => alert(erro.message));
  }

  useEffect(() => {
    carregarUsuarios();
  }, []);

  function cadastrarUsuario() {
    if (!nome || !email || !tipoUsuario) {
      alert("Preencha todos os campos!");
      return;
    }

    fetch("http://localhost:3000/usuarios", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        email,
        tipo_usuario: tipoUsuario,
      }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json();
        if (!resposta.ok)
          throw new Error(dados.mensagem || "Erro ao cadastrar usuário.");
        return dados;
      })
      .then(() => {
        alert("Usuário cadastrado com sucesso!");
        setNome("");
        setEmail("");
        setTipoUsuario("ALUNO");
        carregarUsuarios();
      })
      .catch((erro) => alert(erro.message));
  }

  function editarUsuario(usuario) {
    setEditandoId(usuario.id);
    setNome(usuario.nome);
    setEmail(usuario.email);
    setTipoUsuario(usuario.tipo_usuario);

    formularioRef.current.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function salvarEdicao() {
    fetch(`http://localhost:3000/usuarios/${editandoId}`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome,
        email,
        tipo_usuario: tipoUsuario,
      }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json();
        if (!resposta.ok)
          throw new Error(dados.mensagem || "Erro ao editar usuário.");
        return dados;
      })
      .then(() => {
        alert("Usuário atualizado com sucesso!");
        setEditandoId(null);
        setNome("");
        setEmail("");
        setTipoUsuario("ALUNO");
        carregarUsuarios();
      })
      .catch((erro) => alert(erro.message));
  }

  function excluirUsuario(id) {
    const confirmar = window.confirm("Deseja realmente excluir este usuário?");
    if (!confirmar) return;

    fetch(`http://localhost:3000/usuarios/${id}`, {
      method: "DELETE",
      credentials: "include",
    })
      .then(async (resposta) => {
        const dados = await resposta.json();
        if (!resposta.ok)
          throw new Error(dados.mensagem || "Erro ao excluir usuário.");
        return dados;
      })
      .then(() => {
        alert("Usuário excluído com sucesso!");
        carregarUsuarios();
      })
      .catch((erro) => alert(erro.message));
  }

  return (
    <div className="pagina-usuarios">
      <h1 className="text-2xl font-bold text-green-800">Usuários</h1>
      <p className="text-gray-600 mt-2">
        Gerenciamento dos usuários do refeitório.
      </p>

      <div ref={formularioRef} className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">
          {editandoId ? "Editar usuário" : "Cadastrar usuário"}
        </h2>

        <label className="block mb-2">Nome:</label>
        <input
          type="text"
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
          className="border rounded p-2 w-full mb-4"
          placeholder="Digite o nome"
        />

        <label className="block mb-2">E-mail:</label>
        <input
          type="email"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          className="border rounded p-2 w-full mb-4"
          placeholder="Digite o e-mail"
        />

        <label className="block mb-2">Tipo de usuário:</label>
        <select
          value={tipoUsuario}
          onChange={(evento) => setTipoUsuario(evento.target.value)}
          className="border rounded p-2 w-full mb-4"
        >
          <option value="ALUNO">Aluno</option>
          <option value="NUTRICIONISTA">Nutricionista</option>
          <option value="ADMIN">Administrador</option>
        </select>

        <button
          onClick={editandoId ? salvarEdicao : cadastrarUsuario}
          className="bg-green-700 text-white px-5 py-2 rounded"
        >
          {editandoId ? "Salvar alterações" : "Cadastrar usuário"}
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">Tipos de usuários</h2>
        <div className="border-b py-3">
          <h3 className="font-bold">Alunos</h3>
          <p className="text-gray-600">
            Podem consultar o cardápio e realizar reservas.
          </p>
        </div>
        <div className="border-b py-3">
          <h3 className="font-bold">Nutricionistas</h3>
          <p className="text-gray-600">
            Podem gerenciar o cardápio e acompanhar avaliações.
          </p>
        </div>
        <div className="py-3">
          <h3 className="font-bold">Administrador</h3>
          <p className="text-gray-600">
            Pode gerenciar usuários e acessar todas as funções administrativas.
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">Usuários cadastrados</h2>
        {usuarios.length === 0 ? (
          <p>Nenhum usuário cadastrado.</p>
        ) : (
          usuarios.map((usuario) => (
            <div key={usuario.id} className="border-b py-4">
              <h3 className="font-bold">{usuario.nome}</h3>
              <p>{usuario.email}</p>
              <p className="text-gray-500 text-sm">
                Tipo: {usuario.tipo_usuario}
              </p>
              <button
                onClick={() => editarUsuario(usuario)}
                className="bg-blue-600 text-white px-4 py-2 rounded mt-2"
              >
                Editar
              </button>
              <button
                onClick={() => excluirUsuario(usuario.id)}
                className="bg-red-600 text-white px-4 py-2 rounded mt-2 ml-2"
              >
                Excluir
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Usuarios;
