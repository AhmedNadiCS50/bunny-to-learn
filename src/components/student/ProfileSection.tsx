"use client";

import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { TrackType, UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { User, Camera, CheckCircle2, Monitor, MapPin } from "lucide-react";

export function ProfileSection({
  profile,
  onRefresh,
}: {
  profile: UserProfile;
  onRefresh: () => Promise<void>;
}) {
  const { t, lang } = useLanguage();
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [contactPhone, setContactPhone] = useState(profile.contactPhone);
  const [birthDate, setBirthDate] = useState(profile.birthDate);
  const [track, setTrack] = useState<TrackType>(profile.track);
  const [photoURL, setPhotoURL] = useState(profile.photoURL || "");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 350 * 1024) {
      alert("Max avatar size is 350KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhotoURL(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setSavedMsg(false);
    try {
      await updateDoc(doc(db, "users", profile.uid), {
        fullName: fullName.trim(),
        phone: phone.trim(),
        contactPhone: contactPhone.trim(),
        birthDate,
        track,
        photoURL,
      });
      await onRefresh();
      setSavedMsg(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl bg-pixel-white pixel-box p-6 space-y-6">
      <h2 className="text-2xl font-black flex items-center gap-2">
        <User className="w-6 h-6 text-pixel-crimson" />
        <span>{t.profileTitle}</span>
      </h2>

      <div className="flex items-center gap-4">
        {photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoURL}
            alt={fullName}
            className="w-20 h-20 border-3 border-pixel-black object-cover"
          />
        ) : (
          <div className="w-20 h-20 bg-pixel-yellow border-3 border-pixel-black flex items-center justify-center text-2xl font-black">
            {fullName?.[0] || "B"}
          </div>
        )}
        <label className="pixel-btn bg-pixel-paper px-4 py-2 text-xs font-black flex items-center gap-2 cursor-pointer">
          <Camera className="w-4 h-4 text-pixel-crimson" />
          <span>تغيير الصورة / Change Photo</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
          />
        </label>
      </div>

      <div className="bg-pixel-yellow border-2 border-pixel-black p-4 space-y-2 text-sm font-bold">
        <div className="flex items-center gap-2">
          <Monitor className="w-4 h-4 text-pixel-crimson shrink-0" />
          <span>
            {lang === "ar" ? "الجهاز المسجل حالياً:" : "Active Device:"}{" "}
            <strong dir="ltr">{profile.deviceInfo || "—"}</strong>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-pixel-crimson shrink-0" />
          <span>
            {lang === "ar" ? "الموقع:" : "Location:"}{" "}
            <strong dir="ltr">{profile.locationInfo || "—"}</strong>
          </span>
        </div>
        <p className="text-xs text-pixel-black/80">
          {lang === "ar"
            ? "ملاحظة: الحساب يعمل على جهاز واحد فقط في نفس الوقت. الدخول من جهاز جديد يخرج من الجهاز السابق تلقائياً."
            : "Note: Only 1 active device is allowed at a time. Signing in elsewhere signs out the previous device."}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-extrabold mb-1">{t.fullName}</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-semibold"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-extrabold mb-1">{t.phone}</label>
            <input
              type="tel"
              required
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold mb-1">
              {t.contactPhone}
            </label>
            <input
              type="tel"
              required
              dir="ltr"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-semibold"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-extrabold mb-1">
              {t.birthDate}
            </label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-extrabold mb-1">{t.track}</label>
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value as TrackType)}
              className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 font-bold"
            >
              <option value="arabic">{t.trackArabic}</option>
              <option value="languages">{t.trackLanguages}</option>
            </select>
          </div>
        </div>

        {savedMsg && (
          <div className="bg-pixel-yellow border-2 border-pixel-black p-3 text-sm font-black flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.profileUpdated}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="pixel-btn bg-pixel-crimson text-pixel-white hover:bg-pixel-black px-6 py-3 font-black text-sm"
        >
          {saving ? t.loading : t.updateProfile}
        </button>
      </form>
    </div>
  );
}
