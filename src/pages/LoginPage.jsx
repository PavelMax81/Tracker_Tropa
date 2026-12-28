import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import Icon from '../components/Icon'
import { BrandWordmark, LogoMark } from '../components/Logo'
import { roleLabel } from '../utils/constants'
import { fullName } from '../utils/helpers'

const DEMO_PASSWORD = 'demo1234'

// Страница входа в «Тропа»
export default function LoginPage() {
  const { login, currentUser, users } = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (currentUser) return <Navigate to="/" replace />

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Введите почту и пароль')
      return
    }
    setBusy(true)
    const result = login(email, password)
    setBusy(false)
    if (!result.ok) setError(result.error)
  }

  const fillDemo = (userEmail) => {
    setEmail(userEmail)
    setPassword(DEMO_PASSWORD)
    setError('')
  }

  return (
    <div className="login">
      <div className="login__aside">
        <div className="login__brand">
          <LogoMark size={44} />
          <BrandWordmark size={30} />
        </div>
        <div className="login__pitch">
          <h1>Все заезды команды — как одна тропа</h1>
          <p>
            Внутренний трекер туристической компании: маршруты, заезды, план задач
            и готовность группы — в одном месте.
          </p>
          <ul className="login__features">
            <li>
              <Icon name="columns" size={16} /> Доска задач с группировками и перетаскиванием
            </li>
            <li>
              <Icon name="calendar" size={16} /> Календарь «Сезон»: задачи, брони, трансферы
            </li>
            <li>
              <Icon name="route" size={16} /> Диаграмма маршрута с вехами и критическим путём
            </li>
            <li>
              <Icon name="life-buoy" size={16} /> Кнопка SOS и работа офлайн на маршруте
            </li>
          </ul>
        </div>
        <p className="login__copy">© 2026 Тропа. Внутренний инструмент компании.</p>
      </div>

      <div className="login__main">
        <form className="login-card" onSubmit={submit} noValidate>
          <h2 className="login-card__title">Вход в систему</h2>
          <p className="login-card__subtitle">Введите рабочую почту и пароль</p>

          {error && (
            <div className="alert alert--error" role="alert">
              <Icon name="alert-triangle" size={16} /> {error}
            </div>
          )}

          <div className="field">
            <label className="field__label" htmlFor="login-email">
              Электронная почта
            </label>
            <span className="input-with-icon">
              <Icon name="mail" size={16} />
              <input
                id="login-email"
                className="input"
                type="email"
                autoComplete="username"
                placeholder="irina.sokolova@tropa.ru"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </span>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="login-password">
              Пароль
            </label>
            <span className="input-with-icon">
              <Icon name="lock" size={16} />
              <input
                id="login-password"
                className="input"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-with-icon__action"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                title={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
              >
                <Icon name={showPassword ? 'eye-off' : 'eye'} size={16} />
              </button>
            </span>
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
            {busy ? 'Входим…' : 'Войти'}
          </button>

          <div className="demo-box">
            <div className="demo-box__title">
              <Icon name="zap" size={14} /> Демо-доступ (пароль у всех: {DEMO_PASSWORD})
            </div>
            <div className="demo-box__list">
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="demo-user"
                  onClick={() => fillDemo(u.email)}
                  title={`Войти как ${fullName(u)}`}
                >
                  <span className="demo-user__name">{fullName(u)}</span>
                  <span className="demo-user__role">{roleLabel(u.role)}</span>
                </button>
              ))}
            </div>
            <p className="demo-box__hint">Нажмите на сотрудника, чтобы подставить данные для входа.</p>
          </div>
        </form>
      </div>
    </div>
  )
}
