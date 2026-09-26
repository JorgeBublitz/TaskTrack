import { Dropdown } from './Dropdown';
import { LIMITS, parseTags } from '../constants';
import type { Task, TaskInput } from '../types';

const PRIORITY_OPTIONS = [
  { value: 'low' as const, label: 'Baixa' },
  { value: 'medium' as const, label: 'Média' },
  { value: 'high' as const, label: 'Alta' },
];

const STATUS_OPTIONS = [
  { value: 'pending' as const, label: 'A fazer' },
  { value: 'in_progress' as const, label: 'Em andamento' },
  { value: 'done' as const, label: 'Concluída' },
];

interface TaskFormProps {
  draft: TaskInput;
  editing: Task | null;
  saving: boolean;
  onChange: (value: TaskInput) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export function TaskForm({
  draft,
  editing,
  saving,
  onChange,
  onCancel,
  onSubmit,
}: TaskFormProps) {
  const titleValid = draft.title.trim().length > 0;

  return (
    <section className="task-form" aria-labelledby="task-form-title">
      <div className="task-form-head">
        <div>
          <span className="eyebrow">{editing ? 'Editando' : 'Nova entrada'}</span>
          <h2 id="task-form-title">{editing ? 'Ajuste a tarefa' : 'Adicionar tarefa'}</h2>
          {editing && <p className="task-form-target">{editing.title}</p>}
        </div>
        <button type="button" className="task-form-close" onClick={onCancel} aria-label="Fechar">
          ×
        </button>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (titleValid) onSubmit();
        }}
        noValidate
      >
        <label className="field" htmlFor="task-title">
          Título
          <input
            id="task-title"
            maxLength={LIMITS.title}
            value={draft.title}
            onChange={(event) => onChange({ ...draft, title: event.target.value })}
            placeholder="O que precisa ser feito?"
          />
        </label>

        <label className="field" htmlFor="task-description">
          Descrição
          <textarea
            id="task-description"
            rows={3}
            maxLength={LIMITS.description}
            value={draft.description ?? ''}
            onChange={(event) => onChange({ ...draft, description: event.target.value })}
            placeholder="Contexto, links, próximo passo."
          />
        </label>

        <div className="two-fields">
          <label className="field" htmlFor="task-due-date">
            Prazo
            <input
              id="task-due-date"
              type="date"
              value={draft.dueDate ?? ''}
              onChange={(event) => onChange({ ...draft, dueDate: event.target.value || null })}
            />
          </label>

          <div className="field">
            <span className="field-label" id="task-priority-label">
              Prioridade
            </span>
            <Dropdown
              id="task-priority"
              labelledBy="task-priority-label"
              value={draft.priority ?? 'medium'}
              options={PRIORITY_OPTIONS}
              onChange={(priority) => onChange({ ...draft, priority })}
            />
          </div>
        </div>

        <label className="field" htmlFor="task-tags">
          Tags
          <input
            id="task-tags"
            value={draft.tags?.join(', ') ?? ''}
            onChange={(event) => onChange({ ...draft, tags: parseTags(event.target.value) })}
            placeholder="estudos, backend"
          />
          <span className="field-hint">
            Separe por vírgula. Até {LIMITS.tags} tags.
          </span>
        </label>

        <div className="field">
          <span className="field-label" id="task-status-label">
            Status
          </span>
          <Dropdown
            id="task-status"
            labelledBy="task-status-label"
            value={draft.status ?? 'pending'}
            options={STATUS_OPTIONS}
            onChange={(status) => onChange({ ...draft, status })}
          />
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={saving || !titleValid}>
          {saving ? 'Salvando...' : editing ? 'Salvar alterações' : 'Criar tarefa'}
        </button>
      </form>
    </section>
  );
}
