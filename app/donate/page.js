
'use client';

import { useState } from 'react';

// ======================================================
// SVG ICONS
// ======================================================

function HeartIcon({ className = 'w-5 h-5', filled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M20.8 8.8c0 5.5-8.8 11-8.8 11s-8.8-5.5-8.8-11A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z" />
    </svg>
  );
}

function CoffeeIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M5 8h12v8a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z" />
      <path d="M17 10h1a3 3 0 1 1 0 6h-2" />
      <path d="M8 3v2M12 3v2M16 3v2" />
      <path d="M4 22h16" />
    </svg>
  );
}

function ShoppingBagIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

function ShieldIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function QrIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v2M14 20h2M20 19v2M18 21h3" />
    </svg>
  );
}

function SparkleIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
      <path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" />
    </svg>
  );
}

function ArrowUpRightIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M7 17 17 7M7 7h10v10" />
    </svg>
  );
}

// ======================================================
// DONATE PAGE
// ======================================================

export default function DonatePage() {
  const [tab, setTab] = useState('Ủng Hộ Admin');

  const tabs = [
    {
      id: 'Ủng Hộ Admin',
      label: 'Ủng hộ Admin',
      icon: HeartIcon,
    },
    {
      id: 'Sản phẩm Shopee',
      label: 'Sản phẩm Shopee',
      icon: ShoppingBagIcon,
    },
  ];

  return (
    <main className="relative min-h-[80vh] overflow-hidden px-4 py-7 md:px-6 md:py-12">

      {/* BACKGROUND DECORATION */}

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-rose-500/[0.07] blur-[100px]" />
        <div className="absolute right-[-100px] top-[35%] h-64 w-64 rounded-full bg-orange-500/[0.04] blur-[90px]" />
        <div className="absolute bottom-[-100px] left-[-100px] h-64 w-64 rounded-full bg-rose-500/[0.04] blur-[90px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl">

        {/* HEADER */}

        <header className="mb-8 text-center anim-fadeInUp md:mb-10">

          <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] border border-rose-400/20 bg-gradient-to-br from-rose-500/15 to-orange-500/10 text-rose-400 shadow-[0_10px_40px_rgba(244,63,94,0.10)]">
            <HeartIcon className="h-8 w-8" filled />

            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-slate-950 bg-orange-400 text-white">
              <SparkleIcon className="h-3 w-3" />
            </span>
          </div>

          <div className="mb-2 flex items-center justify-center gap-2">
            <span className="h-px w-7 bg-gradient-to-r from-transparent to-rose-400/60" />
            <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-rose-300">
              Support Our Community
            </span>
            <span className="h-px w-7 bg-gradient-to-l from-transparent to-rose-400/60" />
          </div>

          <h1 className="text-2xl font-black tracking-tight text-white md:text-4xl">
            Chung tay phát triển
            <span className="mt-1 block bg-gradient-to-r from-rose-300 via-rose-400 to-orange-300 bg-clip-text text-transparent">
              cộng đồng của chúng mình
            </span>
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-slate-400 md:text-sm">
            Sự ủng hộ của bạn là động lực để chúng mình duy trì máy chủ,
            cập nhật phim và mang đến trải nghiệm tốt hơn mỗi ngày.
          </p>
        </header>

        {/* TABS */}

        <div className="mx-auto mb-7 flex max-w-md rounded-2xl border border-slate-800/90 bg-slate-900/70 p-1.5 shadow-lg anim-fadeInUp d-2">

          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={active}
                className={`
                  relative flex min-w-0 flex-1 items-center justify-center
                  gap-2 rounded-xl px-3 py-3
                  text-[11px] font-bold transition-all duration-300
                  active:scale-[0.97] md:text-xs
                  ${active
                    ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-[0_4px_18px_rgba(244,63,94,0.22)]'
                    : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'}
                `}
              >
                <Icon className="h-4 w-4 shrink-0" filled={active && item.id === 'Ủng Hộ Admin'} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* ADMIN DONATE */}

        {tab === 'Ủng Hộ Admin' && (
          <section
            key="donate-admin"
            className="grid items-center gap-6 overflow-hidden rounded-[26px] border border-slate-800/90 bg-slate-900/65 p-4 shadow-2xl shadow-black/20 anim-fadeInUp md:grid-cols-[1fr_1.05fr] md:gap-10 md:p-8 lg:p-10"
          >

            {/* QR AREA */}

            <div className="relative flex min-w-0 flex-col items-center">

              <div className="mb-4 flex w-full items-center justify-between px-1">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-rose-300">
                    Quick Support
                  </p>
                  <h2 className="mt-1 text-base font-bold text-white">
                    Quét mã để ủng hộ
                  </h2>
                </div>

                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-rose-300">
                  <QrIcon className="h-5 w-5" />
                </div>
              </div>

              {/* QR FRAME */}

              <div className="group relative w-full max-w-[300px] rounded-[25px] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-3 shadow-[0_20px_60px_rgba(0,0,0,0.25)] transition-all duration-500 hover:-translate-y-1 hover:border-rose-400/30 hover:shadow-[0_25px_65px_rgba(244,63,94,0.10)] md:max-w-[340px]">

                <div className="absolute -inset-px rounded-[25px] bg-gradient-to-br from-rose-400/20 via-transparent to-orange-400/10 opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-100" />

                <div className="relative rounded-[18px] bg-white p-3">
                  <img
                    src="/qr-donate.png"
                    alt="Mã QR ủng hộ Admin"
                    width="640"
                    height="640"
                    loading="eager"
                    decoding="async"
                    draggable="false"
                    className="aspect-square w-full select-none object-contain"
                  />
                </div>

                <div className="relative mt-3 flex items-center justify-center gap-2 text-[10px] font-semibold text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
                  Mã QR hỗ trợ Admin
                </div>
              </div>

              <p className="mt-4 flex items-center gap-2 text-center text-[10px] text-slate-500">
                <QrIcon className="h-3.5 w-3.5 shrink-0" />
                Nhấn giữ ảnh QR để lưu hoặc chia sẻ
              </p>
            </div>

            {/* CONTENT AREA */}

            <div className="flex min-w-0 flex-col justify-center py-2 md:py-4">

              <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/[0.08] px-3 py-1.5 text-[10px] font-bold text-rose-300">
                <HeartIcon className="h-3.5 w-3.5" filled />
                ĐỒNG HÀNH CÙNG ADMIN
              </div>

              <h2 className="text-xl font-black leading-snug tracking-tight text-white md:text-3xl">
                Một chút sẻ chia,
                <span className="block text-rose-300">
                  thêm nhiều động lực.
                </span>
              </h2>

              <p className="mt-4 text-xs leading-7 text-slate-400 md:text-sm">
                Nếu website mang lại những phút giây giải trí thú vị,
                bạn có thể gửi một khoản ủng hộ nhỏ để giúp Admin duy trì
                hoạt động và tiếp tục cập nhật những bộ phim mới.
              </p>

              {/* BENEFITS */}

              <div className="mt-6 space-y-3">

                <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/30 p-3 transition-colors hover:border-slate-700">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                    <ShieldIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-200">
                      Duy trì máy chủ
                    </h3>
                    <p className="mt-1 text-[10px] leading-5 text-slate-500">
                      Góp phần duy trì website hoạt động ổn định.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/30 p-3 transition-colors hover:border-slate-700">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-300">
                    <SparkleIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-200">
                      Cập nhật nội dung
                    </h3>
                    <p className="mt-1 text-[10px] leading-5 text-slate-500">
                      Có thêm động lực cập nhật phim và cải thiện trải nghiệm.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/30 p-3 transition-colors hover:border-slate-700">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                    <HeartIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-200">
                      Gắn kết cộng đồng
                    </h3>
                    <p className="mt-1 text-[10px] leading-5 text-slate-500">
                      Mỗi sự ủng hộ đều rất đáng quý và được trân trọng.
                    </p>
                  </div>
                </div>

              </div>

              {/* FOOTER MESSAGE */}

              <div className="mt-6 flex items-center gap-3 border-t border-slate-800 pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-400/20 bg-rose-500/10 text-rose-300">
                  <CoffeeIcon className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-200">
                    Cảm ơn bạn rất nhiều!
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    Một ly cà phê cũng là nguồn động viên lớn.
                  </p>
                </div>

                <HeartIcon className="ml-auto h-5 w-5 shrink-0 text-rose-400/70" filled />
              </div>
            </div>
          </section>
        )}

        {/* SHOPEE */}

        {tab === 'Sản phẩm Shopee' && (
          <section
            key="shopee-products"
            className="overflow-hidden rounded-[26px] border border-slate-800/90 bg-slate-900/65 px-5 py-14 text-center shadow-xl anim-fadeInUp md:py-20"
          >
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[22px] border border-orange-400/20 bg-orange-500/10 text-orange-300">
              <ShoppingBagIcon className="h-8 w-8" />
            </div>

            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-300">
              Coming Soon
            </p>

            <h2 className="mt-2 text-lg font-black text-white md:text-2xl">
              Sản phẩm sẽ sớm xuất hiện
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-xs leading-6 text-slate-500 md:text-sm">
              Những sản phẩm được giới thiệu sẽ hiển thị tại đây.
              Hãy quay lại sau nhé!
            </p>

            <div className="mx-auto mt-7 flex w-fit items-center gap-2 rounded-full border border-slate-800 bg-slate-950/50 px-4 py-2 text-[10px] text-slate-400">
              <SparkleIcon className="h-3.5 w-3.5 text-orange-300" />
              Đang chuẩn bị nội dung
            </div>
          </section>
        )}

        {/* BOTTOM NOTE */}

        <footer className="mt-7 text-center anim-fadeInUp d-3">
          <p className="text-[10px] leading-5 text-slate-600">
            Được xây dựng bằng sự yêu thích và đóng góp từ cộng đồng.
          </p>
        </footer>

      </div>
    </main>
  );
}
