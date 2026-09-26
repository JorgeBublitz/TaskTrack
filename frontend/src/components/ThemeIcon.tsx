interface ThemeIconProps {
  theme: 'light' | 'dark';
}

/**
 * Ícones próprios (sol/lua) em vez dos glifos de texto ☀/☾, que renderizam
 * com peso, tamanho e centralização diferentes em cada fonte/SO.
 */
export function ThemeIcon({ theme }: ThemeIconProps) {
  if (theme === 'dark') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.4M12 19.1v2.4M4.2 4.2l1.7 1.7M18.1 18.1l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.2 19.8l1.7-1.7M18.1 5.9l1.7-1.7" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M20.2 14.6A8.4 8.4 0 1 1 9.4 3.8a6.9 6.9 0 0 0 10.8 10.8Z" />
    </svg>
  );
}
