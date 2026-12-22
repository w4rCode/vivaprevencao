export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`brand-mark ${className}`} viewBox="0 0 34 34" aria-hidden="true">
      <circle
        cx="17"
        cy="17"
        r="15.5"
        fill="none"
        stroke="#0f5f54"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <path d="M17 8a9 9 0 0 0 0 18z" fill="#55c7af" />
      <path d="M17 8a9 9 0 0 1 0 18z" fill="#0d1f1c" />
      <g className="brand-orbit">
        <circle cx="17" cy="1.5" r="2.4" fill="#55c7af" stroke="#0f5f54" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

export default function Brand() {
  return (
    <div className="brand">
      <BrandMark />
      <span>
        Viva<span className="brand-accent">Prevenção</span>
      </span>
    </div>
  );
}
