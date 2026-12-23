'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  getImageKitSrcSet,
  getImageKitUrl,
} from '@/lib/imageOptimization';

/* =========================================================
   ICON SVG
========================================================= */

function Icon({ name, className = 'h-5 w-5' }) {
  const paths = {
    arrowLeft: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),
    bookmark: (
      <path d="M6 4.75A1.75 1.75 0 0 1 7.75 3h8.5A1.75 1.75 0 0 1 18 4.75V21l-6-3.75L6 21V4.75Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    film: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
      </>
    ),
    link: (
      <>
        <path d="M10 13a5 5 0 0 0 7.07 0l2-2A5 5 0 0 0 12 3.93l-1.15 1.15" />
        <path d="M14 11a5 5 0 0 0-7.07 0l-2 2A5 5 0 0 0 12 20.07l1.15-1.15" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        <path d="M12 14v3" />
      </>
    ),
    chevronRight: <path d="m9 18 6-6-6-6" />,
    list: (
      <>
        <path d="M9 6h11M9 12h11M9 18h11" />
        <path d="M4 6h.01M4 12h.01M4 18h.01" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
  };

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.film}
    </svg>
  );
}

/* =========================================================
   FACEBOOK + YOUTUBE SVG CHÍNH THỨC
========================================================= */

function SocialIcon({ platform, className = 'h-4 w-4' }) {
  const paths = {
    facebook:
      'M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z',

    youtube:
      'M19.812 5.418c.861.23 1.538.907 1.768 1.768C22 8.698 22 12 22 12s0 3.302-.42 4.814c-.23.861-.907 1.538-1.768 1.768C18.302 19 12 19 12 19s-6.302 0-7.814-.42c-.861-.23-1.538-.907-1.768-1.768C2 15.302 2 12 2 12s0-3.302.42-4.814c.23-.861.907-1.538 1.768-1.768C5.698 5 12 5 12 5s6.302 0 7.812.418zM9.75 8.25v7.5L16.25 12 9.75 8.25z',
  };

  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={paths[platform] || paths.youtube} />
    </svg>
  );
}

/* =========================================================
   HÀM XỬ LÝ DỮ LIỆU
========================================================= */

// Đọc giờ trong DB theo giờ Việt Nam.
// Không tự động chuyển đổi múi giờ.
function parseShowAt(showAt) {
  if (!showAt) return null;

  const dateStr = String(showAt).trim();

  // Hỗ trợ ISO: 2026-10-11T12:25:00.000Z
  // Và PostgreSQL: 2026-10-11 12:25:00
  const match = dateStr.match(
    /^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/
  );

  if (match) {
    const [, year, month, day, hour, minute, second = '0'] = match;

    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second)
    );

    if (Number.isNaN(date.getTime())) return null;

    return {
      hour,
      minute,
      day,
      month,
      year,
      date,
    };
  }

  // Fallback cho định dạng khác.
  const date = new Date(dateStr);

  if (Number.isNaN(date.getTime())) return null;

  return {
    hour: String(date.getHours()).padStart(2, '0'),
    minute: String(date.getMinutes()).padStart(2, '0'),
    day: String(date.getDate()).padStart(2, '0'),
    month: String(date.getMonth() + 1).padStart(2, '0'),
    year: String(date.getFullYear()),
    date,
  };
}

// Chỉ chấp nhận liên kết HTTP/HTTPS.
function safeExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return '';

  let raw = value.trim();

  if (!/^https?:\/\//i.test(raw)) {
    raw = `https://${raw}`;
  }

  try {
    const url = new URL(raw);

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return '';
    }

    return url.href;
  } catch {
    return '';
  }
}

// Tránh lỗi nếu localStorage chứa JSON không hợp lệ.
function readSavedMovies() {
  try {
    const saved = JSON.parse(localStorage.getItem('savedMovies') || '[]');

    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
}

/* =========================================================
   MÀU SẮC LINK TÙY CHỈNH
========================================================= */

const linkColorMap = {
  sky: 'border-sky-400/20 bg-sky-400/[0.08] text-sky-300 hover:bg-sky-400/15',

  indigo:
    'border-indigo-400/20 bg-indigo-400/[0.08] text-indigo-300 hover:bg-indigo-400/15',

  blue: 'border-blue-400/20 bg-blue-400/[0.08] text-blue-300 hover:bg-blue-400/15',

  emerald:
    'border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300 hover:bg-emerald-400/15',

  rose: 'border-rose-400/20 bg-rose-400/[0.08] text-rose-300 hover:bg-rose-400/15',

  amber:
    'border-amber-400/20 bg-amber-400/[0.08] text-amber-300 hover:bg-amber-400/15',

  red: 'border-red-400/20 bg-red-400/[0.08] text-red-300 hover:bg-red-400/15',

  pink: 'border-pink-400/20 bg-pink-400/[0.08] text-pink-300 hover:bg-pink-400/15',

  purple:
    'border-purple-400/20 bg-purple-400/[0.08] text-purple-300 hover:bg-purple-400/15',

  slate:
    'border-slate-400/20 bg-slate-400/[0.08] text-slate-300 hover:bg-slate-400/15',
};

/* =========================================================
   COMPONENT TRANG CHI TIẾT PHIM
========================================================= */

export default function MoviePage() {
  const params = useParams();
  const router = useRouter();

  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  const [now, setNow] = useState(() => new Date());

  /* =====================================================
     LẤY DỮ LIỆU PHIM
  ====================================================== */

  useEffect(() => {
    if (!id) return;

    const controller = new AbortController();

    setLoading(true);
    setMovie(null);

    fetch(`/api/movies/${encodeURIComponent(id)}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Không tìm thấy phim');
        }

        return response.json();
      })
      .then((data) => {
        setMovie(data.movie || null);
        setLoading(false);

        if (!data.movie) {
          router.replace('/');
        }
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;

        setLoading(false);
        router.replace('/');
      });

    return () => controller.abort();
  }, [id, router]);

  /* =====================================================
     ĐỒNG BỘ PHIM ĐÃ LƯU
  ====================================================== */

  useEffect(() => {
    if (!id) return;

    const syncLiked = () => {
      setLiked(readSavedMovies().includes(String(id)));
    };

    syncLiked();

    window.addEventListener('savedMoviesChanged', syncLiked);
    window.addEventListener('storage', syncLiked);

    return () => {
      window.removeEventListener('savedMoviesChanged', syncLiked);
      window.removeEventListener('storage', syncLiked);
    };
  }, [id]);

  const toggleLike = () => {
    if (!id) return;

    const saved = readSavedMovies();
    const movieId = String(id);

    const newSaved = saved.includes(movieId)
      ? saved.filter((item) => item !== movieId)
      : [...saved, movieId];

    localStorage.setItem('savedMovies', JSON.stringify(newSaved));

    setLiked(newSaved.includes(movieId));

    window.dispatchEvent(new Event('savedMoviesChanged'));
  };

  /* =====================================================
     CẬP NHẬT GIỜ MỞ PHIM
  ====================================================== */

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  /* =====================================================
     ĐÓNG MODAL BẰNG PHÍM ESC
  ====================================================== */

  useEffect(() => {
    if (!showNotice) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowNotice(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showNotice]);

  /* =====================================================
     LOADING
  ====================================================== */

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d18] px-4 py-10 text-white">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-[300px] rounded-3xl bg-white/[0.04] sm:h-[420px]" />

          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              <div className="h-7 w-2/3 rounded-lg bg-white/[0.06]" />
              <div className="h-28 rounded-2xl bg-white/[0.04]" />
              <div className="h-64 rounded-2xl bg-white/[0.04]" />
            </div>

            <div className="h-72 rounded-2xl bg-white/[0.04]" />
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Đang tải thông tin phim...
        </p>
      </div>
    );
  }

  if (!movie) return null;

  /* =====================================================
     DỮ LIỆU HIỂN THỊ
  ====================================================== */

  const showAtInfo = parseShowAt(movie.show_at);

  const isTimeLocked = showAtInfo
    ? showAtInfo.date.getTime() > now.getTime()
    : false;

  const showAtText = showAtInfo
    ? `${showAtInfo.hour}:${showAtInfo.minute} ${showAtInfo.day}/${showAtInfo.month}/${showAtInfo.year}`
    : '';

  const seasons = Array.isArray(movie.seasons) ? movie.seasons : [];

  const tags = Array.isArray(movie.tags) ? movie.tags : [];

  const poster = movie.poster || '';

  const customLinks = Array.isArray(movie.custom_links)
    ? movie.custom_links
        .map((link) => ({
          ...link,
          safeUrl: safeExternalUrl(link.url),
        }))
        .filter((link) => link.name && link.safeUrl)
    : [];

  const telegramUrl = safeExternalUrl(movie.telegram_url);
  const messengerUrl = safeExternalUrl(movie.messenger_url);

  const hasCustomLinks = customLinks.length > 0;

  /* =====================================================
     GIAO DIỆN
  ====================================================== */

  return (
    <div className="min-h-screen overflow-hidden bg-[#080d18] text-white">
      {/* =================================================
          HERO — ẢNH NỀN VÀ THÔNG TIN PHIM
      ================================================== */}

      <header className="relative isolate min-h-[430px] overflow-hidden border-b border-white/[0.06] sm:min-h-[500px] lg:min-h-[560px]">
        {/* Ảnh nền */}
        {poster && (
          <img
            src={getImageKitUrl(poster, 1920, 65)}
            srcSet={getImageKitSrcSet(
              poster,
              [640, 960, 1280, 1600, 1920],
              65
            )}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            width="1920"
            height="1080"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-40"
          />
        )}

        {/* Lớp phủ */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d18] via-[#080d18]/75 to-[#080d18]/35" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#080d18]/85 via-[#080d18]/35 to-transparent" />

        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(ellipse at 75% 30%, rgba(225,29,72,0.13), transparent 48%)',
          }}
        />

        {/* Thanh điều hướng */}
        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 pt-5 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3.5 text-sm font-semibold text-white/90 backdrop-blur-xl transition hover:border-white/25 hover:bg-white/10"
          >
            <Icon
              name="arrowLeft"
              className="h-4 w-4 transition-transform group-hover:-translate-x-1"
            />
            <span>Trang chủ</span>
          </Link>

          <div className="rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/60 backdrop-blur-xl">
            Chi tiết phim
          </div>
        </div>

        {/* Poster ngang + thông tin */}
        <div className="relative z-10 mx-auto flex max-w-6xl items-end gap-4 px-4 pb-10 pt-24 sm:gap-7 sm:px-6 sm:pb-14 lg:gap-9 lg:px-8 lg:pb-16">
          {poster ? (
            <div className="relative w-[140px] shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#151d2e] shadow-[0_20px_60px_rgba(0,0,0,0.5)] sm:w-[210px] sm:rounded-2xl lg:w-[250px]">
              {/* Khung ảnh ngang 16:9 */}
              <div className="aspect-video">
                <img
                  src={getImageKitUrl(poster, 640, 82)}
                  srcSet={getImageKitSrcSet(
                    poster,
                    [320, 480, 640, 960],
                    82
                  )}
                  sizes="(max-width: 640px) 140px, (max-width: 1024px) 210px, 250px"
                  alt={movie.title || 'Poster phim'}
                  width="640"
                  height="360"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 sm:rounded-2xl" />
            </div>
          ) : (
            <div className="flex aspect-video w-[140px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] sm:w-[210px] sm:rounded-2xl lg:w-[250px]">
              <Icon name="film" className="h-10 w-10 text-white/20" />
            </div>
          )}

          {/* Thông tin phim */}
          <div className="min-w-0 flex-1 pb-1 sm:pb-2">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-400/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-rose-300 sm:text-[10px]">
                <span className="h-1.5 w-1.5 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]" />
                Phim nổi bật
              </span>

              {isTimeLocked && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                  <Icon name="lock" className="h-3 w-3" />
                  Chưa mở
                </span>
              )}
            </div>

            <h1 className="mb-2 break-words text-[clamp(1.45rem,4.5vw,3.25rem)] font-black leading-[1.12] tracking-tight text-white [text-shadow:0_3px_25px_rgba(0,0,0,0.4)]">
              {movie.title}
            </h1>

            {movie.title_goc && (
              <p className="mb-4 line-clamp-2 text-xs font-medium tracking-wide text-slate-300/60 sm:text-sm">
                {movie.title_goc}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {movie.season && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[10px] font-semibold text-slate-200 backdrop-blur-md sm:text-xs">
                  <Icon name="film" className="h-3.5 w-3.5 text-rose-300" />
                  {movie.season}
                </span>
              )}

              {movie.total_duration && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[10px] font-semibold text-slate-200 backdrop-blur-md sm:text-xs">
                  <Icon name="clock" className="h-3.5 w-3.5 text-amber-300" />
                  {movie.total_duration}
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[10px] font-semibold text-slate-200 backdrop-blur-md sm:text-xs">
                <Icon name="list" className="h-3.5 w-3.5 text-sky-300" />
                {seasons.length} tập
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* =================================================
          NỘI DUNG TRANG
      ================================================== */}

      <main className="relative z-20 mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        {/* =================================================
            THANH HÀNH ĐỘNG
        ================================================== */}

        <section className="-mt-5 mb-7 rounded-2xl border border-white/[0.09] bg-[#101827]/95 p-3 shadow-[0_15px_50px_rgba(0,0,0,0.25)] backdrop-blur-2xl sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* Lưu phim */}
            <button
              type="button"
              onClick={toggleLike}
              aria-pressed={liked}
              className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all duration-200 sm:flex-none sm:min-w-[140px] ${
                liked
                  ? 'border-rose-400/30 bg-rose-400/10 text-rose-300 shadow-[0_0_22px_rgba(244,63,94,0.08)]'
                  : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-rose-400/30 hover:bg-rose-400/[0.07] hover:text-rose-300'
              }`}
            >
              {liked ? (
                <Icon name="check" className="h-4 w-4" />
              ) : (
                <Icon name="bookmark" className="h-4 w-4" />
              )}

              {liked ? 'Đã lưu phim' : 'Lưu phim'}
            </button>

            {/* Link tùy chỉnh */}
            {hasCustomLinks &&
              customLinks.map((link, index) => {
                const colorClass =
                  linkColorMap[link.color] || linkColorMap.slate;

                return (
                  <a
                    key={`${link.name}-${index}`}
                    href={link.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 sm:flex-none ${colorClass}`}
                  >
                    {link.icon ? (
                      <img
                        src={link.icon}
                        alt=""
                        loading="lazy"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                    ) : (
                      <Icon name="link" className="h-4 w-4 shrink-0" />
                    )}

                    <span className="max-w-[130px] truncate">
                      {link.name}
                    </span>
                  </a>
                );
              })}

            {/* Telegram mặc định */}
            {!hasCustomLinks && telegramUrl && (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-sky-400/20 bg-sky-400/[0.08] px-3 py-2.5 text-xs font-bold text-sky-300 transition hover:bg-sky-400/15 sm:flex-none"
              >
                <span className="text-base">✈</span>
                Telegram
              </a>
            )}

            {/* Messenger mặc định */}
            {!hasCustomLinks && messengerUrl && (
              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-400/[0.08] px-3 py-2.5 text-xs font-bold text-indigo-300 transition hover:bg-indigo-400/15 sm:flex-none"
              >
                <span className="text-base">✦</span>
                Messenger
              </a>
            )}
          </div>
        </section>

        {/* =================================================
            BỐ CỤC 2 CỘT
        ================================================== */}

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px]">
          {/* ===============================================
              CỘT CHÍNH
          ================================================ */}

          <div className="min-w-0 space-y-6">
            {/* Thông báo giờ mở phim */}
            {isTimeLocked && (
              <section className="relative overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-400/[0.10] to-orange-500/[0.04] p-4 sm:p-5">
                <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-400/[0.08] blur-2xl" />

                <div className="relative flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                    <Icon name="clock" className="h-5 w-5" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-sm font-extrabold text-amber-200">
                      Phim chưa đến giờ phát hành
                    </p>

                    <p className="text-xs leading-relaxed text-amber-100/65 sm:text-sm">
                      Nội dung sẽ được mở vào lúc{' '}
                      <strong className="font-extrabold text-amber-200">
                        {showAtText}
                      </strong>
                      . Các tập hiện đang được khóa.
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Giới thiệu phim */}
            {movie.overview && (
              <section className="rounded-2xl border border-white/[0.07] bg-[#101827]/80 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="h-5 w-1 rounded-full bg-rose-400" />

                  <h2 className="text-xs font-black uppercase tracking-[0.18em] text-white">
                    Giới thiệu phim
                  </h2>
                </div>

                <p className="whitespace-pre-line text-sm leading-[1.85] text-slate-300/80">
                  {movie.overview}
                </p>
              </section>
            )}

            {/* Danh sách tập */}
            <section
              id="danh-sach-tap"
              className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#101827]/80"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-400/10 text-rose-300">
                    <Icon name="film" className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-sm font-black text-white sm:text-base">
                      Danh sách tập
                    </h2>

                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Chọn nền tảng để bắt đầu xem
                    </p>
                  </div>
                </div>

                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-bold tabular-nums text-slate-300">
                  {seasons.length} tập
                </span>
              </div>

              {seasons.length > 0 ? (
                <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4">
                  {seasons.map((season, index) => {
                    const facebookUrl = safeExternalUrl(season.facebook);
                    const youtubeUrl = safeExternalUrl(season.youtube);

                    const hasFb = Boolean(facebookUrl);
                    const hasYt = Boolean(youtubeUrl);
                    const hasAnyLink = hasFb || hasYt;

                    const isLocked = hasAnyLink && isTimeLocked;

                    let statusText = 'Chưa có liên kết';

                    let statusClass =
                      'border-slate-500/20 bg-slate-500/[0.07] text-slate-400';

                    if (isLocked) {
                      statusText = 'Chờ giờ phát hành';

                      statusClass =
                        'border-amber-400/20 bg-amber-400/[0.07] text-amber-300';
                    } else if (hasFb && hasYt) {
                      statusText = '2 nền tảng';

                      statusClass =
                        'border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-300';
                    } else if (hasFb) {
                      statusText = 'Facebook';

                      statusClass =
                        'border-blue-400/20 bg-blue-400/[0.07] text-blue-300';
                    } else if (hasYt) {
                      statusText = 'YouTube';

                      statusClass =
                        'border-red-400/20 bg-red-400/[0.07] text-red-300';
                    }

                    return (
                      <article
                        key={season.id || `${season.name}-${index}`}
                        className={`group relative min-w-0 rounded-xl border p-3.5 transition-all duration-200 sm:p-4 ${
                          isLocked
                            ? 'border-amber-400/15 bg-amber-400/[0.025]'
                            : 'border-white/[0.07] bg-[#0b1220]/70 hover:-translate-y-0.5 hover:border-rose-400/25 hover:bg-[#151e2e]'
                        }`}
                      >
                        {/* Thông tin tập */}
                        <div className="flex min-w-0 items-start gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-black ${
                              isLocked
                                ? 'border-amber-400/20 bg-amber-400/10 text-amber-300'
                                : hasAnyLink
                                  ? 'border-rose-400/20 bg-rose-400/10 text-rose-300'
                                  : 'border-white/10 bg-white/[0.04] text-slate-400'
                            }`}
                          >
                            {isLocked ? (
                              <Icon name="lock" className="h-4 w-4" />
                            ) : (
                              String(index + 1).padStart(2, '0')
                            )}
                          </div>

                          <div className="min-w-0 flex-1 pt-0.5">
                            <h3 className="break-words text-sm font-bold leading-snug text-white">
                              {season.name || `Tập ${index + 1}`}
                            </h3>

                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-1 text-[9px] font-bold ${statusClass}`}
                              >
                                {statusText}
                              </span>

                              {!hasAnyLink && season.duration && (
                                <span className="text-[10px] text-slate-500">
                                  {season.duration}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Nút xem tập */}
                        <div className="mt-4 flex gap-2">
                          {isLocked ? (
                            <button
                              type="button"
                              onClick={() => setShowNotice(true)}
                              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.08] px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400/15"
                            >
                              <Icon name="lock" className="h-4 w-4" />
                              Chờ giờ xem
                            </button>
                          ) : hasAnyLink ? (
                            <>
                              {/* FACEBOOK SVG */}
                              {hasFb && (
                                <a
                                  href={facebookUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Xem ${season.name || `tập ${index + 1}`} trên Facebook`}
                                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-blue-400/20 bg-blue-400/[0.08] px-2 py-2 text-[11px] font-bold text-blue-300 transition hover:border-blue-400/40 hover:bg-blue-400/15 sm:text-xs"
                                >
                                  <SocialIcon
                                    platform="facebook"
                                    className="h-[17px] w-[17px] shrink-0"
                                  />

                                  Facebook
                                </a>
                              )}

                              {/* YOUTUBE SVG */}
                              {hasYt && (
                                <a
                                  href={youtubeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Xem ${season.name || `tập ${index + 1}`} trên YouTube`}
                                  className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-red-400/20 bg-red-400/[0.08] px-2 py-2 text-[11px] font-bold text-red-300 transition hover:border-red-400/40 hover:bg-red-400/15 sm:text-xs"
                                >
                                  <SocialIcon
                                    platform="youtube"
                                    className="h-[19px] w-[19px] shrink-0"
                                  />

                                  YouTube
                                </a>
                              )}
                            </>
                          ) : (
                            <div className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/10 bg-white/[0.02] px-3 py-2 text-xs font-medium text-slate-500">
                              <Icon name="clock" className="h-3.5 w-3.5" />
                              Đang cập nhật liên kết
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="px-5 py-14 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-slate-500">
                    <Icon name="film" className="h-6 w-6" />
                  </div>

                  <p className="text-sm font-bold text-slate-300">
                    Chưa có tập phim
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Danh sách tập sẽ được cập nhật sau.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* ===============================================
              SIDEBAR — THÔNG TIN PHIM
          ================================================ */}

          <aside className="space-y-5 lg:sticky lg:top-6">
            {/* Thông tin phim */}
            <section className="rounded-2xl border border-white/[0.07] bg-[#101827]/80 p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="h-5 w-1 rounded-full bg-sky-400" />

                <h2 className="text-xs font-black uppercase tracking-[0.18em] text-white">
                  Thông tin phim
                </h2>
              </div>

              <div className="space-y-3">
                {movie.season && (
                  <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-3">
                    <span className="text-xs text-slate-500">Mùa phim</span>

                    <span className="text-right text-xs font-semibold text-slate-200">
                      {movie.season}
                    </span>
                  </div>
                )}

                {movie.total_duration && (
                  <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-3">
                    <span className="text-xs text-slate-500">Thời lượng</span>

                    <span className="text-right text-xs font-semibold text-slate-200">
                      {movie.total_duration}
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] pb-3">
                  <span className="text-xs text-slate-500">Số tập</span>

                  <span className="text-xs font-semibold text-slate-200">
                    {seasons.length} tập
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <span className="text-xs text-slate-500">Trạng thái</span>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                      isTimeLocked ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isTimeLocked ? 'bg-amber-400' : 'bg-emerald-400'
                      }`}
                    />

                    {isTimeLocked ? 'Sắp phát hành' : 'Có thể xem'}
                  </span>
                </div>
              </div>
            </section>

            {/* Thể loại */}
            {tags.length > 0 && (
              <section className="rounded-2xl border border-white/[0.07] bg-[#101827]/80 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="h-5 w-1 rounded-full bg-purple-400" />

                  <h2 className="text-xs font-black uppercase tracking-[0.18em] text-white">
                    Thể loại
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  {tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.035] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition hover:border-purple-400/25 hover:bg-purple-400/[0.07] hover:text-purple-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* Liên hệ */}
            {(telegramUrl || messengerUrl) && (
              <section className="rounded-2xl border border-white/[0.07] bg-[#101827]/80 p-4 sm:p-5">
                <h2 className="mb-2 text-sm font-extrabold text-white">
                  Theo dõi cập nhật
                </h2>

                <p className="mb-4 text-xs leading-relaxed text-slate-500">
                  Kết nối với chúng tôi để nhận thông tin phim mới.
                </p>

                <div className="space-y-2">
                  {telegramUrl && (
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-10 items-center justify-between rounded-xl border border-sky-400/20 bg-sky-400/[0.07] px-3 text-xs font-bold text-sky-300 transition hover:bg-sky-400/15"
                    >
                      <span className="flex items-center gap-2">
                        <span>✈</span>
                        Telegram
                      </span>

                      <Icon name="chevronRight" className="h-4 w-4" />
                    </a>
                  )}

                  {messengerUrl && (
                    <a
                      href={messengerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-10 items-center justify-between rounded-xl border border-indigo-400/20 bg-indigo-400/[0.07] px-3 text-xs font-bold text-indigo-300 transition hover:bg-indigo-400/15"
                    >
                      <span className="flex items-center gap-2">
                        <span>✦</span>
                        Messenger
                      </span>

                      <Icon name="chevronRight" className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </section>
            )}
          </aside>
        </div>

        {/* Footer */}
        <div className="mt-10 border-t border-white/[0.06] pt-5 text-center">
          <p className="text-[10px] tracking-wide text-slate-600">
            Nội dung phim được cập nhật thường xuyên.
          </p>
        </div>
      </main>

      {/* =================================================
          MODAL CHƯA ĐẾN GIỜ XEM
      ================================================== */}

      {showNotice && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="presentation"
          onClick={() => setShowNotice(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="locked-title"
            className="relative w-full max-w-[380px] overflow-hidden rounded-3xl border border-amber-400/20 bg-[#111a2a] p-6 text-center shadow-[0_25px_100px_rgba(0,0,0,0.6)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-amber-400/[0.10] blur-3xl"
            />

            <button
              type="button"
              aria-label="Đóng thông báo"
              onClick={() => setShowNotice(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-white"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>

            <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300 shadow-[0_0_35px_rgba(251,191,36,0.08)]">
              <Icon name="lock" className="h-7 w-7" />
            </div>

            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.22em] text-amber-400/80">
              Thông báo phát hành
            </p>

            <h3
              id="locked-title"
              className="mb-3 text-xl font-black tracking-tight text-white"
            >
              Chưa đến giờ xem
            </h3>

            <p className="mb-5 text-sm leading-relaxed text-slate-400">
              Phim sẽ được mở vào lúc:
            </p>

            <div className="mb-6 rounded-2xl border border-amber-400/15 bg-amber-400/[0.06] px-4 py-4">
              <div className="text-2xl font-black tabular-nums tracking-tight text-amber-300">
                {showAtText}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowNotice(false)}
              className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-950/20 transition hover:brightness-110 active:scale-[0.98]"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
