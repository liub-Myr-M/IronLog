import { useState } from 'react';
import Sidebar from '../../components/Sidebar.jsx';
import styles from './JournalPage.module.css';
import { useGetWorkouts, useAddWorkout } from '../../hooks/useWorkouts';

export default function JournalPage() {
  const { data: workouts = [], isLoading, isError } = useGetWorkouts();
  const addWorkoutMutation = useAddWorkout();

  const [newWorkoutName, setNewWorkoutName] = useState('');
  const [mainExercise, setMainExercise] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const handleAddWorkout = (e) => {
    e.preventDefault();
    if (!newWorkoutName.trim()) return;

    const calculatedTonnage = (Number(sets) || 0) * (Number(reps) || 0) * (Number(weight) || 0);

    addWorkoutMutation.mutate({
      name: newWorkoutName,
      date: new Date().toISOString(),
      mainExercise: mainExercise
        ? `${mainExercise} (${weight}кг x ${reps} x ${sets})`
        : 'Не вказано',
      tonnage: calculatedTonnage,
    });

    setNewWorkoutName('');
    setMainExercise('');
    setSets('');
    setReps('');
    setWeight('');
  };

  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.mainContent}>
        <header className={styles.header}>
          <h1>Твій Журнал</h1>
          <div className={styles.userInfo}>
            <div className={styles.userAvatar}>UN</div>
            <div>Name Surname</div>
          </div>
        </header>

        <div className={styles.searchBar}>
          <input type="text" placeholder="Пошук вправи..." className={styles.searchInput} />
          <input type="date" className={styles.filterInput} />
          <select className={styles.filterInput}>
            <option>Усі вправи</option>
            <option>Жим лежачи</option>
            <option>Станова тяга</option>
          </select>
        </div>

        {}
        <form
          onSubmit={handleAddWorkout}
          style={{
            marginBottom: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            backgroundColor: '#1c1514',
            padding: '15px',
            borderRadius: '8px',
            border: '1px solid #333',
          }}
        >
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Назва тренування (напр. Спина)"
              value={newWorkoutName}
              onChange={(e) => setNewWorkoutName(e.target.value)}
              className={styles.searchInput}
              style={{ flex: 1 }}
              required
            />
            <input
              type="text"
              placeholder="Основна вправа"
              value={mainExercise}
              onChange={(e) => setMainExercise(e.target.value)}
              className={styles.searchInput}
              style={{ flex: 1 }}
            />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="number"
              placeholder="Підходи (напр. 3)"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              className={styles.searchInput}
              style={{ flex: 1 }}
              min="0"
            />
            <input
              type="number"
              placeholder="Повторення (напр. 10)"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className={styles.searchInput}
              style={{ flex: 1 }}
              min="0"
            />
            <input
              type="number"
              placeholder="Вага, кг (напр. 60)"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={styles.searchInput}
              style={{ flex: 1 }}
              min="0"
            />
            <button
              type="submit"
              disabled={addWorkoutMutation.isPending}
              style={{
                padding: '0 20px',
                cursor: 'pointer',
                backgroundColor: '#00ff00',
                color: '#000',
                border: 'none',
                fontWeight: 'bold',
                borderRadius: '4px',
              }}
            >
              {addWorkoutMutation.isPending ? 'Додаємо...' : 'Додати тренування'}
            </button>
          </div>
        </form>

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
              {workouts.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                    Ще немає тренувань. Створіть перше!
                  </td>
                </tr>
              ) : (
                workouts.map((workout) => (
                  <tr key={workout.id}>
                    <td>
                      <strong>
                        {new Date(workout.date).toLocaleDateString('uk-UA', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </strong>
                    </td>
                    <td>{workout.name}</td>
                    <td>{workout.mainExercise}</td>
                    <td>
                      <strong>{workout.tonnage} кг</strong>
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
