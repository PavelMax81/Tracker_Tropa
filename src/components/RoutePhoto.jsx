import Icon from './Icon';

// Фото-заглушка маршрута: фирменный градиент + эмодзи локации.
// По брендбуку фотография — часть UI: до 40% площади карточки.
export default function RoutePhoto({ route, className = '', children, compact = false }) {
  const photo = route?.photo || { emoji: '🥾', from: '#6B8E6B', to: '#2D5F4F' };

  return (
    <div
      className={`route-photo ${compact ? 'route-photo--compact' : ''} ${className}`}
      style={{ background: `linear-gradient(135deg, ${photo.from} 0%, ${photo.to} 100%)` }}
      role="img"
      aria-label={`Фото маршрута «${route?.name || 'Тропа'}»`}
    >
      <span className="route-photo__emoji" aria-hidden="true">
        {photo.emoji}
      </span>
      <span className="route-photo__texture" aria-hidden="true" />
      {children}
    </div>
  );
}

// Маленькая плашка типа локации (приют, перевал, стоянка…)
export function LocationChip({ type, label }) {
  const ICONS = { hut: 'homePin', pass: 'mountain', camp: 'tent', town: 'map' };
  return (
    <span className="loc-chip">
      <Icon name={ICONS[type] || 'map'} size={13} />
      {label}
    </span>
  );
}
