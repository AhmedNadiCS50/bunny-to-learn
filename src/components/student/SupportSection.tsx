"use client";

import React, { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { SupportTicket, UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { LifeBuoy, MessageCircle, Send } from "lucide-react";

export function SupportSection({
  profile,
  tickets,
  onRefresh,
}: {
  profile: UserProfile;
  tickets: SupportTicket[];
  onRefresh: () => Promise<void>;
}) {
  const { t, lang } = useLanguage();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !subject.trim() || !message.trim()) return;
    setSending(true);
    try {
      await addDoc(collection(db, "supportTickets"), {
        uid: profile.uid,
        studentName: profile.fullName,
        studentPhone: profile.phone,
        subject: subject.trim(),
        message: message.trim(),
        status: "open",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      setSubject("");
      setMessage("");
      await onRefresh();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 bg-pixel-white pixel-box p-6 space-y-4">
        <h2 className="text-xl font-black flex items-center gap-2">
          <LifeBuoy className="w-6 h-6 text-pixel-crimson" />
          <span>{t.supportTitle}</span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-extrabold mb-1">
              {t.supportSubject}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold mb-1">
              {t.supportMessage}
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border-2 border-pixel-black bg-pixel-paper px-3 py-2 text-sm font-semibold"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full pixel-btn bg-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white py-3 font-black text-sm flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? t.loading : t.sendTicket}</span>
          </button>
        </form>

        <a
          href="https://wa.me/2001112441633"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full pixel-btn bg-pixel-black text-pixel-yellow py-3 font-black text-sm flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-4 h-4" />
          <span>
            {t.whatsappDirect} (<span dir="ltr">01112441633</span>)
          </span>
        </a>
      </div>

      <div className="lg:col-span-7 space-y-4">
        <h3 className="text-lg font-black">
          {lang === "ar" ? "رسائلك السابقة" : "Your Tickets"} ({tickets.length})
        </h3>
        {tickets.length === 0 ? (
          <div className="bg-pixel-white pixel-box p-6 font-bold text-sm text-gray-600">
            {lang === "ar"
              ? "لم ترسل أي رسائل دعم بعد."
              : "No support tickets yet."}
          </div>
        ) : (
          tickets.map((tk) => (
            <div key={tk.id} className="bg-pixel-white pixel-box p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-black text-base">{tk.subject}</h4>
                <span
                  className={`px-2.5 py-0.5 text-xs font-black border-2 border-pixel-black ${
                    tk.status === "replied"
                      ? "bg-pixel-yellow"
                      : "bg-pixel-crimson text-pixel-white"
                  }`}
                >
                  {tk.status === "replied"
                    ? lang === "ar"
                      ? "تم الرد"
                      : "Replied"
                    : lang === "ar"
                    ? "قيد المراجعة"
                    : "Open"}
                </span>
              </div>
              <p className="text-sm font-semibold text-gray-700">{tk.message}</p>
              {tk.adminReply && (
                <div className="bg-pixel-paper border-2 border-pixel-black p-3 text-sm font-bold">
                  <span className="text-pixel-crimson">Admin: </span>
                  {tk.adminReply}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
