"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured, isAllowedAdminEmail } from "@/lib/firebase";
import { UserProfile } from "@/types/platform";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(
    isFirebaseConfigured && Boolean(auth)
  );

  const loadOrCreateProfile = useCallback(async (user: User) => {
    if (!db) return;
    const ref = doc(db, "users", user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      await updateDoc(ref, { isOnline: true, lastSeen: Date.now() }).catch(() => {});
      setProfile({ ...data, isOnline: true, lastSeen: Date.now() });
    } else {
      const role = isAllowedAdminEmail(user.email) ? "admin" : "student";
      const newProfile: UserProfile = {
        uid: user.uid,
        email: user.email || "",
        photoURL: user.photoURL || "",
        fullName: user.displayName || "",
        phone: "",
        contactPhone: "",
        birthDate: "",
        track: "arabic",
        role,
        onboardingComplete: role === "admin",
        xp: 0,
        isOnline: true,
        lastSeen: Date.now(),
        createdAt: Date.now(),
      };
      await setDoc(ref, newProfile);
      setProfile(newProfile);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return;
    }
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadOrCreateProfile(user);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, [loadOrCreateProfile]);

  // Live online presence heartbeat every 30s
  useEffect(() => {
    if (!db || !firebaseUser) return;
    const userRef = doc(db, "users", firebaseUser.uid);

    const interval = setInterval(() => {
      updateDoc(userRef, { isOnline: true, lastSeen: Date.now() }).catch(() => {});
    }, 30000);

    const handleBeforeUnload = () => {
      updateDoc(userRef, { isOnline: false, lastSeen: Date.now() }).catch(() => {});
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [firebaseUser]);

  const signInWithGoogle = async () => {
    if (!auth || !googleProvider) {
      throw new Error("Firebase is not configured yet.");
    }
    const res = await signInWithPopup(auth, googleProvider);
    await loadOrCreateProfile(res.user);
    return res.user;
  };

  const signOut = async () => {
    if (db && firebaseUser) {
      await updateDoc(doc(db, "users", firebaseUser.uid), {
        isOnline: false,
        lastSeen: Date.now(),
      }).catch(() => {});
    }
    if (auth) {
      await firebaseSignOut(auth);
    }
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await loadOrCreateProfile(firebaseUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{ firebaseUser, profile, loading, signInWithGoogle, signOut, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
