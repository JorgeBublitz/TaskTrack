import { useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { BrandLogo } from '../components/BrandLogo';
import { Dropdown, type DropdownOption } from '../components/Dropdown';
import { ProfilePanel } from '../components/ProfilePanel';
import { TaskCard } from '../components/TaskCard';
import { TaskForm } from '../components/TaskForm';
import { ThemeIcon } from '../components/ThemeIcon';
import { EMPTY_TASK, STATUS_LABEL, isOverdue } from '../constants';
import { useTheme } from '../contexts/ThemeContext';
import type { Session } from '../contexts/AuthContext';
import { api } from '../services/api';
import type { Priority, Task, TaskInput, TaskStatus, User } from '../types';

type StatusFilter = TaskStatus | '';

interface Filters {
  status: StatusFilter;
  priority: Priority | '';
  tag: string;
}

interface Notice {
  kind: 'success' | 'error';
  text: string;
}

const NO_FILTERS: Filters = { status: '', priority: '', tag: '' };

const STATUS_OPTIONS: DropdownOption<StatusFilter>[] = [
  { value: '', label: 'Todos os status' },
  { value: 'pending', label: STATUS_LABEL.pending },
  { value: 'in_progress', label: STATUS_LABEL.in_progress },
  { value: 'done', label: STATUS_LABEL.done },
];

const PRIORITY_OPTIONS: DropdownOption<Priority | ''>[] = [
  { value: '', label: 'Todas as prioridades' },
  { value: 'high', label: 'Alta' },
  { value: 'medium', label: 'Média' },
  { value: 'low', label: 'Baixa' },
];

function matchesFilters(task: Task, active: Filters): boolean {
  if (active.status && task.status !== active.status) return false;
  if (active.priority && task.priority !== active.priority) return false;
  if (active.tag && !task.tags.includes(active.tag)) return false;
  return true;
}

export function DashboardPage({ session, onLogout, onProfileUpdated }: { session: Session; onLogout: () => void; onProfileUpdated: (user: User) => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<TaskInput>(EMPTY_TASK);
  const [editing, setEditing] = useState<Task | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);
  const [page, setPage] = useState<'tasks' | 'profile'>('tasks');
  const { theme, toggleTheme } = useTheme();
  const formDialogRef = useRef<HTMLDialogElement>(null);

  const { token } = session;

  useEffect(() => {
    const dialog = formDialogRef.current;
    if (!dialog) return;
    if (showForm && !dialog.open) dialog.showModal();
    if (!showForm && dialog.open) dialog.close();
  }, [showForm]);

  // Carrega a lista completa uma vez e filtra no cliente. Assim os contadores da
  // navegação refletem o total real, e trocar de filtro não dispara requisição.
  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      try {
        const result = await api.tasks(token, new URLSearchParams());
        if (active) setTasks(result.tasks);
      } catch (err) {
        if (active) {
          setNotice({
            kind: 'error',
            text: err instanceof Error ? err.message : 'Não foi possível carregar suas tarefas.',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [token]);

  // Sucesso some sozinho; erro fica até o usuário fechar.
  useEffect(() => {
    if (notice?.kind !== 'success') return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const counts = useMemo<Record<StatusFilter, number>>(
    () => ({
      '': tasks.length,
      pending: tasks.filter((task) => task.status === 'pending').length,
      in_progress: tasks.filter((task) => task.status === 'in_progress').length,
      done: tasks.filter((task) => task.status === 'done').length,
    }),
    [tasks],
  );

  const tags = useMemo(
    () => [...new Set(tasks.flatMap((task) => task.tags))].sort(),
    [tasks],
  );

  const visible = useMemo(
    () => tasks.filter((task) => matchesFilters(task, filters)),
    [tasks, filters],
  );

  const done = counts.done;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const filtersActive = Object.values(filters).some(Boolean);

  const tagOptions = useMemo<DropdownOption<string>[]>(
    () => [{ value: '', label: 'Todas as tags' }, ...tags.map((tag) => ({ value: tag, label: tag }))],
    [tags],
  );

  function startNew() {
    setEditing(null);
    setDraft(EMPTY_TASK);
    setShowForm(true);
  }

  function startEdit(task: Task) {
    setEditing(task);
    setDraft({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate?.slice(0, 10) ?? null,
      priority: task.priority,
      status: task.status,
      tags: task.tags,
    });
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditing(null);
    setDraft(EMPTY_TASK);
  }

  async function handleSubmit() {
    if (saving) return;
    setSaving(true);
    setNotice(null);

    try {
      const result = editing
        ? await api.updateTask(token, editing._id, draft)
        : await api.createTask(token, draft);

      setTasks((current) =>
        editing
          ? current.map((task) => (task._id === result.task._id ? result.task : task))
          : [result.task, ...current],
      );
      closeForm();
      setNotice({ kind: 'success', text: editing ? 'Tarefa atualizada.' : 'Tarefa criada.' });
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Não foi possível salvar a tarefa.',
      });
    } finally {
      setSaving(false);
    }
  }

  /**
   * Único ponto de escrita do status. Vale tanto para o atalho do checkbox
   * quanto para o select do card, então os dois nunca divergem.
   */
  async function applyStatus(task: Task, status: TaskStatus) {
    if (task.status === status) return;
    setBusyId(task._id);

    try {
      const result = await api.updateTask(token, task._id, { status });
      setTasks((current) => current.map((item) => (item._id === task._id ? result.task : item)));

      const label = STATUS_LABEL[result.task.status].toLowerCase();
      setNotice({
        kind: 'success',
        text: matchesFilters(result.task, filters)
          ? `"${result.task.title}" agora está ${label}.`
          : `"${result.task.title}" foi para ${label} e saiu do filtro atual.`,
      });
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Não foi possível alterar o status.',
      });
    } finally {
      setBusyId(null);
    }
  }

  function handleToggleDone(task: Task) {
    void applyStatus(task, task.status === 'done' ? 'pending' : 'done');
  }

  function handleStatusChange(task: Task, status: TaskStatus) {
    void applyStatus(task, status);
  }

  function requestDelete(task: Task) {
    setPendingDelete(task);
  }

  async function confirmDelete() {
    const task = pendingDelete;
    if (!task) return;

    setPendingDelete(null);
    setBusyId(task._id);

    try {
      await api.deleteTask(token, task._id);
      setTasks((current) => current.filter((item) => item._id !== task._id));
      if (editing?._id === task._id) closeForm();
      setNotice({ kind: 'success', text: 'Tarefa excluída.' });
    } catch (err) {
      setNotice({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Não foi possível excluir a tarefa.',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="app-shell app-shell-main">
      <section className="workspace main-workspace">
        <header className="app-topnav">
          <BrandLogo />
          <nav aria-label="Navegação principal" className="topnav-actions">
            <button type="button" className={page === 'tasks' ? 'is-active' : ''} onClick={() => setPage('tasks')}>Tarefas</button>
            <button type="button" className={page === 'profile' ? 'is-active' : ''} onClick={() => setPage('profile')}>Perfil</button>
            <button type="button" className="theme-toggle topnav-icon" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}>
              <ThemeIcon theme={theme} />
            </button>
            <button type="button" className="topnav-logout" onClick={onLogout}>Sair</button>
          </nav>
        </header>

        {page === 'profile' ? (
          <ProfilePanel token={token} user={session.user} onProfileUpdated={onProfileUpdated} />
        ) : (
          <>
            <header className="topbar">
              <div>
                <span className="eyebrow">Painel</span>
                <h1>Olá, {session.user.name.trim().split(' ')[0]}</h1>
              </div>
              <button type="button" className="btn btn-primary" onClick={startNew}>
                + Nova tarefa
              </button>
            </header>

            <section className="stat-rail">
              <div className="stat-rail-item">
                <span className="stat-rail-value">{done}/{tasks.length}</span>
                <span className="stat-rail-label">Concluídas</span>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${percent}%` }} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Percentual de tarefas concluídas" />
                </div>
              </div>
              <div className="stat-rail-item">
                <span className="stat-rail-value" data-tone="high">
                  {tasks.filter((task) => task.priority === 'high' && task.status !== 'done').length}
                </span>
                <span className="stat-rail-label">Alta prioridade em aberto</span>
              </div>
              <div className="stat-rail-item">
                <span className="stat-rail-value">{tasks.filter(isOverdue).length}</span>
                <span className="stat-rail-label">Atrasadas</span>
              </div>
              <div className="stat-rail-item">
                <span className="stat-rail-value">{visible.length}</span>
                <span className="stat-rail-label">Visíveis no filtro</span>
              </div>
            </section>

            <section className="toolbar">
              <div className="toolbar-filters">
                <Dropdown
                  size="sm"
                  value={filters.status}
                  options={STATUS_OPTIONS}
                  onChange={(status) => setFilters((current) => ({ ...current, status }))}
                  ariaLabel="Filtrar por status"
                />
                <Dropdown
                  size="sm"
                  value={filters.priority}
                  options={PRIORITY_OPTIONS}
                  onChange={(priority) => setFilters((current) => ({ ...current, priority }))}
                  ariaLabel="Filtrar por prioridade"
                />
                <Dropdown
                  size="sm"
                  value={filters.tag}
                  options={tagOptions}
                  onChange={(tag) => setFilters((current) => ({ ...current, tag }))}
                  ariaLabel="Filtrar por tag"
                />
                {filtersActive && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilters(NO_FILTERS)}>
                    Limpar filtros
                  </button>
                )}
              </div>
              <span className="filter-count">{visible.length} de {tasks.length} tarefas</span>
            </section>

            {notice && (
              <p
                className={`notice ${notice.kind === 'error' ? 'notice-error' : 'notice-success'}`}
                role={notice.kind === 'error' ? 'alert' : 'status'}
              >
                {notice.text}
                <button type="button" onClick={() => setNotice(null)} aria-label="Fechar aviso">
                  ×
                </button>
              </p>
            )}

            <div className="task-list" aria-busy={loading}>
              {loading ? (
                <div className="skeleton-group" aria-hidden="true">
                  <div className="skeleton" />
                  <div className="skeleton" />
                  <div className="skeleton" />
                </div>
              ) : visible.length === 0 ? (
                <p className="empty">
                  {filtersActive ? (
                    <>
                      <strong>Nada corresponde ao filtro.</strong>
                      Ajuste os filtros acima ou limpe para ver tudo.
                    </>
                  ) : (
                    <>
                      <strong>Sua lista está vazia.</strong>
                      Use o botão "Nova tarefa" para criar a primeira.
                    </>
                  )}
                </p>
              ) : (
                visible.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    busy={busyId === task._id}
                    onToggleDone={handleToggleDone}
                    onStatusChange={handleStatusChange}
                    onEdit={startEdit}
                    onDelete={requestDelete}
                  />
                ))
              )}
            </div>
          </>
        )}
      </section>

      <dialog ref={formDialogRef} className="dialog task-dialog" onCancel={(event) => { event.preventDefault(); closeForm(); }} onClick={(event) => { if (event.target === formDialogRef.current) closeForm(); }}>
        <TaskForm
          draft={draft}
          editing={editing}
          saving={saving}
          onChange={setDraft}
          onCancel={closeForm}
          onSubmit={handleSubmit}
        />
      </dialog>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Excluir tarefa?"
        message={
          pendingDelete
            ? `"${pendingDelete.title}" será removida definitivamente.`
            : ''
        }
        confirmLabel="Excluir"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </main>
  );
}
