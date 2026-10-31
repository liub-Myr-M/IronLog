import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { db } from '../firebase';
import { collection, getDocs, addDoc } from 'firebase/firestore';
import { useAuth } from './useAuth';

export const useGetWorkouts = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['workouts', user?.uid],
    queryFn: async () => {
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

      return querySnapshot.docs.map((doc) => {
        const raw = doc.data() || {};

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
          formattedDate = !isNaN(numDate)
            ? new Date(numDate).toISOString()
            : new Date().toISOString();
        } else if (raw.date) {
          formattedDate = raw.date;
        }

        const workoutTitle =
          raw.name ||
          raw.rawInputText ||
          (firstExercise?.name ? `Тренування: ${firstExercise.name}` : `Тренування #${doc.id}`);

        return {
          id: doc.id,
          name: workoutTitle,
          date: formattedDate,
          mainExercise: raw.mainExercise || mainExStr,
          tonnage: raw.tonnage !== undefined ? Number(raw.tonnage) : calculatedTonnage,
          time: raw.time || '1:00:00',
          exercises: exercisesList,
        };
      });
    },
    enabled: !!user,
  });
};

export const useAddWorkout = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (newWorkout) => {
      if (!user) throw new Error('Не авторизовано');

      const workoutPayload = {
        dateTimestamp: Date.now(),
        rawInputText: newWorkout.name || 'Тренування',
        exercises: [
          {
            id: Date.now(),
            name: newWorkout.mainExerciseName || newWorkout.name || 'Вправа',
            sets: [
              {
                id: Date.now(),
                setNumber: 1,
                weight: Number(newWorkout.weight) || 0,
                reps: Number(newWorkout.reps) || 0,
              },
            ],
          },
        ],
      };

      const workoutsRef = collection(db, 'users', user.uid, 'workouts');
      const docRef = await addDoc(workoutsRef, workoutPayload);

      return { id: docRef.id, ...workoutPayload };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workouts', user?.uid] });
    },
  });
};
