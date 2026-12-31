'use client';
import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { GAMES } from '@/lib/games';

export default function GamePlayPage() {
  const params = useParams();
  const slug = params?.slug;
  const game = GAMES.find((g) => g.slug === slug);

  const iframeRef = useRef(null);
  const containerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const reloadGame = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  if (!game) {
    return (
      <div className="px-4 py-20 text-center">
        <div className="text-5xl mb-3 opacity-30">🎮</div>
        <p className="text-sm text-slate-400 mb-4">Không tìm thấy game này.</p>
        <Link
          href="/game"
          className="inline-block rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-5 py-2.5 text-xs font-black text-white"
        >
          ← Danh sách game
        </Link>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[60] flex flex-col bg-[#08070a]"
    >
      {/* THANH ĐIỀU HƯỚNG TRÊN CÙNG — KHÔNG ĐÈ LÊN GAME */}
      <div
        className="shrink-0 border-b border-amber-500/20 bg-[#0d0b10]/95 backdrop-blur-xl"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="h-11 sm:h-12 px-2.5 sm:px-4 flex items-center justify-between gap-2">
          {/* BÊN TRÁI: NÚT THOÁT */}
          <Link
            href="/game"
            className="flex h-8 sm:h-9 items-center gap-1.5 rounded-lg sm:rounded-xl border border-amber-500/30 bg-[#17121c] px-2.5 sm:px-3 text-[11px] sm:text-xs font-bold text-amber-200 transition-colors hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-white active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5 sm:h-4 sm:w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Thoát</span>
          </Link>

          {/* GIỮA: TÊN GAME */}
          <div className="min-w-0 flex-1 flex items-center justify-center gap-1.5">
            <span className="text-sm sm:text-base leading-none">{game.emoji}</span>
            <h1 className="truncate text-xs sm:text-sm font-black text-white tracking-tight">
              {game.title}
            </h1>
          </div>

          {/* BÊN PHẢI: CHƠI LẠI + TOÀN MÀN HÌNH */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={reloadGame}
              title="Tải lại game"
              aria-label="Tải lại game"
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-amber-400/50 hover:text-white active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg sm:rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-amber-400/50 hover:text-white active:scale-95"
            >
              {isFullscreen ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3v3a2 2 0 0 1-2 2H3" />
                  <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
                  <path d="M3 16h3a2 2 0 0 1 2 2v3" />
                  <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                  <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* VÙNG GAME — CHIẾM PHẦN CÒN LẠI, KHÔNG BỊ CHE */}
      <div className="relative flex-1 min-h-0 w-full bg-black">
        <iframe
          ref={iframeRef}
          src={game.file}
          title={game.title}
          className="absolute inset-0 h-full w-full border-0"
          allow="autoplay; fullscreen; gamepad"
          allowFullScreen
        />
      </div>
    </div>
  );
}
