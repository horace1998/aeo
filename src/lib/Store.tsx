import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from "react";
import { auth, db, OperationType, handleFirestoreError } from "../firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, onSnapshot, setDoc, updateDoc, collection, addDoc, deleteDoc, serverTimestamp, query, orderBy, getDoc } from "firebase/firestore";

export type GoalType = 'pulse' | 'orbit' | 'galaxy';
export type MemberBias = 'None' | 'Karina' | 'Winter' | 'Giselle' | 'Ningning';

export interface Goal {
  id: string;
  title: string;
  type: GoalType;
  completed: boolean;
  createdAt?: any;
}

export interface UserStats {
  level: number;
  experience: number;
  crystals: number;
  completed_goals: number;
}

export interface Decoration {
  id: string;
  image: string;
  x: number;
  y: number;
  scale: number;
  type: 'image' | 'crystal' | 'orb';
}

interface SYNKContextType {
  user: User | null;
  loading: boolean;
  stats: UserStats;
  goals: Goal[];
  addGoal: (title: string, type: GoalType) => Promise<void>;
  completeGoal: (id: string) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  completionRate: number;
  triggerAchievement: (title: string, sub: string) => void;
  achievement: { show: boolean, title: string, sub: string };
  hideAchievement: () => void;
  customBackground: string | null;
  setCustomBackground: (url: string | null) => void;
  bias: MemberBias;
  setBias: (bias: MemberBias) => Promise<void>;
  roomAtmosphere: string;
  setRoomAtmosphere: (atmos: string) => Promise<void>;
  decorations: Decoration[];
  addDecoration: (image: string, type: 'image' | 'crystal' | 'orb') => void;
  removeDecoration: (id: string) => void;
  syncProfile: (data: Partial<SYNKContextType>) => Promise<void>;
}

const SYNKContext = createContext<SYNKContextType | undefined>(undefined);

export function SYNKProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserStats>({
    level: 1,
    experience: 0,
    crystals: 10,
    completed_goals: 0,
  });

  const [goals, setGoals] = useState<Goal[]>([]);
  const [achievement, setAchievement] = useState({ show: false, title: "", sub: "" });
  const [customBackground, setCustomBackground] = useState<string | null>(null);
  const [bias, setBias] = useState<MemberBias>('None');
  const [roomAtmosphere, setRoomAtmosphere] = useState<string>('Standard');
  const [decorations, setDecorations] = useState<Decoration[]>([]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Profile Sync
  const syncProfile = useCallback(async (data: any) => {
    if (!auth.currentUser) return;
    const userRef = doc(db, 'users', auth.currentUser.uid);
    try {
      await updateDoc(userRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
    }
  }, []);

  // Firestore Sync Listener
  useEffect(() => {
    if (!user) {
      setGoals([]);
      setLoading(false);
      return;
    }

    const userRef = doc(db, 'users', user.uid);
    const goalsRef = collection(db, 'users', user.uid, 'goals');
    const goalsQuery = query(goalsRef, orderBy('createdAt', 'desc'));

    setLoading(true);

    const unsubUser = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setStats(data.stats || stats);
        setBias(data.bias || 'None');
        setRoomAtmosphere(data.roomAtmosphere || 'Standard');
      }
      setLoading(false);
    }, (e) => handleFirestoreError(e, OperationType.GET, `users/${user.uid}`));

    const unsubGoals = onSnapshot(goalsQuery, (querySnap) => {
      const g = querySnap.docs.map(d => ({ id: d.id, ...d.data() } as Goal));
      setGoals(g);
    }, (e) => handleFirestoreError(e, OperationType.GET, `users/${user.uid}/goals`));

    return () => {
      unsubUser();
      unsubGoals();
    };
  }, [user]);

  const addGoal = async (title: string, type: GoalType) => {
    if (!user) return;
    const goalsRef = collection(db, 'users', user.uid, 'goals');
    try {
      await addDoc(goalsRef, {
        uid: user.uid,
        title,
        type,
        completed: false,
        createdAt: serverTimestamp()
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${user.uid}/goals`);
    }
  };

  const completeGoal = async (id: string) => {
    if (!user) return;
    const goalRef = doc(db, 'users', user.uid, 'goals', id);
    const goalSnap = await getDoc(goalRef);
    
    if (goalSnap.exists() && !goalSnap.data().completed) {
      try {
        await updateDoc(goalRef, { completed: true });
        
        // Update stats in user document
        const userRef = doc(db, 'users', user.uid);
        const newExp = stats.experience + 50;
        const newLevel = Math.floor(newExp / 200) + 1;
        
        if (newLevel > stats.level) {
          triggerAchievement("等級提升", `已達到共鳴等級 ${newLevel}`);
        } else {
          triggerAchievement("目標達成", "+50 EXP | +5 水晶");
        }

        await updateDoc(userRef, {
          "stats.experience": newExp,
          "stats.level": newLevel,
          "stats.crystals": stats.crystals + 5,
          "stats.completed_goals": stats.completed_goals + 1,
          updatedAt: serverTimestamp()
        });
      } catch (e) {
        handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/goals/${id}`);
      }
    }
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    const goalRef = doc(db, 'users', user.uid, 'goals', id);
    try {
      await deleteDoc(goalRef);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `users/${user.uid}/goals/${id}`);
    }
  };

  const triggerAchievement = (title: string, sub: string) => {
    setAchievement({ show: true, title, sub });
    setTimeout(() => {
      setAchievement(prev => ({ ...prev, show: false }));
    }, 4000);
  };

  const hideAchievement = () => setAchievement(prev => ({...prev, show: false}));

  const addDecoration = (image: string, type: 'image' | 'crystal' | 'orb') => {
    const newDeco: Decoration = {
      id: Math.random().toString(),
      image,
      x: Math.random() * 80 + 10,
      y: Math.random() * 60 + 20,
      scale: 0.8 + Math.random() * 0.4,
      type
    };
    setDecorations([...decorations, newDeco]);
    triggerAchievement("具現完成", "新遺物已同步到您的房間");
  };

  const removeDecoration = (id: string) => {
    setDecorations(decorations.filter(d => d.id !== id));
  };

  const totalCompleted = goals.filter(g => g.completed).length;
  const completionRate = goals.length === 0 ? 0 : totalCompleted / goals.length;

  return (
    <SYNKContext.Provider value={{
      user, loading, stats, goals, addGoal, completeGoal, deleteGoal, completionRate,
      triggerAchievement, achievement, hideAchievement,
      customBackground, setCustomBackground,
      bias, setBias: (b: MemberBias) => syncProfile({ bias: b }),
      roomAtmosphere, setRoomAtmosphere: (a: string) => syncProfile({ roomAtmosphere: a }),
      decorations, addDecoration, removeDecoration,
      syncProfile
    }}>
      {children}
    </SYNKContext.Provider>
  );
}

export function useSYNK() {
  const context = useContext(SYNKContext);
  if (!context) throw new Error("useSYNK must be used within SYNKProvider");
  return context;
}
