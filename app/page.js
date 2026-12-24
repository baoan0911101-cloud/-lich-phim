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

/* =========================================================
   SVG ICON
========================================================= */

function Icon({
  name,
  size = 18,
  strokeWidth = 1.8,
  className = '',
}) {
  const icons = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),

    close: (
      <>
        <path d="m18 6-12 12" />
        <path d="m6 6 12 12" />
      </>
    ),

    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),

    menu: (
      <>
        <path d="M4 6h16" />
        <path d="M4 12h16" />
        <path d="M4 18h16" />
      </>
    ),

    chevron: <path d="m9 18 6-6-6-6" />,

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),

    play: (
      <path d="m8 5 12 7-12 7V5Z" />
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),

    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),

    film: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4" />
      </>
    ),

    sparkle: (
      <>
        <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />
        <path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" />
      </>
    ),

    flame: (
      <path d="M12 22c4.4 0 7-3 7-7 0-3.5-2-6-5-9-.2 2.5-1.3 4-2.5 4.8C11.5 7.5 10 4.5 7 2 7.5 6 5 9 5 13c0 5.2 2.8 9 7 9Z" />
    ),

    filter: (
      <>
        <path d="M4 6h16" />
        <path d="M7 12h10" />
        <path d="M10 18h4" />
      </>
    ),

    bookmark: (
      <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4V4.5Z" />
    ),

    folder: (
      <>
        <path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z" />
        <path d="M3 10h18" />
      </>
    ),

    check: <path d="m5 12 4 4L19 6" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {icons[name] || icons.film}
    </svg>
  );
}

/* =========================================================
   DANH SÁCH THỂ LOẠI
========================================================= */

const FILTERS = [
  'Tất cả',
  'Hoàn Thành',
  'Nữ Chính',
  'Nam Chính',
  'Tu Tiên',
  'Vả mặt',
  'Xuyên Không',
  'Hài Hước',
  'Tình Cảm',
  'Main Có Não',
  'Nghịch tập',
  'Hệ Thống',
  'Hiện Đại',
  'Vô địch lưu',
  'Xuyên Thư',
  'Đô thị dị năng',
  'Trọng sinh',
  'Fantasy',
  'Kinh Dị',
  'Mạt thế',
  'Võng du',
  'Học đường',
  'Võ hiệp',
  'Vô hạn lưu',
  '3D',
  '2D',
  'Huyền huyễn',
  'Chiến đấu',
  'Dị giới',
];

/* =========================================================
   ĐỌC PHIM ĐÃ LƯU
========================================================= */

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

/* =========================================================
   POSTER IMAGE
========================================================= */

function PosterImage({
  poster,
  title,
  width = 640,
  sizes = '100vw',
  loading = 'lazy',
  className = '',
}) {
  const [failed, setFailed] = useState(false);

  if (!poster || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#111a2b] text-slate-700 ${className}`}
      >
        <Icon name="film" size={42} strokeWidth={1.2} />
      </div>
    );
  }

  return (
    <img
      src={getImageKitUrl(poster, width, 80)}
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
      className={className}
    />
  );
}

/* =========================================================
   FEATURED MOVIE
========================================================= */

function FeaturedSection({
  movies,
  onSelect,
}) {
  if (!movies?.length) return null;

  const [featured, ...sideMovies] = movies;

  return (
    <section className="mb-8">
      {/* Section heading */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-orange-400/10 text-orange-400 border border-orange-400/15">
            <Icon name="flame" size={19} />
          </div>

          <div>
            <h2 className="text-sm md:text-base font-bold text-white">
              Khám phá nổi bật
            </h2>

            <p className="text-[11px] text-slate-500 mt-0.5">
              Những bộ phim đáng chú ý
            </p>
          </div>
        </div>

        <Link
          href="/lich-chieu"
          className="group flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-orange-400 transition-colors"
        >
          Lịch chiếu
          <Icon
            name="arrow"
            size={14}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>

      {/* Featured layout */}
      <div className="grid grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
        {/* Main featured movie */}
        <button
          type="button"
          onClick={() => onSelect(featured)}
          aria-label={`Xem chi tiết ${featured.title}`}
          className="group relative col-span-2 md:col-span-3 row-span-2 min-h-[380px] md:min-h-[440px] overflow-hidden rounded-2xl md:rounded-3xl text-left bg-[#111a2b] border border-white/[0.07] shadow-xl shadow-black/20"
        >
          <PosterImage
            poster={featured.poster}
            title={featured.title}
            width={1280}
            sizes="(max-width: 768px) 66vw, 960px"
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050914] via-[#050914]/35 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />

          {/* Top badge */}
          <div className="absolute top-3 left-3 md:top-5 md:left-5 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 text-white shadow-lg shadow-orange-500/20">
            <Icon name="flame" size={13} />
            <span className="text-[9px] md:text-[10px] font-extrabold tracking-wider">
              NỔI BẬT
            </span>
          </div>

          {/* Content */}
          <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-7">
            <div className="max-w-2xl">
              <h3 className="text-base sm:text-xl md:text-3xl font-black text-white leading-tight line-clamp-2 drop-shadow-lg">
                {featured.title}
              </h3>

              {featured.title_goc && (
                <p className="text-[10px] md:text-xs text-slate-300/80 mt-2 line-clamp-1">
                  {featured.title_goc}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 mt-3">
                {featured.total_duration && (
                  <span className="flex items-center gap-1.5 text-[10px] md:text-xs text-slate-300">
                    <Icon name="clock" size={13} />
                    {featured.total_duration}
                  </span>
                )}

                {featured.season && (
                  <span className="flex items-center gap-1.5 text-[10px] md:text-xs text-orange-300 font-semibold">
                    <Icon name="film" size={13} />
                    {featured.season}
                  </span>
                )}
              </div>

              <div className="inline-flex items-center gap-2 mt-4 px-4 py-2.5 rounded-xl bg-white text-slate-950 text-xs font-bold shadow-lg shadow-black/20 transition-all duration-300 group-hover:bg-orange-400 group-hover:text-white group-hover:translate-y-[-2px]">
                <Icon name="play" size={14} />
                Xem chi tiết
                <Icon name="arrow" size={14} />
              </div>
            </div>
          </div>
        </button>

        {/* Two smaller movies */}
        <div className="col-span-1 row-span-2 min-h-[380px] md:min-h-[440px] grid grid-rows-2 gap-3 md:gap-4">
          {sideMovies.map((movie) => (
            <button
              key={movie.id}
              type="button"
              onClick={() => onSelect(movie)}
              aria-label={`Xem chi tiết ${movie.title}`}
              className="group relative min-h-0 overflow-hidden rounded-2xl bg-[#111a2b] border border-white/[0.07] text-left"
            >
              <PosterImage
                poster={movie.poster}
                title={movie.title}
                width={480}
                sizes="(max-width: 768px) 25vw, 280px"
                loading="eager"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-2 md:p-3">
                <h3 className="text-[10px] sm:text-xs md:text-sm font-bold text-white leading-snug line-clamp-3">
                  {movie.title}
                </h3>

                {movie.season && (
                  <p className="text-[9px] text-orange-300 mt-1 line-clamp-1">
                    {movie.season}
                  </p>
                )}
              </div>

              <div className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-lg bg-black/40 backdrop-blur-md text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Icon name="play" size={13} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   MAIN HOMEPAGE
========================================================= */

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filter, setFilter] = useState('Tất cả');
  const [showSaved, setShowSaved] = useState(false);
  const [savedMovies, setSavedMovies] = useState([]);

  const [search, setSearch] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);

  /* -------------------------------------
     FETCH MOVIES
  ------------------------------------- */

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMovies() {
      try {
        const response = await fetch('/api/movies', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Không thể tải danh sách phim.');
        }

        const data = await response.json();

        setMovies(
          Array.isArray(data.movies) ? data.movies : []
        );
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Movie loading error:', error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMovies();

    return () => controller.abort();
  }, []);

  /* -------------------------------------
     SYNC SAVED MOVIES
  ------------------------------------- */

  useEffect(() => {
    const syncSavedMovies = () => {
      setSavedMovies(readSavedMovies());
    };

    syncSavedMovies();

    window.addEventListener(
      'savedMoviesChanged',
      syncSavedMovies
    );

    window.addEventListener(
      'storage',
      syncSavedMovies
    );

    return () => {
      window.removeEventListener(
        'savedMoviesChanged',
        syncSavedMovies
      );

      window.removeEventListener(
        'storage',
        syncSavedMovies
      );
    };
  }, []);

  /* -------------------------------------
     FILTER MOVIES
  ------------------------------------- */

  const baseMovies = useMemo(() => {
    if (showSaved) {
      return movies.filter((movie) =>
        savedMovies.includes(movie.id)
      );
    }

    if (filter === 'Tất cả') {
      return movies;
    }

    return movies.filter((movie) => {
      if (!Array.isArray(movie.tags)) return false;

      return movie.tags.some((tag) =>
        String(tag).toUpperCase().includes(filter.toUpperCase())
      );
    });
  }, [movies, showSaved, savedMovies, filter]);

  /* -------------------------------------
     SEARCH
  ------------------------------------- */

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return baseMovies;

    return baseMovies.filter((movie) => {
      const title = String(movie.title || '').toLowerCase();
      const originalTitle = String(
        movie.title_goc || ''
      ).toLowerCase();

      return (
        title.includes(keyword) ||
        originalTitle.includes(keyword)
      );
    });
  }, [baseMovies, search]);

  /* -------------------------------------
     FEATURED MOVIES

     Chỉ hiện khi người dùng chưa tìm kiếm
     và không bật mục phim đã lưu.
  ------------------------------------- */

  const showSpotlight =
    !showSaved &&
    !search.trim() &&
    filtered.length > 0;

  const spotlightMovies = showSpotlight
    ? filtered.slice(0, 3)
    : [];

  /*
   * Tránh hiển thị trùng phim:
   * 3 phim đầu đã nằm trong khu nổi bật,
   * danh sách bên dưới bắt đầu từ phim thứ 4.
   */
  const gridMovies = showSpotlight
    ? filtered.slice(3)
    : filtered;

  /* -------------------------------------
     INCREMENTAL LIST
  ------------------------------------- */

  const {
    visibleItems: visibleFiltered,
    sentinelRef: movieListSentinelRef,
    hasMore: hasMoreMovies,
    visibleCount: visibleMovieCount,
    totalCount: totalMovieCount,
  } = useIncrementalList(
    gridMovies,
    `${filter}|${showSaved}|${search}|${showSpotlight}`
  );

  /* -------------------------------------
     HANDLERS
  ------------------------------------- */

  const handleFilterClick = (value) => {
    setFilter(value);
    setShowSaved(false);
  };

  const handleSavedClick = () => {
    setShowSaved((previous) => !previous);
  };

  /* -------------------------------------
     SECTION TITLE
  ------------------------------------- */

  const sectionTitle = search.trim()
    ? `Kết quả tìm kiếm`
    : showSaved
    ? 'Phim đã lưu'
    : filter === 'Tất cả'
    ? 'Tất cả phim'
    : `Thể loại: ${filter}`;

  /* -------------------------------------
     LOADING
  ------------------------------------- */

  if (loading) {
    return (
      <div className="max-w-[1800px] mx-auto px-4 py-8 md:px-8">
        <div className="animate-pulse">
          <div className="h-7 w-52 rounded-lg bg-white/[0.06] mb-3" />
          <div className="h-4 w-72 max-w-full rounded bg-white/[0.04] mb-8" />

          <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[2/3] rounded-2xl bg-[#111a2b] border border-white/[0.04]"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="catalog-shell max-w-[1800px] mx-auto md:flex md:gap-6 md:px-5 md:py-6 xl:px-8">

      {/* =================================================
          SIDEBAR DESKTOP
      ================================================= */}

      <aside className="hidden md:block w-[225px] lg:w-[250px] shrink-0">
        <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0c1424]/80 backdrop-blur-xl shadow-xl shadow-black/10">

          {/* Sidebar header */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-orange-400/10 text-orange-400">
                <Icon name="grid" size={16} />
              </div>

              <div>
                <h2 className="text-xs font-extrabold text-white tracking-wide">
                  THỂ LOẠI
                </h2>
                <p className="text-[9px] text-slate-500 mt-0.5">
                  Khám phá phim
                </p>
              </div>
            </div>

            <Icon
              name="filter"
              size={16}
              className="text-slate-500"
            />
          </div>

          {/* Filter list */}
          <div className="p-2 overflow-y-auto max-h-[calc(100vh-12rem)] no-scrollbar">
            {FILTERS.map((value) => {
              const active =
                !showSaved && filter === value;

              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleFilterClick(value)}
                  className={`
                    group relative flex items-center gap-3
                    w-full px-3 py-2.5 mb-0.5
                    rounded-xl text-left text-xs
                    transition-all duration-200
                    ${
                      active
                        ? 'bg-gradient-to-r from-orange-500/15 to-rose-500/10 text-orange-300'
                        : 'text-slate-400 hover:bg-white/[0.045] hover:text-white'
                    }
                  `}
                >
                  {active && (
                    <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-orange-400" />
                  )}

                  <span
                    className={`
                      w-1.5 h-1.5 rounded-full shrink-0
                      transition-all
                      ${
                        active
                          ? 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.7)]'
                          : 'bg-slate-700 group-hover:bg-slate-400'
                      }
                    `}
                  />

                  <span
                    className={`flex-1 ${
                      active ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {value}
                  </span>

                  {active && (
                    <Icon
                      name="check"
                      size={14}
                      className="text-orange-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Sidebar bottom */}
          <div className="px-4 py-3 border-t border-white/[0.06]">
            <p className="text-[10px] text-slate-600 text-center">
              Cập nhật phim mỗi ngày
            </p>
          </div>
        </div>
      </aside>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="flex-1 min-w-0 px-4 pt-5 pb-10 md:px-0 md:pt-0">

        {/* ===============================================
            PAGE HEADER
        =============================================== */}

        <section className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-[2px] rounded-full bg-orange-400" />

            <p className="text-[10px] md:text-[11px] font-bold tracking-[0.2em] text-orange-400 uppercase">
              Movie Collection
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                Khám phá thế giới phim
              </h1>

              <p className="text-xs md:text-sm text-slate-500 mt-2">
                Tổng hợp những bộ phim hấp dẫn dành cho bạn.
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.035] border border-white/[0.06]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />

              <span className="text-[10px] font-semibold text-slate-400">
                Kho phim đang hoạt động
              </span>
            </div>
          </div>
        </section>

        {/* ===============================================
            SEARCH + SAVED
        =============================================== */}

        <section className="mb-6">
          <div className="flex gap-2.5">

            {/* Search input */}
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
                className="
                  w-full h-[50px]
                  pl-11 pr-11
                  rounded-2xl
                  bg-[#101a2b]
                  border border-white/[0.07]
                  text-sm text-white
                  placeholder:text-slate-600
                  outline-none
                  transition-all duration-200
                  hover:border-white/[0.12]
                  focus:border-orange-400/50
                  focus:ring-4 focus:ring-orange-400/[0.06]
                "
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Xóa tìm kiếm"
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2
                    w-7 h-7 rounded-lg
                    flex items-center justify-center
                    text-slate-500
                    hover:bg-white/10 hover:text-white
                    transition-colors
                  "
                >
                  <Icon name="close" size={15} />
                </button>
              )}
            </div>

            {/* Saved button */}
            <button
              type="button"
              onClick={handleSavedClick}
              aria-pressed={showSaved}
              className={`
                relative h-[50px] px-3.5 sm:px-4
                rounded-2xl
                flex items-center justify-center gap-2
                text-xs font-bold
                border transition-all duration-200
                active:scale-[0.97]
                ${
                  showSaved
                    ? 'bg-gradient-to-r from-orange-500 to-rose-500 border-transparent text-white shadow-lg shadow-orange-500/20'
                    : 'bg-[#101a2b] border-white/[0.07] text-slate-300 hover:text-white hover:border-orange-400/30'
                }
              `}
            >
              <Icon
                name="heart"
                size={17}
                className={showSaved ? 'fill-white' : ''}
              />

              <span className="hidden sm:inline">
                Đã lưu
              </span>

              {savedMovies.length > 0 && (
                <span
                  className={`
                    min-w-[19px] h-[19px] px-1
                    flex items-center justify-center
                    rounded-md text-[9px] font-extrabold
                    ${
                      showSaved
                        ? 'bg-white/20 text-white'
                        : 'bg-orange-400/10 text-orange-400'
                    }
                  `}
                >
                  {savedMovies.length}
                </span>
              )}
            </button>
          </div>
        </section>

        {/* ===============================================
            MOBILE CATEGORY FILTERS
        =============================================== */}

        {!showSaved && !search.trim() && (
          <section className="mb-7 md:hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Icon
                  name="filter"
                  size={16}
                  className="text-orange-400"
                />

                <h2 className="text-xs font-bold text-white">
                  Thể loại phim
                </h2>
              </div>

              <span className="text-[10px] text-slate-600">
                Vuốt để xem thêm
              </span>
            </div>

            <div className="overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
              <div className="flex items-center gap-2 w-max">
                {FILTERS.map((value) => {
                  const active = filter === value;

                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => handleFilterClick(value)}
                      className={`
                        flex items-center gap-1.5
                        px-3.5 py-2
                        rounded-xl
                        border
                        text-[11px] font-semibold
                        whitespace-nowrap
                        transition-all duration-200
                        active:scale-95
                        ${
                          active
                            ? 'bg-orange-500 border-orange-500 text-white shadow-lg shadow-orange-500/15'
                            : 'bg-[#101a2b] border-white/[0.07] text-slate-400 hover:text-white hover:border-white/20'
                        }
                      `}
                    >
                      {active && (
                        <Icon name="check" size={12} />
                      )}

                      {value}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ===============================================
            FEATURED MOVIES
        =============================================== */}

        {showSpotlight && (
          <FeaturedSection
            movies={spotlightMovies}
            onSelect={setSelectedMovie}
          />
        )}

        {/* ===============================================
            MOVIE GRID
        =============================================== */}

        {gridMovies.length > 0 && (
          <section className="anim-fadeInUp">

            {/* Section heading */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl bg-orange-400/10 text-orange-400 border border-orange-400/10">
                  {showSaved ? (
                    <Icon name="heart" size={17} />
                  ) : search.trim() ? (
                    <Icon name="search" size={17} />
                  ) : (
                    <Icon name="film" size={17} />
                  )}
                </div>

                <div className="min-w-0">
                  <h2 className="text-sm md:text-base font-bold text-white truncate">
                    {sectionTitle}
                  </h2>

                  <p className="text-[10px] text-slate-500 mt-0.5">
                    {search.trim()
                      ? `Tìm thấy ${filtered.length} bộ phim`
                      : `${filtered.length} bộ phim`}
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-slate-500">
                <Icon name="grid" size={13} />
                <span>Danh sách phim</span>
              </div>
            </div>

            {/* Movie cards */}
            <div className="grid grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-4">
              {visibleFiltered.map((movie, index) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  index={index}
                  priority={index < 4}
                  onClick={setSelectedMovie}
                />
              ))}
            </div>

            {/* Load more */}
            {hasMoreMovies && (
              <div
                ref={movieListSentinelRef}
                className="h-16 flex items-center justify-center gap-2 text-[11px] text-slate-500"
                aria-live="polite"
              >
                <span className="w-4 h-4 rounded-full border-2 border-orange-400/20 border-t-orange-400 animate-spin" />
                Đang tải thêm phim...
              </div>
            )}

            {/* List count */}
            {!hasMoreMovies && totalMovieCount > 0 && (
              <div className="flex justify-center mt-7">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.06]">
                  <Icon
                    name="check"
                    size={13}
                    className="text-emerald-400"
                  />

                  <span className="text-[10px] text-slate-500">
                    Đã hiển thị {visibleMovieCount}/{totalMovieCount} phim
                  </span>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ===============================================
            EMPTY STATE
        =============================================== */}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center text-center py-20 px-5 rounded-3xl bg-[#101a2b]/60 border border-white/[0.05]">

            <div className="w-20 h-20 flex items-center justify-center rounded-3xl bg-white/[0.035] border border-white/[0.06] mb-5">
              {search.trim() ? (
                <Icon
                  name="search"
                  size={34}
                  className="text-slate-600"
                  strokeWidth={1.3}
                />
              ) : showSaved ? (
                <Icon
                  name="heart"
                  size={34}
                  className="text-slate-600"
                  strokeWidth={1.3}
                />
              ) : (
                <Icon
                  name="film"
                  size={34}
                  className="text-slate-600"
                  strokeWidth={1.3}
                />
              )}
            </div>

            <h3 className="text-base font-bold text-slate-200 mb-2">
              {search.trim()
                ? 'Không tìm thấy phim phù hợp'
                : showSaved
                ? 'Chưa có phim yêu thích'
                : 'Chưa có phim trong danh mục này'}
            </h3>

            <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
              {search.trim()
                ? `Không tìm thấy kết quả phù hợp với "${search}". Hãy thử một từ khóa khác.`
                : showSaved
                ? 'Những bộ phim bạn lưu sẽ được hiển thị tại đây.'
                : 'Danh mục này hiện chưa có phim. Hãy quay lại sau nhé.'}
            </p>

            {(search.trim() || showSaved || filter !== 'Tất cả') && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setShowSaved(false);
                  setFilter('Tất cả');
                }}
                className="mt-5 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500/10 border border-orange-400/20 text-orange-400 text-xs font-bold hover:bg-orange-500 hover:text-white transition-all"
              >
                <Icon name="arrow" size={14} />
                Xem tất cả phim
              </button>
            )}
          </div>
        )}
      </main>

      {/* =================================================
          MOVIE MODAL
      ================================================= */}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  );
}
