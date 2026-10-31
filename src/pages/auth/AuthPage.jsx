import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import styles from './AuthPage.module.css';

export default function AuthPage() {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGoogleLogin = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      await loginWithGoogle();

      navigate('/dashboard');
    } catch (err) {
      setError(err || 'Помилка авторизації через Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.heading}>Мій профіль</h2>

        {error && (
          <p style={{ color: 'red', textAlign: 'center', marginBottom: '10px' }}>{error}</p>
        )}

        {}
        <button
          onClick={handleGoogleLogin}
          className={styles.btn}
          disabled={isSubmitting}
          style={{
            backgroundColor: '#fff',
            color: '#000',
            fontWeight: 'bold',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          {isSubmitting ? 'Завантаження...' : 'Увійти через Google'}
        </button>

        <p className={styles.footerText}>
          Вхід відбувається безпечно через{' '}
          <a href="#" className={styles.link}>
            Google
          </a>
        </p>
      </div>
    </div>
  );
}
