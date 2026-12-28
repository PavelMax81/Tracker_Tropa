import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import { RoleBadge } from '../components/Badges'
import { ROLES, POSITIONS, roleLabel } from '../utils/constants'
import { fullName } from '../utils/helpers'
import { formatDate } from '../utils/dates'
import { canManageUsers } from '../utils/permissions'

const EMPTY_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  position: POSITIONS[0],
  role: 'guide',
  password: 'demo1234',
}

// «Сотрудники» — администрирование пользователей (только админ)
export default function AdminUsersPage() {
  const { users, tasks, createUser, updateUser, deleteUser, currentUser, askConfirm } = useStore()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')

  // Страница доступна только администратору (проверка и на уровне данных)
  if (!canManageUsers(currentUser)) {
    return <Navigate to="/" replace />
  }

  const openCreate = () => {
    setEditing(null)
    setForm(EMPTY_FORM)
    setError('')
    setFormOpen(true)
  }

  const openEdit = (user) => {
    setEditing(user)
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      position: user.position,
      role: user.role,
      password: user.password,
    })
    setError('')
    setFormOpen(true)
  }

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Укажите имя и фамилию')
      return
    }
    if (!form.email.trim()) {
      setError('Укажите почту')
      return
    }
    if (editing) {
      updateUser(editing.id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        position: form.position,
        role: form.role,
        password: form.password,
      })
    } else {
      const result = createUser(form)
      if (!result.ok) {
        setError(result.error)
        return
      }
    }
    setFormOpen(false)
  }

  const remove = async (user) => {
    if (user.id === currentUser.id) {
      setError('Нельзя удалить собственную учётную запись')
      return
    }
    const ok = await askConfirm({
      title: 'Удалить сотрудника?',
      message: `${fullName(user)} будет удалён, его задачи переназначатся другому сотруднику.`,
      confirmText: 'Удалить',
    })
    if (ok) deleteUser(user.id)
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <h1 className="page__title">Сотрудники</h1>
          <p className="page__subtitle">{users.length} пользователей · роли и доступ</p>
        </div>
        <div className="page__header-actions">
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            <Icon name="user-plus" size={16} /> Новый сотрудник
          </button>
        </div>
      </div>

      <section className="panel">
        <div className="users-table">
          <div className="users-table__head">
            <span>Сотрудник</span>
            <span>Почта</span>
            <span>Должность</span>
            <span>Роль</span>
            <span>Активных задач</span>
            <span>В системе с</span>
            <span />
          </div>
          {users.map((u) => {
            const active = tasks.filter(
              (t) => t.assigneeId === u.id && t.status !== 'done' && t.status !== 'archive',
            ).length
            return (
              <div key={u.id} className="users-table__row">
                <span className="users-table__user">
                  <Avatar user={u} size={32} />
                  <span>
                    <strong>{fullName(u)}</strong>
                    {u.id === currentUser.id && <span className="hint"> · это вы</span>}
                  </span>
                </span>
                <span className="hint">{u.email}</span>
                <span className="hint">{u.position}</span>
                <span>
                  <select
                    className="input input--xs"
                    value={u.role}
                    onChange={(e) => updateUser(u.id, { role: e.target.value })}
                    aria-label={`Роль ${fullName(u)}`}
                  >
                    {ROLES.map((r) => (
                      <option key={r.id} value={r.id}>{r.label}</option>
                    ))}
                  </select>
                </span>
                <span className={`users-table__tasks ${active > 6 ? 'is-warning' : ''}`}>{active}</span>
                <span className="hint">{u.createdAt ? formatDate(u.createdAt.slice(0, 10)) : '—'}</span>
                <span className="users-table__actions">
                  <button type="button" className="btn btn--soft btn--sm" onClick={() => openEdit(u)}>
                    <Icon name="pencil" size={14} /> Изменить
                  </button>
                  <button
                    type="button"
                    className="btn btn--danger-ghost btn--sm"
                    onClick={() => remove(u)}
                    disabled={u.id === currentUser.id}
                    title={u.id === currentUser.id ? 'Нельзя удалить себя' : 'Удалить'}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <p className="hint">
        <Icon name="info" size={14} /> Роль определяет права доступа: администратор управляет всем,
        координатор — маршрутами и задачами, гид — своими заездами, бухгалтер — оплатами.
      </p>

      {formOpen && (
        <Modal
          title={editing ? `Сотрудник: ${fullName(editing)}` : 'Новый сотрудник'}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn--ghost" onClick={() => setFormOpen(false)}>
                Отмена
              </button>
              <button type="submit" form="user-form" className="btn btn--primary">
                <Icon name="check" size={16} /> {editing ? 'Сохранить' : 'Создать'}
              </button>
            </>
          }
        >
          <form className="form" id="user-form" onSubmit={submit}>
            <div className="form__row form__row--2">
              <label className="form__field">
                <span className="form__label">Имя *</span>
                <input
                  className="input"
                  value={form.firstName}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                  autoFocus
                />
              </label>
              <label className="form__field">
                <span className="form__label">Фамилия *</span>
                <input
                  className="input"
                  value={form.lastName}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                />
              </label>
            </div>
            <label className="form__row">
              <span className="form__label">Почта *</span>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="name@tropa.ru"
              />
            </label>
            <div className="form__row form__row--3">
              <label className="form__field">
                <span className="form__label">Должность</span>
                <select
                  className="input"
                  value={form.position}
                  onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="form__field">
                <span className="form__label">Роль</span>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </label>
              <label className="form__field">
                <span className="form__label">Пароль</span>
                <input
                  className="input"
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                />
              </label>
            </div>

            {error && (
              <div className="form__error" role="alert">
                <Icon name="alert-triangle" size={15} /> {error}
              </div>
            )}
          </form>
        </Modal>
      )}
    </div>
  )
}
