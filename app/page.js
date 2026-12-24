
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import MovieCard from '@/components/MovieCard';
import MovieModal from '@/components/MovieModal';
import { getImageKitUrl } from '@/lib/imageOptimization';
import { useIncrementalList } from '@/lib/useIncrementalList';

/* =========================================================
   SVG ICONS
========================================================= */

function Icon({ name, size = 18, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  const paths = {
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    play: <path d="m9 6 10 6-10 6V6Z" />,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    film: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4" />
      </>
    ),
    menu: (
      <>
        <path d="M4 6h16M4 12h16M4 18h16" />
      </>
    ),
    flame: (
      <path d="M12 22c4.4 0 7-3.2 7-7 0-3-1.7-5.5-4-8-.1 2-1.1 3.2-2 4-1-4-3-7-5-9 0 4-1 6-3 9-1.2 1.7-2 3.4-2 5 0 3.8 3 7 9 7Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
  };

  return <svg {...common}>{paths[name] || paths.film}</svg>;
}

/* =========================================================
   IMAGE COMPONENT
   - Không sử dụng srcSet để tránh ảnh bị tải sai nguồn.
   - object-contain để không cắt mất poster.
   - Có ảnh dự phòng khi URL lỗi.
========================================================= */

function SafePoster({
  poster,
  title,
  width = 640,
  className = '',
  imageClassName = '',
  loading = 'lazy',
  quality = 85,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [poster]);

  if (!poster || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-[#111b2c] text-slate-600 ${className}`}
      >
        <Icon name="film" size={32} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0c1422] ${className}`}>
      <img
        src={getImageKitUrl(poster, width, quality)}
        alt={title || 'Poster phim'}
        loading={loading}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className={`w-full h-full object-contain ${imageClassName}`}
      />
    </div>
  );
}

/* =========================================================
   MOBILE MOVIE CARD
   2 PHIM / 1 HÀNG - ẢNH NGANG 16:9
========================================================= */

function MobileMovieCard({ movie, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(movie)}
      className="
        group w-full min-w-0 text-left
        overflow-hidden rounded-2xl
        bg-[#111a2a]
        border border-white/[0.055]
        shadow-[0_4px_15px_rgba(0,0,0,0.13)]
        active:scale-[0.975]
        transition-all duration-200
      "
    >
      {/* ẢNH NGANG */}
      <div className="relative aspect-video overflow-hidden bg-[#0a1220]">
        <SafePoster
          poster={movie.poster}
          title={movie.title}
          width={640}
          loading="lazy"
          className="absolute inset-0 w-full h-full"
          imageClassName="
            transition-transform duration-500
            group-hover:scale-[1.04]
          "
        />

        {/* Lớp phủ nhẹ */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent pointer-events-none" />

        {/* Nút phát */}
        <div className="
          absolute bottom-2 right-2
          w-7 h-7 rounded-lg
          flex items-center justify-center
          bg-black/60 backdrop-blur-md
          border border-white/10
          text-white
        ">
          <Icon name="play" size={13} />
        </div>

        {movie.season && (
          <div className="
            absolute top-2 left-2
            max-w-[75%] truncate
            px-2 py-1 rounded-md
            bg-black/65 backdrop-blur-md
            text-[9px] font-bold text-white
          ">
            {movie.season}
          </div>
        )}
      </div>

      {/* THÔNG TIN */}
      <div className="p-2.5">
        <h3 className="
          min-h-[34px]
          text-[11px] font-bold
          leading-[1.55]
          text-slate-100
          line-clamp-2
          group-hover:text-orange-300
          transition-colors
        ">
          {movie.title}
        </h3>

        {movie.title_goc && (
          <p className="mt-1 text-[9px] text-slate-500 truncate">
            {movie.title_goc}
          </p>
        )}

        <div className="
          flex items-center justify-between
          gap-1 mt-2.5
          pt-2 border-t border-white/[0.06]
        ">
          <span className="flex items-center gap-1 min-w-0 text-[9px] text-slate-400">
            {movie.total_duration ? (
              <>
                <Icon name="clock" size={11} />
                <span className="truncate">{movie.total_duration}</span>
              </>
            ) : (
              <>
                <Icon name="film" size={11} />
                <span>Phim hoạt hình</span>
              </>
            )}
          </span>

          <Icon
            name="arrow"
            size={13}
            className="shrink-0 text-orange-400"
          />
        </div>

        {Array.isArray(movie.tags) && movie.tags.length > 0 && (
          <div className="flex gap-1 mt-2 overflow-hidden">
            {movie.tags.slice(0, 1).map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="
                  max-w-full truncate
                  px-2 py-1 rounded-md
                  bg-orange-400/[0.09]
                  text-orange-300
                  text-[9px] font-medium
                "
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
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

  /* LẤY DANH SÁCH PHIM */
  useEffect(() => {
    let mounted = true;

    fetch('/api/movies')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Không thể tải danh sách phim');
        }
        return response.json();
      })
      .then((data) => {
        if (mounted) {
          setMovies(Array.isArray(data.movies) ? data.movies : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setMovies([]);
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  /* LẤY PHIM ĐÃ LƯU */
  useEffect(() => {
    const readSaved = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem('savedMovies') || '[]'
        );

        setSavedMovies(Array.isArray(saved) ? saved : []);
      } catch {
        setSavedMovies([]);
      }
    };

    readSaved();

    window.addEventListener('savedMoviesChanged', readSaved);
    window.addEventListener('storage', readSaved);

    return () => {
      window.removeEventListener('savedMoviesChanged', readSaved);
      window.removeEventListener('storage', readSaved);
    };
  }, []);

  /* DANH SÁCH THỂ LOẠI */
  const filters = [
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

  /* LỌC PHIM */
  const base = useMemo(() => {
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
  }, [movies, savedMovies, showSaved, filter]);

  /* TÌM KIẾM */
  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return base;

    return base.filter((movie) => {
      return (
        movie.title?.toLowerCase().includes(keyword) ||
        movie.title_goc?.toLowerCase().includes(keyword)
      );
    });
  }, [base, search]);

  const featured = filtered[0];
  const sideMovies = filtered.slice(1, 3);
  const newest = filtered;

  /* TẢI THÊM PHIM */
  const {
    visibleItems: visibleFiltered,
    sentinelRef: movieListSentinelRef,
    hasMore: hasMoreMovies,
    visibleCount: visibleMovieCount,
    totalCount: totalMovieCount,
  } = useIncrementalList(
    filtered,
    `${filter}|${showSaved}|${search}`
  );

  const handleFilterClick = (value) => {
    setFilter(value);
    setShowSaved(false);
  };

  const handleSavedClick = () => {
    setShowSaved((previous) => !previous);
  };

  /* LOADING */
  if (loading) {
    return (
      <div className="catalog-shell w-full px-4 py-6 md:px-8 md:py-10">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl bg-[#111a2a] border border-white/[0.04]"
            >
              <div className="aspect-video bg-[#192438] animate-pulse" />
              <div className="p-3 space-y-2">
                <div className="h-3 w-4/5 rounded bg-[#192438] animate-pulse" />
                <div className="h-2 w-2/5 rounded bg-[#192438] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="catalog-shell md:flex md:gap-7 md:px-6 md:py-5 xl:px-8">

      {/* =====================================================
          SIDEBAR PC - GIỮ NGUYÊN
      ===================================================== */}

      <aside className="hidden md:block w-64 lg:w-[280px] shrink-0">
        <div className="
          sticky top-20
          card-bg rounded-2xl p-3
          max-h-[calc(100vh-6rem)]
          overflow-y-auto no-scrollbar
        ">
          <div className="
            flex items-center gap-2
            px-3 py-2 mb-2
            border-b border-[#1e293b]
          ">
            <Icon name="menu" size={15} className="text-amber-400" />

            <h2 className="
              text-xs font-bold
              text-slate-300 tracking-wider
            ">
              THỂ LOẠI PHIM
            </h2>
          </div>

          <div className="space-y-0.5">
            {filters.map((value) => {
              const active = !showSaved && filter === value;

              return (
                <button
                  key={value}
                  onClick={() => handleFilterClick(value)}
                  className={`
                    group w-full text-left
                    px-3 py-2.5 rounded-xl
                    text-xs font-medium
                    relative overflow-hidden
                    transition-all duration-300
                    ${
                      active
                        ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold shadow-[0_4px_16px_rgba(251,113,133,0.35)] -translate-y-0.5'
                        : 'text-slate-400 hover:bg-[#1e293b] hover:text-slate-100'
                    }
                  `}
                >
                  <span className={`
                    absolute left-0 top-1/2
                    -translate-y-1/2 w-1
                    rounded-r-full bg-white
                    transition-all duration-300
                    ${active ? 'h-5 opacity-100' : 'h-0 opacity-0'}
                  `} />

                  <span className="relative z-10 flex items-center gap-2">
                    <span className={`
                      text-amber-300 transition-all duration-300
                      ${active
                        ? 'w-3 opacity-100'
                        : 'w-0 opacity-0 -translate-x-2'}
                    `}>
                      ▸
                    </span>

                    <span className="flex-1">{value}</span>

                    {active && (
                      <span className="
                        w-1.5 h-1.5 rounded-full
                        bg-white animate-pulse
                      " />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="
        flex-1 min-w-0
        px-3 pt-4 pb-8
        sm:px-4
        md:p-0
      ">

        {/* SEARCH + SAVED */}
        <section className="anim-fadeInUp d-1 mb-5 md:mb-6">
          <div className="flex gap-2">

            {/* SEARCH */}
            <div className="relative flex-1 min-w-0">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm kiếm phim, diễn viên, nội dung..."
                aria-label="Tìm kiếm phim"
                className="
                  w-full h-12
                  rounded-2xl card-bg
                  pl-11 pr-10
                  text-sm text-slate-100
                  placeholder:text-slate-500
                  focus:outline-none
                  focus:border-rose-400/50
                  transition-colors
                "
              />

              <Icon
                name="search"
                size={18}
                className="
                  absolute left-4 top-1/2
                  -translate-y-1/2
                  text-slate-400
                  pointer-events-none
                "
              />

              {search && (
                <button
                  onClick={() => setSearch('')}
                  aria-label="Xóa tìm kiếm"
                  className="
                    absolute right-3 top-1/2
                    -translate-y-1/2
                    w-7 h-7 rounded-full
                    bg-[#1e293b]
                    flex items-center justify-center
                    text-slate-400
                    hover:text-rose-300
                  "
                >
                  <Icon name="close" size={14} />
                </button>
              )}
            </div>

            {/* SAVED */}
            <button
              onClick={handleSavedClick}
              aria-label="Phim đã lưu"
              className={`
                h-12 px-3 sm:px-4
                rounded-2xl
                flex items-center justify-center gap-2
                text-sm font-bold
                btn-tap transition-all duration-300
                ${
                  showSaved
                    ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-[0_0_20px_rgba(251,113,133,0.3)]'
                    : 'card-bg text-slate-300 hover:text-rose-300'
                }
              `}
            >
              <Icon
                name="heart"
                size={18}
                className={showSaved ? 'fill-white' : ''}
              />

              <span className="hidden sm:inline">Đã lưu</span>

              {savedMovies.length > 0 && (
                <span className={`
                  text-[10px] px-1.5 py-0.5 rounded-full
                  ${showSaved
                    ? 'bg-white/25 text-white'
                    : 'bg-rose-500/20 text-rose-300'}
                `}>
                  {savedMovies.length}
                </span>
              )}
            </button>
          </div>
        </section>

        {/* =====================================================
            KHÁM PHÁ NỔI BẬT - MOBILE
            Ảnh phụ chuyển sang ngang, bỏ srcSet.
        ===================================================== */}

        {!showSaved && !search && featured && (
          <section className="anim-fadeInUp d-2 mb-6 md:hidden">

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="
                  w-7 h-7 rounded-lg
                  bg-orange-500/10
                  flex items-center justify-center
                  text-orange-400
                ">
                  <Icon name="flame" size={16} />
                </span>

                <h2 className="text-sm font-bold text-slate-100">
                  Khám phá nổi bật
                </h2>
              </div>

              <Link
                href="/lich-chieu"
                className="
                  flex items-center gap-1
                  text-[11px] text-slate-400
                  hover:text-orange-300
                "
              >
                Lịch chiếu
                <Icon name="arrow" size={12} />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-2.5">

              {/* ẢNH LỚN */}
              <button
                type="button"
                onClick={() => setSelectedMovie(featured)}
                className="
                  col-span-2 row-span-2
                  relative overflow-hidden
                  rounded-2xl
                  bg-[#101a2b]
                  border border-white/[0.06]
                  text-left group
                  min-h-[220px]
                "
              >
                <SafePoster
                  poster={featured.poster}
                  title={featured.title}
                  width={960}
                  loading="eager"
                  className="absolute inset-0 w-full h-full"
                  imageClassName="object-contain"
                />

                <div className="
                  absolute inset-0
                  bg-gradient-to-t
                  from-black via-black/65 to-black/5
                  pointer-events-none
                " />

                <div className="
                  absolute top-3 left-3
                  flex items-center gap-1
                  px-2 py-1 rounded-lg
                  bg-gradient-to-r from-rose-500 to-orange-500
                  text-white text-[9px] font-black
                  shadow-lg
                ">
                  <Icon name="flame" size={11} />
                  HOT
                </div>

                <div className="
                  absolute inset-x-0 bottom-0
                  p-3
                ">
                  <h3 className="
                    text-sm font-black
                    text-white leading-tight
                    line-clamp-2 mb-1.5
                  ">
                    {featured.title}
                  </h3>

                  {featured.title_goc && (
                    <p className="
                      text-[9px] text-slate-300
                      line-clamp-1 mb-2
                    ">
                      {featured.title_goc}
                    </p>
                  )}

                  <div className="
                    flex items-center gap-2
                    text-[9px] text-slate-300
                    mb-2.5
                  ">
                    {featured.total_duration && (
                      <span className="
                        flex items-center gap-1
                        text-amber-300 font-bold
                      ">
                        <Icon name="clock" size={11} />
                        {featured.total_duration}
                      </span>
                    )}

                    {featured.season && (
                      <span className="text-rose-300 font-bold">
                        {featured.season}
                      </span>
                    )}
                  </div>

                  <div className="
                    flex items-center justify-center gap-2
                    w-full py-2 rounded-xl
                    bg-white/15 backdrop-blur-md
                    border border-white/20
                    text-white text-[11px] font-bold
                    group-hover:bg-white/25
                    transition-colors
                  ">
                    <Icon name="play" size={13} />
                    Xem ngay
                  </div>
                </div>
              </button>

              {/* 2 ẢNH PHỤ - KHÔNG CÒN SRCSET */}
              {sideMovies.map((movie) => (
                <button
                  key={movie.id}
                  type="button"
                  onClick={() => setSelectedMovie(movie)}
                  className="
                    relative min-w-0
                    overflow-hidden
                    rounded-2xl
                    bg-[#101a2b]
                    border border-white/[0.06]
                    text-left group
                  "
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#0c1422]">
                    <SafePoster
                      poster={movie.poster}
                      title={movie.title}
                      width={480}
                      loading="lazy"
                      quality={85}
                      className="absolute inset-0 w-full h-full"
                      imageClassName="
                        object-contain
                        transition-transform duration-500
                        group-hover:scale-105
                      "
                    />

                    <div className="
                      absolute inset-0
                      bg-gradient-to-t from-black/80 via-transparent to-transparent
                      pointer-events-none
                    " />

                    <div className="
                      absolute bottom-0 inset-x-0
                      p-2
                    ">
                      <h3 className="
                        text-[10px] font-bold
                        text-white leading-tight
                        line-clamp-2
                      ">
                        {movie.title}
                      </h3>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* =====================================================
            PHIM MỚI CẬP NHẬT - MOBILE
        ===================================================== */}

        {!showSaved && !search && newest.length > 0 && (
          <section className="mt-6 mb-6 anim-fadeInUp d-3 md:hidden">

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="
                  w-7 h-7 rounded-lg
                  bg-sky-500/10
                  flex items-center justify-center
                  text-sky-400
                ">
                  <Icon name="clock" size={15} />
                </span>

                <h2 className="text-sm font-bold text-slate-100">
                  Mới cập nhật
                </h2>
              </div>

              <span className="text-[10px] text-slate-500">
                {newest.length} phim
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {newest.slice(0, 4).map((movie) => (
                <MobileMovieCard
                  key={`new-${movie.id}`}
                  movie={movie}
                  onClick={setSelectedMovie}
                />
              ))}
            </div>
          </section>
        )}

        {/* =====================================================
            GRID TẤT CẢ PHIM
            MOBILE: 2 CỘT
            PC: GIỮ NGUYÊN MOVIECARD
        ===================================================== */}

        {filtered.length > 0 && (
          <section className="mt-6 anim-fadeInUp d-5 md:mt-0">

            {/* TIÊU ĐỀ PC */}
            <div className="hidden md:flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-200">
                {search.trim()
                  ? `Kết quả cho "${search}" (${filtered.length})`
                  : showSaved
                    ? `Đã lưu (${savedMovies.length})`
                    : filter === 'Tất cả'
                      ? 'Phim mới cập nhật'
                      : `Thể loại: ${filter}`}
              </h2>

              <span className="text-[11px] text-slate-500">
                {filtered.length} phim
              </span>
            </div>

            {/* TIÊU ĐỀ MOBILE */}
            <div className="md:hidden flex items-center justify-between mb-3">

              <div>
                <h2 className="text-[15px] font-extrabold text-slate-100">
                  {search.trim()
                    ? 'Kết quả tìm kiếm'
                    : showSaved
                      ? 'Phim đã lưu'
                      : filter === 'Tất cả'
                        ? 'Tất cả phim'
                        : filter}
                </h2>

                <p className="text-[10px] text-slate-500 mt-1">
                  {filtered.length} phim được tìm thấy
                </p>
              </div>

              <div className="
                px-2.5 py-1.5 rounded-lg
                bg-[#151f31]
                border border-white/[0.05]
                text-[10px] text-slate-400
              ">
                2 cột
              </div>
            </div>

            {/* MOBILE GRID - CARD RIÊNG */}
            <div className="
              md:hidden
              grid grid-cols-2
              gap-x-3 gap-y-4
            ">
              {visibleFiltered.map((movie) => (
                <MobileMovieCard
                  key={`mobile-${movie.id}`}
                  movie={movie}
                  onClick={setSelectedMovie}
                />
              ))}
            </div>

            {/* PC GRID - GIỮ NGUYÊN */}
            <div className="
              hidden md:grid
              grid-cols-3 lg:grid-cols-4
              gap-3
            ">
              {visibleFiltered.map((movie, index) => (
                <MovieCard
                  key={`desktop-${movie.id}`}
                  movie={movie}
                  index={index}
                  priority={index < 4}
                  onClick={setSelectedMovie}
                />
              ))}
            </div>

            {/* TẢI THÊM */}
            {hasMoreMovies && (
              <div
                ref={movieListSentinelRef}
                className="
                  h-14 flex items-center justify-center
                  text-[11px] text-slate-500
                "
                aria-live="polite"
              >
                <span className="flex items-center gap-2">
                  <span className="
                    w-4 h-4 rounded-full
                    border-2 border-slate-600
                    border-t-orange-400
                    animate-spin
                  " />
                  Đang tải thêm phim...
                </span>
              </div>
            )}

            {!hasMoreMovies && totalMovieCount > 30 && (
              <p className="
                text-center text-[10px]
                text-slate-600 mt-6
              ">
                Đã hiển thị {visibleMovieCount}/{totalMovieCount} phim
              </p>
            )}
          </section>
        )}

        {/* =====================================================
            KHÔNG CÓ KẾT QUẢ
        ===================================================== */}

        {filtered.length === 0 && (
          <div className="
            flex flex-col items-center justify-center
            text-center py-20
            anim-fadeInUp
          ">
            <div className="
              w-20 h-20 rounded-3xl
              bg-[#151f31]
              border border-white/[0.05]
              flex items-center justify-center
              text-slate-600 mb-5
            ">
              <Icon
                name={search.trim() ? 'search' : 'film'}
                size={34}
              />
            </div>

            <h3 className="text-sm font-bold text-slate-300 mb-2">
              {search.trim()
                ? 'Không tìm thấy phim'
                : showSaved
                  ? 'Chưa có phim đã lưu'
                  : 'Chưa có phim nào'}
            </h3>

            <p className="
              max-w-[260px]
              text-[11px] leading-relaxed
              text-slate-500
            ">
              {search.trim()
                ? `Không có phim nào khớp với "${search}". Hãy thử từ khóa khác.`
                : showSaved
                  ? 'Nhấn biểu tượng trái tim trên poster để lưu phim yêu thích.'
                  : 'Danh sách phim hiện đang trống.'}
            </p>

            {(search || showSaved || filter !== 'Tất cả') && (
              <button
                onClick={() => {
                  setSearch('');
                  setShowSaved(false);
                  setFilter('Tất cả');
                }}
                className="
                  mt-5 px-5 py-2.5
                  rounded-xl
                  bg-gradient-to-r from-rose-500 to-orange-500
                  text-white text-xs font-bold
                  shadow-lg shadow-orange-500/10
                  active:scale-95 transition
                "
              >
                Xem tất cả phim
              </button>
            )}
          </div>
        )}

      </main>

      {/* =====================================================
          MODAL CHI TIẾT PHIM
      ===================================================== */}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}

    </div>
  );
}
