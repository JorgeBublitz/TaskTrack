interface ThemeIconProps {
  theme: 'light' | 'dark';
}

/**
 * Ícones próprios (sol/lua) em vez dos glifos de texto ☀/☾, que renderizam
 * com peso, tamanho e centralização diferentes em cada fonte/SO. A lua usa
 * um traçado com massa visual equilibrada nos dois eixos do viewBox — o
 * crescente "puro" (arco menos círculo deslocado) ficava com peso visual
 * todo pro canto inferior direito e parecia descentralizado no botão.
 */
export function ThemeIcon({ theme }: ThemeIconProps) {
  if (theme === 'dark') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12.3 3.5a8.5 8.5 0 1 0 8.2 8.2 6.8 6.8 0 0 1-8.2-8.2Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}
