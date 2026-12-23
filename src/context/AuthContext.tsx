"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import {
  User,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured, isAllowedAdminEmail } from "@/lib/firebase";
import {
  clearLocalSessionId,
  detectDeviceInfo,
  detectLocationInfo,
  generateSessionId,
  getLocalSessionId,
  setLocalSessionId,
} from "@/lib/session";
import { UserProfile } from "@/types/platform";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  sessionKicked: boolean;
  redirectBlockedError: boolean;
  clearSessionKicked: () => void;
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
  const [sessionKicked, setSessionKicked] = useState(false);
  const [redirectBlockedError, setRedirectBlockedError] = useState(false);
  const isSigningInRef = useRef(false);

  const loadOrCreateProfile = useCallback(
    async (user: User, isFreshLogin = false) => {
      if (!db) return;
      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);

      let localSid = getLocalSessionId();
      if (isFreshLogin || !localSid) {
        localSid = generateSessionId();
        setLocalSessionId(localSid);
      }

      const deviceInfo = detectDeviceInfo();
      const locationInfo = await detectLocationInfo();

      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        const isAdminEmail = isAllowedAdminEmail(user.email);
        const hasCompleted =
          data.onboardingComplete ||
          isAdminEmail ||
          Boolean(data.phone && data.contactPhone && data.birthDate);
        const resolvedRole = isAdminEmail ? "admin" : data.role;

        if (isFreshLogin) {
          const updates = {
            isOnline: true,
            lastSeen: Date.now(),
            activeSessionId: localSid,
            deviceInfo,
            locationInfo,
            lastLoginAt: Date.now(),
            role: resolvedRole,
            onboardingComplete: hasCompleted,
          };
          await setDoc(ref, updates, { merge: true }).catch(() => {});
          setProfile({ ...data, ...updates });
        } else {
          const updates = {
            isOnline: true,
            lastSeen: Date.now(),
            role: resolvedRole,
            onboardingComplete: hasCompleted,
          };
          await setDoc(ref, updates, { merge: true }).catch(() => {});
          setProfile({ ...data, ...updates });
        }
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
          activeSessionId: localSid,
          deviceInfo,
          locationInfo,
          lastLoginAt: Date.now(),
          createdAt: Date.now(),
        };
        await setDoc(ref, newProfile);
        setProfile(newProfile);
      }
    },
    []
  );

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      return;
    }

    let cancelled = false;
    let unsub: (() => void) | undefined;

    const initAuth = async () => {
      try {
        const res = await getRedirectResult(auth!);
        const hadPending = sessionStorage.getItem("bunny_redirect_pending") === "1";
        sessionStorage.removeItem("bunny_redirect_pending");

        if (res?.user) {
          isSigningInRef.current = true;
          try {
            await loadOrCreateProfile(res.user, true);
          } finally {
            isSigningInRef.current = false;
          }
        } else if (hadPending && !auth!.currentUser) {
          setRedirectBlockedError(true);
        }
      } catch {
        sessionStorage.removeItem("bunny_redirect_pending");
      }

      if (cancelled || !auth) return;

      unsub = onAuthStateChanged(auth, async (user) => {
        setFirebaseUser(user);
        if (user) {
          if (!isSigningInRef.current) {
            await loadOrCreateProfile(user, false);
          }
        } else {
          setProfile(null);
        }
        setLoading(false);
      });
    };

    void initAuth();

    return () => {
      cancelled = true;
      unsub?.();
    };
  }, [loadOrCreateProfile]);

  // Real-time single-device session enforcement for students
  useEffect(() => {
    if (!db || !auth || !firebaseUser || !profile || loading) return;
    if (profile.role === "admin") return;
    const userRef = doc(db, "users", firebaseUser.uid);

    const unsub = onSnapshot(userRef, async (snap) => {
      if (!snap.exists() || snap.metadata.fromCache || isSigningInRef.current) {
        return;
      }
      const data = snap.data() as UserProfile;
      if (data.role === "admin") return;

      const localSid = getLocalSessionId();
      if (data.activeSessionId && localSid && data.activeSessionId !== localSid) {
        clearLocalSessionId();
        setSessionKicked(true);
        if (auth) {
          await firebaseSignOut(auth);
        }
        setProfile(null);
      }
    });

    return () => unsub();
  }, [firebaseUser, profile, loading]);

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
    setSessionKicked(false);
    setRedirectBlockedError(false);
    isSigningInRef.current = true;
    try {
      const res = await signInWithPopup(auth, googleProvider);
      await loadOrCreateProfile(res.user, true);
      return res.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment"
      ) {
        sessionStorage.setItem("bunny_redirect_pending", "1");
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
      throw err;
    } finally {
      isSigningInRef.current = false;
    }
  };

  const signOut = async () => {
    if (db && firebaseUser) {
      await updateDoc(doc(db, "users", firebaseUser.uid), {
        isOnline: false,
        lastSeen: Date.now(),
      }).catch(() => {});
    }
    clearLocalSessionId();
    if (auth) {
      await firebaseSignOut(auth);
    }
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await loadOrCreateProfile(firebaseUser, false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        sessionKicked,
        redirectBlockedError,
        clearSessionKicked: () => setSessionKicked(false),
        signInWithGoogle,
        signOut,
        refreshProfile,
      }}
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
