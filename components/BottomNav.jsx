'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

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

const NAV = [
  { href: '/', icon: '🎞', label: 'Phim hay' },
  { href: '/lich-chieu', icon: '📅', label: 'Lịch chiếu', dot: true },
  { href: '/tro-tan-vinh-da.html', icon: <GameIcon className="w-4 h-4" />, label: 'Game', external: true },
  { href: '/donate', icon: '♡', label: 'Donate' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const activeIndex = NAV.findIndex((item) => !item.external && item.href === pathname);

  return (
    <nav className="bottom-nav fixed bottom-4 z-50 anim-fadeInUp lg:hidden">
      <div className="relative w-full rounded-2xl overflow-hidden bg-black/60 backdrop-blur-2xl border border-white/[0.06] shadow-[0_8px_32px_rgba(0,0,0,0.6)]">
        {/* Viền sáng trên cùng */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none z-10" />

        {/* Pill gradient chạy theo tab active */}
        <div
          className="absolute top-1.5 bottom-1.5 rounded-xl bg-gradient-to-br from-rose-400/80 to-orange-500/80 shadow-[0_4px_16px_rgba(251,113,133,0.5),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{
            left: `calc(${(activeIndex * 100) / NAV.length}% + 6px)`,
            width: `calc(${100 / NAV.length}% - 12px)`,
            opacity: activeIndex === -1 ? 0 : 1,
          }}
        />

        <div className="relative grid grid-cols-4">
          {NAV.map((item) => {
            const active = !item.external && pathname === item.href;
            const cls = `relative py-3 flex flex-col items-center justify-center gap-1 transition-colors duration-300 z-10 ${
              active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`;
            const inner = (
              <>
                <div className="text-lg relative leading-none flex items-center justify-center gap-1">
                  <span
                    className={`text-amber-300 transition-all duration-300 ease-out flex items-center ${
                      active
                        ? 'w-3 opacity-100 translate-x-0'
                        : 'w-0 opacity-0 -translate-x-2'
                    }`}
                  >
                    ▸
                  </span>

                  <span className="flex items-center justify-center">{item.icon}</span>

                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  )}

                  {item.dot && !active && (
                    <span className="absolute -top-0.5 -right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400">
                      <span className="absolute inset-0 rounded-full bg-amber-400 animate-ping" />
                    </span>
                  )}
                </div>

                <span
                  className={`text-[11px] leading-none ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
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
      </div>
    </nav>
  );
}
