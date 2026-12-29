
'use client';

import { useState, useEffect, useMemo } from 'react';
import MovieModal from '@/components/MovieModal';
import {
  getImageKitSrcSet,
  getImageKitUrl,
} from '@/lib/imageOptimization';
import { useIncrementalList } from '@/lib/useIncrementalList';

// ======================================================
// SVG ICONS
// ======================================================

function CalendarIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2.5" />
      <path d="M16 3v4M8 3v4M3 10h18" />
      <path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
    </svg>
  );
}

function ClockIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

function FilmIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
    </svg>
  );
}

function ChevronRightIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function SparkleIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true">
      <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" />
      <path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" />
    </svg>
  );
}

// ======================================================
// DATE HELPERS
// ======================================================

const parseShowAt = (showAt) => {
  if (!showAt) return null;

  const dateStr = String(showAt).trim();

  const match = dateStr.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/
  );

  if (match) {
    const [, year, month, day, hour, minute] = match;

    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute)
    );

    if (Number.isNaN(date.getTime())) return null;

    return { hour, minute, day, month, year, date };
  }

  const d = new Date(dateStr);

  if (Number.isNaN(d.getTime())) return null;

  return {
    hour: String(d.getHours()).padStart(2, '0'),
    minute: String(d.getMinutes()).padStart(2, '0'),
    day: String(d.getDate()).padStart(2, '0'),
    month: String(d.getMonth() + 1).padStart(2, '0'),
    year: String(d.getFullYear()),
    date: d,
  };
};

const getDateFromDay = (day) => {
  const today = new Date();
  const targetDate = new Date(today);
  const dayUpper = String(day || '').toUpperCase();

  if (dayUpper === 'HÔM NAY') {
    // Giữ nguyên ngày hiện tại.
  } else if (dayUpper === 'NGÀY MAI') {
    targetDate.setDate(today.getDate() + 1);
  } else {
    const weekdays = {
      'THỨ 2': 1,
      'THỨ 3': 2,
      'THỨ 4': 3,
      'THỨ 5': 4,
      'THỨ 6': 5,
      'THỨ 7': 6,
      'CHỦ NHẬT': 0,
    };

    const targetDay = weekdays[dayUpper];

    if (targetDay !== undefined) {
      const currentDay = today.getDay();
      const daysUntil = (targetDay - currentDay + 7) % 7;
      targetDate.setDate(today.getDate() + (daysUntil || 7));
    }
  }

  const d = String(targetDate.getDate()).padStart(2, '0');
  const m = String(targetDate.getMonth() + 1).padStart(2, '0');

  return `${d}/${m}`;
};

// ======================================================
// SKELETON
// ======================================================

function ScheduleSkeleton() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">
      <div className="mb-7 flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-slate-800/80 animate-pulse" />
        <div className="flex-1">
          <div className="mb-2 h-5 w-40 rounded bg-slate-800 animate-pulse" />
          <div className="h-3 w-64 max-w-full rounded bg-slate-800/70 animate-pulse" />
        </div>
      </div>

      <div className="mb-6 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 w-24 shrink-0 rounded-xl bg-slate-800/70 animate-pulse" />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 md:gap-x-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-video rounded-xl bg-slate-800/80" />
            <div className="mt-3 h-3 w-4/5 rounded bg-slate-800" />
            <div className="mt-2 h-2.5 w-2/5 rounded bg-slate-800/70" />
          </div>
        ))}
      </div>
    </main>
  );
}

// ======================================================
// EMPTY STATE
// ======================================================

function EmptySchedule({ error }) {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 px-5 py-16 text-center">
      <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700/70 bg-slate-800/60 text-slate-400">
        <CalendarIcon className="h-8 w-8" />
      </div>

      <h2 className="text-base font-semibold text-slate-200">
        {error ? 'Không thể tải lịch chiếu' : 'Chưa có lịch chiếu'}
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {error
          ? 'Đã xảy ra lỗi khi tải dữ liệu. Vui lòng tải lại trang để thử lại.'
          : 'Hiện tại chưa có lịch phát sóng nào. Những bộ phim mới sẽ được cập nhật tại đây.'}
      </p>
    </div>
  );
}

// ======================================================
// MAIN PAGE
// ======================================================

export default function LichChieuPage() {
  const [schedule, setSchedule] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [activeDay, setActiveDay] = useState('Tất cả');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieCache, setMovieCache] = useState({});

  // ----------------------------------------------------
  // FETCH DATA
  // ----------------------------------------------------

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        const [scheduleRes, moviesRes] = await Promise.all([
          fetch('/api/schedule'),
          fetch('/api/movies'),
        ]);

        if (!scheduleRes.ok || !moviesRes.ok) {
          throw new Error('Không thể tải dữ liệu');
        }

        const [scheduleData, moviesData] = await Promise.all([
          scheduleRes.json(),
          moviesRes.json(),
        ]);

        if (!mounted) return;

        setSchedule(
          Array.isArray(scheduleData.schedule)
            ? scheduleData.schedule
            : []
        );

        setMovies(
          Array.isArray(moviesData.movies)
            ? moviesData.movies
            : []
        );
      } catch (err) {
        console.error('Lỗi tải lịch chiếu:', err);

        if (mounted) setError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  // ----------------------------------------------------
  // GROUP SCHEDULE
  // ----------------------------------------------------

  const grouped = useMemo(() => {
    return schedule.reduce((acc, item) => {
      if (!acc[item.day]) {
        acc[item.day] = {
          day: item.day,
          items: [],
        };
      }

      acc[item.day].items.push(item);
      return acc;
    }, {});
  }, [schedule]);

  const days = useMemo(() => Object.keys(grouped), [grouped]);

  const movieById = useMemo(() => {
    return new Map(movies.map((movie) => [movie.id, movie]));
  }, [movies]);

  // ----------------------------------------------------
  // PRELOAD MOVIE DATA
  // ----------------------------------------------------

  const preloadMovie = (movieId) => {
    if (!movieId || movieCache[movieId]) return;

    fetch(`/api/movies/${movieId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải thông tin phim');
        return res.json();
      })
      .then((data) => {
        if (!data.movie) return;

        setMovieCache((prev) => ({
          ...prev,
          [movieId]: data.movie,
        }));
      })
      .catch(() => {});
  };

  // ----------------------------------------------------
  // OPEN MOVIE MODAL
  // ----------------------------------------------------

  const handleOpenMovie = async (item) => {
    if (!item.movie_id) return;

    const tempData = {
      id: item.movie_id,
      title: item.title,
      poster: item.poster,
      season: item.season,
      show_at: item.show_at || null,
      schedule_id: item.id,
      tags: [],
      custom_links: [],
      seasons: [],
      overview: '',
      _loading: true,
    };

    setSelectedMovie(tempData);

    if (movieCache[item.movie_id]) {
      const cached = movieCache[item.movie_id];

      setSelectedMovie({
        ...cached,
        title: item.title || cached.title,
        poster: item.poster || cached.poster,
        season: item.season || cached.season,
        show_at: item.show_at || cached.show_at || null,
        schedule_id: item.id,
        _loading: false,
      });

      return;
    }

    try {
      const res = await fetch(`/api/movies/${item.movie_id}`);

      if (!res.ok) {
        setSelectedMovie((prev) => {
          if (prev?.schedule_id !== item.id) return prev;
          return { ...prev, _loading: false };
        });
        return;
      }

      const data = await res.json();
      const fullMovie = data.movie;

      if (!fullMovie) {
        setSelectedMovie((prev) => {
          if (prev?.schedule_id !== item.id) return prev;
          return { ...prev, _loading: false };
        });
        return;
      }

      const mergedData = {
        ...fullMovie,
        title: item.title || fullMovie.title,
        poster: item.poster || fullMovie.poster,
        season: item.season || fullMovie.season,
        show_at: item.show_at || fullMovie.show_at || null,
        schedule_id: item.id,
        _loading: false,
      };

      setMovieCache((prev) => ({
        ...prev,
        [item.movie_id]: fullMovie,
      }));

      setSelectedMovie(mergedData);
    } catch (err) {
      console.error('Lỗi mở popup:', err);

      setSelectedMovie((prev) => {
        if (prev?.schedule_id !== item.id) return prev;
        return { ...prev, _loading: false };
      });
    }
  };

  // ----------------------------------------------------
  // FILTER
  // ----------------------------------------------------

  const items = useMemo(() => {
    if (activeDay === 'Tất cả') return schedule;
    return grouped[activeDay]?.items || [];
  }, [activeDay, schedule, grouped]);

  const {
    visibleItems: visibleScheduleItems,
    sentinelRef: scheduleSentinelRef,
    hasMore: hasMoreScheduleItems,
    visibleCount: visibleScheduleCount,
    totalCount: totalScheduleCount,
  } = useIncrementalList(items, activeDay);

  // ----------------------------------------------------
  // GROUP VISIBLE ITEMS BY DAY
  // Chỉ dùng khi chọn "Tất cả"
  // ----------------------------------------------------

  const visibleDaySections = useMemo(() => {
    if (activeDay !== 'Tất cả') return [];

    return days
      .map((day) => ({
        day,
        items: visibleScheduleItems.filter(
          (item) => item.day === day
        ),
        total: grouped[day]?.items.length || 0,
      }))
      .filter((section) => section.items.length > 0);
  }, [activeDay, days, visibleScheduleItems, grouped]);

  // ----------------------------------------------------
  // MOVIE CARD
  // Giữ nguyên giao diện poster cũ
  // ----------------------------------------------------


  const renderMovieCard = (item, i) => {
    const movieData = movieById.get(item.movie_id);
    const isAvailable = !!item.movie_id;
    const showAtInfo = parseShowAt(item.show_at);

    const isFuture =
      showAtInfo &&
      showAtInfo.date.getTime() > Date.now();

    return (
      <button
        key={`${item.id}-${i}`}
        type="button"
        disabled={!isAvailable}
        onClick={() => handleOpenMovie(item)}
        onMouseEnter={() => preloadMovie(item.movie_id)}
        onTouchStart={() => preloadMovie(item.movie_id)}
        className={`
          group block w-full min-w-0 text-left anim-fadeInUp
          rounded-2xl border border-slate-800/80 bg-slate-900/50 p-1.5
          transition-all duration-300 ease-out
          hover:border-slate-700 hover:bg-slate-900/80
          active:scale-[0.985]

          sm:overflow-hidden
          sm:rounded-xl
          sm:border sm:border-slate-800/80
          sm:bg-slate-900/70
          sm:p-0
          sm:shadow-[0_2px_12px_rgba(0,0,0,0.12)]
          sm:hover:-translate-y-1
          sm:hover:border-rose-500/50
          sm:hover:bg-slate-800/90
          sm:hover:shadow-[0_8px_28px_rgba(244,63,94,0.10)]
          sm:active:scale-100

          ${isAvailable ? 'cursor-pointer' : 'cursor-default'}
        `}
        style={{ animationDelay: `${i * 0.04}s` }}
      >
        {/* POSTER */}
        <div
          className="
            relative aspect-video overflow-hidden
            rounded-xl border border-slate-800/80 bg-slate-900
            transition-all duration-300
            group-hover:border-rose-500/40
            sm:rounded-none sm:border-0
          "
        >
          {item.poster ? (
            <img
              src={getImageKitUrl(item.poster, 640, 80)}
              srcSet={getImageKitSrcSet(
                item.poster,
                [320, 480, 640, 960],
                80
              )}
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
              alt={item.title || 'Poster phim'}
              width="640"
              height="360"
              loading={i < 4 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              decoding="async"
              className="
                h-full w-full object-cover
                transition-transform duration-700 ease-out
                group-hover:scale-[1.045]
              "
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-900 text-slate-600">
              <FilmIcon className="h-10 w-10" />
            </div>
          )}

          {/* IMAGE OVERLAY */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

          {/* SEASON */}
          {item.season && (
            <div className="absolute left-2 top-2 max-w-[45%] truncate rounded-md border border-amber-400/30 bg-black/70 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
              {item.season}
            </div>
          )}

          {/* DAY LABEL */}
          {activeDay !== 'Tất cả' && (
            <div className="absolute right-2 top-2 max-w-[46%] truncate rounded-md border border-white/10 bg-black/65 px-1.5 py-1 text-[8px] font-semibold text-white backdrop-blur-md sm:right-2.5 sm:top-2.5 sm:max-w-[65%] sm:px-2 sm:text-[9px]">
              {item.day} · {getDateFromDay(item.day)}
            </div>
          )}

          {/* STATUS ON POSTER - MOBILE */}
          {item.status && (
            <div className="absolute bottom-2.5 left-2.5 flex max-w-[60%] items-center gap-1.5 rounded-md bg-black/60 px-2 py-1 backdrop-blur-sm sm:hidden">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              <span className="truncate text-[9px] font-semibold text-emerald-300">
                {item.status}
              </span>
            </div>
          )}

          {/* RELEASE TIME ON POSTER - MOBILE */}
          {isFuture && showAtInfo && (
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-md border border-amber-400/20 bg-black/70 px-2 py-1 text-[9px] font-semibold text-amber-300 backdrop-blur-sm sm:hidden">
              <ClockIcon className="h-3 w-3" />
              <span>
                {showAtInfo.hour}:{showAtInfo.minute}
              </span>
              <span className="text-amber-300/60">
                {showAtInfo.day}/{showAtInfo.month}
              </span>
            </div>
          )}

          {/* HOVER VIEW INDICATOR - DESKTOP */}
          {isAvailable && (
            <div className="pointer-events-none absolute inset-0 hidden items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/15 group-hover:opacity-100 sm:flex">
              <div className="flex h-10 w-10 translate-y-2 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <ChevronRightIcon className="h-5 w-5" />
              </div>
            </div>
          )}
        </div>

        {/* MOBILE INFORMATION - GIỮ NGUYÊN */}
        {(item.status || (isFuture && showAtInfo)) && (
          <div className="mt-2 flex min-h-[23px] min-w-0 items-center justify-between gap-1.5 px-0.5 sm:hidden">
            {item.status ? (
              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                <span className="truncate text-[9px] font-semibold text-emerald-400">
                  {item.status}
                </span>
              </div>
            ) : (
              <div className="flex-1" />
            )}

            {isFuture && showAtInfo && (
              <div className="flex shrink-0 items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/[0.08] px-1.5 py-1 text-[9px] font-semibold text-amber-300">
                <ClockIcon className="h-3 w-3 shrink-0" />
                <span>
                  {showAtInfo.hour}:{showAtInfo.minute}
                </span>
                <span className="text-amber-300/60">
                  {showAtInfo.day}/{showAtInfo.month}
                </span>
              </div>
            )}
          </div>
        )}

        {/* MOBILE TITLE - GIỮ NGUYÊN */}
        <div className="mt-2.5 min-w-0 px-0.5 sm:hidden">
          <h3
            title={item.title || ''}
            className="block w-full min-w-0 truncate text-[11px] font-semibold leading-5 text-slate-200 transition-colors duration-200"
          >
            {item.title || 'Chưa có tên phim'}
          </h3>

          {movieData?.title_goc && (
            <p
              title={movieData.title_goc}
              className="mt-0.5 truncate text-[9px] font-normal text-slate-500"
            >
              {movieData.title_goc}
            </p>
          )}
        </div>

        {/* DESKTOP INFORMATION PANEL */}
        <div className="hidden min-w-0 sm:block">
          {/* TITLE AREA - LIỀN VỚI POSTER */}
          <div className="bg-slate-800/45 px-3.5 pb-3 pt-3 transition-colors duration-300 group-hover:bg-slate-700/50">
            <h3
              title={item.title || ''}
              className="
                line-clamp-2 min-h-[40px]
                text-[13px] font-semibold leading-[1.55]
                text-slate-200
                transition-colors duration-300
                group-hover:text-rose-300
              "
            >
              {item.title || 'Chưa có tên phim'}
            </h3>

            {movieData?.title_goc ? (
              <p
                title={movieData.title_goc}
                className="mt-1 truncate text-[10px] text-slate-500 transition-colors duration-300 group-hover:text-slate-400"
              >
                {movieData.title_goc}
              </p>
            ) : (
              <div className="h-[15px]" />
            )}
          </div>

          {/* SUBTLE DIVIDER */}
          <div className="mx-3.5 border-t border-slate-700/60 transition-colors duration-300 group-hover:border-rose-500/25" />

          {/* SCHEDULE INFORMATION */}
          <div className="flex min-h-[42px] items-center justify-between gap-2 bg-slate-900/30 px-3.5 py-2.5 transition-colors duration-300 group-hover:bg-slate-800/30">
            {/* STATUS */}
            <div className="flex min-w-0 items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                  isFuture
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
              />

              <span
                className={`truncate text-[10px] font-semibold transition-colors duration-300 ${
                  isFuture
                    ? 'text-amber-300 group-hover:text-amber-200'
                    : 'text-emerald-400 group-hover:text-emerald-300'
                }`}
              >
                {isFuture ? 'Sắp chiếu' : item.status || 'Đã lên lịch'}
              </span>
            </div>

            {/* TIME AND DATE */}
            {showAtInfo && (
              <div className="flex shrink-0 items-center gap-2 text-[10px] font-medium text-slate-400 transition-colors duration-300 group-hover:text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="h-3 w-3 text-slate-500 group-hover:text-rose-300" />
                  {showAtInfo.hour}:{showAtInfo.minute}
                </span>

                <span className="h-3 w-px bg-slate-700/80" />

                <span className="text-slate-500 group-hover:text-slate-300">
                  {showAtInfo.day}/{showAtInfo.month}
                </span>
              </div>
            )}
          </div>
        </div>
      </button>
    );
  };

  // ----------------------------------------------------
  // LOADING
  // ----------------------------------------------------

  if (loading) return <ScheduleSkeleton />;

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6 md:py-8">

      {/* HEADER */}

      <header className="mb-6 border-b border-slate-800/80 pb-5 anim-fadeInUp d-1">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400">
              <CalendarIcon className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white md:text-2xl">
                  Lịch chiếu phim
                </h1>

                <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
                  {schedule.length} lịch
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-500 md:text-sm">
                Theo dõi lịch phát sóng và những bộ phim sắp ra mắt.
              </p>
            </div>
          </div>

          {schedule.length > 0 && (
            <div className="hidden shrink-0 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-medium text-slate-400">
                Đang cập nhật
              </span>
            </div>
          )}
        </div>
      </header>

      {/* EMPTY STATE */}

      {schedule.length === 0 && (
        <div className="anim-fadeInUp">
          <EmptySchedule error={error} />
        </div>
      )}

      {/* DAY FILTER */}

      {days.length > 0 && (
        <section className="mb-6 anim-fadeInUp d-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-[13px] font-semibold text-slate-200">
                Lịch phát sóng
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Chọn ngày để xem các bộ phim
              </p>
            </div>

            <span className="text-[11px] text-slate-500">
              {days.length} ngày
            </span>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:px-0">

            {/* ALL DAYS */}

            <button
              type="button"
              onClick={() => setActiveDay('Tất cả')}
              aria-pressed={activeDay === 'Tất cả'}
              className={`group flex min-h-[58px] shrink-0 items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70 ${
                activeDay === 'Tất cả'
                  ? 'border-rose-500/40 bg-rose-500/10 text-white'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:bg-slate-800/70 hover:text-slate-200'
              }`}
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                activeDay === 'Tất cả'
                  ? 'bg-rose-500/15 text-rose-400'
                  : 'bg-slate-800 text-slate-400'
              }`}>
                <CalendarIcon className="h-4 w-4" />
              </div>

              <div>
                <div className="text-xs font-semibold">Tất cả ngày</div>
                <div className={`mt-0.5 text-[10px] ${
                  activeDay === 'Tất cả'
                    ? 'text-rose-300/80'
                    : 'text-slate-500'
                }`}>
                  {schedule.length} lịch chiếu
                </div>
              </div>
            </button>

            {/* INDIVIDUAL DAYS */}

            {days.map((day) => {
              const active = activeDay === day;
              const isToday = day.toUpperCase().includes('HÔM NAY');
              const isTomorrow = day.toUpperCase().includes('NGÀY MAI');

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setActiveDay(day)}
                  aria-pressed={active}
                  className={`relative flex min-h-[58px] shrink-0 flex-col justify-center rounded-xl border px-4 py-2 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/70 ${
                    active
                      ? 'border-rose-500/40 bg-rose-500/10 text-white'
                      : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:border-slate-700 hover:bg-slate-800/70 hover:text-slate-200'
                  }`}
                >
                  <span className={`text-[11px] font-semibold ${
                    active ? 'text-rose-300' : 'text-slate-300'
                  }`}>
                    {isToday && (
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-rose-400 align-middle" />
                    )}
                    {isTomorrow && (
                      <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-400 align-middle" />
                    )}
                    {day}
                  </span>

                  <span className={`mt-1 text-[10px] font-medium ${
                    active ? 'text-rose-200/70' : 'text-slate-500'
                  }`}>
                    {getDateFromDay(day)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================
          ALL DAYS: MỖI NGÀY MỘT KHU VỰC RIÊNG
      ================================================= */}

      {activeDay === 'Tất cả' && visibleDaySections.length > 0 && (
        <div className="space-y-8 anim-fadeInUp d-3">

          {visibleDaySections.map((section, sectionIndex) => {
            const isToday = section.day.toUpperCase().includes('HÔM NAY');
            const isTomorrow = section.day.toUpperCase().includes('NGÀY MAI');

            return (
              <section
                key={section.day}
                className="min-w-0"
              >
                {/* DAY HEADING */}

                <div className="mb-4 flex items-center gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    isToday
                      ? 'border-rose-500/25 bg-rose-500/10 text-rose-400'
                      : isTomorrow
                        ? 'border-amber-500/25 bg-amber-500/10 text-amber-400'
                        : 'border-slate-700/70 bg-slate-800/70 text-slate-400'
                  }`}>
                    <CalendarIcon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <h2 className="text-sm font-bold text-white">
                        {section.day}
                      </h2>

                      <span className="text-xs text-slate-500">
                        {getDateFromDay(section.day)}
                      </span>

                      {isToday && (
                        <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[9px] font-bold text-rose-400">
                          HÔM NAY
                        </span>
                      )}

                      {isTomorrow && (
                        <span className="rounded-md bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                          NGÀY MAI
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {section.total} phim trong lịch chiếu
                    </p>
                  </div>

                  <span className="shrink-0 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1 text-[10px] font-semibold text-slate-400">
                    {section.total} phim
                  </span>
                </div>

                {/* MOVIES OF THIS DAY */}

                <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-7 md:grid-cols-4">
                  {section.items.map((item, i) =>
                    renderMovieCard(item, i)
                  )}
                </div>

                {/* DAY SEPARATOR */}

                {sectionIndex !== visibleDaySections.length - 1 && (
                  <div className="mt-7 border-b border-slate-800/70" />
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* =================================================
          SINGLE DAY: GIỮ NGUYÊN GIAO DIỆN CŨ
      ================================================= */}

      {activeDay !== 'Tất cả' && items.length > 0 && (
        <section className="anim-fadeInUp d-3">

          <div className="mb-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white">
                  {activeDay}
                </h2>

                <span className="rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                  {getDateFromDay(activeDay)}
                </span>
              </div>

              <p className="mt-1 text-[11px] text-slate-500">
                {items.length} bộ phim trong lịch
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 text-[10px] text-slate-500">
              <SparkleIcon className="h-3.5 w-3.5 text-slate-500" />
              <span>Lịch cập nhật</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-7 md:grid-cols-4">
            {visibleScheduleItems.map((item, i) =>
              renderMovieCard(item, i)
            )}
          </div>
        </section>
      )}

      {/* INFINITE SCROLL */}

      {hasMoreScheduleItems && (
        <div
          ref={scheduleSentinelRef}
          className="flex h-14 items-center justify-center gap-2 text-[11px] text-slate-500"
          aria-live="polite"
        >
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-700 border-t-rose-400" />
          Đang tải thêm lịch chiếu...
        </div>
      )}

      {!hasMoreScheduleItems && totalScheduleCount > 30 && (
        <p className="mt-7 text-center text-[10px] text-slate-600">
          Đã hiển thị {visibleScheduleCount}/{totalScheduleCount} lịch chiếu
        </p>
      )}

      {/* MOVIE MODAL */}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </main>
  );
}
