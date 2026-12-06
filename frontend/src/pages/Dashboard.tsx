import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/api";
import type { Task } from "../types/task";
import "../App.css";
import "./Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTasks() {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      try {
        const response = await fetch(`${API_URL}/tasks`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          sessionStorage.removeItem("access_token");
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Não foi possível carregar suas tarefas.");
        }

        const data: Task[] = await response.json();
        setTasks(data);

      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Erro ao conectar com o servidor.");
        }
      } finally {
        setLoading(false);
      }
    }

    loadTasks();
  }, [navigate]);

  function handleLogout() {
    sessionStorage.removeItem("access_token");
    navigate("/", { replace: true });
  }

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.filter((task) => !task.completed).length;
  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "high" && !task.completed
  ).length;

  if (loading) {
    return <main className="dashboard-page">Carregando suas tarefas...</main>;
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>Task Manager</span>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
        >
          Sair
        </button>
      </header>

      <section className="dashboard-content">
        <div className="dashboard-welcome">
          <span className="eyebrow">PAINEL PRINCIPAL</span>
          <h1>Suas tarefas, em um só lugar.</h1>
          <p className="subtitle">
            Acompanhe seu progresso e mantenha sua rotina organizada.
          </p>
        </div>

        {error && (
          <p className="form-message error" role="alert">
            {error}
          </p>
        )}

        {!error && (
          <>
            <section className="dashboard-stats">
              <article className="stat-card">
                <span>Total de tarefas</span>
                <strong>{tasks.length}</strong>
              </article>

              <article className="stat-card">
                <span>Concluídas</span>
                <strong>{completedTasks}</strong>
              </article>

              <article className="stat-card">
                <span>Pendentes</span>
                <strong>{pendingTasks}</strong>
              </article>

              <article className="stat-card">
                <span>Alta prioridade</span>
                <strong>{highPriorityTasks}</strong>
              </article>
            </section>

            <section className="dashboard-task-section">
              <h2>Minhas tarefas</h2>

              {tasks.length === 0 ? (
                <p>Você ainda não possui tarefas cadastradas.</p>
              ) : (
                <div className="dashboard-task-list">
                  {tasks.map((task) => (
                    <article className="dashboard-task" key={task.id}>
                      <div>
                        <h3>{task.title}</h3>

                        {task.description && (
                          <p>{task.description}</p>
                        )}

                        <span className="task-category">
                          {task.category || "Sem categoria"}
                        </span>
                      </div>

                      <div className="task-information">
                        <span
                          className={`task-status ${
                            task.completed ? "completed" : "pending"
                          }`}
                        >
                          {task.completed ? "Concluída" : "Pendente"}
                        </span>

                        <span className="task-priority">
                          Prioridade: {task.priority}
                        </span>

                        {task.due_date && (
                          <span className="task-due-date">
                            Prazo: {task.due_date}
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}

export default Dashboard;