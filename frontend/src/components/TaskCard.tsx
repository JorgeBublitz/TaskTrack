import { Dropdown } from './Dropdown';
import { PRIORITY_LABEL, formatDueDate, isOverdue } from '../constants';
import type { Task, TaskStatus } from '../types';

const STATUS_OPTIONS = [
  { value: 'pending' as const, label: 'A fazer' },
  { value: 'in_progress' as const, label: 'Em andamento' },
  { value: 'done' as const, label: 'Concluída' },
];

interface TaskCardProps {
  task: Task;
  onToggleDone: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  busy?: boolean;
}

export function TaskCard({
  task,
  onToggleDone,
  onStatusChange,
  onEdit,
  onDelete,
  busy,
}: TaskCardProps) {
  const done = task.status === 'done';
  const overdue = isOverdue(task);

  return (
    <article className="task-card" data-status={task.status}>
      <input
        type="checkbox"
        className="task-check"
        checked={done}
        disabled={busy}
        onChange={() => onToggleDone(task)}
        aria-label={done ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
      />

      <div className="task-body">
        <div className="task-title-row">
          <h3>{task.title}</h3>
          <Dropdown
            className="task-status"
            size="sm"
            tone={
              task.status === 'done'
                ? 'success'
                : task.status === 'in_progress'
                  ? 'warning'
                  : 'info'
            }
            value={task.status}
            options={STATUS_OPTIONS}
            onChange={(status) => onStatusChange(task, status)}
            disabled={busy}
            ariaLabel={`Status de ${task.title}`}
          />
          <span className={`badge badge-${task.priority}`}>
            {PRIORITY_LABEL[task.priority]}
          </span>
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-meta">
          {task.dueDate && (
            <span className={`badge ${overdue ? 'badge-overdue' : 'badge-due'}`}>
              {overdue ? 'Atrasada · ' : 'Prazo · '}
              {formatDueDate(task.dueDate)}
            </span>
          )}
          {task.tags.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onEdit(task)}
          disabled={busy}
        >
          Editar
        </button>
        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => onDelete(task)}
          disabled={busy}
          aria-label={`Excluir ${task.title}`}
        >
          Excluir
        </button>
      </div>
    </article>
  );
}
