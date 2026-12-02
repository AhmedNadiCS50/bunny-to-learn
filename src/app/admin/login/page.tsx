"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { doc, updateDoc } from "firebase/firestore";
import {
  db,
  isAllowedAdminEmail,
  isFirebaseConfigured,
  verifyAdminPin,
} from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ShieldCheck, KeyRound } from "lucide-react";

export default function AdminLoginPage() {
  const { t } = useLanguage();
  const { firebaseUser, signInWithGoogle, refreshProfile } = useAuth();
  const router = useRouter();

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleAdminGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      const user = await signInWithGoogle();
      if (user && !isAllowedAdminEmail(user.email)) {
        setError(t.notAuthorizedAdmin);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!firebaseUser) return;
    if (!isAllowedAdminEmail(firebaseUser.email)) {
      setError(t.notAuthorizedAdmin);
      return;
    }
    if (!verifyAdminPin(pin)) {
      setError(t.wrongPin);
      return;
    }

    setBusy(true);
    try {
      if (db) {
        await updateDoc(doc(db, "users", firebaseUser.uid), {
          role: "admin",
          onboardingComplete: true,
        });
      }
      sessionStorage.setItem("bunny_admin_verified", "true");
      await refreshProfile();
      router.push("/admin");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-pixel-white pixel-box p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="bg-pixel-crimson text-pixel-white p-3 pixel-box-sm">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-black">{t.adminLoginTitle}</h1>
            <p className="text-sm text-gray-600 font-semibold">
              {t.adminLoginSubtitle}
            </p>
          </div>

          {error && (
            <div className="bg-pixel-crimson text-pixel-white border-2 border-pixel-black p-3 text-sm font-bold">
              {error}
            </div>
          )}

          {!firebaseUser ? (
            <button
              onClick={handleAdminGoogle}
              disabled={!isFirebaseConfigured || busy}
              className="w-full pixel-btn bg-pixel-black text-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white py-3.5 px-5 font-black flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>{t.continueWithGoogle}</span>
            </button>
          ) : (
            <form onSubmit={handleVerifyPin} className="space-y-4">
              <div className="bg-pixel-paper border-2 border-pixel-black p-3 text-xs font-bold">
                Signed in as: <span dir="ltr">{firebaseUser.email}</span>
              </div>

              <div>
                <label className="block text-sm font-extrabold mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-pixel-crimson" />
                  <span>{t.adminPinLabel}</span>
                </label>
                <input
                  type="password"
                  required
                  dir="ltr"
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2.5 font-bold tracking-widest focus:outline-none focus:bg-pixel-white"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full pixel-btn bg-pixel-crimson text-pixel-white hover:bg-pixel-black py-3.5 font-black"
              >
                {busy ? t.loading : t.adminVerifyBtn}
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
