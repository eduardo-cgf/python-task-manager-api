import { useState } from "react";
import "../App.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    console.log("Nome:", name);
    console.log("E-mail:", email);
    console.log("Senha preenchida:", password.length > 0);

    // Futuramente conectaremos ao endpoint de cadastro.
  }

  return (
    <main className="login-page">
      <section className="login-panel">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>Task Manager</span>
        </div>

        <div className="login-content">
          <span className="eyebrow">CRIE SUA CONTA</span>

          <h1>Comece a organizar sua rotina.</h1>

          <p className="subtitle">
            Crie sua conta e tenha suas tarefas organizadas
            em um só lugar.
          </p>

          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="name">Nome</label>
              <input
                id="name"
                type="text"
                placeholder="Seu nome"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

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
                placeholder="Crie uma senha"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <button type="submit" className="login-button">
              Criar minha conta
            </button>
          </form>

          <p className="register-link">
            Já possui uma conta? <a href="/">Fazer login</a>
          </p>
        </div>

        <footer className="login-footer">
          © 2026 Task Manager. Todos os direitos reservados.
        </footer>
      </section>

      <section className="visual-panel">
        <div className="visual-content">
          <div className="visual-decoration">✦</div>

          <h2>Seus objetivos merecem organização.</h2>

          <p>
            Transforme suas ideias em tarefas e suas tarefas
            em realizações.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;