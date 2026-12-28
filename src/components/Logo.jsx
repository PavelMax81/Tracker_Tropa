// Фирменный знак «Тропа»: гора, солнце и тропинка (по брендбуку).
// Используется в сайдбаре, топбаре и на экране входа.

export function LogoMark({ size = 34, className = '' }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label="Логотип Тропа"
      focusable="false"
    >
      <rect width="32" height="32" rx="8" fill="#2D5F4F" />
      {/* Солнце */}
      <circle cx="23.5" cy="8" r="2.6" fill="#D4A574" />
      {/* Горы */}
      <path d="M3 22.5L10.6 9.5l4.6 7.8 2.7-4 6.4 9.2z" fill="#F7F5F0" fillOpacity="0.9" />
      {/* Тропинка */}
      <path
        d="M13.6 27c-1.5-2.2-1.1-4.2 1.1-5.9M17.4 18.7c1.4-1.6 1.3-3.2-.3-4.9"
        stroke="#D4A574"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

// Вордмарк: знак + название + подпись
export function BrandWordmark({ size = 34, compact = false }) {
  return (
    <>
      <span className="brand-logo" style={{ width: size, height: size }}>
        <LogoMark size={size} />
      </span>
      <span className="brand-name">
        ТРОПА <strong>Трекер</strong>
        {!compact && <small>Туристические маршруты</small>}
      </span>
    </>
  );
}

export default LogoMark;
