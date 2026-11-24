import { useQuery } from '@tanstack/react-query';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useAuth } from './useAuth';

export const normalizeWorkoutDoc = (id, raw = {}) => {
  const exercisesList = Array.isArray(raw.exercises) ? raw.exercises : [];

  let calculatedTonnage = 0;
  exercisesList.forEach((exercise) => {
    const setsList = Array.isArray(exercise?.sets) ? exercise.sets : [];
    setsList.forEach((set) => {
      const w = Number(set?.weight) || 0;
      const r = Number(set?.reps) || 0;
      calculatedTonnage += w * r;
    });
  });

  const firstExercise = exercisesList[0];
  let mainExStr = 'Без вправ';
  if (firstExercise) {
    const setsCount = Array.isArray(firstExercise.sets) ? firstExercise.sets.length : 0;
    const firstSet = Array.isArray(firstExercise.sets) ? firstExercise.sets[0] : null;

    if (firstSet) {
      mainExStr = `${firstExercise.name || 'Вправа'} (${firstSet.weight || 0}кг × ${firstSet.reps || 0} × ${setsCount} підх.)`;
    } else {
      mainExStr = firstExercise.name || 'Не вказано';
    }
  }

  let formattedDate = new Date().toISOString();
  if (raw.dateTimestamp) {
    const numDate = Number(raw.dateTimestamp);
    formattedDate = !Number.isNaN(numDate)
      ? new Date(numDate).toISOString()
      : new Date().toISOString();
  } else if (raw.date) {
    formattedDate = raw.date;
  }

  const workoutTitle =
    raw.name ||
    raw.rawInputText ||
    (firstExercise?.name ? `Тренування: ${firstExercise.name}` : `Тренування #${id}`);

  return {
    id,
    name: workoutTitle,
    date: formattedDate,
    mainExercise: raw.mainExercise || mainExStr,
    tonnage: raw.tonnage !== undefined ? Number(raw.tonnage) : calculatedTonnage,
    time: raw.time || '1:00:00',
    exercises: exercisesList,
  };
};

export const useGetWorkouts = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workouts', user?.uid],
    queryFn: async () => {
      if (typeof window !== 'undefined' && Array.isArray(window.__CYPRESS_MOCK_RAW_WORKOUTS__)) {
        return window.__CYPRESS_MOCK_RAW_WORKOUTS__.map((item, idx) =>
          normalizeWorkoutDoc(item.id || `mock-${idx + 1}`, item)
        );
      }

      if (typeof window !== 'undefined' && Array.isArray(window.__CYPRESS_MOCK_WORKOUTS__)) {
        return window.__CYPRESS_MOCK_WORKOUTS__;
      }

      if (!user) throw new Error('Не авторизовано');

      console.log('Поточний UID користувача:', user.uid);

      const targetUserId = user.uid;
      const workoutsRef = collection(db, 'users', targetUserId, 'workouts');

      let querySnapshot;
      try {
        querySnapshot = await getDocs(workoutsRef);
      } catch (err) {
        console.error('Помилка Firestore getDocs:', err);
        throw err;
      }

      return querySnapshot.docs.map((doc) => normalizeWorkoutDoc(doc.id, doc.data() || {}));
    },
    enabled: !!user,
  });
};
