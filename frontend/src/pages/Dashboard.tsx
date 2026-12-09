import { useEffect, useState } from "react";
import {
  ListTodo,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../services/api";
import type { Task } from "../types/task";
import "../App.css";
import "./Dashboard.css";

/* Configurações compartilhadas */
import "./Dashboard/variables.css";

/* Componentes */
import "./Dashboard/layout.css";
import "./Dashboard/sidebar.css";
import "./Dashboard/stats.css";
import "./Dashboard/forms.css";
import "./Dashboard/tasks.css";

/* Responsividade */
import "./Dashboard/responsive.css";

type Priority = "low" | "medium" | "high";
type StatusFilter = "all" | "pending" | "completed";

type TaskFilters = {
  search: string;
  priority: "" | Priority;
  status: StatusFilter;
  dueDateFrom: string;
  dueDateTo: string;
};

const PAGE_SIZE = 10;

const EMPTY_FILTERS: TaskFilters = {
  search: "",
  priority: "",
  status: "all",
  dueDateFrom: "",
  dueDateTo: "",
};

function getErrorMessage(data: unknown, fallback: string): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "detail" in data &&
    typeof data.detail === "string"
  ) {
    return data.detail;
  }

  return fallback;
}

function Dashboard() {
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Filtros digitados no formulário e filtros efetivamente aplicados.
  const [filterDraft, setFilterDraft] = useState<TaskFilters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] =
    useState<TaskFilters>(EMPTY_FILTERS);

  // Paginação feita no backend.
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Criação
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  // Edição
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("medium");
  const [editDueDate, setEditDueDate] = useState("");
  const [editCompleted, setEditCompleted] = useState(false);

  // Ações
  const [updating, setUpdating] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadTasks() {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        navigate("/", { replace: true });
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (appliedFilters.search.trim()) {
          params.set("search", appliedFilters.search.trim());
        }

        if (appliedFilters.priority) {
          params.set("priority", appliedFilters.priority);
        }

        if (appliedFilters.status === "completed") {
          params.set("completed", "true");
        } else if (appliedFilters.status === "pending") {
          params.set("completed", "false");
        }

        if (appliedFilters.dueDateFrom) {
          params.set("due_date_from", appliedFilters.dueDateFrom);
        }

        if (appliedFilters.dueDateTo) {
          params.set("due_date_to", appliedFilters.dueDateTo);
        }

        // Busca um item extra para saber se existe próxima página.
        params.set("skip", String((page - 1) * PAGE_SIZE));
        params.set("limit", String(PAGE_SIZE + 1));

        const response = await fetch(
          `${API_URL}/tasks?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          sessionStorage.removeItem("access_token");
          navigate("/", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Não foi possível carregar suas tarefas.");
        }

        const data: Task[] = await response.json();

        if (cancelled) return;

        setHasNextPage(data.length > PAGE_SIZE);
        setTasks(data.slice(0, PAGE_SIZE));
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Erro ao conectar com o servidor."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTasks();

    return () => {
      cancelled = true;
    };
  }, [navigate, appliedFilters, page, refreshKey]);

  function handleLogout() {
    sessionStorage.removeItem("access_token");
    navigate("/", { replace: true });
  }

  function handleSidebarNavigation(status: StatusFilter) {
  const nextFilters = {
    ...appliedFilters,
    status,
  };

  setFilterDraft(nextFilters);
  setAppliedFilters(nextFilters);
  setPage(1);
  setMobileSidebarOpen(false);

  document
    .getElementById("dashboard-task-section")
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function handleOverviewNavigation() {
  const nextFilters = { ...EMPTY_FILTERS };

  setFilterDraft(nextFilters);
  setAppliedFilters(nextFilters);
  setPage(1);
  setMobileSidebarOpen(false);

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

  function handleApplyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (
      filterDraft.dueDateFrom &&
      filterDraft.dueDateTo &&
      filterDraft.dueDateFrom > filterDraft.dueDateTo
    ) {
      setError("A data inicial não pode ser posterior à data final.");
      return;
    }

    setError("");
    setPage(1);
    setAppliedFilters({ ...filterDraft });
  }

  function handleClearFilters() {
    setFilterDraft(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
    setPage(1);
    setError("");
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

      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Não foi possível criar a tarefa.")
        );
      }

      setTitle("");
      setDescription("");
      setCategory("");
      setPriority("medium");
      setDueDate("");
      setPage(1);
      setRefreshKey((current) => current + 1);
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

      const data: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Não foi possível atualizar a tarefa.")
        );
      }

      setEditingTaskId(null);
      setRefreshKey((current) => current + 1);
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

      if (editingTaskId === taskId) {
        setEditingTaskId(null);
      }

      // Recarrega a página atual para manter filtros e contagem consistentes.
      setRefreshKey((current) => current + 1);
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

  const hasActiveFilters =
    appliedFilters.search !== "" ||
    appliedFilters.priority !== "" ||
    appliedFilters.status !== "all" ||
    appliedFilters.dueDateFrom !== "" ||
    appliedFilters.dueDateTo !== "";

  if (loading && tasks.length === 0) {
    return <main className="dashboard-page">Carregando suas tarefas...</main>;
  }

  return (
    <main
    className={`dashboard-page ${
      sidebarCollapsed ? "sidebar-collapsed" : ""
    }`}
  >
    {mobileSidebarOpen && (
      <button
        type="button"
        className="sidebar-overlay"
        onClick={() => setMobileSidebarOpen(false)}
        aria-label="Fechar menu"
      />
    )}

    <aside
      className={`dashboard-sidebar ${
        sidebarCollapsed ? "collapsed" : ""
      } ${mobileSidebarOpen ? "mobile-open" : ""}`}
    >
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <div className="brand-icon">✓</div>
          <span>Task Manager</span>
        </div>

        <button
          type="button"
          className="sidebar-collapse-button"
          onClick={() => setSidebarCollapsed((current) => !current)}
          aria-label={
            sidebarCollapsed ? "Expandir menu" : "Recolher menu"
          }
          title={sidebarCollapsed ? "Expandir menu" : "Recolher menu"}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
      </div>

      <nav className="sidebar-navigation" aria-label="Navegação principal">
        <span className="sidebar-section-label">MENU</span>

        <button
          type="button"
          className="sidebar-nav-item"
          onClick={handleOverviewNavigation}
          title="Visão geral"
        >
          <LayoutDashboard size={20} />
          <span>Visão geral</span>
        </button>

        <span className="sidebar-section-label">TAREFAS</span>

        <button
          type="button"
          className={`sidebar-nav-item ${
            appliedFilters.status === "all" ? "active" : ""
          }`}
          onClick={() => handleSidebarNavigation("all")}
          title="Todas as tarefas"
        >
          <ListTodo size={20} />
          <span>Todas as tarefas</span>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${
            appliedFilters.status === "pending" ? "active" : ""
          }`}
          onClick={() => handleSidebarNavigation("pending")}
          title="Pendentes"
        >
          <Clock3 size={20} />
          <span>Pendentes</span>
        </button>

        <button
          type="button"
          className={`sidebar-nav-item ${
            appliedFilters.status === "completed" ? "active" : ""
          }`}
          onClick={() => handleSidebarNavigation("completed")}
          title="Concluídas"
        >
          <CheckCircle2 size={20} />
          <span>Concluídas</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-nav-item sidebar-logout"
          onClick={handleLogout}
          title="Sair"
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </aside>

    <div className="dashboard-main">
      <header className="dashboard-header">
        <div className="dashboard-header-title">
          <button
          type="button"
          className="mobile-menu-button"
          onClick={() => {
            setMobileSidebarOpen((current) => !current);
            setSidebarCollapsed(false);
          }}
          aria-label={mobileSidebarOpen ? "Fechar menu" : "Abrir menu"}
        >
          {mobileSidebarOpen ? (
            <PanelLeftClose size={21} />
          ) : (
            <PanelLeftOpen size={21} />
          )}
        </button>

          <div>
            <span className="dashboard-eyebrow">TASK MANAGER</span>
            <h1>Visão geral</h1>
          </div>
        </div>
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
                  setPriority(event.target.value as Priority)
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
            <section className="dashboard-stats" id="dashboard-overview">
              <article className="stat-card stat-card--total">
                <div className="stat-card-heading">
                  <span>Tarefas nesta página</span>
                  <span className="stat-card-icon">
                    <ListTodo size={19} strokeWidth={2} />
                  </span>
                </div>
                <strong>{tasks.length}</strong>
                <div className="stat-card-indicator" />
              </article>

              <article className="stat-card stat-card--completed">
                <div className="stat-card-heading">
                  <span>Concluídas nesta página</span>
                  <span className="stat-card-icon">
                    <CheckCircle2 size={19} strokeWidth={2} />
                  </span>
                </div>
                <strong>{completedTasks}</strong>
                <div className="stat-card-indicator" />
              </article>

              <article className="stat-card stat-card--pending">
                <div className="stat-card-heading">
                  <span>Pendentes nesta página</span>
                  <span className="stat-card-icon">
                    <Clock3 size={19} strokeWidth={2} />
                  </span>
                </div>
                <strong>{pendingTasks}</strong>
                <div className="stat-card-indicator" />
              </article>

              <article className="stat-card stat-card--priority">
                <div className="stat-card-heading">
                  <span>Alta prioridade nesta página</span>
                  <span className="stat-card-icon">
                    <AlertCircle size={19} strokeWidth={2} />
                  </span>
                </div>
                <strong>{highPriorityTasks}</strong>
                <div className="stat-card-indicator" />
              </article>
            </section>

            <section
              className="dashboard-task-section"
              id="dashboard-task-section"
            >
              <h2>Minhas tarefas</h2>

              <form
                className="task-filters-form"
                onSubmit={handleApplyFilters}
              >
                <div className="form-group task-search-field">
                  <label htmlFor="task-search">Buscar tarefas</label>
                  <input
                    id="task-search"
                    type="search"
                    placeholder="Digite título ou descrição..."
                    value={filterDraft.search}
                    onChange={(event) =>
                      setFilterDraft((current) => ({
                        ...current,
                        search: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="filter-priority">Prioridade</label>
                  <select
                    id="filter-priority"
                    value={filterDraft.priority}
                    onChange={(event) =>
                      setFilterDraft((current) => ({
                        ...current,
                        priority: event.target.value as "" | Priority,
                      }))
                    }
                  >
                    <option value="">Todas</option>
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="filter-status">Status</label>
                  <select
                    id="filter-status"
                    value={filterDraft.status}
                    onChange={(event) =>
                      setFilterDraft((current) => ({
                        ...current,
                        status: event.target.value as StatusFilter,
                      }))
                    }
                  >
                    <option value="all">Todas</option>
                    <option value="pending">Pendentes</option>
                    <option value="completed">Concluídas</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="filter-date-from">Prazo a partir de</label>
                  <input
                    id="filter-date-from"
                    type="date"
                    max={filterDraft.dueDateTo || undefined}
                    value={filterDraft.dueDateFrom}
                    onChange={(event) =>
                      setFilterDraft((current) => ({
                        ...current,
                        dueDateFrom: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="filter-date-to">Prazo até</label>
                  <input
                    id="filter-date-to"
                    type="date"
                    min={filterDraft.dueDateFrom || undefined}
                    value={filterDraft.dueDateTo}
                    onChange={(event) =>
                      setFilterDraft((current) => ({
                        ...current,
                        dueDateTo: event.target.value,
                      }))
                    }
                  />
                </div>

                <div className="task-filter-actions">
                  <button type="submit" className="task-action-button">
                    Aplicar filtros
                  </button>

                  <button
                    type="button"
                    className="task-action-button"
                    onClick={handleClearFilters}
                  >
                    Limpar
                  </button>
                </div>
              </form>

              {actionError && (
                <p className="form-message error" role="alert">
                  {actionError}
                </p>
              )}

              {loading ? (
                <p>Atualizando tarefas...</p>
              ) : tasks.length === 0 ? (
                <p>
                  {hasActiveFilters
                    ? "Nenhuma tarefa encontrada com esses filtros."
                    : "Você ainda não possui tarefas cadastradas."}
                </p>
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
                                setEditPriority(event.target.value as Priority)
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

                            <span className={`task-priority ${task.priority}`}>
                              Prioridade:{" "}
                              {task.priority === "low"
                                ? "Baixa"
                                : task.priority === "medium"
                                  ? "Média"
                                  : "Alta"}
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

              <div className="task-pagination">
                <button
                  type="button"
                  className="task-page-button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1 || loading}
                  aria-label="Página anterior"
                >
                  <ChevronLeft size={19} />
                </button>

                <span className="task-page-indicator">
                  Página <strong>{page}</strong>
                </span>

                <button
                  type="button"
                  className="task-page-button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={!hasNextPage || loading}
                  aria-label="Próxima página"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </section>
          </>
        )}
      </section>
    </div>
    </main>
  );
}

export default Dashboard;