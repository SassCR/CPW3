import { useEffect, useState } from "react";

function Relatorios() {
  const [reservas, setReservas] = useState([]);
  const [periodo, setPeriodo] = useState("diario");
  const [data, setData] = useState("");
  const [mes, setMes] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/reservas", {
      credentials: "include",
    })
      .then((resposta) => {
        if (!resposta.ok) {
          throw new Error("Não foi possível carregar as reservas.");
        }

        return resposta.json();
      })
      .then((dados) => {
        setReservas(Array.isArray(dados) ? dados : []);
      })
      .catch((erro) => {
        alert(erro.message);
      });
  }, []);

  const confirmadas = reservas.filter(
    (reserva) => reserva.status === "CONFIRMADA",
  ).length;
  const presentes = reservas.filter(
    (reserva) => reserva.status === "PRESENTE",
  ).length;
  const canceladas = reservas.filter(
    (reserva) => reserva.status === "CANCELADA",
  ).length;

  function gerarPDF() {
    if (periodo === "diario" && !data) {
      alert("Selecione uma data.");
      return;
    }

    if (periodo === "mensal" && !mes) {
      alert("Selecione um mês.");
      return;
    }

    const parametros =
      periodo === "diario"
        ? `periodo=diario&data=${data}`
        : `periodo=mensal&mes=${mes}`;

    window.open(`http://localhost:3000/relatorios/pdf?${parametros}`, "_blank");
  }

  return (
    <div className="pagina-relatorios">
      <h1 className="text-2xl font-bold text-green-800">Relatórios</h1>

      <p className="text-gray-600 mt-2">
        Consulte os relatórios de consumo do refeitório.
      </p>

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">Gerar relatório</h2>

        <label className="block mb-2">Escolha o período:</label>

        <select
          value={periodo}
          onChange={(evento) => setPeriodo(evento.target.value)}
          className="border rounded p-2 w-full mb-4"
        >
          <option value="diario">Diário</option>
          <option value="mensal">Mensal</option>
        </select>

        {periodo === "diario" && (
          <div>
            <label className="block mb-2">Escolha a data:</label>

            <input
              type="date"
              value={data}
              onChange={(evento) => setData(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
            />
          </div>
        )}

        {periodo === "mensal" && (
          <div>
            <label className="block mb-2">Escolha o mês:</label>

            <input
              type="month"
              value={mes}
              onChange={(evento) => setMes(evento.target.value)}
              className="border rounded p-2 w-full mb-4"
            />
          </div>
        )}

        <button
          onClick={gerarPDF}
          className="bg-green-700 text-white px-5 py-2 rounded w-full sm:w-auto"
        >
          Gerar PDF
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow mt-6">
        <h2 className="font-bold text-lg mb-4">Resumo das reservas</h2>

        <div className="mb-4">
          <p className="text-gray-600">Total de reservas:</p>
          <p className="text-3xl font-bold text-green-800">{reservas.length}</p>
        </div>

        <div className="mb-4">
          <p className="text-gray-600">Reservas confirmadas:</p>
          <p className="text-2xl font-bold">{confirmadas}</p>
        </div>

        <div className="mb-4">
          <p className="text-gray-600">Alunos presentes:</p>
          <p className="text-2xl font-bold">{presentes}</p>
        </div>

        <div>
          <p className="text-gray-600">Reservas canceladas:</p>
          <p className="text-2xl font-bold">{canceladas}</p>
        </div>
      </div>
    </div>
  );
}

export default Relatorios;
