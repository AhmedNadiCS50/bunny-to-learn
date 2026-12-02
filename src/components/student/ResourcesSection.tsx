"use client";

import React from "react";
import { ResourceItem } from "@/types/platform";
import { useLanguage } from "@/context/LanguageContext";
import { FolderOpen, ExternalLink, FileText } from "lucide-react";

export function ResourcesSection({ resources }: { resources: ResourceItem[] }) {
  const { t, lang } = useLanguage();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-black flex items-center gap-2">
        <FolderOpen className="w-6 h-6 text-pixel-crimson" />
        <span>{t.resourcesTitle}</span>
      </h2>

      {resources.length === 0 ? (
        <div className="bg-pixel-white pixel-box p-8 text-center font-bold">
          {lang === "ar"
            ? "لم يتم رفع مصادر بعد."
            : "No resources uploaded yet."}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((res) => (
            <div
              key={res.id}
              className="bg-pixel-white pixel-box p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="bg-pixel-yellow border-2 border-pixel-black px-2.5 py-0.5 text-xs font-black uppercase">
                    {res.category}
                  </span>
                  <FileText className="w-5 h-5 text-pixel-crimson" />
                </div>
                <h3 className="text-lg font-black">
                  {lang === "ar" ? res.titleAr : res.titleEn}
                </h3>
                {(res.descriptionAr || res.descriptionEn) && (
                  <p className="text-xs text-gray-700 font-semibold">
                    {lang === "ar" ? res.descriptionAr : res.descriptionEn}
                  </p>
                )}
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn bg-pixel-black text-pixel-yellow hover:bg-pixel-crimson hover:text-pixel-white py-2.5 px-4 font-black text-sm flex items-center justify-center gap-2"
              >
                <span>{t.openResource}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
