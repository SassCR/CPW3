
import { useEffect, useState } from "react";

function Reservas({ perfil }) {
  const [reservas, setReservas] = useState([]);
  const [refeicoes, setRefeicoes] = useState([]);
  const [cardapioId, setCardapioId] = useState("");
  const [idEdicao, setIdEdicao] = useState(null);

  useEffect(() => {
    buscarRefeicoes();
    buscarReservas();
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

  function buscarReservas() {
    fetch("http://localhost:3000/reservas", {
      credentials: "include",
    })
      .then((resposta) => {
        if (!resposta.ok) throw new Error();
        return resposta.json();
      })
      .then((dados) => setReservas(dados))
      .catch(() => alert("Não foi possível carregar as reservas."));
  }

  function fazerReserva(evento) {
    evento.preventDefault();

    if (!cardapioId) {
      alert("Selecione uma refeição!");
      return;
    }

    fetch("http://localhost:3000/reservas", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cardapio_id: Number(cardapioId),
      }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json();
        if (!resposta.ok) {
          throw new Error(dados.mensagem || "Não foi possível realizar a reserva.");
        }
        return dados;
      })
      .then(() => {
        alert("Reserva realizada com sucesso!");
        setCardapioId("");
        buscarReservas();
      })
      .catch((erro) => alert(erro.message));
  }

  function editarReserva(reserva) {
    setIdEdicao(reserva.id);
    setCardapioId("");
  }

  function salvarEdicao(evento) {
    evento.preventDefault();

    if (!cardapioId) {
      alert("Selecione uma refeição!");
      return;
    }

    fetch(`http://localhost:3000/reservas/${idEdicao}`, {
      method: "PUT",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        cardapio_id: Number(cardapioId),
      }),
    })
      .then(async (resposta) => {
        const dados = await resposta.json();
        if (!resposta.ok) {
          throw new Error(dados.mensagem || "Não foi possível editar a reserva.");
        }
        return dados;
      })
      .then(() => {
        alert("Reserva atualizada com sucesso!");
        setIdEdicao(null);
        setCardapioId("");
        buscarReservas();
      })
      .catch((erro) => alert(erro.message));
  }

  function excluirReserva(id) {
    if (window.confirm("Deseja realmente excluir esta reserva?")) {
      fetch(`http://localhost:3000/reservas/${id}`, {
        method: "DELETE",
        credentials: "include",
      })
        .then(async (resposta) => {
          const dados = await resposta.json();
          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível excluir a reserva.");
          }
          return dados;
        })
        .then(() => {
          alert("Reserva excluída com sucesso!");
          buscarReservas();
        })
        .catch((erro) => alert(erro.message));
    }
  }

  function cancelarReserva(id) {
    if (window.confirm("Deseja realmente cancelar esta reserva?")) {
      fetch(`http://localhost:3000/reservas/${id}/cancelar`, {
        method: "PUT",
        credentials: "include",
      })
        .then(async (resposta) => {
          const dados = await resposta.json();
          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível cancelar a reserva.");
          }
          return dados;
        })
        .then(() => {
          alert("Reserva cancelada com sucesso!");
          buscarReservas();
        })
        .catch((erro) => alert(erro.message));
    }
  }

  function registrarPresenca(id) {
    if (window.confirm("Deseja registrar a presença deste aluno?")) {
      fetch(`http://localhost:3000/reservas/${id}/presenca`, {
        method: "PUT",
        credentials: "include",
      })
        .then(async (resposta) => {
          const dados = await resposta.json();
          if (!resposta.ok) {
            throw new Error(dados.mensagem || "Não foi possível registrar a presença.");
          }
          return dados;
        })
        .then(() => {
          alert("Presença registrada com sucesso!");
          buscarReservas();
        })
        .catch((erro) => alert(erro.message));
    }
  }

  return (
    <div className="pagina-reservas">
      <h1 className="text-2xl font-bold text-green-800">Reservas</h1>
      <p className="text-gray-600 mt-2">
        Consulte e acompanhe as reservas de refeições.
      </p>

      {perfil === "ALUNO" && (
        <div className="bg-white p-6 rounded-lg shadow mt-6">
          <h2 className="font-bold text-lg mb-4">
            {idEdicao ? "Editar reserva" : "Fazer uma reserva"}
          </h2>

          <form onSubmit={idEdicao ? salvarEdicao : fazerReserva}>
            <label className="block mb-2">Escolha a refeição:</label>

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

            <button
              type="submit"
              className="bg-green-700 text-white px-5 py-2 rounded w-full sm:w-auto"
            >
              {idEdicao ? "Salvar alterações" : "Reservar"}
            </button>

            {idEdicao && (
              <button
                type="button"
                onClick={() => {
                  setIdEdicao(null);
                  setCardapioId("");
                }}
                className="bg-gray-500 text-white px-5 py-2 rounded mt-2 sm:mt-0 sm:ml-2"
              >
                Cancelar edição
              </button>
            )}
          </form>
        </div>
      )}

      <div className="bg-white p-4 sm:p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">Reservas cadastradas</h2>

        {reservas.length === 0 ? (
          <p>Nenhuma reserva cadastrada.</p>
        ) : (
          reservas.map((reserva) => (
            <div key={reserva.id} className="border-b py-4">
              <h3 className="font-bold">{reserva.aluno}</h3>
              <p>{reserva.refeicao}</p>
              <p className="text-gray-500 text-sm">
                {reserva.data_refeicao} - {reserva.horario}
              </p>
              <p className="text-sm mt-1">Status: {reserva.status}</p>

              {reserva.status === "CONFIRMADA" && (
                <>
                  {perfil === "ALUNO" && (
                    <>
                      <button
                        onClick={() => editarReserva(reserva)}
                        className="bg-blue-600 text-white px-3 py-2 rounded mt-3 mr-2"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => cancelarReserva(reserva.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded mt-3 mr-2"
                      >
                        Cancelar reserva
                      </button>
                      <button
                        onClick={() => excluirReserva(reserva.id)}
                        className="bg-gray-700 text-white px-3 py-2 rounded mt-3"
                      >
                        Excluir
                      </button>
                    </>
                  )}

                  {(perfil === "ADMIN" || perfil === "NUTRICIONISTA") && (
                    <>
                      <button
                        onClick={() => excluirReserva(reserva.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded mt-3 mr-2"
                      >
                        Excluir
                      </button>
                      <button
                        onClick={() => registrarPresenca(reserva.id)}
                        className="bg-blue-600 text-white px-3 py-2 rounded mt-3"
                      >
                        Registrar presença
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          ))
        )}
      </div>

      {idEdicao && perfil !== "ALUNO" && (
        <p>Selecione uma reserva para editar.</p>
      )}
    </div>
  );
}

export default Reservas;
