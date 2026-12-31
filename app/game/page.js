'use client';
import Link from 'next/link';
import { GAMES } from '@/lib/games';

export default function GameHubPage() {
  return (
    <div className="px-4 py-6 sm:px-6 max-w-[1100px] mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl">🎮</span>
        <h1 className="text-2xl sm:text-3xl font-black grad-text">Trò Chơi</h1>
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold">
          {GAMES.length} Game
        </span>
      </div>
      <p className="text-xs sm:text-sm text-slate-400 mb-6">
        Chọn game để chơi trực tiếp trong website — không chuyển trang, tiến trình lưu trên trình duyệt của bạn.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {GAMES.map((g) => (
          <Link
            key={g.slug}
            href={`/game/${g.slug}`}
            className="group relative overflow-hidden rounded-3xl card-bg border border-[#1e293b] p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:border-rose-400/60 hover:shadow-[0_18px_50px_rgba(0,0,0,0.65)]"
          >
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${g.gradient}`} />
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rose-500/20 blur-3xl" />

            <div className="relative z-10 flex items-start gap-4">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-black/40 text-3xl sm:text-4xl shadow-inner">
                {g.emoji}
              </div>
              <div className="min-w-0 flex-1">
                {g.badge && (
                  <span className="mb-1 inline-block rounded-full bg-gradient-to-r from-rose-500 to-orange-500 px-2.5 py-0.5 text-[10px] font-black text-white shadow">
                    {g.badge}
                  </span>
                )}
                <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">{g.title}</h2>
                <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-300/80">{g.sub}</p>
              </div>
            </div>

            <p className="relative z-10 mt-4 text-sm leading-relaxed text-slate-300">{g.desc}</p>

            <div className="relative z-10 mt-4 flex flex-wrap gap-1.5">
              {g.tags.map((tg) => (
                <span key={tg} className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                  {tg}
                </span>
              ))}
            </div>

            <div className="relative z-10 mt-5 flex items-center justify-between gap-3">
              <span className="text-[10px] sm:text-[11px] text-slate-500">
                Chạy trực tiếp trong website · lưu tiến trình trên trình duyệt
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2 text-xs font-black text-white shadow-[0_8px_24px_rgba(251,113,133,0.4)] transition-transform group-hover:scale-105 shrink-0">
                ▶ Chơi ngay
              </span>
            </div>
          </Link>
        ))}

        <div className="rounded-3xl border border-dashed border-[#1e293b] bg-[#101728]/60 p-6 flex flex-col items-center justify-center text-center min-h-[220px]">
          <div className="text-4xl opacity-30 mb-2">🎮</div>
          <p className="text-sm font-bold text-slate-400">Sắp ra mắt</p>
          <p className="text-xs text-slate-600 mt-1">Game mới sẽ được thêm vào đây</p>
        </div>
      </div>
    </div>
  );
}
