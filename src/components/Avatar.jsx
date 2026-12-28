import { avatarColorIndex, initials } from '../utils/helpers';

// Аватар: фотография или инициалы на цветном фоне
export default function Avatar({ user, size = 36, className = '' }) {
  const style = { width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.4)) };

  if (!user) {
    return (
      <span className={`avatar avatar--empty ${className}`} style={style} aria-hidden="true">
        ?
      </span>
    );
  }

  if (user.avatar) {
    return (
      <img
        className={`avatar avatar--img ${className}`}
        style={style}
        src={user.avatar}
        alt={initials(user)}
        title={`${user.firstName} ${user.lastName}`}
      />
    );
  }

  const color = avatarColorIndex(user.id + user.email);
  return (
    <span
      className={`avatar avatar--c${color} ${className}`}
      style={style}
      title={`${user.firstName} ${user.lastName}`}
      aria-hidden="true"
    >
      {initials(user)}
    </span>
  );
}
