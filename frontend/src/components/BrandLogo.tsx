interface BrandLogoProps {
  inverse?: boolean;
}

export function BrandLogo({ inverse = false }: BrandLogoProps) {
  return (
    <div className={`brand${inverse ? ' brand-inverse' : ''}`} aria-label="TaskTrack">
      <span className="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path d="M7 3.5h7l3 3V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
          <path d="M14 3.5V7h3" />
          <path d="M9 11h5M9 14.5h5M9 18h3" />
        </svg>
      </span>
      <span className="brand-name">Task<span>Track</span></span>
    </div>
  );
}
