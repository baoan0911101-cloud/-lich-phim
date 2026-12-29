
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
      className={className}>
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
      className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </svg>
  );
}

function FilmIcon({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
    </svg>
  );
}

function ArrowRightIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function DotIcon({ className = 'w-2 h-2' }) {
  return <span className={`rounded-full ${className}`} />;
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

    return {
      hour,
      minute,
      day,
      month,
      year,
      date,
    };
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
    // Ngày hiện tại.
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
      const diff = (targetDay - today.getDay() + 7) % 7;
      targetDate.setDate(today.getDate() + (diff || 7));
    }
  }

  return `${String(targetDate.getDate()).padStart(2, '0')}/${String(
    targetDate.getMonth() + 1
  ).padStart(2, '0')}`;
};

// ======================================================
// SKELETON
// ======================================================

function ScheduleSkeleton() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-6 md:px-6">
      <div className="h-20 rounded-2xl bg-slate-800/60 animate-pulse mb-6" />

      <div className="flex gap-2 overflow-hidden mb-6">
        {[1, 2, 3, 4, 5].map((n) => (
          <div key={n} className="w-20 h-16 shrink-0 rounded-xl bg-slate-800/60 animate-pulse" />
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex gap-3 sm:block animate-pulse">
            <div className="w-28 aspect-video shrink-0 rounded-xl bg-slate-800/60 sm:w-full" />
            <div className="flex-1 sm:mt-3">
              <div className="h-4 bg-slate-800 rounded w-4/5 mb-3" />
              <div className="h-3 bg-slate-800 rounded w-2/5" />
            </div>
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
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 py-16 px-5 text-center">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-400">
        <CalendarIcon className="w-7 h-7" />
      </div>

      <h2 className="text-base font-bold text-white">
        {error ? 'Không thể tải lịch chiếu' : 'Chưa có lịch chiếu'}
      </h2>

      <p className="text-sm text-slate-500 mt-2">
        {error
          ? 'Vui lòng tải lại trang để thử lại.'
          : 'Các bộ phim mới sẽ được cập nhật tại đây.'}
      </p>
    </div>
  );
}

// ======================================================
// MOVIE SCHEDULE CARD
// Mobile: Horizontal card
// Desktop: Poster grid
// ======================================================

function ScheduleMovieCard({
  item,
  movieData,
  activeDay,
  index,
  onOpen,
  onPreload,
}) {
  const showAtInfo = parseShowAt(item.show_at);
  const isFuture =
    showAtInfo && showAtInfo.date.getTime() > Date.now();

  const isToday = String(item.day || '').toUpperCase() === 'HÔM NAY';

  return (
    <button
      type="button"
      disabled={!item.movie_id}
      onClick={() => onOpen(item)}
      onMouseEnter={() => onPreload(item.movie_id)}
      onTouchStart={() => onPreload(item.movie_id)}
      className={`
        group w-full min-w-0 text-left
        flex gap-3 items-center
        rounded-xl border border-slate-800/80
        bg-slate-900/50 p-2
        transition-all duration-200
        hover:border-slate-700 hover:bg-slate-900
        active:scale-[0.99]
        sm:block sm:rounded-xl sm:border-0
        sm:bg-transparent sm:p-0
        sm:hover:bg-transparent sm:hover:border-transparent
        sm:active:scale-100
        ${item.movie_id ? 'cursor-pointer' : 'cursor-default'}
      `}
      style={{ animationDelay: `${index * 0.035}s` }}
    >

      {/* POSTER */}

      <div className="
        relative aspect-video w-[116px] shrink-0
        overflow-hidden rounded-lg border border-slate-800
        bg-slate-900
        sm:w-full sm:rounded-xl
        sm:transition-all sm:duration-300
        sm:group-hover:border-slate-600
      ">
        {item.poster ? (
          <img
            src={getImageKitUrl(item.poster, 640, 80)}
            srcSet={getImageKitSrcSet(
              item.poster,
              [320, 480, 640, 960],
              80
            )}
            sizes="(max-width: 640px) 116px, (max-width: 1280px) 33vw, 25vw"
            alt={item.title || 'Poster phim'}
            width="640"
            height="360"
            loading={index < 4 ? 'eager' : 'lazy'}
            fetchPriority={index === 0 ? 'high' : 'auto'}
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 sm:group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <FilmIcon className="w-8 h-8" />
          </div>
        )}

        {/* DESKTOP POSTER LABELS */}

        {item.season && (
          <span className="hidden sm:block absolute top-2 left-2 max-w-[65%] truncate rounded-md bg-black/70 border border-white/10 px-2 py-1 text-[9px] text-white font-semibold backdrop-blur-md">
            {item.season}
          </span>
        )}

        {activeDay === 'Tất cả' && (
          <span
            className={`
              hidden sm:flex absolute top-2 right-2
              max-w-[65%] truncate rounded-md
              border border-white/10 bg-black/70
              px-2 py-1 text-[9px] font-semibold text-white
              backdrop-blur-md items-center gap-1
              ${isToday ? 'text-rose-300' : ''}
            `}
          >
            {item.day} · {getDateFromDay(item.day)}
          </span>
        )}

        {/* MOBILE PLAY INDICATOR */}

        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors sm:hidden">
          {item.movie_id && (
            <div className="w-7 h-7 rounded-full flex items-center justify-center bg-black/50 text-white border border-white/20">
              <ArrowRightIcon className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>

      {/* MOBILE + DESKTOP INFORMATION */}

      <div className="flex-1 min-w-0 sm:mt-3 sm:px-0.5">

        {/* META TOP */}

        <div className="flex items-center gap-1.5 min-w-0 mb-1.5">

          {activeDay === 'Tất cả' && (
            <span className={`
              shrink-0 rounded px-1.5 py-0.5
              text-[9px] font-semibold
              ${isToday
                ? 'bg-rose-500/10 text-rose-400'
                : 'bg-slate-800 text-slate-400'}
            `}>
              {item.day}
            </span>
          )}

          {item.season && (
            <span className="truncate text-[9px] text-slate-500 font-medium">
              {item.season}
            </span>
          )}
        </div>

        {/* TITLE */}

        <h3
          title={item.title || ''}
          className="
            w-full min-w-0 overflow-hidden
            text-[12px] font-semibold text-slate-200
            leading-[1.5]
            line-clamp-2
            transition-colors
            group-hover:text-rose-300
            sm:text-[13px] sm:min-h-[39px]
          "
          style={{
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: 2,
            overflow: 'hidden',
          }}
        >
          {item.title || 'Chưa có tên phim'}
        </h3>

        {/* ORIGINAL TITLE */}

        {movieData?.title_goc && (
          <p
            title={movieData.title_goc}
            className="truncate text-[9px] text-slate-500 mt-1 sm:text-[10px]"
          >
            {movieData.title_goc}
          </p>
        )}

        {/* STATUS + TIME */}

        {(item.status || (isFuture && showAtInfo)) && (
          <div className="mt-2 flex min-w-0 items-center justify-between gap-1.5 sm:mt-2.5">

            {item.status ? (
              <span className="flex min-w-0 items-center gap-1.5 text-[9px] font-medium text-emerald-400">
                <DotIcon className="w-1.5 h-1.5 shrink-0 bg-emerald-400" />
                <span className="truncate">{item.status}</span>
              </span>
            ) : (
              <span />
            )}

            {isFuture && showAtInfo && (
              <span className="
                inline-flex shrink-0 items-center gap-1
                rounded-md border border-amber-500/20
                bg-amber-500/[0.08]
                px-1.5 py-1
                text-[9px] font-semibold text-amber-300
              ">
                <ClockIcon className="w-3 h-3" />
                {showAtInfo.hour}:{showAtInfo.minute}
                <span className="text-amber-300/60">
                  {showAtInfo.day}/{showAtInfo.month}
                </span>
              </span>
            )}
          </div>
        )}

        {/* DESKTOP VIEW ACTION */}

        <div className="hidden sm:flex items-center justify-between mt-2 pt-2 border-t border-slate-800/70 text-[10px] text-slate-500">
          <span>Thông tin phim</span>
          <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1 group-hover:text-rose-400" />
        </div>
      </div>
    </button>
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
  // FETCH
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
  // GROUP DATA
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

  const items = useMemo(() => {
    if (activeDay === 'Tất cả') return schedule;
    return grouped[activeDay]?.items || [];
  }, [activeDay, schedule, grouped]);

  // ----------------------------------------------------
  // PRELOAD
  // ----------------------------------------------------

  const preloadMovie = (movieId) => {
    if (!movieId || movieCache[movieId]) return;

    fetch(`/api/movies/${movieId}`)
      .then((res) => {
        if (!res.ok) throw new Error('Không thể tải phim');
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
  // OPEN MOVIE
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
        setSelectedMovie((prev) =>
          prev?.schedule_id === item.id
            ? { ...prev, _loading: false }
            : prev
        );
        return;
      }

      const data = await res.json();
      const fullMovie = data.movie;

      if (!fullMovie) {
        setSelectedMovie((prev) =>
          prev?.schedule_id === item.id
            ? { ...prev, _loading: false }
            : prev
        );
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

      setSelectedMovie((prev) =>
        prev?.schedule_id === item.id
          ? { ...prev, _loading: false }
          : prev
      );
    }
  };

  // ----------------------------------------------------
  // INCREMENTAL LIST
  // ----------------------------------------------------

  const {
    visibleItems: visibleScheduleItems,
    sentinelRef: scheduleSentinelRef,
    hasMore: hasMoreScheduleItems,
    visibleCount: visibleScheduleCount,
    totalCount: totalScheduleCount,
  } = useIncrementalList(items, activeDay);

  // ----------------------------------------------------
  // LOADING
  // ----------------------------------------------------

  if (loading) {
    return <ScheduleSkeleton />;
  }

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <main className="max-w-6xl mx-auto px-4 py-5 md:px-6 md:py-8">

      {/* HEADER */}

      <header className="mb-6">

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">

            <div className="w-11 h-11 shrink-0 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <CalendarIcon className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Lịch chiếu phim
              </h1>

              <p className="text-[11px] md:text-sm text-slate-500 mt-1">
                Cập nhật những bộ phim mới nhất
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2">
            <DotIcon className="w-1.5 h-1.5 bg-emerald-400" />
            <span className="text-[10px] text-slate-400 font-medium">
              {schedule.length} lịch
            </span>
          </div>
        </div>

        <div className="mt-5 h-px bg-gradient-to-r from-rose-500/40 via-slate-800 to-transparent" />
      </header>

      {/* EMPTY STATE */}

      {schedule.length === 0 && (
        <EmptySchedule error={error} />
      )}

      {/* DAY SELECTOR */}

      {days.length > 0 && (
        <section className="mb-7">

          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-200">
                Lịch phát sóng
              </h2>
              <p className="text-[10px] text-slate-500 mt-1">
                Chọn ngày muốn theo dõi
              </p>
            </div>

            <span className="text-[10px] text-slate-500">
              {days.length} ngày
            </span>
          </div>

          <div className="no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 flex gap-2 overflow-x-auto pb-2">

            {/* ALL */}

            <button
              type="button"
              onClick={() => setActiveDay('Tất cả')}
              aria-pressed={activeDay === 'Tất cả'}
              className={`
                shrink-0 min-w-[82px] rounded-xl border p-3
                text-center transition-all duration-200
                ${activeDay === 'Tất cả'
                  ? 'border-rose-500/40 bg-rose-500/10 text-white'
                  : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:bg-slate-800'}
              `}
            >
              <CalendarIcon className={`w-4 h-4 mx-auto mb-1.5 ${
                activeDay === 'Tất cả' ? 'text-rose-400' : 'text-slate-500'
              }`} />

              <div className="text-[11px] font-bold">
                Tất cả
              </div>

              <div className="text-[9px] mt-1 text-slate-500">
                {schedule.length} phim
              </div>
            </button>

            {/* DAYS */}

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
                  className={`
                    relative shrink-0 min-w-[77px]
                    rounded-xl border p-3 text-center
                    transition-all duration-200
                    ${active
                      ? 'border-rose-500/40 bg-rose-500/10 text-white'
                      : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:bg-slate-800'}
                  `}
                >
                  <div className={`text-[10px] font-semibold ${
                    active ? 'text-rose-300' : 'text-slate-400'
                  }`}>
                    {day}
                  </div>

                  <div className={`mt-1.5 text-base font-bold tracking-tight ${
                    active ? 'text-white' : 'text-slate-200'
                  }`}>
                    {getDateFromDay(day)}
                  </div>

                  {isToday && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-400" />
                  )}

                  {isTomorrow && (
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* SCHEDULE */}

      {items.length > 0 && (
        <section>

          {/* SECTION HEADER */}

          <div className="flex items-end justify-between gap-3 mb-4">
            <div>
              <h2 className="text-sm md:text-base font-bold text-white">
                {activeDay === 'Tất cả'
                  ? 'Tất cả phim'
                  : activeDay}
              </h2>

              <p className="text-[10px] text-slate-500 mt-1">
                {activeDay !== 'Tất cả' && (
                  <span>{getDateFromDay(activeDay)} · </span>
                )}
                {items.length} bộ phim
              </p>
            </div>

            <span className="text-[10px] text-slate-500">
              {activeDay === 'Tất cả' ? 'Tất cả ngày chiếu' : 'Lịch trong ngày'}
            </span>
          </div>

          {/* MOVIE GRID / MOBILE LIST */}

          <div className="
            grid grid-cols-1 gap-2.5
            sm:grid-cols-3 sm:gap-x-4 sm:gap-y-7
            lg:grid-cols-4
          ">
            {visibleScheduleItems.map((item, i) => (
              <ScheduleMovieCard
                key={`${item.id}-${i}`}
                item={item}
                index={i}
                movieData={movieById.get(item.movie_id)}
                activeDay={activeDay}
                onOpen={handleOpenMovie}
                onPreload={preloadMovie}
              />
            ))}
          </div>

          {/* INFINITE SCROLL */}

          {hasMoreScheduleItems && (
            <div
              ref={scheduleSentinelRef}
              className="h-14 flex items-center justify-center gap-2 text-[11px] text-slate-500"
              aria-live="polite"
            >
              <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-700 border-t-rose-400 animate-spin" />
              Đang tải thêm lịch chiếu...
            </div>
          )}

          {!hasMoreScheduleItems && totalScheduleCount > 30 && (
            <p className="text-center text-[10px] text-slate-600 mt-7">
              Đã hiển thị {visibleScheduleCount}/{totalScheduleCount} lịch chiếu
            </p>
          )}
        </section>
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
