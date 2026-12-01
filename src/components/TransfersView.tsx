'use client';

import React, { useState } from 'react';

export default function TransfersView() {
  const [reloadKey, setReloadKey] = useState(0);

  const transfersUrl =
    typeof window !== 'undefined'
      ? `${window.location.protocol}//${window.location.hostname}:3001`
      : 'http://161.35.12.161:3001';

  return (
    <div className="space-y-4 animate-fadeIn">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <span className="text-2xl">🚗</span> نظام الانتقالات وتسعير أوردرات الفنيين
          </h2>
          <p className="text-slate-400 text-xs mt-0.5">
            نظام مستقل مدمج لإدارة شيتات الأوردرات وتسعير الانتقالات بالذكاء الاصطناعي
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setReloadKey((k) => k + 1)}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-700 transition flex items-center gap-1.5"
          >
            <span>🔄</span> تحديث
          </button>
          <a
            href={transfersUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition flex items-center gap-1.5"
          >
            <span>↗️</span> فتح في نافذة مستقلة
          </a>
        </div>
      </div>

      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <iframe
          key={reloadKey}
          src={transfersUrl}
          title="نظام الانتقالات وتسعير أوردرات الفنيين"
          className="w-full min-h-[82vh] border-0 bg-slate-950"
          allow="clipboard-read; clipboard-write"
        />
      </div>
    </div>
  );
}
