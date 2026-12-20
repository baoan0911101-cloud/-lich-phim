'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

function FilmIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" /><path d="M3 7.5h4" /><path d="M3 12h18" />
      <path d="M3 16.5h4" /><path d="M17 3v18" /><path d="M17 7.5h4" /><path d="M17 16.5h4" />
    </svg>
  );
}

function CalendarIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" /><path d="M8 14h.01" /><path d="M12 14h.01" /><path d="M16 14h.01" />
      <path d="M8 18h.01" /><path d="M12 18h.01" /><path d="M16 18h.01" />
    </svg>
  );
}

function DonateIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 20.4 4.8 13.5a4.8 4.8 0 0 1 6.8-6.8L12 7.1l.4-.4a4.8 4.8 0 0 1 6.8 6.8L12 20.4Z" />
    </svg>
  );
}

const NAV = [
  { href: '/', icon: <FilmIcon className="h-[14px] w-[14px]" />, label: 'Phim hay' },
  { href: '/lich-chieu', icon: <CalendarIcon className="h-[14px] w-[14px]" />, label: 'Lịch chiếu', dot: true },
  { href: '/donate', icon: <DonateIcon className="h-[14px] w-[14px]" />, label: 'Donate' },
];

export default function TopHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);

  // Giữ hiệu ứng đổ bóng nhẹ khi cuộn trang.
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let mounted = true;
    const fetchOnline = () => {
      fetch('/api/online')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (mounted && d) setOnlineCount(d.online || 1);
        })
        .catch(() => {});
    };
    fetchOnline();
    const interval = setInterval(fetchOnline, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Giữ mục Phim hay được sáng khi xem trang chi tiết phim.
  const activeIndex = NAV.findIndex((item) =>
    item.href === '/' ? pathname === '/' || pathname.startsWith('/movie/') || pathname.startsWith('/watch/') : pathname === item.href
  );

  return (
    <header
      className={`sticky top-0 z-40 anim-slideDown border-b border-white/[0.06] bg-[#0b1120]/95 transition-all duration-300 ${
        scrolled
          ? 'shadow-[0_5px_24px_rgba(0,0,0,0.42)]'
          : 'shadow-[0_2px_12px_rgba(0,0,0,0.18)]'
      }`}
    >
      <div className="relative mx-auto grid h-14 w-full max-w-[1920px] grid-cols-[1fr_auto] items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:grid-cols-[1fr_auto_1fr] lg:gap-4 lg:px-6 xl:px-8">
        {/* Logo và trạng thái online */}
        <div className="flex min-w-0 items-center gap-2.5 lg:gap-3">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-orange-500 text-sm font-black text-white transition-transform duration-500 group-hover:rotate-12 lg:h-9 lg:w-9">
              ▶
            </div>
            <span className="grad-text text-lg font-black tracking-tight sm:text-xl">XemVietSub</span>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 lg:px-3">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="whitespace-nowrap text-[10px] font-bold text-emerald-400 lg:text-[11px]">{onlineCount} online</span>
          </div>
        </div>

        {/* Menu nhỏ gọn, giữ lại thanh gradient chạy và viền sáng */}
        <nav className="relative hidden h-10 w-[320px] items-center overflow-hidden rounded-2xl border border-white/[0.07] bg-black/55 p-1 shadow-[0_8px_28px_rgba(0,0,0,0.42)] backdrop-blur-xl lg:flex">
          {/* Vệt sáng mảnh ở mép trên */}
          <span className="pointer-events-none absolute left-0 right-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />

          {/* Nền sáng trượt theo mục đang chọn */}
          <span
            className="pointer-events-none absolute bottom-1 top-1 z-0 rounded-xl border border-white/25 bg-gradient-to-br from-rose-400/90 to-orange-500/90 shadow-[0_4px_14px_rgba(251,113,133,0.42),inset_0_1px_0_rgba(255,255,255,0.32)] ring-1 ring-white/10 transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{
              left: `calc(${(Math.max(activeIndex, 0) * 100) / NAV.length}% + 4px)`,
              width: `calc(${100 / NAV.length}% - 8px)`,
              opacity: activeIndex === -1 ? 0 : 1,
            }}
          >
            <span className="absolute inset-y-0 left-0 w-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent animate-[shimmer_3.2s_ease-in-out_infinite]" />
          </span>

          <div className="relative z-10 flex w-full items-center">
            {NAV.map((item, index) => {
              const active = activeIndex === index;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-1.5 text-[11px] transition-all duration-300 hover:-translate-y-px active:scale-[0.97] ${
                    active ? 'font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.3)]' : 'font-medium text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                  }`}
                >
                  <span className="relative flex items-center justify-center">
                    {item.icon}
                    {item.dot && !active && (
                      <span className="absolute -right-1.5 -top-1 h-1.5 w-1.5 rounded-full bg-amber-400">
                        <span className="absolute inset-0 animate-ping rounded-full bg-amber-400" />
                      </span>
                    )}
                  </span>
                  <span>{item.label}</span>
                  {active && <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Nút quản trị */}
        <div className="flex items-center justify-end">
          <Link
            href="/admin"
            className="btn-tap flex h-9 w-9 items-center justify-center rounded-xl border border-[#1e293b] bg-[#151d2e] text-base text-slate-300 transition-all duration-200 hover:-translate-y-px hover:border-rose-400/50 hover:text-white hover:shadow-[0_0_14px_rgba(251,113,133,0.16)] lg:h-9 lg:w-9"
            title="Quản trị"
            aria-label="Quản trị"
          >
            ⚙
          </Link>
        </div>
      </div>
    </header>
  );
}
