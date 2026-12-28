import Icon from './Icon';

// Пустое состояние раздела
export default function EmptyState({ icon = 'inbox', title, hint, action }) {
  return (
    <div className="empty">
      <span className="empty__icon">
        <Icon name={icon} size={28} />
      </span>
      <p className="empty__title">{title}</p>
      {hint && <p className="empty__hint">{hint}</p>}
      {action}
    </div>
  );
}
