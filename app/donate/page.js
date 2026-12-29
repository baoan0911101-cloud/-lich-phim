
'use client';

import { useState } from 'react';

// ======================================================
// SVG ICONS
// ======================================================

function HeartIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.8 8.7c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.5Z" />
    </svg>
  );
}

function HandHeartIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m12 21-1.4-1.2C6.1 15.9 3 13.1 3 9.7A4.7 4.7 0 0 1 7.7 5c1.7 0 3.2.8 4.3 2.1A5.6 5.6 0 0 1 16.3 5 4.7 4.7 0 0 1 21 9.7c0 3.4-3.1 6.2-7.6 10.1L12 21Z" />
      <path d="M3 15.5h3l2.1-2.1a1.7 1.7 0 0 1 2.4 0l1.1 1.1a1.7 1.7 0 0 0 2.4 0l2.2-2.2a1.7 1.7 0 0 1 2.4 0L21 14" />
    </svg>
  );
}

function ShoppingBagIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

function ServerIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="8" rx="2" />
      <rect x="3" y="13" width="18" height="8" rx="2" />
      <path d="M7 7h.01M7 17h.01M11 7h6M11 17h6" />
    </svg>
  );
}

function RefreshIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 7v5h-5" />
      <path d="M4 17v-5h5" />
      <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12" />
      <path d="M4 12 6.8 17a7 7 0 0 0 11.6-2" />
    </svg>
  );
}

function CoffeeIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Z" />
      <path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17" />
      <path d="M8 4v2M12 3v3M16 4v2" />
    </svg>
  );
}

function ShieldCheckIcon({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function QrIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM20 14v2M14 20h2M19 19v2M21 21h-2" />
    </svg>
  );
}

function ArrowUpRightIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function PackageIcon({ className = 'w-8 h-8' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m12 3 9 5-9 5-9-5 9-5Z" />
      <path d="M3 8v9l9 5 9-5V8" />
      <path d="M12 13v9M7.5 5.5l9 5" />
    </svg>
  );
}

// ======================================================
// DONATE PAGE
// ======================================================

export default function DonatePage() {
  const [tab, setTab] = useState('donate');

  const isDonate = tab === 'donate';

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="mb-6 sm:mb-8">

        <div className="flex items-start justify-between gap-4">

          <div className="min-w-0">

            <div className="mb-2 flex items-center gap-2">
              <span className="h-px w-5 bg-rose-400" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-rose-400">
                Đồng hành cùng website
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px]">
              Ủng hộ chúng mình
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-6 text-slate-400 sm:text-sm">
              Sự đóng góp của bạn là nguồn động lực để website tiếp tục
              duy trì server và cập nhật những bộ phim mới.
            </p>

          </div>

          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/[0.08] text-rose-400 sm:flex">
            <HandHeartIcon className="h-6 w-6" />
          </div>

        </div>

      </header>

      {/* ==================================================
          TAB NAVIGATION
      ================================================== */}

      <div
        role="tablist"
        aria-label="Danh mục ủng hộ"
        className="mb-5 flex w-full gap-1 rounded-xl border border-slate-800 bg-slate-900/70 p-1 sm:mb-7 sm:inline-flex sm:w-auto"
      >

        <button
          type="button"
          role="tab"
          aria-selected={isDonate}
          onClick={() => setTab('donate')}
          className={`
            flex min-h-[43px] flex-1 items-center justify-center gap-2
            rounded-lg px-4 py-2.5 text-xs font-bold
            transition-all duration-200
            sm:min-w-[170px] sm:flex-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70
            ${
              isDonate
                ? 'border border-rose-500/20 bg-rose-500/10 text-rose-300'
                : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }
          `}
        >
          <HeartIcon className="h-4 w-4" />
          Ủng hộ Admin
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={!isDonate}
          onClick={() => setTab('shopee')}
          className={`
            flex min-h-[43px] flex-1 items-center justify-center gap-2
            rounded-lg px-4 py-2.5 text-xs font-bold
            transition-all duration-200
            sm:min-w-[170px] sm:flex-none
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/70
            ${
              !isDonate
                ? 'border border-rose-500/20 bg-rose-500/10 text-rose-300'
                : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
            }
          `}
        >
          <ShoppingBagIcon className="h-4 w-4" />
          Sản phẩm Shopee
        </button>

      </div>

      {/* ==================================================
          DONATE CONTENT
      ================================================== */}

      {isDonate && (
        <section
          role="tabpanel"
          className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40"
        >

          <div className="grid lg:grid-cols-[1.08fr_0.92fr]">

            {/* LEFT: INTRODUCTION */}

            <div className="order-2 flex flex-col justify-center p-5 sm:p-7 lg:order-1 lg:p-9">

              <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/[0.07] px-3 py-1.5">
                <span className="flex h-1.5 w-1.5 rounded-full bg-rose-400" />
                <span className="text-[10px] font-bold tracking-wide text-rose-300">
                  CẢM ƠN BẠN ĐÃ ĐỒNG HÀNH
                </span>
              </div>

              <h2 className="max-w-lg text-xl font-extrabold leading-snug tracking-tight text-white sm:text-2xl lg:text-[28px]">
                Cùng chúng mình duy trì
                <span className="text-rose-400"> cộng đồng </span>
                xem phim.
              </h2>

              <p className="mt-3 max-w-lg text-xs leading-6 text-slate-400 sm:text-sm sm:leading-7">
                Website cần nguồn lực để duy trì hoạt động ổn định và
                tiếp tục mang đến những nội dung mới. Mỗi sự ủng hộ,
                dù lớn hay nhỏ, đều rất đáng quý.
              </p>

              {/* SUPPORT PURPOSES */}

              <div className="mt-7 space-y-4">

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-300">
                    <ServerIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-xs font-bold text-slate-200 sm:text-sm">
                      Duy trì hệ thống
                    </h3>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                      Góp phần hỗ trợ chi phí server và vận hành website.
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-300">
                    <RefreshIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-xs font-bold text-slate-200 sm:text-sm">
                      Cập nhật nội dung
                    </h3>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                      Tiếp thêm động lực để cập nhật phim và cải thiện website.
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/70 text-slate-300">
                    <CoffeeIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-xs font-bold text-slate-200 sm:text-sm">
                      Tiếp thêm động lực
                    </h3>
                    <p className="mt-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
                      Một ly cà phê nhỏ cũng là sự khích lệ rất lớn.
                    </p>
                  </div>

                </div>

              </div>

              {/* FOOTER NOTE */}

              <div className="mt-7 border-t border-slate-800 pt-5">
                <div className="flex items-start gap-2.5 text-slate-500">
                  <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400/80" />
                  <p className="text-[10px] leading-5 sm:text-[11px]">
                    Ủng hộ hoàn toàn tự nguyện. Cảm ơn bạn đã dành thời gian
                    và tình cảm cho website.
                  </p>
                </div>
              </div>

            </div>

            {/* RIGHT: QR CODE */}

            <div className="order-1 flex flex-col items-center justify-center border-b border-slate-800 bg-slate-950/40 px-5 py-7 sm:px-8 sm:py-9 lg:order-2 lg:border-b-0 lg:border-l lg:px-9">

              <div className="mb-5 flex w-full items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                    Hỗ trợ trực tiếp
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-white">
                    Quét mã QR để ủng hộ
                  </h3>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-rose-400">
                  <QrIcon className="h-5 w-5" />
                </div>
              </div>

              {/* QR IMAGE */}

              <div className="relative w-fit rounded-2xl bg-white p-3 shadow-[0_12px_40px_rgba(0,0,0,0.25)]">
                <img
                  src="/qr-donate.png"
                  alt="Mã QR ủng hộ Admin"
                  width="280"
                  height="280"
                  loading="eager"
                  decoding="async"
                  draggable="false"
                  className="h-[210px] w-[210px] select-none object-contain sm:h-[250px] sm:w-[250px] lg:h-[260px] lg:w-[260px]"
                />
              </div>

              {/* QR INSTRUCTION */}

              <div className="mt-5 flex max-w-sm items-start justify-center gap-2 text-center">
                <span className="mt-0.5 text-rose-400">
                  <HeartIcon className="h-4 w-4" />
                </span>

                <p className="text-[10px] leading-5 text-slate-400 sm:text-xs">
                  Mở ứng dụng hỗ trợ quét QR để thực hiện ủng hộ.
                  Bạn cũng có thể nhấn giữ ảnh để lưu hoặc chia sẻ.
                </p>
              </div>

              <div className="mt-5 flex w-full max-w-[310px] items-center justify-center gap-2 border-t border-slate-800 pt-4">
                <span className="text-[10px] font-semibold text-slate-500">
                  MỘT CHÚT YÊU THƯƠNG
                </span>
                <HeartIcon className="h-3.5 w-3.5 fill-rose-400/20 text-rose-400" />
              </div>

            </div>

          </div>

        </section>
      )}

      {/* ==================================================
          SHOPEE CONTENT
      ================================================== */}

      {!isDonate && (
        <section
          role="tabpanel"
          className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40"
        >

          <div className="flex min-h-[340px] flex-col items-center justify-center px-5 py-12 text-center sm:min-h-[400px]">

            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800/70 text-slate-300">
              <PackageIcon className="h-8 w-8" />
            </div>

            <span className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-400">
              SẢN PHẨM ĐỀ XUẤT
            </span>

            <h2 className="text-lg font-extrabold text-white sm:text-xl">
              Sản phẩm Shopee
            </h2>

            <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500 sm:text-sm">
              Danh sách sản phẩm sẽ được cập nhật tại đây.
              Hãy quay lại sau nhé!
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950/50 px-3 py-2 text-[10px] font-medium text-slate-500">
              <ShoppingBagIcon className="h-3.5 w-3.5" />
              Đang chuẩn bị nội dung
            </div>

          </div>

        </section>
      )}

      {/* ==================================================
          BOTTOM NOTE
      ================================================== */}

      <footer className="mt-6 flex flex-col items-center justify-center gap-1 text-center sm:mt-8">
        <p className="text-[10px] font-medium text-slate-500">
          Cảm ơn bạn đã luôn đồng hành cùng chúng mình.
        </p>
        <p className="text-[9px] text-slate-600">
          Mỗi sự ủng hộ đều có ý nghĩa.
        </p>
      </footer>

    </main>
  );
}
