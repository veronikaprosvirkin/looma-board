import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import './AuthPage.scss';

export default function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const handleSwitchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (isRegister && !form.name.trim()) {
      setError('Вкажіть ваше ім’я.');
      return;
    }

    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Введіть коректний email.');
      return;
    }

    if (form.password.length < 6) {
      setError('Пароль має містити щонайменше 6 символів.');
      return;
    }

    if (isRegister && form.password !== form.confirmPassword) {
      setError('Паролі не співпадають.');
      return;
    }

    // Тимчасова заглушка до підключення бекенду (Node.js + PostgreSQL)
    navigate('/');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__header">
          <div className="auth-card__brand">
            <span className="auth-card__dot" />
            <span>LoomaBoard</span>
          </div>
          <h2>{isRegister ? 'Створення акаунта' : 'Вхід до акаунта'}</h2>
          <p>
            {isRegister
              ? 'Зберігайте спогади, плануйте події та діліться дошками з друзями.'
              : 'З поверненням! Увійдіть, щоб продовжити роботу з вашими дошками.'}
          </p>
        </div>

        <div className="auth-card__tabs">
          <button
            type="button"
            className={mode === 'login' ? 'is-active' : ''}
            onClick={() => handleSwitchMode('login')}
          >
            Вхід
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'is-active' : ''}
            onClick={() => handleSwitchMode('register')}
          >
            Реєстрація
          </button>
        </div>

        <form className="auth-card__form" onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <div className="auth-card__field">
              <label htmlFor="auth-name">Ім’я</label>
              <input
                id="auth-name"
                name="name"
                type="text"
                placeholder="Наприклад: Олена"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
              />
            </div>
          )}

          <div className="auth-card__field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              name="email"
              type="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
            />
          </div>

          <div className="auth-card__field">
            <label htmlFor="auth-password">Пароль</label>
            <div className="auth-card__password-wrap">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Мінімум 6 символів"
                value={form.password}
                onChange={handleChange}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="auth-card__eye-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Сховати пароль' : 'Показати пароль'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="auth-card__field">
              <label htmlFor="auth-confirm">Підтвердження пароля</label>
              <input
                id="auth-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Повторіть пароль"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>
          )}

          {error && <p className="auth-card__error">{error}</p>}

          <button type="submit" className="auth-card__submit">
            {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
            <span>{isRegister ? 'Зареєструватися' : 'Увійти'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}