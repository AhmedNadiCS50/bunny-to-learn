"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { CommunityMessage, UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import {
  MessageSquare,
  Send,
  Trash2,
  Radio,
  Reply,
  Flag,
  X,
  Users,
} from "lucide-react";

const getNow = () => Date.now();
const EMOJI_OPTIONS = ["👍", "❤️", "🔥", "👏", "😂"];

interface PresenceDoc {
  uid: string;
  name: string;
  photoURL?: string;
  lastActiveAt: number;
  isTyping?: boolean;
  typingAt?: number;
}

export function CommunitySection({ profile }: { profile: UserProfile }) {
  const { lang, t } = useLanguage();
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [presenceList, setPresenceList] = useState<PresenceDoc[]>([]);
  const [now, setNow] = useState(0);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [replyTo, setReplyTo] = useState<CommunityMessage | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastTypingSentRef = useRef<number>(0);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentUid = auth?.currentUser?.uid || profile.uid;

  // Periodic clock for active/typing freshness
  useEffect(() => {
    const initId = setTimeout(() => setNow(getNow()), 0);
    const id = setInterval(() => setNow(getNow()), 5000);
    return () => {
      clearTimeout(initId);
      clearInterval(id);
    };
  }, []);

  // Messages listener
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

  // Presence & typing listener + heartbeat
  useEffect(() => {
    if (!db || !currentUid) return;
    const presRef = doc(db, "communityPresence", currentUid);

    const updatePresence = (isTyping: boolean) => {
      const ts = getNow();
      setDoc(
        presRef,
        {
          uid: currentUid,
          name: profile.fullName || "Student",
          photoURL: profile.photoURL || "",
          lastActiveAt: ts,
          isTyping,
          typingAt: isTyping ? ts : 0,
        },
        { merge: true }
      ).catch(() => {});
    };

    updatePresence(false);
    const heartbeat = setInterval(() => updatePresence(false), 20000);

    const unsub = onSnapshot(
      collection(db, "communityPresence"),
      (snap) => {
        setPresenceList(snap.docs.map((d) => d.data() as PresenceDoc));
      },
      () => {}
    );

    return () => {
      clearInterval(heartbeat);
      unsub();
      setDoc(
        presRef,
        { isTyping: false, lastActiveAt: 0 },
        { merge: true }
      ).catch(() => {});
    };
  }, [currentUid, profile.fullName, profile.photoURL]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const setTypingState = (isTyping: boolean) => {
    if (!db || !currentUid) return;
    const ts = getNow();
    setDoc(
      doc(db, "communityPresence", currentUid),
      {
        uid: currentUid,
        name: profile.fullName || "Student",
        photoURL: profile.photoURL || "",
        lastActiveAt: ts,
        isTyping,
        typingAt: isTyping ? ts : 0,
      },
      { merge: true }
    ).catch(() => {});
  };

  const handleInputChange = (val: string) => {
    setText(val);
    if (profile.isMuted) return;

    const ts = getNow();
    if (val.trim() && ts - lastTypingSentRef.current > 2000) {
      lastTypingSentRef.current = ts;
      setTypingState(true);
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setTypingState(false);
    }, 3000);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !text.trim() || sending) return;
    setSending(true);
    setError("");
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    setTypingState(false);

    try {
      await addDoc(collection(db, "communityMessages"), {
        uid: currentUid,
        senderName: profile.fullName || "Student",
        senderPhoto: profile.photoURL || "",
        senderRole: profile.role || "student",
        track: profile.track || "arabic",
        text: text.trim(),
        ...(replyTo
          ? {
              replyToId: replyTo.id,
              replyToUid: replyTo.uid,
              replyToName: replyTo.senderName,
              replyToText: replyTo.text.slice(0, 100),
            }
          : {}),
        reactions: {},
        reportedBy: [],
        createdAt: getNow(),
      });
      setText("");
      setReplyTo(null);
    } catch (err: unknown) {
      setError(
        `[SEND] ${err instanceof Error ? err.message : "Failed to send message"}`
      );
    } finally {
      setSending(false);
    }
  };

  const handleToggleReaction = async (msg: CommunityMessage, emoji: string) => {
    if (!db) return;
    const currentReactions = { ...(msg.reactions || {}) };
    const list = currentReactions[emoji] || [];
    const updatedList = list.includes(currentUid)
      ? list.filter((id) => id !== currentUid)
      : [...list, currentUid];

    currentReactions[emoji] = updatedList;
    await updateDoc(doc(db, "communityMessages", msg.id), {
      reactions: currentReactions,
    }).catch((err) => setError(`[REACT] ${err.message}`));
  };

  const handleReport = async (msg: CommunityMessage) => {
    if (!db) return;
    if (msg.reportedBy?.includes(currentUid)) return;
    await updateDoc(doc(db, "communityMessages", msg.id), {
      reportedBy: arrayUnion(currentUid),
    }).catch((err) => setError(`[REPORT] ${err.message}`));
  };

  const handleDelete = async (msgId: string) => {
    if (!db) return;
    await deleteDoc(doc(db, "communityMessages", msgId));
  };

  const activeUsers = presenceList.filter(
    (p) => p.lastActiveAt && now - p.lastActiveAt < 60000
  );
  const activeCount = Math.max(1, activeUsers.length);

  const typingUsers = presenceList.filter(
    (p) =>
      p.uid !== currentUid &&
      p.isTyping &&
      p.typingAt &&
      now - p.typingAt < 6000
  );

  return (
    <div className="bg-pixel-white pixel-box flex flex-col h-[600px]">
      {/* Header */}
      <div className="bg-pixel-black text-pixel-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b-4 border-pixel-yellow">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-pixel-yellow" />
          <h2 className="text-lg font-black">{t.tabCommunity}</h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="bg-pixel-yellow text-pixel-black px-3 py-1 text-xs font-black flex items-center gap-1.5 border border-pixel-white">
            <Users className="w-3.5 h-3.5 text-pixel-crimson" />
            <span>
              {activeCount} {lang === "ar" ? "نشط الآن" : "Active"}
            </span>
          </span>

          <span className="bg-pixel-crimson text-pixel-white px-3 py-1 text-xs font-pixel font-bold flex items-center gap-1.5 border border-pixel-white animate-pixel-pulse">
            <Radio className="w-3.5 h-3.5" />
            <span>LIVE</span>
          </span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-pixel-paper">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-sm font-bold text-gray-500">
            {lang === "ar"
              ? "ابدأ المحادثة مع زمايلك في مجتمع Bunny To Learn!"
              : "Start the conversation in Bunny To Learn Community!"}
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.uid === currentUid;
            const isReplyToMe =
              !isMine &&
              Boolean(
                msg.replyToUid === currentUid ||
                  (msg.replyToName && msg.replyToName === profile.fullName)
              );
            const canDelete = isMine || profile.role === "admin";
            const alreadyReported = msg.reportedBy?.includes(currentUid);
            const reportCount = msg.reportedBy?.length || 0;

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
                  className={`max-w-[78%] border-2 p-3 space-y-2 ${
                    isMine
                      ? "bg-pixel-yellow border-pixel-black shadow-[3px_3px_0px_#111]"
                      : isReplyToMe
                      ? "bg-red-50 border-pixel-crimson shadow-[3px_3px_0px_#DC143C]"
                      : "bg-pixel-white border-pixel-black shadow-[3px_3px_0px_#111]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black">
                        {msg.senderName}
                      </span>
                      {isReplyToMe && (
                        <span className="bg-pixel-crimson text-pixel-white text-[10px] px-1.5 py-0.5 font-black">
                          {lang === "ar" ? "رد عليك" : "Replied to you"}
                        </span>
                      )}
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
                      {profile.role === "admin" && reportCount > 0 && (
                        <span className="bg-pixel-crimson text-pixel-white text-[10px] px-1.5 py-0.5 font-black">
                          ⚠ {reportCount}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setReplyTo(msg)}
                        title={lang === "ar" ? "رد" : "Reply"}
                        className="text-pixel-black hover:text-pixel-crimson"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>

                      {!isMine && (
                        <button
                          type="button"
                          onClick={() => handleReport(msg)}
                          disabled={alreadyReported}
                          title={
                            alreadyReported
                              ? lang === "ar"
                                ? "تم الإبلاغ"
                                : "Reported"
                              : lang === "ar"
                              ? "إبلاغ"
                              : "Report"
                          }
                          className={`${
                            alreadyReported
                              ? "text-pixel-crimson opacity-60 cursor-default"
                              : "text-gray-600 hover:text-pixel-crimson"
                          }`}
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(msg.id)}
                          className="text-pixel-crimson hover:text-pixel-black"
                          aria-label="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {msg.replyToText && (
                    <div className="bg-pixel-paper border-s-4 border-pixel-crimson px-2.5 py-1.5 text-xs">
                      <span className="font-black text-pixel-crimson block">
                        {msg.replyToName}
                      </span>
                      <span className="text-gray-700 line-clamp-1">
                        {msg.replyToText}
                      </span>
                    </div>
                  )}

                  <p className="text-sm font-semibold break-words whitespace-pre-wrap">
                    {msg.text}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {EMOJI_OPTIONS.map((emoji) => {
                      const users = msg.reactions?.[emoji] || [];
                      const reacted = users.includes(currentUid);
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => handleToggleReaction(msg, emoji)}
                          className={`px-1.5 py-0.5 text-xs border border-pixel-black font-bold flex items-center gap-1 transition-transform active:scale-95 ${
                            reacted
                              ? "bg-pixel-crimson text-pixel-white"
                              : "bg-pixel-paper hover:bg-pixel-yellow"
                          }`}
                        >
                          <span>{emoji}</span>
                          {users.length > 0 && <span>{users.length}</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}

        {/* Live Typing Indicators with Profile Avatar + 3 Bouncing Dots */}
        {typingUsers.map((tu) => (
          <div key={tu.uid} className="flex items-center gap-2.5">
            {tu.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tu.photoURL}
                alt={tu.name}
                className="w-8 h-8 border-2 border-pixel-black object-cover shrink-0"
              />
            ) : (
              <div className="w-8 h-8 bg-pixel-yellow border-2 border-pixel-black flex items-center justify-center font-black text-xs shrink-0">
                {tu.name?.[0] || "B"}
              </div>
            )}
            <div className="bg-pixel-white border-2 border-pixel-black px-3 py-2 shadow-[2px_2px_0px_#111] flex items-center gap-2">
              <span className="text-xs font-bold text-gray-700">
                {tu.name}
              </span>
              <span className="flex items-center gap-1" aria-label="Typing">
                <span className="w-1.5 h-1.5 bg-pixel-crimson rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-pixel-crimson rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-pixel-crimson rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      {error && (
        <div className="bg-pixel-crimson text-pixel-white px-4 py-2 text-xs font-bold border-t-2 border-pixel-black">
          {error}
        </div>
      )}

      {/* Reply Preview */}
      {replyTo && (
        <div className="bg-pixel-yellow px-4 py-2 border-t-2 border-pixel-black flex items-center justify-between gap-2 text-xs font-bold">
          <div className="truncate">
            <span className="text-pixel-crimson font-black">
              {lang === "ar" ? "رد على" : "Replying to"} {replyTo.senderName}:{" "}
            </span>
            <span>{replyTo.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setReplyTo(null)}
            className="text-pixel-black hover:text-pixel-crimson"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Bar */}
      {profile.isMuted ? (
        <div className="p-4 bg-pixel-crimson text-pixel-white border-t-3 border-pixel-black text-center font-black text-sm">
          {lang === "ar"
            ? "تم كتمك من الكتابة في مجتمع الطلاب بواسطة الأدمن."
            : "You have been muted from posting in the Community by an Admin."}
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          className="p-3 bg-pixel-white border-t-3 border-pixel-black flex gap-2"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => handleInputChange(e.target.value)}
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
      )}
    </div>
  );
}
