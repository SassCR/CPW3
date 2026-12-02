import { useEffect, useState } from "react";

function Avaliacoes({ perfil }) {
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [refeicoes, setRefeicoes] = useState([]);
  const [cardapioId, setCardapioId] = useState("");
  const [nota, setNota] = useState("5");
  const [comentario, setComentario] = useState("");

  useEffect(() => {
    buscarAvaliacoes();
    buscarRefeicoes();
  }, []);

  function buscarRefeicoes() {
    fetch("http://localhost:3000/cardapio", {
      credentials: "include",
    })
      .then((resposta) => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then((dados) => setRefeicoes(dados))
      .catch(() => alert("Não foi possível carregar as refeições."));
  }

  function buscarAvaliacoes() {
    fetch("http://localhost:3000/avaliacoes", {
      credentials: "include",
    })
      .then((resposta) => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then((dados) => setAvaliacoes(Array.isArray(dados) ? dados : []))
      .catch(() => alert("Não foi possível carregar as avaliações."));
  }

  function enviarAvaliacao() {
    if (!cardapioId || !nota) {
      alert("Selecione uma refeição e uma nota!");
      return;
    }

    fetch("http://localhost:3000/avaliacoes", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cardapio_id: Number(cardapioId),
        nota: Number(nota),
        comentario,
      }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(dados.mensagem || "Erro ao enviar avaliação.");
        }

        return dados;
      })
      .then(() => {
        alert("Avaliação enviada com sucesso!");

        setCardapioId("");
        setNota("5");
        setComentario("");

        buscarAvaliacoes();
      })
      .catch((erro) => alert(erro.message));
  }

  return (
    <div className="pagina-avaliacoes">
      <h1 className="text-2xl font-bold text-green-800">Avaliações</h1>

      <p className="text-gray-600 mt-2">
        Consulte as opiniões sobre as refeições servidas no refeitório.
      </p>

      {perfil === "ALUNO" && (
        <div className="bg-white p-6 rounded-lg shadow mt-6">
          <h2 className="font-bold text-lg mb-4">Avaliar refeição</h2>

          <label className="block mb-2">Refeição:</label>

          <select
            value={cardapioId}
            onChange={(evento) => setCardapioId(evento.target.value)}
            className="border rounded p-2 w-full mb-4"
            required
          >
            <option value="">Selecione uma refeição</option>

            {refeicoes.map((refeicao) => (
              <option key={refeicao.id} value={refeicao.id}>
                {refeicao.nome_refeicao} - {refeicao.data_refeicao}
              </option>
            ))}
          </select>

          <label className="block mb-2">Nota:</label>

          <select
            value={nota}
            onChange={(evento) => setNota(evento.target.value)}
            className="border rounded p-2 w-full mb-4"
          >
            <option value="5">5 - Muito bom</option>
            <option value="4">4 - Bom</option>
            <option value="3">3 - Regular</option>
            <option value="2">2 - Ruim</option>
            <option value="1">1 - Muito ruim</option>
          </select>

          <label className="block mb-2">Comentário:</label>

          <textarea
            value={comentario}
            onChange={(evento) => setComentario(evento.target.value)}
            className="border rounded p-2 w-full mb-4"
            rows="3"
            placeholder="Escreva sua opinião sobre a refeição..."
          />

          <button
            onClick={enviarAvaliacao}
            className="bg-green-700 text-white px-5 py-2 rounded"
          >
            Enviar avaliação
          </button>
        </div>
      )}

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">Avaliações recebidas</h2>

        {avaliacoes.length === 0 ? (
          <p>Nenhuma avaliação cadastrada.</p>
        ) : (
          avaliacoes.map((avaliacao) => (
            <div key={avaliacao.id} className="border-b py-4">
              <h3 className="font-bold">{avaliacao.aluno}</h3>

              <p>Refeição: {avaliacao.refeicao}</p>

              <p>Nota: {avaliacao.nota} de 5</p>

              <p>{avaliacao.comentario}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Avaliacoes;
