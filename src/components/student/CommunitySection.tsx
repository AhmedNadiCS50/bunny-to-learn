"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { CommunityMessage, UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { MessageSquare, Send, Trash2, Radio } from "lucide-react";

const getNow = () => Date.now();

export function CommunitySection({ profile }: { profile: UserProfile }) {
  const { lang, t } = useLanguage();
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!db) return;
    const q = query(
      collection(db, "communityMessages"),
      orderBy("createdAt", "asc"),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CommunityMessage, "id">),
          }))
        );
      },
      (err) => {
        setError(
          `[READ] ${err.message} (project: ${db?.app.options.projectId || "?"}, auth: ${auth?.currentUser?.uid ? "OK" : "NULL"})`
        );
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !text.trim() || sending) return;
    setSending(true);
    setError("");
    try {
      const currentUid = auth?.currentUser?.uid || profile.uid;
      await addDoc(collection(db, "communityMessages"), {
        uid: currentUid,
        senderName: profile.fullName || "Student",
        senderPhoto: profile.photoURL || "",
        senderRole: profile.role || "student",
        track: profile.track || "arabic",
        text: text.trim(),
        createdAt: getNow(),
      });
      setText("");
    } catch (err: unknown) {
      setError(
        `[SEND] ${err instanceof Error ? err.message : "Failed to send message"}`
      );
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (msgId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "communityMessages", msgId));
  };

  return (
    <div className="bg-pixel-white pixel-box flex flex-col h-[560px]">
      {/* Header */}
      <div className="bg-pixel-black text-pixel-white px-5 py-3.5 flex items-center justify-between border-b-4 border-pixel-yellow">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-pixel-yellow" />
          <h2 className="text-lg font-black">{t.tabCommunity}</h2>
        </div>
        <span className="bg-pixel-crimson text-pixel-white px-3 py-1 text-xs font-pixel font-bold flex items-center gap-1.5 border border-pixel-white animate-pixel-pulse">
          <Radio className="w-3.5 h-3.5" />
          <span>LIVE</span>
        </span>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-pixel-paper">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm font-bold text-gray-500">
            {lang === "ar"
              ? "ابدأ المحادثة مع زمايلك في مجتمع Bunny To Learn!"
              : "Start the conversation in Bunny To Learn Community!"}
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.uid === profile.uid;
            const canDelete = isMine || profile.role === "admin";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isMine ? "flex-row-reverse" : ""}`}
              >
                {msg.senderPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={msg.senderPhoto}
                    alt={msg.senderName}
                    className="w-9 h-9 border-2 border-pixel-black object-cover shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 bg-pixel-yellow border-2 border-pixel-black flex items-center justify-center font-black text-sm shrink-0">
                    {msg.senderName?.[0] || "B"}
                  </div>
                )}

                <div
                  className={`max-w-[75%] border-2 border-pixel-black p-3 space-y-1 shadow-[3px_3px_0px_#111] ${
                    isMine ? "bg-pixel-yellow" : "bg-pixel-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black">
                        {msg.senderName}
                      </span>
                      {msg.senderRole === "admin" ? (
                        <span className="bg-pixel-crimson text-pixel-white text-[10px] px-1.5 py-0.5 font-black">
                          ADMIN
                        </span>
                      ) : msg.track ? (
                        <span className="bg-pixel-black text-pixel-yellow text-[10px] px-1.5 py-0.5 font-bold">
                          {msg.track === "arabic"
                            ? t.trackArabic
                            : t.trackLanguages}
                        </span>
                      ) : null}
                    </div>

                    {canDelete && (
                      <button
                        onClick={() => handleDelete(msg.id)}
                        className="text-pixel-crimson hover:text-pixel-black"
                        aria-label="Delete message"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <p className="text-sm font-semibold break-words whitespace-pre-wrap">
                    {msg.text}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="bg-pixel-crimson text-pixel-white px-4 py-2 text-xs font-bold border-b-2 border-pixel-black">
          {error}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={handleSend}
        className="p-3 bg-pixel-white border-t-3 border-pixel-black flex gap-2"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            lang === "ar"
              ? "اكتب رسالتك أو سؤالك هنا..."
              : "Write your message or question..."
          }
          className="flex-1 border-2 border-pixel-black bg-pixel-paper px-3 py-2.5 text-sm font-semibold focus:outline-none focus:bg-pixel-white"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="pixel-btn bg-pixel-crimson text-pixel-white hover:bg-pixel-black px-5 py-2.5 font-black text-sm flex items-center gap-1.5"
        >
          <Send className="w-4 h-4" />
          <span>{lang === "ar" ? "إرسال" : "Send"}</span>
        </button>
      </form>
    </div>
  );
}
