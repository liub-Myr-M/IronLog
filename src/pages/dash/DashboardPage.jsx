import { useMemo } from 'react';
import Sidebar from '../../components/Sidebar.jsx';
import styles from './DashboardPage.module.css';
import { useGetWorkouts } from '../../hooks/useWorkouts';
import { useAuth } from '../../hooks/useAuth';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardPage() {
  const { data: workouts = [], isLoading, isError } = useGetWorkouts();
  const { user } = useAuth();

  const totalTonnage = useMemo(() => {
    return workouts.reduce((sum, workout) => sum + (Number(workout.tonnage) || 0), 0);
  }, [workouts]);

  const chartData = useMemo(() => {
    return [...workouts]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((workout) => ({
        date: new Date(workout.date).toLocaleDateString('uk-UA', {
          day: 'numeric',
          month: 'short',
        }),
        tonnage: Number(workout.tonnage) || 0,
      }));
  }, [workouts]);

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.mainContent}>
        <header className={styles.header}>
          {}
          <h1>Вітаємо, {user?.displayName ? user.displayName.split(' ')[0] : 'Спортсмен'}!</h1>

          <div className={styles.userInfo}>
            {}
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt="Avatar"
                className={styles.userAvatar}
                style={{ objectFit: 'cover', padding: 0 }}
              />
            ) : (
              <div className={styles.userAvatar}>UN</div>
            )}
            <div>{user?.displayName || 'Анонімний користувач'}</div>
          </div>
        </header>

        <div className={styles.gridWidgets}>
          <div className={styles.widget} style={{ gridColumn: '1 / 2' }}>
            <p className={styles.widgetTitle}>Динаміка тоннажу (кг)</p>
            <div
              style={{
                height: '250px',
                backgroundColor: '#222',
                borderRadius: '12px',
                padding: '10px',
                color: '#444',
              }}
            >
              {isLoading ? (
                <p style={{ textAlign: 'center', color: '#a0a0a0', marginTop: '100px' }}>
                  Завантаження графіка...
                </p>
              ) : isError ? (
                <p style={{ textAlign: 'center', color: 'red', marginTop: '100px' }}>
                  Помилка завантаження
                </p>
              ) : workouts.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#a0a0a0', marginTop: '100px' }}>
                  Додайте тренування для відображення графіка
                </p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                    <XAxis dataKey="date" stroke="#a0a0a0" tick={{ fill: '#a0a0a0' }} />
                    <YAxis stroke="#a0a0a0" tick={{ fill: '#a0a0a0' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1c1514',
                        borderColor: '#333',
                        color: '#fff',
                      }}
                      itemStyle={{ color: '#00ff00' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="tonnage"
                      stroke="#00ff00"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#00ff00' }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className={styles.widget} style={{ gridColumn: '2 / 3' }}>
            <p className={styles.widgetTitle}>Загальний тоннаж (кг)</p>

            {isLoading ? (
              <p style={{ color: '#a0a0a0', marginTop: '1rem' }}>Обчислюємо...</p>
            ) : (
              <>
                <div
                  style={{ fontSize: '3rem', fontWeight: 800, color: '#00ff00', margin: '1rem 0' }}
                >
                  {totalTonnage.toLocaleString('uk-UA')}
                </div>
                <p style={{ color: '#a0a0a0' }}>Враховано всі тренування</p>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
