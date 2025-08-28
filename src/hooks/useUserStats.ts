
"use client";

import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import type { UserStats } from '@/types';

const initialStats: UserStats = {
  dailyScores: [],
  currentStreak: 0,
  bestStreak: 0,
  lastCompletionDate: null,
  completedToday: false,
  todayTestSession: null,
};

function useUserStats(): [UserStats, (value: UserStats | ((val: UserStats) => UserStats)) => Promise<void>, boolean] {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats>(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setStats(initialStats);
      setLoading(false);
      return;
    }

    setLoading(true);
    const userStatsRef = doc(db, 'users', user.uid);

    // Perform a fast initial fetch
    getDoc(userStatsRef).then(docSnap => {
      if (docSnap.exists()) {
        const data = docSnap.data() as UserStats;
        setStats({
          ...initialStats,
          ...data,
          lastCompletionDate: data.lastCompletionDate || null,
          todayTestSession: data.todayTestSession || null,
        });
      } else {
        // If no document exists, set initial stats locally (will be created on first update)
        setStats(initialStats);
      }
      setLoading(false); // Stop loading after initial fetch
    }).catch(error => {
      console.error("Error fetching user stats initially:", error);
      setLoading(false);
    });

    // Then, attach the real-time listener for subsequent updates
    const unsubscribe = onSnapshot(userStatsRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as UserStats;
        setStats({
            ...initialStats,
            ...data,
            lastCompletionDate: data.lastCompletionDate || null,
            todayTestSession: data.todayTestSession || null,
        });
      } else {
        // Doc may have been deleted, reset to initial
        setStats(initialStats);
      }
    }, (error) => {
        console.error("Error with Firestore snapshot:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const setServerStats = useCallback(
    async (value: UserStats | ((val: UserStats) => UserStats)) => {
      if (!user) {
        console.warn("Attempted to set stats without a logged-in user.");
        return;
      }
      
      try {
        const valueToStore = value instanceof Function ? value(stats) : value;
        const userStatsRef = doc(db, 'users', user.uid);
        // Using setDoc with merge: true is safer and creates the doc if it doesn't exist
        await setDoc(userStatsRef, valueToStore, { merge: true });
      } catch (error) {
        console.error("Error setting user stats in Firestore:", error);
      }
    },
    [user, stats]
  );

  return [stats, setServerStats, loading];
}

export default useUserStats;
