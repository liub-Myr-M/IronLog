import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import styles from './AuthPage.module.css';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('ivan@ironlog.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {


      if (email && password) {
        localStorage.setItem('token', 'mock-jwt-token-123');
      } else {
        throw new Error('Введіть email та пароль');
      }

      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Помилка авторизації. Перевірте дані.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2 className={styles.heading}>Мій профіль</h2>

          {}
          {error && <p style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>{error}</p>}

          <form onSubmit={handleLogin}>
            <input
                type="email"
                placeholder="Email"
                className={styles.input}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />
            <input
                type="password"
                placeholder="Пароль"
                className={styles.input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />
            <button type="submit" className={styles.btn} disabled={isSubmitting}>
              {isSubmitting ? 'Завантаження...' : 'Вхід'}
            </button>
          </form>

          <p className={styles.footerText}>
            Ще немає профілю?{' '}
            <a href="#" className={styles.link}>
              Реєстрація
            </a>
          </p>
        </div>
      </div>
  );
}