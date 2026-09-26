import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  tone?: 'neutral' | 'info' | 'warning' | 'success';
  placeholder?: string;
  disabled?: boolean;
  /** Rótulo acessível quando não há um <label> visível associated. */
  ariaLabel?: string;
  /** Id de um elemento visível para usar como rótulo. */
  labelledBy?: string;
  id?: string;
  className?: string;
}

/**
 * Listbox próprio. O <select> nativo abre um popup do sistema operacional no
 * Windows, que ignora o CSS do app — daí a necessidade deste componente.
 *
 * Segue o padrão WAI-ARIA listbox: o gatilho mantém foco e o popup recebe o
 * foco ao abrir, com aria-activedescendant apontando para a opção ativa.
 */
export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  size = 'md',
  tone = 'neutral',
  placeholder = 'Selecionar',
  disabled = false,
  ariaLabel,
  labelledBy,
  id,
  className,
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dropUp, setDropUp] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listId = `${triggerId}-listbox`;

  const selectedIndex = options.findIndex((option) => option.value === value);

  function openMenu() {
    if (disabled) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function close(restoreFocus = true) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  function commit(index: number) {
    const option = options[index];
    if (!option) return;
    if (option.value !== value) onChange(option.value);
    close();
  }

  // Clique fora fecha sem roubar o foco de onde o usuário clicou.
  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close(false);
    }

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  // Abre para cima quando não há espaço embaixo do gatilho.
  useLayoutEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const needed = Math.min(options.length * 36 + 12, 264);
    setDropUp(spaceBelow < needed && rect.top > spaceBelow);
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const item = listRef.current?.children[activeIndex];
    (item as HTMLElement | undefined)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
      case ' ':
        event.preventDefault();
        openMenu();
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex(Math.max(0, options.length - 1));
        setOpen(true);
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          close();
        }
        break;
      default:
        break;
    }
  }

  function handleListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) => Math.min(options.length - 1, index + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) => Math.max(0, index - 1));
        break;
      case 'Home':
        event.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        commit(activeIndex);
        break;
      case 'Escape':
        event.preventDefault();
        close();
        break;
      case 'Tab':
        close(false);
        break;
      default:
        break;
    }
  }

  return (
    <div
      ref={rootRef}
      className={`dropdown${dropUp ? ' drop-up' : ''}${className ? ` ${className}` : ''}`}
    >
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className={`dropdown-trigger dropdown-${size} dropdown-${tone}`}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="dropdown-value">
          {selectedIndex >= 0 ? options[selectedIndex].label : placeholder}
        </span>
        <svg className="dropdown-caret" viewBox="0 0 12 12" aria-hidden="true">
          <path
            d="M3 4.5 6 7.5 9 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          className="dropdown-menu"
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={`${listId}-option-${activeIndex}`}
          onKeyDown={handleListKeyDown}
          onBlur={(event) => {
            if (!event.relatedTarget || !rootRef.current?.contains(event.relatedTarget)) {
              close(false);
            }
          }}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-option-${index}`}
              role="option"
              aria-selected={option.value === value}
              className={`dropdown-item${index === activeIndex ? ' is-active' : ''}`}
              // O ponteiro usa onMouseDown para fechar antes do blur, senão o
              // item perde o hover antes do clique concluir.
              onMouseEnter={() => setActiveIndex(index)}
              onMouseDown={(event) => {
                event.preventDefault();
                commit(index);
              }}
            >
              {option.label}
              {option.value === value && <span className="dropdown-check">✓</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
