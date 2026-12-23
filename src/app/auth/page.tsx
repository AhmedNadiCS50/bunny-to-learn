"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PixelBunnyLogo } from "@/components/PixelBunnyLogo";
import { TrackType } from "@/types/platform";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

export default function AuthPage() {
  const { t, lang } = useLanguage();
  const {
    firebaseUser,
    profile,
    loading,
    sessionKicked,
    redirectBlockedError,
    signInWithGoogle,
    refreshProfile,
  } = useAuth();
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [track, setTrack] = useState<TrackType>("arabic");
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && profile) {
      if (profile.role === "admin") {
        router.replace("/admin");
      } else if (profile.onboardingComplete) {
        router.replace("/dashboard");
      }
    }
  }, [loading, profile, router]);

  const handleGoogleSignIn = async () => {
    if (googleBusy) return;
    setError("");
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to sign in";
      setError(msg);
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleCompleteOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !firebaseUser) return;
    if (!fullName.trim() || !phone.trim() || !contactPhone.trim() || !birthDate) {
      setError("يرجى ملء جميع الحقول المطلوبة / Please fill all fields.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await setDoc(
        doc(db, "users", firebaseUser.uid),
        {
          fullName: fullName.trim(),
          phone: phone.trim(),
          contactPhone: contactPhone.trim(),
          birthDate,
          track,
          onboardingComplete: true,
          isOnline: true,
          lastSeen: Date.now(),
        },
        { merge: true }
      );
      await refreshProfile();
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error saving profile");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col pixel-grid-bg">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg bg-pixel-white pixel-box p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="bg-pixel-yellow p-3 pixel-box-sm">
              <PixelBunnyLogo size={56} animate />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {firebaseUser && profile && !profile.onboardingComplete
                ? t.completeProfileTitle
                : t.authTitle}
            </h1>
            <p className="text-sm text-gray-600 font-semibold">
              {firebaseUser && profile && !profile.onboardingComplete
                ? t.completeProfileSubtitle
                : t.authSubtitle}
            </p>
          </div>

          {!isFirebaseConfigured && (
            <div className="bg-pixel-yellow border-2 border-pixel-black p-4 text-xs sm:text-sm font-bold flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-pixel-crimson shrink-0" />
              <span>
                Firebase غير مربوط بعد. أضف مفاتيح Firebase في ملف{" "}
                <code className="bg-pixel-white px-1">.env.local</code> أو في إعدادات Vercel.
              </span>
            </div>
          )}

          {sessionKicked && (
            <div className="bg-pixel-crimson text-pixel-white border-2 border-pixel-black p-3 text-sm font-bold">
              {lang === "ar"
                ? "تم تسجيل خروجك تلقائياً لأن حسابك تم فتحه من جهاز آخر."
                : "You were signed out because your account was logged in on another device."}
            </div>
          )}

          {redirectBlockedError && (
            <div className="bg-pixel-yellow text-pixel-black border-2 border-pixel-black p-3 text-xs sm:text-sm font-bold">
              {lang === "ar"
                ? "المتصفح منع النافذة المنبثقة وحفظ الجلسة. من فضلك اسمح بالـ Popups للموقع من إعدادات المتصفح (بجانب شريط الرابط فوق) أو افتح الموقع في متصفح Chrome الأساسي."
                : "Your browser blocked the sign-in popup and third-party cookies. Please allow Popups for this site in your browser settings or open in Chrome/Safari."}
            </div>
          )}

          {error && (
            <div className="bg-pixel-crimson text-pixel-white border-2 border-pixel-black p-3 text-sm font-bold">
              {error}
            </div>
          )}

          {loading || (firebaseUser && (!profile || profile.onboardingComplete || profile.role === "admin")) ? (
            <div className="text-center py-8 font-bold">{t.loading}</div>
          ) : !firebaseUser ? (
            <button
              onClick={handleGoogleSignIn}
              disabled={!isFirebaseConfigured || googleBusy}
              className="w-full pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white py-4 px-6 font-black text-base flex items-center justify-center gap-3"
            >
              <svg className="w-6 h-6 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{t.continueWithGoogle}</span>
            </button>
          ) : (
            <form onSubmit={handleCompleteOnboarding} className="space-y-4">
              <div>
                <label className="block text-sm font-extrabold mb-1">{t.fullName}</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2.5 font-semibold focus:outline-none focus:bg-pixel-white"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-extrabold mb-1">{t.phone}</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    placeholder="01xxxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2.5 font-semibold focus:outline-none focus:bg-pixel-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-extrabold mb-1">{t.contactPhone}</label>
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    placeholder="01xxxxxxxxx"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2.5 font-semibold focus:outline-none focus:bg-pixel-white"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-extrabold mb-1">{t.birthDate}</label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2.5 font-semibold focus:outline-none focus:bg-pixel-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-extrabold mb-1">{t.track}</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTrack("arabic")}
                      className={`border-2 border-pixel-black py-2.5 font-bold text-sm transition-colors ${
                        track === "arabic"
                          ? "bg-pixel-yellow text-pixel-black"
                          : "bg-pixel-paper text-gray-700"
                      }`}
                    >
                      {t.trackArabic}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTrack("languages")}
                      className={`border-2 border-pixel-black py-2.5 font-bold text-sm transition-colors ${
                        track === "languages"
                          ? "bg-pixel-crimson text-pixel-white"
                          : "bg-pixel-paper text-gray-700"
                      }`}
                    >
                      {t.trackLanguages}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full pixel-btn bg-pixel-crimson text-pixel-white hover:bg-pixel-black py-3.5 font-black text-base flex items-center justify-center gap-2 mt-2"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>{submitting ? t.loading : t.saveAndStart}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
