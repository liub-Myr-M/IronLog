import { useState, useEffect } from 'react';

export const useWorkoutLogic = () => {
  const [currentWorkout, setCurrentWorkout] = useState(() => {
    const saved = localStorage.getItem('ironlog_current');
    return saved ? JSON.parse(saved) : { exercises: [] };
  });

  useEffect(() => {
    localStorage.setItem('ironlog_current', JSON.stringify(currentWorkout));
  }, [currentWorkout]);

  const addExercise = (exerciseName) => {
    setCurrentWorkout((prev) => ({
      ...prev,
      exercises: [...prev.exercises, { id: Date.now(), name: exerciseName, sets: [] }],
    }));
  };

  const addSet = (exerciseId, weight, reps) => {
    setCurrentWorkout((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => {
        if (ex.id === exerciseId) {
          return {
            ...ex,
            sets: [...ex.sets, { id: Date.now(), weight: Number(weight), reps: Number(reps) }],
          };
        }
        return ex;
      }),
    }));
  };

  const calculateTotalTonnage = () => {
    return currentWorkout.exercises.reduce((total, ex) => {
      const exerciseTonnage = ex.sets.reduce((sum, set) => sum + set.weight * set.reps, 0);
      return total + exerciseTonnage;
    }, 0);
  };

  return {
    currentWorkout,
    addExercise,
    addSet,
    totalTonnage: calculateTotalTonnage(),
    clearWorkout: () => setCurrentWorkout({ exercises: [] }),
  };
};
