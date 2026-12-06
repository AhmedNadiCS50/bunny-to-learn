"use client";

import React, { useState } from "react";
import { TrackType, UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { getLevelInfo } from "@/lib/levels";
import { Trophy, Medal, Crown, Sparkles, Flame } from "lucide-react";

type FilterTrack = "all" | TrackType;

function getStudentBadges(xp: number, rankIdx: number, lang: "ar" | "en") {
  const badges: string[] = [];
  if (rankIdx === 0) badges.push(lang === "ar" ? "👑 المتصدر" : "👑 #1");
  else if (rankIdx < 3) badges.push(lang === "ar" ? "🏆 Top 3" : "🏆 Top 3");
  if (xp >= 500) badges.push(lang === "ar" ? "🔥 نجم" : "🔥 Star");
  else if (xp >= 100) badges.push(lang === "ar" ? "🥕 مجتهد" : "🥕 Active");
  return badges;
}

export function LeaderboardSection({
  students,
  currentUid,
}: {
  students: UserProfile[];
  currentUid: string;
}) {
  const { t, lang } = useLanguage();
  const [filter, setFilter] = useState<FilterTrack>("all");

  const sorted = [...students]
    .filter((s) => s.role !== "admin" && !s.isBanned)
    .filter((s) => (filter === "all" ? true : s.track === filter))
    .sort((a, b) => (b.xp || 0) - (a.xp || 0));

  const myIndex = sorted.findIndex((s) => s.uid === currentUid);
  const myRank = myIndex >= 0 ? myIndex + 1 : null;
  const myXp = myIndex >= 0 ? sorted[myIndex].xp || 0 : 0;
  const aboveStudent = myIndex > 0 ? sorted[myIndex - 1] : null;
  const xpToOvertake = aboveStudent
    ? Math.max(1, (aboveStudent.xp || 0) - myXp + 1)
    : 0;

  const top1 = sorted[0];
  const top2 = sorted[1];
  const top3 = sorted[2];

  return (
    <div className="space-y-6">
      {/* Header & Track Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black flex items-center gap-2">
          <Trophy className="w-6 h-6 text-pixel-crimson" />
          <span>{t.leaderboardTitle}</span>
        </h2>

        <div className="flex items-center gap-2">
          {(
            [
              { key: "all", label: lang === "ar" ? "الكل" : "All" },
              { key: "arabic", label: t.trackArabic },
              { key: "languages", label: t.trackLanguages },
            ] as { key: FilterTrack; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`pixel-btn px-3.5 py-1.5 text-xs font-black ${
                filter === tab.key
                  ? "bg-pixel-crimson text-pixel-white"
                  : "bg-pixel-white text-pixel-black hover:bg-pixel-yellow"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* My Current Rank & Next Target Banner */}
      {myRank !== null && (
        <div className="bg-pixel-black text-pixel-white border-3 border-pixel-yellow shadow-[5px_5px_0px_#DC143C] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="bg-pixel-yellow text-pixel-black font-pixel text-base px-3 py-1.5 border-2 border-pixel-white font-black">
              #{myRank}
            </span>
            <div className="text-sm font-bold">
              {myRank === 1 ? (
                <span className="text-pixel-yellow font-black flex items-center gap-1.5">
                  <Crown className="w-4 h-4 text-pixel-crimson" />
                  <span>
                    {lang === "ar"
                      ? "أنت متصدر لوحة الصدارة! حافظ على المركز الأول!"
                      : "You are #1 on the Leaderboard! Keep it up!"}
                  </span>
                </span>
              ) : (
                <span>
                  {lang === "ar"
                    ? `ترتيبك الحالي #${myRank} — محتاج ${xpToOvertake} XP عشان تسبق ${aboveStudent?.fullName}!`
                    : `Your rank is #${myRank} — need ${xpToOvertake} XP to pass ${aboveStudent?.fullName}!`}
                </span>
              )}
            </div>
          </div>
          <span className="font-pixel text-sm text-pixel-yellow flex items-center gap-1">
            <Flame className="w-4 h-4 text-pixel-crimson" />
            <span>{myXp} XP</span>
          </span>
        </div>
      )}

      {/* Top 3 Pixel Podium */}
      {sorted.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2">
          {/* #2 Silver */}
          {top2 && (
            <div className="order-2 sm:order-1 bg-pixel-white pixel-box p-4 text-center space-y-2">
              <div className="inline-block bg-gray-200 border-2 border-pixel-black px-2.5 py-0.5 font-pixel text-xs font-black">
                🥈 #2
              </div>
              <div className="flex justify-center">
                {top2.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={top2.photoURL}
                    alt={top2.fullName}
                    className="w-14 h-14 border-3 border-pixel-black object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 bg-pixel-yellow border-3 border-pixel-black flex items-center justify-center font-black text-xl">
                    {top2.fullName?.[0] || "B"}
                  </div>
                )}
              </div>
              <p className="font-black text-sm truncate">{top2.fullName}</p>
              <p className="font-pixel text-xs text-pixel-crimson font-black">
                LVL {getLevelInfo(top2.xp || 0).level} • {top2.xp || 0} XP
              </p>
            </div>
          )}

          {/* #1 Gold Crown (Taller Center) */}
          {top1 && (
            <div className="order-1 sm:order-2 bg-pixel-yellow pixel-box p-5 text-center space-y-2 sm:-translate-y-2">
              <div className="inline-flex items-center gap-1 bg-pixel-crimson text-pixel-white border-2 border-pixel-black px-3 py-0.5 font-pixel text-xs font-black">
                <Crown className="w-3.5 h-3.5 text-pixel-yellow" />
                <span>#1 CHAMPION</span>
              </div>
              <div className="flex justify-center">
                {top1.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={top1.photoURL}
                    alt={top1.fullName}
                    className="w-16 h-16 border-3 border-pixel-black object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-pixel-white border-3 border-pixel-black flex items-center justify-center font-black text-2xl">
                    {top1.fullName?.[0] || "B"}
                  </div>
                )}
              </div>
              <p className="font-black text-base truncate">{top1.fullName}</p>
              <p className="font-pixel text-xs bg-pixel-black text-pixel-yellow inline-block px-2.5 py-1">
                LVL {getLevelInfo(top1.xp || 0).level} • {top1.xp || 0} XP
              </p>
            </div>
          )}

          {/* #3 Bronze */}
          {top3 && (
            <div className="order-3 bg-pixel-white pixel-box p-4 text-center space-y-2">
              <div className="inline-block bg-amber-200 border-2 border-pixel-black px-2.5 py-0.5 font-pixel text-xs font-black">
                🥉 #3
              </div>
              <div className="flex justify-center">
                {top3.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={top3.photoURL}
                    alt={top3.fullName}
                    className="w-14 h-14 border-3 border-pixel-black object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 bg-pixel-yellow border-3 border-pixel-black flex items-center justify-center font-black text-xl">
                    {top3.fullName?.[0] || "B"}
                  </div>
                )}
              </div>
              <p className="font-black text-sm truncate">{top3.fullName}</p>
              <p className="font-pixel text-xs text-pixel-crimson font-black">
                LVL {getLevelInfo(top3.xp || 0).level} • {top3.xp || 0} XP
              </p>
            </div>
          )}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="bg-pixel-white pixel-box overflow-x-auto">
        <table className="w-full text-start border-collapse min-w-[480px]">
          <thead className="bg-pixel-black text-pixel-yellow text-xs sm:text-sm">
            <tr>
              <th className="p-3 text-start">{t.rank}</th>
              <th className="p-3 text-start">{t.student}</th>
              <th className="p-3 text-start">
                {lang === "ar" ? "المستوى والأوسمة" : "Level & Badges"}
              </th>
              <th className="p-3 text-end">{t.points}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((st, idx) => {
              const isMe = st.uid === currentUid;
              const xp = st.xp || 0;
              const lvl = getLevelInfo(xp).level;
              const badges = getStudentBadges(xp, idx, lang);

              return (
                <tr
                  key={st.uid}
                  className={`border-t-2 border-pixel-black font-bold text-sm ${
                    isMe ? "bg-pixel-yellow" : "bg-pixel-white"
                  }`}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      {idx < 3 && (
                        <Medal
                          className={`w-4 h-4 ${
                            idx === 0
                              ? "text-yellow-500"
                              : idx === 1
                              ? "text-gray-500"
                              : "text-amber-700"
                          }`}
                        />
                      )}
                      <span className="font-pixel">#{idx + 1}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {st.photoURL ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={st.photoURL}
                          alt={st.fullName}
                          className="w-8 h-8 border-2 border-pixel-black object-cover shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-pixel-crimson text-pixel-white border-2 border-pixel-black flex items-center justify-center text-xs font-black shrink-0">
                          {st.fullName?.[0] || "B"}
                        </div>
                      )}
                      <div>
                        <span className="block">{st.fullName}</span>
                        <span className="text-[10px] text-gray-600">
                          {st.track === "arabic"
                            ? t.trackArabic
                            : t.trackLanguages}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="bg-pixel-black text-pixel-yellow font-pixel text-[10px] px-1.5 py-0.5">
                        LVL {lvl}
                      </span>
                      {badges.map((b) => (
                        <span
                          key={b}
                          className="bg-pixel-paper border border-pixel-black text-[10px] px-1.5 py-0.5 font-black"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-3 text-end font-pixel text-pixel-crimson">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{xp} XP</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
