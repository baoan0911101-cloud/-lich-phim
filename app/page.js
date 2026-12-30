'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';

import MovieCard from '@/components/MovieCard';
import MovieModal from '@/components/MovieModal';

import {
  getImageKitSrcSet,
  getImageKitUrl,
} from '@/lib/imageOptimization';

import { useIncrementalList } from '@/lib/useIncrementalList';

/* =====================================================
   SVG ICON
===================================================== */

function Icon({ name, size = 18, className = '' }) {
  const paths = {
    search: <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>,
    close: <>
      <path d="m18 6-12 12" />
      <path d="m6 6 12 12" />
    </>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />,
    flame: <path d="M12 22c4.4 0 7-3 7-7 0-3.5-2-6-5-9-.2 2.5-1.3 4-2.5 4.8C11.5 7.5 10 4.5 7 2 7.5 6 5 9 5 13c0 5.2 2.8 9 7 9Z" />,
    play: <path d="m8 5 12 7-12 7V5Z" />,
    clock: <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>,
    film: <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" />
    </>,
    grid: <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>,
    filter: <>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
    </>,
    arrow: <>
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </>,
    check: <path d="m5 12 4 4L19 6" />,
    calendar: <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>,
    sparkle: <>
      <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
      <path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" />
    </>,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name] || paths.film}
    </svg>
  );
}

/* =====================================================
   FILTERS
===================================================== */

const FILTERS = [
  'Tất cả', 'Hoàn Thành', 'Nữ Chính', 'Nam Chính', 'Tu Tiên',
  'Vả mặt', 'Xuyên Không', 'Hài Hước', 'Tình Cảm', 'Main Có Não',
  'Nghịch tập', 'Hệ Thống', 'Hiện Đại', 'Vô địch lưu', 'Xuyên Thư',
  'Đô thị dị năng', 'Trọng sinh', 'Fantasy', 'Kinh Dị', 'Mạt thế',
  'Võng du', 'Học đường', 'Võ hiệp', 'Vô hạn lưu', '3D', '2D',
  'Huyền huyễn', 'Chiến đấu', 'Dị giới',
];

/* =====================================================
   SAVED MOVIES
===================================================== */

function readSavedMovies() {
  try {
    const saved = JSON.parse(
      localStorage.getItem('savedMovies') || '[]'
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/* =====================================================
   DATE
   Hôm nay / Hôm qua / dd/mm/yyyy
===================================================== */

function getMovieUpdatedDate(movie) {
  const candidates = [
    // Luôn ưu tiên lần chỉnh sửa/lưu gần nhất.
    // API /api/movies/update cập nhật trường updated_at = NOW() khi lưu phim.
    movie?.updated_at,
    movie?.updatedAt,
    movie?.ngay_cap_nhat,
    movie?.ngayCapNhat,
    movie?.last_updated,
    movie?.date_updated,
    movie?.updated_date,

    // Chỉ dùng ngày tạo khi bản ghi chưa có bất kỳ ngày cập nhật nào.
    movie?.created_at,
    movie?.createdAt,
  ];

  const value = candidates.find(
    (item) =>
      item !== null &&
      item !== undefined &&
      item !== ''
  );

  if (value === undefined) {
    return null;
  }

  let date;

  if (typeof value === 'number') {
    date = new Date(
      value < 1000000000000 ? value * 1000 : value
    );
  } else if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.trim())
  ) {
    const [year, month, day] = value
      .trim()
      .split('-')
      .map(Number);

    date = new Date(year, month - 1, day);
  } else {
    date = new Date(value);
  }

  if (!date || Number.isNaN(date.getTime())) {
    return {
      label: String(value),
      type: 'date',
    };
  }

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  if (isSameDay(date, today)) {
    return { label: 'Hôm nay', type: 'today' };
  }

  if (isSameDay(date, yesterday)) {
    return { label: 'Hôm qua', type: 'yesterday' };
  }

  return {
    label: date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }),
    type: 'date',
  };
}

/* =====================================================
   UPDATED DATE
   Chỉ tô màu phần ngày, không tô chữ "Cập nhật"
===================================================== */

function UpdatedDate({ movie, className = '' }) {
  const updated = getMovieUpdatedDate(movie);

  if (!updated) return null;

  const badgeStyle = {
    today:
      'bg-emerald-500/15 text-emerald-400 border border-emerald-400/25',

    yesterday:
      'bg-orange-500/15 text-orange-400 border border-orange-400/25',

    date:
      'bg-white/[0.06] text-slate-400 border border-white/[0.08]',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <Icon
        name="calendar"
        size={11}
        className="shrink-0 opacity-70"
      />

      <span className="text-slate-500">
        Cập nhật
      </span>

      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold leading-none whitespace-nowrap ${
          badgeStyle[updated.type] || badgeStyle.date
        }`}
      >
        {updated.label}
      </span>
    </span>
  );
}

/* =====================================================
   LIKE COUNT
===================================================== */

function getMovieLikeCount(movie) {
  const candidates = [
    movie?.likes_display,
    movie?.likes_count,
    movie?.like_count,
    movie?.likeCount,
    movie?.total_likes,
    movie?.totalLikes,
    movie?.heart_count,
    movie?.heartCount,
    movie?.luot_tim,
    movie?.luot_thich,
    movie?.likes,
    movie?.stats?.likes,
    movie?.stats?.like_count,
  ];

  for (const value of candidates) {
    if (Array.isArray(value)) return value.length;

    if (
      value &&
      typeof value === 'object' &&
      value.count !== undefined
    ) {
      const count = Number(value.count);

      if (Number.isFinite(count) && count >= 0) {
        return count;
      }
    }

    if (
      value !== null &&
      value !== undefined &&
      value !== ''
    ) {
      const count = Number(value);

      if (Number.isFinite(count) && count >= 0) {
        return count;
      }
    }
  }

  return 0;
}

function formatLikeCount(value) {
  return new Intl.NumberFormat('vi-VN', {
    notation: value >= 1000 ? 'compact' : 'standard',
    maximumFractionDigits: 1,
  }).format(value);
}

/* =====================================================
   SMART POSTER
===================================================== */

function PosterFrame({
  poster,
  title,
  className = '',
  width = 640,
  loading = 'lazy',
  sizes = '100vw',
}) {
  const [failed, setFailed] = useState(false);
  const [landscape, setLandscape] = useState(false);

  if (!poster || failed) {
    return (
      <div
        className={`relative overflow-hidden flex items-center justify-center bg-[#111a2b] text-slate-600 ${className}`}
      >
        <Icon name="film" size={30} />
      </div>
    );
  }

  const src = getImageKitUrl(poster, width, 80);

  return (
    <div className={`relative overflow-hidden bg-[#080e19] ${className}`}>
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-50"
      />

      <div className="absolute inset-0 bg-black/25" />

      <img
        src={src}
        srcSet={getImageKitSrcSet(
          poster,
          [320, 480, 640, 960, 1280],
          80
        )}
        sizes={sizes}
        alt={title || 'Poster phim'}
        loading={loading}
        decoding="async"
        onError={() => setFailed(true)}
        onLoad={(event) => {
          const image = event.currentTarget;

          setLandscape(
            image.naturalWidth >= image.naturalHeight * 1.15
          );
        }}
        className={`absolute inset-0 w-full h-full transition-opacity duration-300 ${
          landscape ? 'object-cover' : 'object-contain'
        }`}
      />

      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/[0.04] to-black/10" />
    </div>
  );
}

/* =====================================================
   MOBILE MOVIE CARD
===================================================== */

function MobileMovieCard({ movie, onClick }) {
  const [liked, setLiked] = useState(false);

  const [likeCount, setLikeCount] = useState(
    () => getMovieLikeCount(movie)
  );

  // Đọc trạng thái tim
  useEffect(() => {
    const saved = readSavedMovies();

    setLiked(saved.includes(movie.id));
  }, [movie.id]);

  // Đồng bộ trạng thái tim
  useEffect(() => {
    const handleChange = () => {
      const saved = readSavedMovies();

      setLiked(saved.includes(movie.id));
    };

    window.addEventListener(
      'savedMoviesChanged',
      handleChange
    );

    return () => {
      window.removeEventListener(
        'savedMoviesChanged',
        handleChange
      );
    };
  }, [movie.id]);

  // Đồng bộ số lượt tim từ dữ liệu phim
  useEffect(() => {
    setLikeCount(getMovieLikeCount(movie));
  }, [
    movie.likes_display,
    movie.likes_fake,
    movie.likes,
    movie.likes_count,
    movie.like_count,
    movie.likeCount,
    movie.total_likes,
    movie.totalLikes,
    movie.heart_count,
    movie.heartCount,
    movie.luot_tim,
    movie.luot_thich,
  ]);

  // Thả tim / bỏ tim
  const toggleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const isUnliking = liked;
    const newLikedState = !liked;

    const newCount = isUnliking
      ? Math.max(likeCount - 1, 0)
      : likeCount + 1;

    // Cập nhật giao diện ngay lập tức
    setLiked(newLikedState);
    setLikeCount(newCount);

    // Cập nhật danh sách đã lưu
    const saved = readSavedMovies();

    let newSaved;

    if (isUnliking) {
      newSaved = saved.filter(
        (id) => id !== movie.id
      );
    } else {
      // Phim vừa thích được đưa xuống cuối danh sách lưu.
      // Phần hiển thị sẽ đưa phim mới tim lên đầu.
      newSaved = [
        ...saved.filter((id) => id !== movie.id),
        movie.id,
      ];
    }

    localStorage.setItem(
      'savedMovies',
      JSON.stringify(newSaved)
    );

    window.dispatchEvent(
      new Event('savedMoviesChanged')
    );

    // Gọi API like hiện tại
    try {
      await fetch('/api/movies/like', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: movie.id,
          action: isUnliking ? 'unlike' : 'like',
        }),
      });
    } catch (err) {
      console.error(
        'Lỗi khi cập nhật lượt tim:',
        err
      );
    }
  };

  const displayLikeCount =
    likeCount > 999
      ? (likeCount / 1000).toFixed(1) + 'k'
      : likeCount;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(movie)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;

        if (
          event.key === 'Enter' ||
          event.key === ' '
        ) {
          event.preventDefault();
          onClick(movie);
        }
      }}
      aria-label={`Xem chi tiết ${movie.title}`}
      className="group w-full min-w-0 overflow-hidden rounded-xl text-left bg-[#101a2b] border border-white/[0.055] active:scale-[0.98] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70"
    >
      <div className="relative w-full aspect-video overflow-hidden bg-[#080e19]">
        <PosterFrame
          poster={movie.poster}
          title={movie.title}
          width={480}
          sizes="50vw"
          className="absolute inset-0 w-full h-full"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />

        {/* NÚT TIM */}
        <button
          type="button"
          onClick={toggleLike}
          aria-label={liked ? 'Bỏ thích phim' : 'Thích phim'}
          aria-pressed={liked}
          title={liked ? 'Bỏ thích' : 'Yêu thích'}
          className="absolute top-1 right-1 z-30 h-6 px-1.5 rounded-full flex items-center gap-1 bg-black/60 backdrop-blur border border-white/20 hover:scale-110 active:scale-95 transition-transform"
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill={liked ? '#fb7185' : 'none'}
            stroke={
              liked
                ? '#fb7185'
                : 'rgba(255, 255, 255, 0.9)'
            }
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transition: 'all 0.3s',
              filter: liked
                ? 'drop-shadow(0 0 4px rgba(251,113,133,0.9))'
                : 'none',
            }}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>

          <span className="text-[9px] font-bold text-white pr-0.5">
            {displayLikeCount}
          </span>
        </button>

        {movie.season && (
          <span className="absolute left-2 top-2 z-20 max-w-[65%] truncate rounded-md border border-white/10 bg-black/65 px-2 py-1 text-[10px] font-bold leading-none text-amber-300 shadow-sm backdrop-blur-md">
            {movie.season}
          </span>
        )}
      </div>

      <div className="p-2.5">
        <h3 className="text-[11px] font-bold leading-[1.5] text-slate-100 line-clamp-2 min-h-[33px] group-hover:text-orange-300 transition-colors">
          {movie.title}
        </h3>

        {movie.title_goc && (
          <p className="mt-1 text-[9px] text-slate-500 line-clamp-1">
            {movie.title_goc}
          </p>
        )}

        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/[0.06]">
          {movie.total_duration ? (
            <span className="flex items-center gap-1 text-[9px] text-slate-400 min-w-0">
              <Icon name="clock" size={11} />
              <span className="truncate">
                {movie.total_duration}
              </span>
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[9px] text-slate-500">
              <Icon name="film" size={11} />
              Phim
            </span>
          )}
        </div>

        <UpdatedDate
          movie={movie}
          className="mt-2 text-[9px]"
        />
      </div>
    </div>
  );
}

/* =====================================================
   MOBILE FEATURED
===================================================== */

function MobileFeatured({ movies, onSelect }) {
  if (!movies?.length) return null;

  const [featured, ...others] = movies;

  return (
    <section className="mb-7">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-orange-400/10 text-orange-400">
            <Icon name="flame" size={17} />
          </div>

          <div>
            <h2 className="text-sm font-extrabold text-white">
              Đề xuất hôm nay
            </h2>

            <p className="text-[9px] text-slate-500 mt-0.5">
              Những bộ phim nổi bật
            </p>
          </div>
        </div>

        <Link
          href="/lich-chieu"
          className="flex items-center gap-1 text-[10px] font-bold text-slate-400"
        >
          Lịch chiếu
          <Icon name="arrow" size={13} />
        </Link>
      </div>

      {/* PHIM NỔI BẬT LỚN */}
      <button
        type="button"
        onClick={() => onSelect(featured)}
        className="relative block w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111a2b] text-left active:scale-[0.99] transition-transform"
      >
        <div className="relative aspect-video">
          <PosterFrame
            poster={featured.poster}
            title={featured.title}
            width={960}
            loading="eager"
            sizes="100vw"
            className="absolute inset-0 w-full h-full"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#060b15] via-[#060b15]/20 to-transparent" />

          <div className="absolute top-3 left-3">
            <span className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-orange-500 px-2.5 py-1.5 text-[9px] font-black tracking-wide text-white shadow-lg shadow-orange-500/20">
              <Icon name="flame" size={12} />
              NỔI BẬT
            </span>
          </div>

          <div className="absolute bottom-3 left-3 right-3">
            <h3 className="text-base font-black text-white leading-tight line-clamp-2 drop-shadow-lg">
              {featured.title}
            </h3>

            {featured.title_goc && (
              <p className="mt-1 text-[9px] text-slate-300 line-clamp-1">
                {featured.title_goc}
              </p>
            )}

            <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5 flex-wrap">
                {featured.total_duration && (
                  <span className="flex items-center gap-1 text-[9px] text-slate-300">
                    <Icon name="clock" size={11} />
                    {featured.total_duration}
                  </span>
                )}

                {featured.season && (
                  <span className="text-[9px] font-bold text-orange-300">
                    {featured.season}
                  </span>
                )}

                <UpdatedDate
                  movie={featured}
                  className="text-[9px] text-slate-300"
                />
              </div>

              <span className="flex items-center gap-1.5 text-[10px] font-bold text-white">
                <Icon name="play" size={12} />
                Chi tiết
              </span>
            </div>
          </div>
        </div>
      </button>

      {/* HAI PHIM PHỤ */}
      {others.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 mt-3">
          {others.map((movie) => {
            return (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelect(movie)}
                className="min-w-0 overflow-hidden rounded-xl bg-[#101a2b] border border-white/[0.06] text-left active:scale-[0.98] transition-transform"
              >
                <PosterFrame
                  poster={movie.poster}
                  title={movie.title}
                  width={480}
                  sizes="50vw"
                  className="w-full aspect-video"
                />

                <div className="p-2.5">
                  <h3 className="text-[10px] font-bold text-slate-200 leading-snug line-clamp-2">
                    {movie.title}
                  </h3>

                  {movie.season && (
                    <p className="text-[9px] text-orange-300 mt-1 line-clamp-1">
                      {movie.season}
                    </p>
                  )}

                  <UpdatedDate
                    movie={movie}
                    className="mt-1.5 text-[9px]"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* =====================================================
   DESKTOP FEATURED
===================================================== */

function DesktopFeatured({ movies, onSelect }) {
  if (!movies?.length) return null;

  const [featured, ...others] = movies;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-400/10 text-orange-400 flex items-center justify-center">
            <Icon name="flame" size={19} />
          </div>

          <div>
            <h2 className="text-base font-extrabold text-white">
              Khám phá nổi bật
            </h2>

            <p className="text-[10px] text-slate-500 mt-0.5">
              Những bộ phim đáng chú ý
            </p>
          </div>
        </div>

        <Link
          href="/lich-chieu"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-orange-400 transition-colors"
        >
          Xem lịch chiếu
          <Icon name="arrow" size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-[minmax(0,1.75fr)_minmax(220px,1fr)] gap-4">
        {/* PHIM NỔI BẬT LỚN */}
        <button
          type="button"
          onClick={() => onSelect(featured)}
          className="group relative overflow-hidden rounded-3xl bg-[#111a2b] border border-white/[0.07] text-left aspect-video"
        >
          <PosterFrame
            poster={featured.poster}
            title={featured.title}
            width={1280}
            loading="eager"
            sizes="(min-width: 768px) 70vw, 100vw"
            className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

          <div className="absolute top-5 left-5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-500 to-orange-500 text-[10px] font-black text-white flex items-center gap-1.5 shadow-lg shadow-rose-500/20">
            <Icon name="flame" size={13} />
            NỔI BẬT
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-7">
            <h3 className="text-2xl xl:text-3xl font-black text-white line-clamp-2">
              {featured.title}
            </h3>

            {featured.title_goc && (
              <p className="text-xs text-slate-300 mt-2 line-clamp-1">
                {featured.title_goc}
              </p>
            )}

            <div className="flex items-center gap-3 mt-3 text-xs text-slate-300 flex-wrap">
              {featured.total_duration && (
                <span className="flex items-center gap-1.5">
                  <Icon name="clock" size={14} />
                  {featured.total_duration}
                </span>
              )}

              {featured.season && (
                <span className="text-orange-300 font-semibold">
                  {featured.season}
                </span>
              )}

              <UpdatedDate
                movie={featured}
                className="text-xs text-slate-300"
              />
            </div>

            <span className="inline-flex items-center gap-2 mt-4 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 group-hover:bg-orange-400 group-hover:text-white transition-colors">
              <Icon name="play" size={14} />
              Khám phá phim
            </span>
          </div>
        </button>

        {/* PHIM PHỤ */}
        <div className="grid grid-rows-2 gap-4">
          {others.map((movie) => {
            return (
              <button
                key={movie.id}
                type="button"
                onClick={() => onSelect(movie)}
                className="group flex min-w-0 items-center gap-3 p-2.5 rounded-2xl bg-[#101a2b] border border-white/[0.06] text-left hover:border-orange-400/25 transition-all"
              >
                <PosterFrame
                  poster={movie.poster}
                  title={movie.title}
                  width={480}
                  sizes="180px"
                  className="w-[44%] shrink-0 aspect-video rounded-xl"
                />

                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-200 line-clamp-3 group-hover:text-orange-300 transition-colors">
                    {movie.title}
                  </h3>

                  {movie.season && (
                    <p className="text-[10px] text-orange-300 mt-2 line-clamp-1">
                      {movie.season}
                    </p>
                  )}

                  <UpdatedDate
                    movie={movie}
                    className="mt-2 text-[9px]"
                  />

                  <span className="inline-flex items-center gap-1 mt-3 text-[10px] text-slate-500">
                    <Icon name="play" size={11} />
                    Xem chi tiết
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* =====================================================
   MAIN PAGE
===================================================== */

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('Tất cả');
  const [showSaved, setShowSaved] = useState(false);
  const [savedMovies, setSavedMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);

  /* LOAD MOVIES */
  useEffect(() => {
    const controller = new AbortController();

    async function loadMovies() {
      try {
        const response = await fetch('/api/movies', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Không thể tải phim.');
        }

        const data = await response.json();

        setMovies(
          Array.isArray(data.movies)
            ? data.movies
            : []
        );
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadMovies();

    return () => controller.abort();
  }, []);

  /* SYNC SAVED MOVIES */
  useEffect(() => {
    const sync = () => {
      setSavedMovies(readSavedMovies());
    };

    sync();

    window.addEventListener('savedMoviesChanged', sync);
    window.addEventListener('storage', sync);

    return () => {
      window.removeEventListener('savedMoviesChanged', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  /* FILTER + SAVED ORDER */
  const baseMovies = useMemo(() => {
    if (showSaved) {
      // ID được thêm gần nhất sẽ nằm đầu danh sách
      const savedOrder = new Map(
        savedMovies.map((id, index) => [id, index])
      );

      return movies
        .filter((movie) => savedOrder.has(movie.id))
        .sort((a, b) => {
          return (
            (savedOrder.get(b.id) ?? -1) -
            (savedOrder.get(a.id) ?? -1)
          );
        });
    }

    if (filter === 'Tất cả') {
      return movies;
    }

    return movies.filter((movie) =>
      Array.isArray(movie.tags) &&
      movie.tags.some((tag) =>
        String(tag).toUpperCase().includes(
          filter.toUpperCase()
        )
      )
    );
  }, [movies, showSaved, savedMovies, filter]);

  /* SEARCH */
  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return baseMovies;

    return baseMovies.filter((movie) => {
      const title = String(movie.title || '').toLowerCase();
      const original = String(movie.title_goc || '').toLowerCase();

      return (
        title.includes(keyword) ||
        original.includes(keyword)
      );
    });
  }, [baseMovies, search]);

  /* FEATURED */
  const showSpotlight =
    !showSaved &&
    !search.trim() &&
    filtered.length > 0;

  const spotlightMovies = showSpotlight
    ? filtered.slice(0, 3)
    : [];

  const gridMovies = showSpotlight
    ? filtered.slice(3)
    : filtered;

  /* INCREMENTAL LIST */
  const {
    visibleItems,
    sentinelRef,
    hasMore,
    visibleCount,
    totalCount,
  } = useIncrementalList(
    gridMovies,
    `${filter}|${showSaved}|${search}|${showSpotlight}`
  );

  /* HANDLERS */
  const handleFilter = (value) => {
    setFilter(value);
    setShowSaved(false);
  };

  const handleSaved = () => {
    setShowSaved((value) => !value);
  };

  const resetFilters = () => {
    setFilter('Tất cả');
    setSearch('');
    setShowSaved(false);
  };

  const sectionTitle = search.trim()
    ? 'Kết quả tìm kiếm'
    : showSaved
    ? 'Phim đã lưu'
    : filter === 'Tất cả'
    ? 'Tất cả phim'
    : `Thể loại: ${filter}`;

  /* LOADING */
  if (loading) {
    return (
      <div className="max-w-[1800px] mx-auto px-4 py-6 md:px-8">
        <div className="h-7 w-52 rounded-lg bg-white/[0.06] animate-pulse mb-6" />

        <div className="space-y-3 md:grid md:grid-cols-4 md:gap-4 md:space-y-0">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-24 md:h-auto md:aspect-[2/3] rounded-2xl bg-[#111a2b] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="catalog-shell max-w-[1800px] mx-auto md:flex md:gap-6 md:px-5 md:py-6 xl:px-8">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:block w-[225px] lg:w-[250px] shrink-0">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0c1424]/90 backdrop-blur-xl">
          <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.06]">
            <div className="w-8 h-8 rounded-xl bg-orange-400/10 text-orange-400 flex items-center justify-center">
              <Icon name="grid" size={16} />
            </div>

            <div>
              <h2 className="text-xs font-extrabold text-white">
                THỂ LOẠI PHIM
              </h2>

              <p className="text-[9px] text-slate-500 mt-0.5">
                Khám phá danh mục
              </p>
            </div>
          </div>

          <div className="p-2 overflow-y-auto max-h-[calc(100vh-12rem)] no-scrollbar">
            {FILTERS.map((value) => {
              const active = !showSaved && filter === value;

              return (
                <button
                  key={value}
                  onClick={() => handleFilter(value)}
                  className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-left text-xs font-medium transition-all ${
                    active
                      ? 'bg-orange-400/[0.12] text-orange-300'
                      : 'text-slate-400 hover:bg-white/[0.045] hover:text-white'
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-orange-400" />
                  )}

                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      active ? 'bg-orange-400' : 'bg-slate-700'
                    }`}
                  />

                  <span className="flex-1">{value}</span>

                  {active && <Icon name="check" size={13} />}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 min-w-0 px-4 pt-5 pb-10 md:px-0 md:pt-0">
        {/* HEADER */}
        <section className="mb-5 md:mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-[2px] rounded-full bg-orange-400" />

            <p className="text-[9px] md:text-[10px] font-extrabold tracking-[0.2em] text-orange-400 uppercase">
              Movie Collection
            </p>
          </div>

          <div className="flex items-end justify-between gap-3">
            <div>
              <h1 className="text-[22px] md:text-3xl font-black tracking-tight text-white">
                Khám phá thế giới phim
              </h1>

              <p className="mt-1.5 text-[11px] md:text-sm text-slate-500">
                Thư viện phim dành riêng cho bạn.
              </p>
            </div>

            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/[0.035] px-3 py-2 border border-white/[0.06]">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />

              <span className="text-[10px] text-slate-400">
                Kho phim đang hoạt động
              </span>
            </div>
          </div>
        </section>

        {/* SEARCH + SAVED */}
        <section className="mb-5 md:mb-6">
          <div className="flex gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Icon
                name="search"
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm tên phim hoặc tên gốc..."
                aria-label="Tìm kiếm phim"
                className="w-full h-12 pl-11 pr-10 rounded-2xl bg-[#101a2b] border border-white/[0.07] text-sm text-white placeholder:text-slate-600 outline-none focus:border-orange-400/50 focus:ring-4 focus:ring-orange-400/[0.06] transition-all"
              />

              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Xóa tìm kiếm"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:bg-white/10 hover:text-white"
                >
                  <Icon name="close" size={15} />
                </button>
              )}
            </div>

            <button
              onClick={handleSaved}
              aria-pressed={showSaved}
              className={`h-12 px-3.5 sm:px-4 rounded-2xl flex items-center gap-2 border text-xs font-bold active:scale-95 transition-all ${
                showSaved
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 border-transparent text-white shadow-[0_0_20px_rgba(251,113,133,0.3)]'
                  : 'bg-[#101a2b] border-white/[0.07] text-slate-300 hover:border-orange-400/30'
              }`}
            >
              <Icon name="heart" size={17} />

              <span className="hidden sm:inline">
                Đã lưu
              </span>

              {savedMovies.length > 0 && (
                <span className="min-w-5 h-5 flex items-center justify-center rounded-md bg-white/10 px-1 text-[9px]">
                  {savedMovies.length}
                </span>
              )}
            </button>
          </div>
        </section>

        {/* MOBILE FILTERS */}
        {!showSaved && !search.trim() && (
          <section className="mb-6 md:hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Icon
                  name="filter"
                  size={16}
                  className="text-orange-400"
                />

                <h2 className="text-xs font-bold text-white">
                  Thể loại
                </h2>
              </div>

              <span className="text-[9px] text-slate-600">
                Vuốt ngang để xem thêm
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar -mx-4 px-4">
              <div className="flex w-max gap-2 pb-1">
                {FILTERS.map((value) => {
                  const active = filter === value;

                  return (
                    <button
                      key={value}
                      onClick={() => handleFilter(value)}
                      className={`flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 rounded-xl border text-[10px] font-semibold active:scale-95 transition-all ${
                        active
                          ? 'bg-gradient-to-r from-rose-500 to-orange-500 border-transparent text-white shadow-md shadow-rose-500/20'
                          : 'bg-[#101a2b] border-white/[0.07] text-slate-400'
                      }`}
                    >
                      {active && <Icon name="check" size={11} />}
                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* MOBILE FEATURED */}
        {showSpotlight && (
          <div className="md:hidden">
            <MobileFeatured
              movies={spotlightMovies}
              onSelect={setSelectedMovie}
            />
          </div>
        )}

        {/* DESKTOP FEATURED */}
        {showSpotlight && (
          <div className="hidden md:block">
            <DesktopFeatured
              movies={spotlightMovies}
              onSelect={setSelectedMovie}
            />
          </div>
        )}

        {/* MOVIE GRID */}
        {gridMovies.length > 0 && (
          <section>
            {/* TIÊU ĐỀ MOBILE: giữ nguyên giao diện điện thoại */}
            <div className="mb-3.5 flex items-center justify-between gap-3 md:hidden">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
                  {showSaved ? (
                    <Icon name="heart" size={17} />
                  ) : search.trim() ? (
                    <Icon name="search" size={17} />
                  ) : (
                    <Icon name="film" size={17} />
                  )}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-sm font-extrabold text-white">
                    {sectionTitle}
                  </h2>
                  <p className="mt-0.5 text-[9px] text-slate-500">
                    {filtered.length} bộ phim
                  </p>
                </div>
              </div>
            </div>

            {/* TIÊU ĐỀ PC: bố cục rõ ràng, đồng bộ icon SVG */}
            <div className="mb-5 hidden items-center justify-between gap-4 md:flex">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-orange-300/10 bg-orange-400/[0.09] text-orange-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  {showSaved ? (
                    <Icon name="heart" size={19} />
                  ) : search.trim() ? (
                    <Icon name="search" size={19} />
                  ) : (
                    <Icon name="film" size={19} />
                  )}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-base font-extrabold tracking-tight text-white lg:text-[17px]">
                    {sectionTitle}
                  </h2>
                  <p className="mt-1 text-[11px] font-medium text-slate-500">
                    {filtered.length} bộ phim
                  </p>
                </div>
              </div>

              <div className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[11px] font-medium text-slate-400">
                <Icon name="grid" size={14} className="text-slate-500" />
                Danh sách phim
              </div>
            </div>

            {/* MOBILE: 2 CỘT, ẢNH NGANG */}
            <div className="md:hidden grid grid-cols-2 gap-x-3 gap-y-3">
              {visibleItems.map((movie) => (
                <MobileMovieCard
                  key={movie.id}
                  movie={movie}
                  onClick={setSelectedMovie}
                />
              ))}
            </div>

            {/* DESKTOP: LUÔN 4 PHIM MỖI HÀNG */}
            <div className="hidden md:grid grid-cols-4 gap-x-3 gap-y-6 lg:gap-x-4">
              {visibleItems.map((movie, index) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  index={index}
                  priority={index < 4}
                  onClick={setSelectedMovie}
                />
              ))}
            </div>

            {/* LOAD MORE */}
            {hasMore && (
              <div
                ref={sentinelRef}
                className="h-16 flex items-center justify-center gap-2 text-[10px] text-slate-500"
                aria-live="polite"
              >
                <span className="w-4 h-4 rounded-full border-2 border-orange-400/20 border-t-orange-400 animate-spin" />
                Đang tải thêm phim...
              </div>
            )}

            {!hasMore && totalCount > 0 && (
              <div className="flex justify-center mt-6">
                <span className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06] text-[9px] text-slate-500">
                  <Icon
                    name="check"
                    size={12}
                    className="text-emerald-400"
                  />
                  Đã hiển thị {visibleCount}/{totalCount} phim
                </span>
              </div>
            )}
          </section>
        )}

        {/* EMPTY STATE */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-16 px-5 rounded-3xl bg-[#101a2b]/70 border border-white/[0.05]">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center text-slate-600 mb-4">
              <Icon
                name={
                  search.trim()
                    ? 'search'
                    : showSaved
                    ? 'heart'
                    : 'film'
                }
                size={30}
              />
            </div>

            <h3 className="text-sm font-bold text-slate-200">
              {search.trim()
                ? 'Không tìm thấy phim phù hợp'
                : showSaved
                ? 'Chưa có phim yêu thích'
                : 'Chưa có phim trong danh mục'}
            </h3>

            <p className="text-[11px] text-slate-500 mt-2 max-w-xs leading-relaxed">
              {search.trim()
                ? `Không tìm thấy kết quả cho "${search}". Hãy thử từ khóa khác.`
                : showSaved
                ? 'Những bộ phim bạn lưu sẽ xuất hiện tại đây.'
                : 'Danh mục này hiện chưa có phim.'}
            </p>

            {(search.trim() || showSaved || filter !== 'Tất cả') && (
              <button
                onClick={resetFilters}
                className="mt-5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500/10 to-orange-500/10 border border-orange-400/20 text-orange-400 text-xs font-bold hover:from-rose-500 hover:to-orange-500 hover:text-white transition-colors"
              >
                Xem tất cả phim
              </button>
            )}
          </div>
        )}
      </main>

      {/* MOVIE MODAL */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
}
