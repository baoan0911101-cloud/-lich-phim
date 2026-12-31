'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

function FilmIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
      <path d="M3 7.5h4" />
      <path d="M3 12h18" />
      <path d="M3 16.5h4" />
      <path d="M17 3v18" />
      <path d="M17 7.5h4" />
      <path d="M17 16.5h4" />
    </svg>
  );
}

function CalendarIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
      <path d="M8 14h.01" />
      <path d="M12 14h.01" />
      <path d="M16 14h.01" />
      <path d="M8 18h.01" />
      <path d="M12 18h.01" />
      <path d="M16 18h.01" />
    </svg>
  );
}

function GameIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="6" x2="10" y1="11" y2="11" />
      <line x1="8" x2="8" y1="9" y2="13" />
      <line x1="15" x2="15.01" y1="12" y2="12" />
      <line x1="18" x2="18.01" y1="10" y2="10" />
      <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z" />
    </svg>
  );
}

function DonateIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 20.4 4.8 13.5a4.8 4.8 0 0 1 6.8-6.8L12 7.1l.4-.4a4.8 4.8 0 0 1 6.8 6.8L12 20.4Z" />
    </svg>
  );
}

const NAV = [
  {
    href: '/',
    icon: <FilmIcon className="w-4 h-4" />,
    label: 'Phim hay',
  },
  {
    href: '/lich-chieu',
    icon: <CalendarIcon className="w-4 h-4" />,
    label: 'Lịch chiếu',
    dot: true,
  },
  {
    href: '/tro-tan-vinh-da.html',
    icon: <GameIcon className="w-4 h-4" />,
    label: 'Game',
    external: true,
  },
  {
    href: '/donate',
    icon: <DonateIcon className="w-4 h-4" />,
    label: 'Donate',
  },
];

export default function TopHeader() {
  const pathname = usePathname();
  const activeIndex = NAV.findIndex((item) => !item.external && item.href === pathname);

  const [onlineCount, setOnlineCount] = useState(1);

  // Tự cập nhật online theo chu kỳ buff do admin cấu hình, không reload trang.
  useEffect(() => {
    let timer = null;
    let cancelled = false;

    const fetchOnline = async () => {
      try {
        const response = await fetch('/api/online', { cache: 'no-store' });
        const data = await response.json();
        if (cancelled) return;

        const count = Number(data?.online);
        if (Number.isFinite(count)) setOnlineCount(Math.max(1, count));

        const nextUpdateAt = Number(data?.nextUpdateAt) || 0;
        const configuredSeconds = Number(data?.refreshIntervalSeconds) || 30;
        const delay = nextUpdateAt > 0
          // Kiểm tra tối đa mỗi 30 giây để nhận cấu hình admin mới kịp thời,
          // nhưng chỉ đổi số khi máy chủ xác nhận đã tới nextUpdateAt.
          ? Math.max(1000, Math.min(30000, nextUpdateAt * 1000 - Date.now() + 150))
          : Math.max(1000, Math.min(30000, configuredSeconds * 1000));
        timer = setTimeout(fetchOnline, delay);
      } catch {
        if (!cancelled) timer = setTimeout(fetchOnline, 30000);
      }
    };

    fetchOnline();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full glass-header shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
      <div className="relative w-full max-w-md md:max-w-none mx-auto px-4 md:px-6 h-[68px] flex items-center gap-3">

        {/* LOGO */}
        <Link href="/" className="flex items-center gap-2 group shrink-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-orange-500 flex items-center justify-center text-white text-sm font-black group-hover:rotate-12 transition-transform duration-500">
            ▶
          </div>

          <div className="font-black text-lg tracking-tight grad-text">
            XemVietSub
          </div>
        </Link>

        {/* SỐ NGƯỜI ONLINE */}
        <div className="ml-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>

          <span className="text-[10px] font-bold text-emerald-400">
            {onlineCount} online
          </span>
        </div>

        {/* MENU ĐIỀU HƯỚNG PC */}
        <nav className="absolute left-1/2 top-1/2 z-20 hidden h-10 w-[480px] -translate-x-1/2 -translate-y-1/2 lg:flex items-center rounded-[18px] overflow-hidden bg-black/60 backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.6)]">

          {/* VIỀN SÁNG */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none z-10" />

          {/* NỀN MỤC ĐANG CHỌN */}
          <div
            className="absolute top-1 bottom-1 rounded-[17px] bg-gradient-to-br from-rose-400/80 to-orange-500/80 shadow-[0_4px_16px_rgba(251,113,133,0.5),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{
              left: `calc(${(activeIndex * 100) / NAV.length}% + 4px)`,
              width: `calc(${100 / NAV.length}% - 8px)`,
              opacity: activeIndex === -1 ? 0 : 1,
            }}
          />

          <div className="relative flex w-full items-center">
            {NAV.map((item) => {
              const active = !item.external && pathname === item.href;
              const cls = `relative z-10 flex flex-1 items-center justify-center gap-2 px-2 py-2 whitespace-nowrap transition-colors duration-300 ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`;
              const inner = (
                <>
                  <span className="relative text-sm leading-none flex items-center justify-center">
                    {item.icon}

                    {item.dot && !active && (
                      <span className="absolute -top-1 -right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400">
                        <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping" />
                      </span>
                    )}
                  </span>

                  <span className={`text-sm ${active ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>

                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  )}
                </>
              );

              if (item.external) {
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cls}
                  >
                    {inner}
                  </a>
                );
              }

              return (
                <Link key={item.href} href={item.href} className={cls}>
                  {inner}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* QUẢN TRỊ */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <Link
            href="/admin"
            className="w-9 h-9 rounded-xl bg-[#151d2e] border border-[#1e293b] flex items-center justify-center text-slate-300 btn-tap hover:border-rose-400/50 transition-colors"
            title="Quản trị"
          >
            ⚙
          </Link>
        </div>

      </div>
    </header>
  );
}
