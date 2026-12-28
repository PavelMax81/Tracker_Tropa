import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import { RoleBadge } from '../components/Badges'
import { roleLabel } from '../utils/constants'
import { fullName, workload, plural } from '../utils/helpers'

// «Команда» — сотрудники, роли и загрузка
export default function TeamPage() {
  const { users, tasks, trips, getRoute, currentUser } = useStore()
  const navigate = useNavigate()

  const active = tasks.filter((t) => t.status !== 'done' && t.status !== 'archive')

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Команда</h1>
          <p className="page__subtitle">{users.length} сотрудников · роли и загрузка</p>
        </div>
        <div className="page__header-actions">
          {currentUser.role === 'admin' && (
            <button type="button" className="btn btn--soft" onClick={() => navigate('/admin/users')}>
              <Icon name="shield" size={16} /> Управление сотрудниками
            </button>
          )}
        </div>
      </div>

      <div className="team-grid">
        {users.map((u) => {
          const userTasks = active.filter((t) => t.assigneeId === u.id)
          const overdue = userTasks.filter((t) => t.deadline && t.deadline < new Date().toISOString().slice(0, 10)).length
          const load = workload(userTasks.length)
          const guiding = trips.filter(
            (t) => (t.guideIds || []).includes(u.id) && t.status !== 'archived' && t.status !== 'done',
          )

          return (
            <article key={u.id} className="team-card">
              <div className="team-card__head">
                <Avatar user={u} size={46} />
                <div className="team-card__id">
                  <strong>{fullName(u)}</strong>
                  <span className="hint">{u.position}</span>
                </div>
                <RoleBadge role={u.role} size="sm" />
              </div>

              <div className="team-card__stats">
                <span title="Активных задач">
                  <Icon name="check-square" size={14} /> {userTasks.length} задач
                </span>
                <span className={overdue ? 'is-danger' : ''} title="Просрочено">
                  <Icon name="alert-triangle" size={14} /> {overdue}
                </span>
                <span title="Заездов в работе">
                  <Icon name="tent" size={14} /> {guiding.length}
                </span>
              </div>

              <div className="readiness readiness--sm">
                <div className="readiness__head">
                  <span>Загрузка</span>
                  <strong className={`load-${load.tone}`}>{load.label}</strong>
                </div>
                <div className="progress">
                  <div className={`progress__bar load-${load.tone}`} style={{ width: `${load.percent}%` }} />
                </div>
              </div>

              {guiding.length > 0 && (
                <div className="team-card__trips">
                  {guiding.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="team-card__trip"
                      onClick={() => navigate(`/trips/${t.id}`)}
                    >
                      <Icon name="bus" size={13} /> {getRoute(t.routeId)?.name || 'Заезд'} · {t.startDate}
                    </button>
                  ))}
                </div>
              )}

              <div className="team-card__foot">
                <a className="hint team-card__mail" href={`mailto:${u.email}`}>
                  <Icon name="mail" size={13} /> {u.email}
                </a>
                <span className="hint">{roleLabel(u.role)}</span>
              </div>
            </article>
          )
        })}
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">
            <Icon name="sliders" size={17} /> Роли и права доступа
          </h2>
        </div>
        <div className="roles-table">
          <div className="roles-table__row roles-table__row--head">
            <span>Роль</span>
            <span>Права</span>
          </div>
          <div className="roles-table__row">
            <span><RoleBadge role="admin" size="sm" /></span>
            <span>Полный доступ: сотрудники, маршруты, заезды, задачи, настройки, бессмертное удаление и сброс демо-данных.</span>
          </div>
          <div className="roles-table__row">
            <span><RoleBadge role="coordinator" size="sm" /></span>
            <span>Маршруты и заезды, задачи (создание и полное редактирование), участники, чек-листы, настройки и интеграции.</span>
          </div>
          <div className="roles-table__row">
            <span><RoleBadge role="guide" size="sm" /></span>
            <span>Только свои заезды: создание задач, статусы своих задач, чек-листы, сценарий, полевой отчёт, комментарии.</span>
          </div>
          <div className="roles-table__row">
            <span><RoleBadge role="accountant" size="sm" /></span>
            <span>Просмотр всех заездов, статусы оплаты участников, задачи по документам и отчёты. Без создания заездов и задач.</span>
          </div>
        </div>
      </section>
    </div>
  )
}
