"use client";

import React from "react";
import { UserProfile } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { Trophy, Medal } from "lucide-react";

export function LeaderboardSection({
  students,
  currentUid,
}: {
  students: UserProfile[];
  currentUid: string;
}) {
  const { t } = useLanguage();
  const sorted = [...students]
    .filter((s) => s.role !== "admin")
    .sort((a, b) => (b.xp || 0) - (a.xp || 0));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black flex items-center gap-2">
        <Trophy className="w-6 h-6 text-pixel-crimson" />
        <span>{t.leaderboardTitle}</span>
      </h2>

      <div className="bg-pixel-white pixel-box overflow-hidden">
        <table className="w-full text-start border-collapse">
          <thead className="bg-pixel-black text-pixel-yellow text-xs sm:text-sm">
            <tr>
              <th className="p-3 text-start">{t.rank}</th>
              <th className="p-3 text-start">{t.student}</th>
              <th className="p-3 text-end">{t.points}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((st, idx) => {
              const isMe = st.uid === currentUid;
              return (
                <tr
                  key={st.uid}
                  className={`border-t-2 border-pixel-black font-bold text-sm ${
                    isMe ? "bg-pixel-yellow" : "bg-pixel-white"
                  }`}
                >
                  <td className="p-3 flex items-center gap-2">
                    {idx < 3 ? (
                      <Medal
                        className={`w-5 h-5 ${
                          idx === 0
                            ? "text-yellow-500"
                            : idx === 1
                            ? "text-gray-500"
                            : "text-amber-700"
                        }`}
                      />
                    ) : null}
                    <span className="font-pixel">#{idx + 1}</span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      {st.photoURL ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={st.photoURL}
                          alt={st.fullName}
                          className="w-7 h-7 border-2 border-pixel-black object-cover"
                        />
                      ) : (
                        <div className="w-7 h-7 bg-pixel-crimson text-pixel-white border-2 border-pixel-black flex items-center justify-center text-xs font-black">
                          {st.fullName?.[0] || "B"}
                        </div>
                      )}
                      <span>{st.fullName}</span>
                    </div>
                  </td>
                  <td className="p-3 text-end font-pixel text-pixel-crimson">
                    {st.xp || 0} XP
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
