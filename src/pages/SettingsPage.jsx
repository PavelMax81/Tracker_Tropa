import { useState } from 'react'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import { RoleBadge } from '../components/Badges'
import { ROLES, roleLabel } from '../utils/constants'
import { fullName } from '../utils/helpers'
import { canManageSettings, isAdmin } from '../utils/permissions'

const TABS = [
  { id: 'profile', label: 'Профиль', icon: 'user' },
  { id: 'theme', label: 'Внешний вид', icon: 'sun' },
  { id: 'integrations', label: 'Интеграции', icon: 'link' },
  { id: 'templates', label: 'Шаблоны', icon: 'list' },
  { id: 'roles', label: 'Роли', icon: 'shield' },
  { id: 'data', label: 'Данные', icon: 'database' },
]

const THEMES = [
  { id: 'light', label: 'Светлая', hint: 'Чистый белый фон, дневная работа', icon: 'sun' },
  { id: 'dark', label: 'Тёмная', hint: 'Вечерняя работа и ночные дежурства', icon: 'moon' },
  { id: 'nature', label: 'Природная', hint: 'Тёплый пергамент в стиле брендбука', icon: 'leaf' },
]

const INTEGRATIONS = [
  {
    id: 'telegram',
    name: 'Telegram-бот',
    icon: 'send',
    hint: 'Уведомления о дедлайнах и назначениях в рабочий чат координаторов.',
  },
  {
    id: 'googleCalendar',
    name: 'Google Calendar',
    icon: 'calendar',
    hint: 'Синхронизация дат заездов и трансферов с корпоративным календарём.',
  },
  {
    id: 'oneS',
    name: '1С:Бухгалтерия',
    icon: 'briefcase',
    hint: 'Выгрузка счетов на снаряжение и статусов оплаты участников.',
  },
]

// «Настройки» — профиль, тема, интеграции, шаблоны, роли и данные
export default function SettingsPage() {
  const { currentUser, updateUser, setTheme, setIntegration, resetDemoData, db, askConfirm, routes } = useStore()
  const [tab, setTab] = useState('profile')
  const [profile, setProfile] = useState({
    firstName: currentUser.firstName,
    lastName: currentUser.lastName,
    email: currentUser.email,
    position: currentUser.position,
  })
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const theme = db.settings?.theme || 'light'
  const integrations = db.settings?.integrations || {}

  const saveProfile = (e) => {
    e.preventDefault()
    setError('')
    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setError('Имя и фамилия обязательны')
      return
    }
    updateUser(currentUser.id, {
      firstName: profile.firstName.trim(),
      lastName: profile.lastName.trim(),
      email: profile.email.trim(),
      position: profile.position.trim(),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const doReset = async () => {
    const ok = await askConfirm({
      title: 'Сбросить демо-данные?',
      message: 'Все задачи, заезды и изменения будут заменены исходным демонстрационным набором.',
      confirmText: 'Сбросить',
    })
    if (ok) resetDemoData()
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Настройки</h1>
          <p className="page__subtitle">Профиль, оформление, интеграции и данные</p>
        </div>
      </div>

      <div className="settings">
        <nav className="settings__tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`settings__tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <Icon name={t.icon} size={16} /> {t.label}
            </button>
          ))}
        </nav>

        <div className="settings__content">
          {tab === 'profile' && (
            <section className="panel">
              <div className="panel__header">
                <h2 className="panel__title"><Icon name="user" size={17} /> Мой профиль</h2>
              </div>
              <div className="profile-head">
                <Avatar user={currentUser} size={64} />
                <div>
                  <strong>{fullName(currentUser)}</strong>
                  <span className="hint">{currentUser.position} · {currentUser.email}</span>
                  <div style={{ marginTop: 6 }}>
                    <RoleBadge role={currentUser.role} size="sm" />
                  </div>
                </div>
              </div>

              <form className="form" onSubmit={saveProfile}>
                <div className="form__row form__row--2">
                  <label className="form__field">
                    <span className="form__label">Имя</span>
                    <input
                      className="input"
                      value={profile.firstName}
                      onChange={(e) => setProfile((p) => ({ ...p, firstName: e.target.value }))}
                    />
                  </label>
                  <label className="form__field">
                    <span className="form__label">Фамилия</span>
                    <input
                      className="input"
                      value={profile.lastName}
                      onChange={(e) => setProfile((p) => ({ ...p, lastName: e.target.value }))}
                    />
                  </label>
                </div>
                <div className="form__row form__row--2">
                  <label className="form__field">
                    <span className="form__label">Почта</span>
                    <input
                      className="input"
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                    />
                  </label>
                  <label className="form__field">
                    <span className="form__label">Должность</span>
                    <input
                      className="input"
                      value={profile.position}
                      onChange={(e) => setProfile((p) => ({ ...p, position: e.target.value }))}
                    />
                  </label>
                </div>
                {error && (
                  <div className="form__error" role="alert">
                    <Icon name="alert-triangle" size={15} /> {error}
                  </div>
                )}
                <div className="form__actions">
                  <button type="submit" className="btn btn--primary">
                    <Icon name="save" size={16} /> {saved ? 'Сохранено!' : 'Сохранить'}
                  </button>
                </div>
              </form>
            </section>
          )}

          {tab === 'theme' && (
            <section className="panel">
              <div className="panel__header">
                <h2 className="panel__title"><Icon name="sun" size={17} /> Тема интерфейса</h2>
              </div>
              <div className="theme-grid">
                {THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`theme-card theme-card--${t.id} ${theme === t.id ? 'is-active' : ''}`}
                    onClick={() => setTheme(t.id)}
                    aria-pressed={theme === t.id}
                  >
                    <span className="theme-card__preview">
                      <span className="theme-card__bar" />
                      <span className="theme-card__line" />
                      <span className="theme-card__line theme-card__line--short" />
                      <span className="theme-card__accent" />
                    </span>
                    <span className="theme-card__head">
                      <Icon name={t.icon} size={16} /> {t.label}
                      {theme === t.id && <Icon name="check-circle" size={16} />}
                    </span>
                    <span className="hint">{t.hint}</span>
                  </button>
                ))}
              </div>
              <p className="hint">
                Тема сохраняется в браузере и применяется сразу ко всем разделам.
              </p>
            </section>
          )}

          {tab === 'integrations' && (
            <section className="panel">
              <div className="panel__header">
                <h2 className="panel__title"><Icon name="link" size={17} /> Интеграции</h2>
              </div>
              <ul className="integration-list">
                {INTEGRATIONS.map((it) => {
                  const on = !!integrations[it.id]
                  return (
                    <li key={it.id} className="integration-item">
                      <span className={`integration-item__icon ${on ? 'is-on' : ''}`}>
                        <Icon name={it.icon} size={18} />
                      </span>
                      <div className="integration-item__body">
                        <strong>{it.name}</strong>
                        <span className="hint">{it.hint}</span>
                      </div>
                      <button
                        type="button"
                        className={`switch ${on ? 'is-on' : ''}`}
                        role="switch"
                        aria-checked={on}
                        disabled={!canManageSettings(currentUser)}
                        title={canManageSettings(currentUser) ? undefined : 'Интеграциями управляет координатор или администратор'}
                        aria-label={`${it.name}: ${on ? 'включено' : 'выключено'}`}
                        onClick={() => canManageSettings(currentUser) && setIntegration(it.id, !on)}
                      >
                        <span className="switch__knob" />
                      </button>
                    </li>
                  )
                })}
              </ul>
              <p className="hint">
                <Icon name="info" size={14} /> Демо-режим: переключатели хранят состояние локально, внешние сервисы не вызываются.
              </p>
            </section>
          )}

          {tab === 'templates' && (
            <section className="panel">
              <div className="panel__header">
                <h2 className="panel__title"><Icon name="list" size={17} /> Шаблоны чек-листов маршрутов</h2>
              </div>
              <div className="templates-list">
                {routes.map((r) => (
                  <div key={r.id} className="template-block">
                    <div className="template-block__head">
                      <strong>{r.name}</strong>
                      <span className="hint">{r.checklistTemplate.length} пунктов · {r.days} дней</span>
                    </div>
                    <ul className="route-checklist route-checklist--compact">
                      {r.checklistTemplate.map((item, i) => (
                        <li key={i} className="check-item">
                          <Icon name="check" size={14} /> <span className="check-item__text">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'roles' && (
            <section className="panel">
              <div className="panel__header">
                <h2 className="panel__title"><Icon name="shield" size={17} /> Роли сотрудников</h2>
              </div>
              <div className="roles-table">
                <div className="roles-table__row roles-table__row--head">
                  <span>Роль</span>
                  <span>Кто в демо</span>
                </div>
                {ROLES.map((r) => (
                  <div key={r.id} className="roles-table__row">
                    <span><RoleBadge role={r.id} size="sm" /></span>
                    <span className="hint">
                      {db.users.filter((u) => u.role === r.id).map((u) => fullName(u)).join(', ') || 'никто'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="hint">
                Роли назначает администратор в разделе «Сотрудники». {roleLabel(currentUser.role)} видит разделы
                согласно своим правам.
              </p>
            </section>
          )}

          {tab === 'data' && (
            <section className="panel">
              <div className="panel__header">
                <h2 className="panel__title"><Icon name="database" size={17} /> Данные и сброс</h2>
              </div>
              <ul className="data-facts">
                <li><Icon name="users" size={15} /> Сотрудников: <strong>{db.users.length}</strong></li>
                <li><Icon name="map" size={15} /> Маршрутов: <strong>{db.routes.length}</strong></li>
                <li><Icon name="tent" size={15} /> Заездов: <strong>{db.trips.length}</strong></li>
                <li><Icon name="check-square" size={15} /> Задач: <strong>{db.tasks.length}</strong></li>
                <li><Icon name="list" size={15} /> Чек-листов: <strong>{db.checklists.length}</strong></li>
              </ul>
              <p className="hint">
                Данные хранятся в localStorage браузера под ключами <code>tropa_db_v1</code> и{' '}
                <code>tropa_session_v1</code>.
              </p>
              <div className="form__actions">
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={doReset}
                  disabled={!isAdmin(currentUser)}
                  title={isAdmin(currentUser) ? undefined : 'Сброс доступен администратору'}
                >
                  <Icon name="refresh" size={16} /> Сбросить демо-данные
                </button>
                {!isAdmin(currentUser) && (
                  <p className="hint">Сброс демонстрационных данных выполняет администратор.</p>
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
