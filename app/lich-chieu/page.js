
'use client';

import { useState, useEffect, useMemo } from 'react';
import MovieModal from '@/components/MovieModal';
import { getImageKitSrcSet, getImageKitUrl } from '@/lib/imageOptimization';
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

function ChevronRightIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

// ======================================================
// DATE HELPERS
// ======================================================

// Lấy giờ từ DB theo giờ Việt Nam.
// Không tự chuyển đổi timezone.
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

// Tính ngày tương ứng với nhãn lịch.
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
      const daysUntil =
        (targetDay - today.getDay() + 7) % 7;

      targetDate.setDate(
        today.getDate() + (daysUntil || 7)
      );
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
    <div className="px-4 py-8 max-w-6xl mx-auto">
      <div className="h-20 bg-[#151d2e] rounded-2xl animate-pulse mb-4" />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-[16/9] rounded-xl bg-[#151d2e] animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}

// ======================================================
// EMPTY STATE
// ======================================================

function EmptySchedule() {
  return (
    <div className="text-center py-16 anim-fadeInUp">
      <div className="flex justify-center mb-3 text-slate-600">
        <CalendarIcon className="w-12 h-12 opacity-40" />
      </div>

      <p className="text-sm text-slate-500">
        Chưa có lịch chiếu. Vào /admin để thêm.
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

  const days = useMemo(
    () => Object.keys(grouped),
    [grouped]
  );

  const movieById = useMemo(() => {
    return new Map(
      movies.map((movie) => [movie.id, movie])
    );
  }, [movies]);

  // ----------------------------------------------------
  // PRELOAD MOVIE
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
  // LOADING
  // ----------------------------------------------------

  if (loading) {
    return <ScheduleSkeleton />;
  }

  // ----------------------------------------------------
  // RENDER
  // ----------------------------------------------------

  return (
    <div className="px-4 py-4 md:px-6 md:py-6 max-w-6xl mx-auto">

      {/* HEADER */}

      <div className="mb-5 anim-fadeInUp d-1">
        <div className="flex items-center gap-2 mb-1">
          <CalendarIcon className="w-6 h-6 text-rose-400" />

          <h1 className="text-2xl font-black text-white">
            Lịch Chiếu Phim
          </h1>

          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-bold border border-amber-500/30">
            {schedule.length} Lịch
          </span>
        </div>

        <p className="text-xs text-slate-500">
          Theo dõi lộ trình các phần mới & bộ phim sắp lên sóng trên website
        </p>
      </div>

      {/* EMPTY */}

      {schedule.length === 0 && <EmptySchedule />}

      {/* DAY SELECTOR */}

      {days.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-5 anim-fadeInUp d-2">

          {/* ALL */}

          <button
            type="button"
            onClick={() => setActiveDay('Tất cả')}
            aria-pressed={activeDay === 'Tất cả'}
            className={`px-4 py-2.5 rounded-2xl whitespace-nowrap text-center shrink-0 transition-all border ${
              activeDay === 'Tất cả'
                ? 'bg-white text-slate-900 font-bold shadow-lg scale-105 border-white'
                : 'bg-slate-900 text-slate-300 border-slate-700/50 hover:text-white'
            }`}
          >
            <div className="text-xs font-bold">
              Tất Cả Phim ({schedule.length})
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
                className={`px-4 py-2.5 rounded-2xl whitespace-nowrap text-center shrink-0 transition-all border ${
                  active
                    ? 'bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-lg scale-105 border-orange-400'
                    : 'bg-slate-900 text-slate-300 border-slate-700/50 hover:text-white'
                }`}
              >
                <div className="text-[10px] font-bold opacity-90 flex items-center gap-1 justify-center">
                  {isToday && (
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  )}

                  {isTomorrow && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  )}

                  {day}
                </div>

                <div className="text-xs font-bold mt-0.5">
                  {getDateFromDay(day)}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* SCHEDULE CONTENT */}

      {items.length > 0 && (
        <div className="anim-fadeInUp d-3">

          {/* SECTION HEADER */}

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">
                {activeDay === 'Tất cả'
                  ? 'Tất cả phim'
                  : activeDay}
              </h2>

              {activeDay !== 'Tất cả' && (
                <span className="text-xs text-slate-500">
                  {getDateFromDay(activeDay)} · {items.length} phim
                </span>
              )}
            </div>

            {activeDay === 'Tất cả' && (
              <span className="text-[10px] text-slate-500">
                {items.length} phim
              </span>
            )}
          </div>

          {/* MOVIE GRID

              TẤT CẢ:
              Một cột duy nhất trên PC và mobile.

              NGÀY RIÊNG:
              Giữ nguyên lưới cũ:
              Mobile 2 cột, tablet 3 cột, PC 4 cột.
          */}

          <div
            className={
              activeDay === 'Tất cả'
                ? 'grid grid-cols-1 gap-4 max-w-[640px] mx-auto'
                : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'
            }
          >
            {visibleScheduleItems.map((item, i) => {
              const movieData = movieById.get(item.movie_id);
              const isAvailable = !!item.movie_id;
              const showAtInfo = parseShowAt(item.show_at);

              const isFuture =
                showAtInfo &&
                showAtInfo.date.getTime() > new Date().getTime();

              return (
                <div
                  key={`${item.id}-${i}`}
                  onClick={() => handleOpenMovie(item)}
                  onMouseEnter={() => preloadMovie(item.movie_id)}
                  onTouchStart={() => preloadMovie(item.movie_id)}
                  className={`block anim-fadeInUp group min-w-0 ${
                    isAvailable ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  style={{ animationDelay: `${i * 0.04}s` }}
                >

                  {/* POSTER */}

                  <div className="relative aspect-[16/9] rounded-xl overflow-hidden bg-[#151d2e] border border-slate-800/60">

                    {item.poster ? (
                      <img
                        src={getImageKitUrl(item.poster, 640, 80)}
                        srcSet={getImageKitSrcSet(
                          item.poster,
                          [320, 480, 640, 960],
                          80
                        )}
                        sizes={
                          activeDay === 'Tất cả'
                            ? '(max-width: 768px) 100vw, 640px'
                            : '(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw'
                        }
                        alt={item.title || 'Poster phim'}
                        width="640"
                        height="360"
                        loading={i < 4 ? 'eager' : 'lazy'}
                        fetchPriority={i === 0 ? 'high' : 'auto'}
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-600">
                        <FilmIcon className="w-10 h-10" />
                      </div>
                    )}

                    {/* GRADIENT */}

                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

                    {/* SEASON */}

                    {item.season && (
                      <div className="absolute top-2 left-2 max-w-[45%] truncate px-2 py-0.5 rounded-md bg-black/70 backdrop-blur text-[10px] font-bold text-amber-300 border border-amber-400/30">
                        {item.season}
                      </div>
                    )}

                    {/* DAY LABEL */}

                    {activeDay === 'Tất cả' && (
                      <div className="absolute top-2 right-2 max-w-[50%] truncate px-2 py-0.5 rounded-md bg-black/70 text-white text-[9px] font-bold shadow-lg">
                        {item.day} · {getDateFromDay(item.day)}
                      </div>
                    )}

                    {/* FUTURE TIME */}

                    {isFuture && showAtInfo && (
                      <div className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-amber-500/90 backdrop-blur text-[9px] font-bold text-white flex items-center gap-1 max-w-[55%]">
                        <ClockIcon className="w-3 h-3 shrink-0" />

                        <span className="truncate">
                          {showAtInfo.hour}:{showAtInfo.minute}{' '}
                          {showAtInfo.day}/{showAtInfo.month}
                        </span>
                      </div>
                    )}

                    {/* STATUS */}

                    {item.status && (
                      <div className="absolute bottom-2 left-2 max-w-[42%] flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                        <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-emerald-400 animate-pulse" />

                        <span className="truncate">
                          {item.status}
                        </span>
                      </div>
                    )}

                    {/* HOVER INDICATOR */}

                    {isAvailable && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/10 group-hover:opacity-100 pointer-events-none">
                        <div className="w-10 h-10 rounded-full border border-white/20 bg-black/65 text-white flex items-center justify-center backdrop-blur-md">
                          <ChevronRightIcon className="w-5 h-5" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* MOVIE INFORMATION */}

                  <div className="mt-2 min-w-0">
                    <h3
                      title={item.title || ''}
                      className="text-[12px] font-bold text-white leading-tight group-hover:text-rose-300 transition-colors line-clamp-2"
                    >
                      {item.title || 'Chưa có tên phim'}
                    </h3>

                    {movieData?.title_goc && (
                      <p
                        title={movieData.title_goc}
                        className="text-[9px] text-slate-500 line-clamp-1 mt-0.5"
                      >
                        {movieData.title_goc}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* INFINITE SCROLL */}

          {hasMoreScheduleItems && (
            <div
              ref={scheduleSentinelRef}
              className="h-12 flex items-center justify-center text-[11px] text-slate-500"
              aria-live="polite"
            >
              Đang tải thêm lịch chiếu…
            </div>
          )}

          {!hasMoreScheduleItems && totalScheduleCount > 30 && (
            <p className="text-center text-[10px] text-slate-600 mt-5">
              Đã hiển thị {visibleScheduleCount}/{totalScheduleCount} lịch chiếu
            </p>
          )}
        </div>
      )}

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
