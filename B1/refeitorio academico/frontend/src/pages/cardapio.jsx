import { useEffect, useState, useRef } from "react";

function Cardapio({ perfil }) {
  const [refeicoes, setRefeicoes] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [categoria, setCategoria] = useState("");
  const [alergenos, setAlergenos] = useState("");
  const [tagsDieta, setTagsDieta] = useState("");
  const [idEdicao, setIdEdicao] = useState(null);

  const formularioRef = useRef(null);

  const podeGerenciar = ["ADMIN", "NUTRICIONISTA"].includes(perfil);

  useEffect(() => {
    buscarRefeicoes();
  }, []);

  function buscarRefeicoes() {
    fetch("http://localhost:3000/cardapio", { credentials: "include" })
      .then((resposta) => {
        if (!resposta.ok)
          throw new Error("Não foi possível carregar as refeições.");
        return resposta.json();
      })
      .then((dados) => setRefeicoes(dados))
      .catch((erro) => alert(erro.message));
  }

  function cadastrarRefeicao(event) {
    event.preventDefault();

    const metodo = idEdicao ? "PUT" : "POST";
    const endereco = idEdicao
      ? `http://localhost:3000/cardapio/${idEdicao}`
      : "http://localhost:3000/cardapio";

    fetch(endereco, {
      method: metodo,
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nome_refeicao: nome,
        descricao,
        data_refeicao: data,
        horario,
        categoria,
        alergenos,
        tags_dieta: tagsDieta,
      }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json();
        if (!resposta.ok)
          throw new Error(
            dados.mensagem || "Não foi possível salvar a refeição.",
          );
        return dados;
      })
      .then(() => {
        alert("Refeição salva com sucesso!");
        cancelarEdicao();
        buscarRefeicoes();
      })
      .catch((erro) => alert(erro.message));
  }

  function editarRefeicao(refeicao) {
    setIdEdicao(refeicao.id);
    setNome(refeicao.nome_refeicao);
    setDescricao(refeicao.descricao || "");
    setData(refeicao.data_refeicao);
    setHorario(refeicao.horario);
    setCategoria(refeicao.categoria || "");
    setAlergenos(refeicao.alergenos || "");
    setTagsDieta(refeicao.tags_dieta || "");

    formularioRef.current.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function cancelarEdicao() {
    setIdEdicao(null);
    setNome("");
    setDescricao("");
    setData("");
    setHorario("");
    setCategoria("");
    setAlergenos("");
    setTagsDieta("");
  }

  function excluirRefeicao(id) {
    if (window.confirm("Deseja realmente excluir esta refeição?")) {
      fetch(`http://localhost:3000/cardapio/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
        .then(async (resposta) => {
          const dados = await resposta.json();
          if (!resposta.ok)
            throw new Error(
              dados.mensagem || "Não foi possível excluir a refeição.",
            );
          return dados;
        })
        .then(() => {
          buscarRefeicoes();
          alert("Refeição excluída com sucesso!");
        })
        .catch((erro) => alert(erro.message));
    }
  }

  return (
    <div className="pagina-cardapio">
      <h1 className="text-2xl font-bold text-green-800">Cardápio</h1>
      <p className="text-gray-600 mt-2">
        Consulte as refeições disponíveis no refeitório.
      </p>

      {podeGerenciar && (
        <div
          ref={formularioRef}
          className="bg-white p-6 rounded-lg shadow mt-6"
        >
          <h2 className="text-lg font-bold mb-4">
            {idEdicao ? "Editar refeição" : "Cadastrar refeição"}
          </h2>

          <form onSubmit={cadastrarRefeicao}>
            <label className="block mb-2">Nome da refeição:</label>
            <input
              type="text"
              value={nome}
              onChange={(evento) => setNome(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
              placeholder="Ex: Almoço"
              required
            />

            <label className="block mb-2">Descrição:</label>
            <input
              type="text"
              value={descricao}
              onChange={(evento) => setDescricao(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
              placeholder="Ex: Arroz, feijão e frango"
            />

            <label className="block mb-2">Data:</label>
            <input
              type="date"
              value={data}
              onChange={(evento) => setData(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
              required
            />

            <label className="block mb-2">Horário:</label>
            <input
              type="time"
              value={horario}
              onChange={(evento) => setHorario(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
              required
            />

            <label className="block mb-2">Categoria alimentar:</label>
            <select
              value={categoria}
              onChange={(evento) => setCategoria(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
              required
            >
              <option value="">Selecione uma categoria</option>
              <option value="Tradicional">Tradicional</option>
              <option value="Vegetariana">Vegetariana</option>
              <option value="Vegana">Vegana</option>
              <option value="Especial">Especial</option>
            </select>

            <label className="block mb-2">Alérgenos:</label>
            <input
              type="text"
              value={alergenos}
              onChange={(evento) => setAlergenos(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
              placeholder="Ex: Leite, ovos, glúten ou nenhum"
            />

            <label className="block mb-2">Tags de dieta:</label>
            <select
              value={tagsDieta}
              onChange={(evento) => setTagsDieta(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
            >
              <option value="">Selecione uma tag</option>
              <option value="Sem glúten">Sem glúten</option>
              <option value="Sem lactose">Sem lactose</option>
              <option value="Vegetariana">Vegetariana</option>
              <option value="Vegana">Vegana</option>
            </select>

            <button
              type="submit"
              className="bg-green-700 text-white px-5 py-2 rounded"
            >
              {idEdicao ? "Salvar alterações" : "Cadastrar refeição"}
            </button>

            {idEdicao && (
              <button
                type="button"
                onClick={cancelarEdicao}
                className="bg-gray-500 text-white px-5 py-2 rounded mt-2 sm:mt-0 sm:ml-2"
              >
                Cancelar
              </button>
            )}
          </form>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="text-lg font-bold mb-4">Refeições cadastradas</h2>

        {refeicoes.length === 0 ? (
          <p>Nenhuma refeição cadastrada.</p>
        ) : (
          refeicoes.map((refeicao) => (
            <div key={refeicao.id} className="border-b py-4">
              <h3 className="font-bold">{refeicao.nome_refeicao}</h3>
              <p>{refeicao.descricao}</p>
              <p className="text-gray-500 text-sm">
                {refeicao.data_refeicao} - {refeicao.horario}
              </p>
              <p className="text-sm mt-1">
                Categoria: {refeicao.categoria || "Não informada"}
              </p>
              <p className="text-sm">
                Alérgenos: {refeicao.alergenos || "Não informados"}
              </p>
              <p className="text-sm">
                Dieta: {refeicao.tags_dieta || "Não informada"}
              </p>

              {podeGerenciar && (
                <div className="flex flex-wrap gap-2 mt-2">
                  <button
                    onClick={() => editarRefeicao(refeicao)}
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => excluirRefeicao(refeicao.id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Excluir
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Cardapio;
