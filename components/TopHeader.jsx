'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

function FilmIcon({ className = 'w-5 h-5' }) {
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

function CalendarIcon({ className = 'w-5 h-5' }) {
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

function DonateIcon({ className = 'w-5 h-5' }) {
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
  { href: '/', icon: <FilmIcon className="w-5 h-5 shrink-0" />, label: 'Phim hay' },
  { href: '/lich-chieu', icon: <CalendarIcon className="w-5 h-5 shrink-0" />, label: 'Lịch chiếu', dot: true },
  { href: '/donate', icon: <DonateIcon className="w-5 h-5 shrink-0" />, label: 'Donate' },
];

export default function TopHeader() {
  const pathname = usePathname();
  const activeIndex = NAV.findIndex((item) => item.href === pathname);
  const [scrolled, setScrolled] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);

  // Hiệu ứng scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lấy số người online mỗi 30s
  useEffect(() => {
    const fetchOnline = () => {
      fetch('/api/online')
        .then((r) => r.json())
        .then((d) => setOnlineCount(d.online || 1))
        .catch(() => {});
    };

    fetchOnline();
    const interval = setInterval(fetchOnline, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 anim-slideDown transition-all duration-500 border-b ${
        scrolled
          ? 'glass-header border-white/[0.08] shadow-[0_6px_32px_rgba(0,0,0,0.65)]'
          : 'bg-[#0b0c10]/90 border-white/[0.05] backdrop-blur-xl'
      }`}
    >
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center gap-4">
        {/* LOGO + BRAND */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center text-white text-lg font-black shadow-[0_4px_20px_rgba(245,158,11,0.35)] group-hover:rotate-6 group-hover:scale-105 transition-all duration-300">
            ▶
          </div>
          <div className="font-black text-xl sm:text-2xl tracking-tight text-white">
            XemVietSub
          </div>
        </Link>

        {/* BADGE SỐ NGƯỜI ONLINE */}
        <div className="ml-1 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/35 shrink-0">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
          </span>
          <span className="text-xs sm:text-sm font-bold text-emerald-400 whitespace-nowrap">
            {onlineCount} online
          </span>
        </div>

        {/* MENU ĐIỀU HƯỚNG TRÊN HEADER (PC) */}
        <nav className="ml-auto hidden lg:flex items-center p-1.5 rounded-2xl bg-[#12141a]/95 border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
          <div className="grid grid-cols-3 gap-1 w-[450px]">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative h-11 rounded-xl flex items-center justify-center gap-2.5 px-4 whitespace-nowrap transition-all duration-300 ${
                    active
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black shadow-[0_4px_20px_rgba(245,158,11,0.45)] scale-[1.02]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.06] font-bold'
                  }`}
                >
                  <span className="relative flex items-center justify-center">
                    {item.icon}
                    {item.dot && !active && (
                      <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-amber-400">
                        <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping" />
                      </span>
                    )}
                  </span>
                  <span className="text-sm sm:text-[15px]">{item.label}</span>
                  {active && (
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* NÚT QUẢN TRỊ BÊN PHẢI */}
        <div className="flex items-center gap-2 shrink-0 lg:ml-2 ml-auto">
          <Link
            href="/admin"
            className="h-11 px-4 rounded-xl bg-[#15171e] border border-white/10 flex items-center justify-center gap-2 text-slate-200 text-sm font-bold btn-tap hover:border-amber-400/50 hover:text-white transition-colors"
            title="Quản trị"
          >
            <span className="text-base leading-none">⚙</span>
            <span className="hidden sm:inline">Quản trị</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
