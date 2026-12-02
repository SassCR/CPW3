import React from "react";
import "./App.css";
import {
  Home,
  Utensils,
  CalendarCheck,
  Users,
  FileText,
  Star,
  Wallet,
  Menu,
  LogIn,
  LogOut,
  Moon,
  Sun,
} from "lucide-react";
import Cardapio from "./pages/cardapio";
import Reservas from "./pages/Reservas";
import Usuarios from "./pages/Usuarios";
import Relatorios from "./pages/Relatorios";
import Avaliacoes from "./pages/Avaliacoes";

function App() {
  const [pagina, setPagina] = React.useState("inicio");
  const [usuario, setUsuario] = React.useState(null);
  const [carregando, setCarregando] = React.useState(true);
  const [menuAberto, setMenuAberto] = React.useState(false);
  const [dados, setDados] = React.useState({
    totalRefeicoes: 0,
    totalReservas: 0,
    mediaAvaliacoes: 0,
    saldo: 0,
    reservasPorRefeicao: [],
    avaliacoesPorNota: [],
    pratoDoDia: null,
  });

  const temporizador = React.useRef(null);
  const ultimoPing = React.useRef(0);
  const encerrandoSessao = React.useRef(false);

  const [modoEscuro, setModoEscuro] = React.useState(() => {
    return localStorage.getItem("tema") === "escuro";
  });

  React.useEffect(() => {
    localStorage.setItem("tema", modoEscuro ? "escuro" : "claro");
  }, [modoEscuro]);

  const perfil = usuario?.tipo_usuario || "ALUNO";

  React.useEffect(() => {
    fetch("http://localhost:3000/auth/usuario", {
      credentials: "include",
    })
      .then((resposta) => {
        if (!resposta.ok) {
          throw new Error("Não autenticado");
        }

        return resposta.json();
      })
      .then((resultado) => {
        setUsuario(resultado);
      })
      .catch(() => {
        setUsuario(null);
      })
      .finally(() => {
        setCarregando(false);
      });
  }, []);

  React.useEffect(() => {
    if (!usuario) return;

    buscarDados();

    const intervalo = setInterval(() => {
      buscarDados();
    }, 10000);

    return () => clearInterval(intervalo);
  }, [usuario]);

  function buscarDados() {
    fetch("http://localhost:3000/dashboard", {
      credentials: "include",
    })
      .then((resposta) => resposta.json())
      .then((resultado) => {
        if (resultado && !resultado.mensagem) {
          setDados(resultado);
        }
      })
      .catch(() => {
        console.log("Erro ao carregar dados do painel.");
      });
  }

  function sair() {
    if (encerrandoSessao.current) return;

    encerrandoSessao.current = true;
    clearTimeout(temporizador.current);

    fetch("http://localhost:3000/auth/logout", {
      method: "POST",
      credentials: "include",
    })
      .catch(() => {
        console.log("Erro ao encerrar sessão no servidor.");
      })
      .finally(() => {
        setUsuario(null);
        setPagina("inicio");
        setMenuAberto(false);
        encerrandoSessao.current = false;
      });
  }

  React.useEffect(() => {
    if (!usuario) return;

    const tempoLimite = 1 * 60 * 1000;

    function reiniciarTemporizador() {
      if (encerrandoSessao.current) return;

      clearTimeout(temporizador.current);

      temporizador.current = setTimeout(() => {
        sair();
      }, tempoLimite);

      const agora = Date.now();

      if (agora - ultimoPing.current >= 60000) {
        ultimoPing.current = agora;

        fetch("http://localhost:3000/auth/usuario", {
          credentials: "include",
        })
          .then((resposta) => {
            if (resposta.status === 401) {
              sair();
            }
          })
          .catch(() => {
            console.log("Erro ao verificar a sessão.");
          });
      }
    }

    const eventos = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "click",
    ];

    eventos.forEach((evento) => {
      window.addEventListener(evento, reiniciarTemporizador);
    });

    reiniciarTemporizador();

    return () => {
      clearTimeout(temporizador.current);

      eventos.forEach((evento) => {
        window.removeEventListener(evento, reiniciarTemporizador);
      });
    };
  }, [usuario]);

  const paginas =
    perfil === "ALUNO"
      ? [
          { nome: "Início", valor: "inicio", icone: Home },
          { nome: "Cardápio", valor: "cardapio", icone: Utensils },
          { nome: "Reservas", valor: "reservas", icone: CalendarCheck },
          { nome: "Avaliações", valor: "avaliacoes", icone: Star },
        ]
      : perfil === "NUTRICIONISTA"
        ? [
            { nome: "Início", valor: "inicio", icone: Home },
            { nome: "Cardápio", valor: "cardapio", icone: Utensils },
            { nome: "Reservas", valor: "reservas", icone: CalendarCheck },
            { nome: "Relatórios", valor: "relatorios", icone: FileText },
            { nome: "Avaliações", valor: "avaliacoes", icone: Star },
          ]
        : [
            { nome: "Início", valor: "inicio", icone: Home },
            { nome: "Cardápio", valor: "cardapio", icone: Utensils },
            { nome: "Reservas", valor: "reservas", icone: CalendarCheck },
            { nome: "Usuários", valor: "usuarios", icone: Users },
            { nome: "Relatórios", valor: "relatorios", icone: FileText },
            { nome: "Avaliações", valor: "avaliacoes", icone: Star },
          ];

  const maiorReserva = Math.max(
    ...dados.reservasPorRefeicao.map((item) => item.total),
    1,
  );

  const maiorAvaliacao = Math.max(
    ...dados.avaliacoesPorNota.map((item) => item.total),
    1,
  );

  function abrirPagina(valor) {
    setPagina(valor);
    setMenuAberto(false);
  }

  if (carregando) {
    return (
      <div className="tela-carregando">
        <p>Carregando...</p>
      </div>
    );
  }

  if (!usuario) {
    return (
      <div className="tela-login">
        <div className="caixa-login">
          <div className="icone-login">
            <Utensils size={32} />
          </div>

          <h1>Refeitório Acadêmico</h1>

          <p className="texto-login">
            Acesse sua conta ou faça seu cadastro para utilizar o sistema.
          </p>

          <a href="http://localhost:3000/auth/google" className="botao-google">
            <LogIn size={20} />
            Entrar com Google
          </a>

          <a
            href="http://localhost:3000/auth/google"
            className="botao-cadastro"
          >
            <Users size={20} />
            Criar minha conta
          </a>

          <p className="aviso-login">
            No primeiro acesso, sua conta será cadastrada como aluno.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`sistema ${modoEscuro ? "tema-escuro" : ""}`}>
      {menuAberto && (
        <div className="fundo-menu" onClick={() => setMenuAberto(false)} />
      )}

      <aside className={`menu-lateral ${menuAberto ? "menu-aberto" : ""}`}>
        <h1>Refeitório Acadêmico</h1>

        <nav>
          {paginas.map((item) => {
            const Icone = item.icone;

            return (
              <p
                key={item.valor}
                className={`item-menu ${pagina === item.valor ? "item-ativo" : ""}`}
                onClick={() => abrirPagina(item.valor)}
              >
                <Icone size={20} />
                {item.nome}
              </p>
            );
          })}
        </nav>
      </aside>

      <main className="conteudo">
        <div className="cabecalho">
          <div className="lado-esquerdo">
            <button
              onClick={() => setMenuAberto(!menuAberto)}
              className="botao-menu"
            >
              <Menu size={22} />
            </button>

            <h1>Refeitório Acadêmico</h1>
          </div>

          <div className="informacoes-usuario">
            <div className="dados-usuario">
              <p>{usuario.nome}</p>
              <span>{perfil}</span>
            </div>

            <button
              onClick={() => setModoEscuro(!modoEscuro)}
              className="botao-tema"
              title={modoEscuro ? "Ativar modo claro" : "Ativar modo escuro"}
              aria-label={
                modoEscuro ? "Ativar modo claro" : "Ativar modo escuro"
              }
            >
              {modoEscuro ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button onClick={sair} className="botao-sair">
              <LogOut size={18} />
              <span>Sair</span>
            </button>
          </div>
        </div>

        {pagina === "inicio" && (
          <div>
            <h2 className="titulo-painel">Painel Principal</h2>

            <p className="descricao-painel">
              Bem-vindo ao sistema de gestão do refeitório.
            </p>

            <div className="grade-cartoes">
              <div className="cartao">
                <div className="icone-cartao verde">
                  <Utensils size={26} />
                </div>
                <div>
                  <h3>Total de refeições</h3>
                  <p className="valor-cartao">{dados.totalRefeicoes}</p>
                </div>
              </div>

              {perfil === "ALUNO" && (
                <div className="cartao">
                  <div className="icone-cartao roxo">
                    <Wallet size={26} />
                  </div>
                  <div>
                    <h3>Meu saldo</h3>
                    <p className="valor-cartao">
                      {Number(dados.saldo || 0).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </p>
                  </div>
                </div>
              )}

              <div className="cartao">
                <div className="icone-cartao azul">
                  <CalendarCheck size={26} />
                </div>
                <div>
                  <h3>Reservas realizadas</h3>
                  <p className="valor-cartao">{dados.totalReservas}</p>
                </div>
              </div>

              <div className="cartao">
                <div className="icone-cartao amarelo">
                  <Star size={26} />
                </div>
                <div>
                  <h3>Média das avaliações</h3>
                  <p className="valor-cartao">{dados.mediaAvaliacoes} / 5</p>
                </div>
              </div>
            </div>

            <div className="cartao prato-dia">
              <div className="titulo-prato">
                <div className="icone-cartao verde">
                  <Utensils size={26} />
                </div>
                <h3>Prato do Dia</h3>
              </div>

              {dados.pratoDoDia ? (
                <div>
                  <h4>{dados.pratoDoDia.nome_refeicao}</h4>
                  <p>
                    {dados.pratoDoDia.descricao || "Sem descrição disponível."}
                  </p>
                  <p className="horario-prato">
                    Horário: {dados.pratoDoDia.horario}
                  </p>
                </div>
              ) : (
                <p>Nenhuma refeição cadastrada para hoje.</p>
              )}
            </div>

            <div className="grade-graficos">
              <div className="cartao grafico">
                <h3>Reservas por refeição</h3>

                {dados.reservasPorRefeicao.length === 0 ? (
                  <p>Nenhuma refeição cadastrada.</p>
                ) : (
                  <div className="lista-barras">
                    {dados.reservasPorRefeicao.map((item, index) => (
                      <div key={index}>
                        <div className="informacao-barra">
                          <span>{item.refeicao}</span>
                          <strong>{item.total}</strong>
                        </div>

                        <div className="fundo-barra">
                          <div
                            className="barra barra-verde"
                            style={{
                              width: `${(item.total / maiorReserva) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="cartao grafico">
                <h3>Avaliações dos alunos</h3>

                <div className="lista-barras">
                  {[5, 4, 3, 2, 1].map((nota) => {
                    const avaliacao = dados.avaliacoesPorNota.find(
                      (item) => item.nota === nota,
                    );

                    const total = avaliacao ? avaliacao.total : 0;

                    return (
                      <div key={nota}>
                        <div className="informacao-barra">
                          <span>Nota {nota}</span>
                          <strong>{total}</strong>
                        </div>

                        <div className="fundo-barra">
                          <div
                            className="barra barra-amarela"
                            style={{
                              width: `${(total / maiorAvaliacao) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {pagina === "cardapio" && <Cardapio perfil={perfil} />}
        {pagina === "reservas" && <Reservas perfil={perfil} />}
        {pagina === "usuarios" && perfil === "ADMIN" && <Usuarios />}
        {pagina === "relatorios" && perfil !== "ALUNO" && <Relatorios />}
        {pagina === "avaliacoes" && <Avaliacoes perfil={perfil} />}
      </main>
    </div>
  );
}

export default App;
