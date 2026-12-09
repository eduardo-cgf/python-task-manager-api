import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/api";
import "../App.css";
import "./auth/index.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "E-mail ou senha incorretos."
        );
      }

      if (!data.access_token) {
        throw new Error("O servidor não retornou um token válido.");
      }

      sessionStorage.setItem("access_token", data.access_token);

      navigate("/dashboard");

    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Não foi possível conectar ao servidor.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>Task Manager</span>
        </div>

        <div className="login-content">
          <span className="eyebrow">BEM-VINDO DE VOLTA</span>

          <h1>Organize suas tarefas. Alcance seus objetivos.</h1>

          <p className="subtitle">
            Entre na sua conta para continuar organizando
            seu dia e acompanhando seu progresso.
          </p>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {error && (
              <p className="form-message error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar na minha conta"}
            </button>
          </form>

          <p className="register-link">
            Ainda não tem uma conta?{" "}
            <a href="/register">Criar conta</a>
          </p>
        </div>

        <footer className="login-footer">
          © 2026 Task Manager. Todos os direitos reservados.
        </footer>
      </section>

      <section className="visual-panel">
        <div className="visual-content">
          <div className="visual-decoration">✦</div>

          <h2>Menos desorganização. Mais realizações.</h2>

          <p>
            Um lugar para planejar, acompanhar e concluir
            tudo aquilo que importa.
          </p>

          <div className="task-preview">
            <div className="preview-header">
              <span>Seu dia, organizado</span>
              <span className="preview-date">HOJE</span>
            </div>

            <div className="preview-task">
              <span className="task-check">✓</span>
              <span>Estudar programação</span>
              <span className="task-tag">Concluída</span>
            </div>

            <div className="preview-task">
              <span className="task-check empty"></span>
              <span>Finalizar projeto</span>
              <span className="task-tag pending">Pendente</span>
            </div>

            <div className="preview-task">
              <span className="task-check empty"></span>
              <span>Revisar atividades</span>
              <span className="task-tag pending">Pendente</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;