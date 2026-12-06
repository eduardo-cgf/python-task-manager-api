
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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

  // Criação
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Edição
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPriority, setEditPriority] = useState<"low" | "medium" | "high">("medium");
  const [editDueDate, setEditDueDate] = useState("");
  const [editCompleted, setEditCompleted] = useState(false);

  // Ações
  const [updating, setUpdating] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    async function loadTasks() {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      try {
        const response = await fetch(`${API_URL}/tasks`, {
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
        setError(
          err instanceof Error
            ? err.message
            : "Erro ao conectar com o servidor."
        );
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

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setCreating(true);
    setCreateError("");

    try {
      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          category: category.trim() || null,
          priority,
          due_date: dueDate || null,
        }),
      });

      if (response.status === 401) {
        sessionStorage.removeItem("access_token");
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Não foi possível criar a tarefa."
        );
      }

      setTasks((current) => [...current, data]);
      setTitle("");
      setDescription("");
      setCategory("");
      setPriority("medium");
      setDueDate("");
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Erro ao criar a tarefa."
      );
    } finally {
      setCreating(false);
    }
  }

  function startEditing(task: Task) {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditCategory(task.category || "");
    setEditPriority(task.priority);
    setEditDueDate(task.due_date || "");
    setEditCompleted(task.completed);
    setActionError("");
  }

  function cancelEditing() {
    setEditingTaskId(null);
    setActionError("");
  }

  async function handleUpdateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (editingTaskId === null) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setUpdating(true);
    setActionError("");

    try {
      const response = await fetch(`${API_URL}/tasks/${editingTaskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          category: editCategory.trim() || null,
          completed: editCompleted,
          priority: editPriority,
          due_date: editDueDate || null,
        }),
      });

      if (response.status === 401) {
        sessionStorage.removeItem("access_token");
        navigate("/", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Não foi possível atualizar a tarefa."
        );
      }

      setTasks((current) =>
        current.map((task) => (task.id === editingTaskId ? data : task))
      );

      setEditingTaskId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Erro ao atualizar a tarefa."
      );
    } finally {
      setUpdating(false);
    }
  }

  async function handleDeleteTask(taskId: number) {
    const confirmed = window.confirm(
      "Tem certeza de que deseja excluir esta tarefa?"
    );

    if (!confirmed) return;

    const token = sessionStorage.getItem("access_token");

    if (!token) {
      navigate("/", { replace: true });
      return;
    }

    setDeletingTaskId(taskId);
    setActionError("");

    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "DELETE",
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
        throw new Error("Não foi possível excluir a tarefa.");
      }

      setTasks((current) => current.filter((task) => task.id !== taskId));

      if (editingTaskId === taskId) {
        setEditingTaskId(null);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Erro ao excluir a tarefa."
      );
    } finally {
      setDeletingTaskId(null);
    }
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

        <button className="logout-button" onClick={handleLogout}>
          Sair
        </button>
      </header>

      <section className="dashboard-content">
        <section className="dashboard-create-section">
          <h2>Nova tarefa</h2>

          <form onSubmit={handleCreateTask} className="task-form">
            <div className="form-group">
              <label htmlFor="task-title">Título</label>
              <input
                id="task-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex.: Estudar Python"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-description">Descrição</label>
              <textarea
                id="task-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Descreva sua tarefa..."
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-category">Categoria</label>
              <input
                id="task-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Ex.: Estudos"
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-priority">Prioridade</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as "low" | "medium" | "high")
                }
              >
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-due-date">Prazo</label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </div>

            {createError && (
              <p className="form-message error" role="alert">
                {createError}
              </p>
            )}

            <button type="submit" className="login-button" disabled={creating}>
              {creating ? "Criando tarefa..." : "Adicionar tarefa"}
            </button>
          </form>
        </section>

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

              {actionError && (
                <p className="form-message error" role="alert">
                  {actionError}
                </p>
              )}

              {tasks.length === 0 ? (
                <p>Você ainda não possui tarefas cadastradas.</p>
              ) : (
                <div className="dashboard-task-list">
                  {tasks.map((task) => (
                    <article className="dashboard-task" key={task.id}>
                      {editingTaskId === task.id ? (
                        <form
                          className="task-edit-form"
                          onSubmit={handleUpdateTask}
                        >
                          <div className="form-group">
                            <label htmlFor={`edit-title-${task.id}`}>
                              Título
                            </label>
                            <input
                              id={`edit-title-${task.id}`}
                              value={editTitle}
                              onChange={(event) =>
                                setEditTitle(event.target.value)
                              }
                              required
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor={`edit-description-${task.id}`}>
                              Descrição
                            </label>
                            <textarea
                              id={`edit-description-${task.id}`}
                              value={editDescription}
                              onChange={(event) =>
                                setEditDescription(event.target.value)
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor={`edit-category-${task.id}`}>
                              Categoria
                            </label>
                            <input
                              id={`edit-category-${task.id}`}
                              value={editCategory}
                              onChange={(event) =>
                                setEditCategory(event.target.value)
                              }
                            />
                          </div>

                          <div className="form-group">
                            <label htmlFor={`edit-priority-${task.id}`}>
                              Prioridade
                            </label>
                            <select
                              id={`edit-priority-${task.id}`}
                              value={editPriority}
                              onChange={(event) =>
                                setEditPriority(
                                  event.target.value as
                                    | "low"
                                    | "medium"
                                    | "high"
                                )
                              }
                            >
                              <option value="low">Baixa</option>
                              <option value="medium">Média</option>
                              <option value="high">Alta</option>
                            </select>
                          </div>

                          <div className="form-group">
                            <label htmlFor={`edit-date-${task.id}`}>
                              Prazo
                            </label>
                            <input
                              id={`edit-date-${task.id}`}
                              type="date"
                              value={editDueDate}
                              onChange={(event) =>
                                setEditDueDate(event.target.value)
                              }
                            />
                          </div>

                          <label className="task-completed-control">
                            <input
                              type="checkbox"
                              checked={editCompleted}
                              onChange={(event) =>
                                setEditCompleted(event.target.checked)
                              }
                            />
                            Tarefa concluída
                          </label>

                          <div className="task-actions">
                            <button
                              type="submit"
                              className="task-action-button"
                              disabled={updating}
                            >
                              {updating ? "Salvando..." : "Salvar"}
                            </button>

                            <button
                              type="button"
                              className="task-action-button"
                              onClick={cancelEditing}
                              disabled={updating}
                            >
                              Cancelar
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="task-main-info">
                            <h3>{task.title}</h3>

                            {task.description && <p>{task.description}</p>}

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

                          <div className="task-actions">
                            <button
                              type="button"
                              className="task-action-button"
                              onClick={() => startEditing(task)}
                              disabled={deletingTaskId !== null}
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              className="task-action-button delete"
                              onClick={() => handleDeleteTask(task.id)}
                              disabled={deletingTaskId !== null}
                            >
                              {deletingTaskId === task.id
                                ? "Excluindo..."
                                : "Excluir"}
                            </button>
                          </div>
                        </>
                      )}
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