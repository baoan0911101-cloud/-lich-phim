'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { GAMES } from '@/lib/games';

export default function GamePlayPage() {
  const params = useParams();
  const slug = params?.slug;
  const game = GAMES.find((g) => g.slug === slug);
  const iframeRef = useRef(null);

  const toggleFullscreen = () => {
    const el = iframeRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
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
    <div className="fixed inset-0 z-[60] bg-black">
      <iframe
        ref={iframeRef}
        src={game.file}
        title={game.title}
        className="h-full w-full border-0"
        allow="autoplay; fullscreen; gamepad"
        allowFullScreen
      />

      <div className="fixed left-3 top-3 z-[70] flex items-center gap-2">
        <Link
          href="/game"
          className="flex h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-black/70 px-3 text-xs font-bold text-white backdrop-blur-md transition-colors hover:border-rose-400/60 hover:bg-black/85"
        >
          ← Thoát
        </Link>
        <button
          type="button"
          onClick={toggleFullscreen}
          title="Toàn màn hình"
          aria-label="Toàn màn hình"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-rose-400/60 hover:bg-black/85"
        >
          ⛶
        </button>
      </div>
    </div>
  );
}
