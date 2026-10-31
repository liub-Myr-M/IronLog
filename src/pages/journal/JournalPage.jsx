import { useState, useMemo } from 'react';
import Sidebar from '../../components/Sidebar.jsx';
import styles from './JournalPage.module.css';
import { useGetWorkouts } from '../../hooks/useWorkouts';
import { useAuth } from '../../hooks/useAuth';

export default function JournalPage() {
  const { data: workouts = [], isLoading, isError } = useGetWorkouts();
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedExercise, setSelectedExercise] = useState('all');

  const exerciseOptions = useMemo(() => {
    const set = new Set();
    workouts.forEach((w) => {
      if (Array.isArray(w.exercises)) {
        w.exercises.forEach((ex) => {
          if (ex?.name) set.add(ex.name);
        });
      }
    });
    return Array.from(set);
  }, [workouts]);

  const filteredWorkouts = useMemo(() => {
    return workouts.filter((workout) => {
      const matchesSearch =
        !searchTerm.trim() ||
        workout.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        workout.mainExercise?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (workout.exercises &&
          workout.exercises.some((ex) =>
            ex.name?.toLowerCase().includes(searchTerm.toLowerCase())
          ));

      const matchesDate =
        !selectedDate || (workout.date && workout.date.slice(0, 10) === selectedDate);

      const matchesExercise =
        selectedExercise === 'all' ||
        (workout.exercises && workout.exercises.some((ex) => ex.name === selectedExercise)) ||
        workout.mainExercise?.includes(selectedExercise);

      return matchesSearch && matchesDate && matchesExercise;
    });
  }, [workouts, searchTerm, selectedDate, selectedExercise]);

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.mainContent}>
        <header className={styles.header}>
          <h1>Твій Журнал</h1>

          <div className={styles.userInfo}>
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

        {}
        <div className={styles.searchBar}>
          <input
            type="text"
            placeholder="Пошук вправи або тренування..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className={styles.filterInput}
          />
          <select
            value={selectedExercise}
            onChange={(e) => setSelectedExercise(e.target.value)}
            className={styles.filterInput}
          >
            <option value="all">Усі вправи</option>
            {exerciseOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          {(searchTerm || selectedDate || selectedExercise !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedDate('');
                setSelectedExercise('all');
              }}
              className={styles.filterInput}
              style={{ cursor: 'pointer', backgroundColor: '#2a2221', color: '#fff' }}
            >
              Скинути
            </button>
          )}
        </div>

        {isLoading ? (
          <p style={{ textAlign: 'center', marginTop: '20px' }}>Завантаження журналу...</p>
        ) : isError ? (
          <p style={{ textAlign: 'center', color: 'red' }}>Помилка завантаження даних з сервера.</p>
        ) : (
          <table className={styles.trainingTable}>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Назва</th>
                <th>Основна вправа</th>
                <th>Тоннаж</th>
              </tr>
            </thead>
            <tbody>
              {filteredWorkouts.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '20px' }}>
                    {workouts.length === 0
                      ? 'Ще немає тренувань у базі даних.'
                      : 'За вашим запитом нічого не знайдено.'}
                  </td>
                </tr>
              ) : (
                filteredWorkouts.map((workout) => (
                  <tr key={workout.id}>
                    <td>
                      <strong>
                        {workout.date
                          ? new Date(workout.date).toLocaleDateString('uk-UA', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })
                          : 'Без дати'}
                      </strong>
                    </td>
                    <td>{workout.name}</td>
                    <td>{workout.mainExercise}</td>
                    <td>
                      <strong>{workout.tonnage?.toLocaleString('uk-UA')} кг</strong>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}
