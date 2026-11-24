import { useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

const getMockUser = () => {
  if (typeof window !== 'undefined' && window.__CYPRESS_MOCK_USER__) {
    return window.__CYPRESS_MOCK_USER__;
  }
  return null;
};

export const useAuth = () => {
  const [user, setUser] = useState(getMockUser);
  const [isLoading, setIsLoading] = useState(() => !getMockUser());

  useEffect(() => {
    if (getMockUser()) {
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (error) {
      throw error.message || 'Помилка авторизації через Google';
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Помилка при виході:', error);
    }
  };

  return { user, isLoading, loginWithGoogle, logout };
};
