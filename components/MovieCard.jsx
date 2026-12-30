'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  formatRelativeDate,
  formatFullDate,
  getDateBadgeColor,
} from '@/lib/formatDate';
import { imageKitLoader, isImageKitUrl } from '@/lib/imageOptimization';

function CardIcon({ name, size = 14, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  if (name === 'clock') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3.2 2" />
      </svg>
    );
  }

  if (name === 'calendar') {
    return (
      <svg {...common}>
        <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
        <path d="M8 3v4M16 3v4M3.5 10h17" />
      </svg>
    );
  }

  if (name === 'play') {
    return (
      <svg {...common} fill="currentColor" stroke="none">
        <path d="M8.5 5.8a1 1 0 0 1 1.5-.86l9.1 5.55a1.75 1.75 0 0 1 0 3L10 19.04a1 1 0 0 1-1.5-.86V5.8Z" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M20.8 4.7a5.45 5.45 0 0 0-7.7 0L12 5.8l-1.1-1.1a5.45 5.45 0 0 0-7.7 7.7l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.45 5.45 0 0 0 0-7.7Z" />
    </svg>
  );
}

function readSavedMovies() {
  try {
    const saved = JSON.parse(localStorage.getItem('savedMovies') || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function getInitialLikeCount(movie) {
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
  ];

  for (const value of candidates) {
    if (Array.isArray(value)) return value.length;

    if (value && typeof value === 'object' && value.count !== undefined) {
      const count = Number(value.count);
      if (Number.isFinite(count) && count >= 0) return count;
    }

    if (value !== null && value !== undefined && value !== '') {
      const count = Number(value);
      if (Number.isFinite(count) && count >= 0) return count;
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

export default function MovieCard({
  movie,
  index = 0,
  onClick,
  priority = index === 0,
}) {
  const delay = Math.min(index * 0.05, 0.4);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(() => getInitialLikeCount(movie));
  const [isImgLoaded, setIsImgLoaded] = useState(false);

  useEffect(() => {
    setLiked(readSavedMovies().includes(movie.id));
  }, [movie.id]);

  useEffect(() => {
    const handleChange = () => {
      setLiked(readSavedMovies().includes(movie.id));
    };

    window.addEventListener('savedMoviesChanged', handleChange);
    window.addEventListener('storage', handleChange);

    return () => {
      window.removeEventListener('savedMoviesChanged', handleChange);
      window.removeEventListener('storage', handleChange);
    };
  }, [movie.id]);

  useEffect(() => {
    setLikeCount(getInitialLikeCount(movie));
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

  const toggleLike = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const isUnliking = liked;
    const nextLiked = !liked;
    const nextCount = isUnliking
      ? Math.max(likeCount - 1, 0)
      : likeCount + 1;

    // Cập nhật giao diện ngay, sau đó đồng bộ với API.
    setLiked(nextLiked);
    setLikeCount(nextCount);

    const saved = readSavedMovies();
    const nextSaved = isUnliking
      ? saved.filter((id) => id !== movie.id)
      : [...saved.filter((id) => id !== movie.id), movie.id];

    try {
      localStorage.setItem('savedMovies', JSON.stringify(nextSaved));
      window.dispatchEvent(new Event('savedMoviesChanged'));
    } catch (error) {
      console.error('Không thể cập nhật danh sách phim đã lưu:', error);
    }

    try {
      const response = await fetch('/api/movies/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: movie.id,
          action: isUnliking ? 'unlike' : 'like',
        }),
      });

      if (!response.ok) {
        throw new Error('Không thể cập nhật lượt thích.');
      }
    } catch (error) {
      // Giữ hành vi cập nhật tức thì như giao diện hiện tại;
      // lỗi API được ghi log để dễ kiểm tra mà không làm gián đoạn duyệt phim.
      console.error('Lỗi khi cập nhật lượt tim:', error);
    }
  };

  const handleCardClick = () => {
    onClick?.(movie);
  };

  const imageKitPoster = isImageKitUrl(movie.poster);
  const dateInput = movie.updated_at || movie.created_at;
  const dateColor = getDateBadgeColor(dateInput);
  const relativeDate = formatRelativeDate(dateInput);
  const dateBadgeClass =
    dateColor === 'emerald'
      ? 'border-emerald-400/25 bg-emerald-500/15 text-emerald-400'
      : dateColor === 'amber'
        ? 'border-orange-400/25 bg-orange-500/15 text-orange-400'
        : 'border-white/[0.08] bg-white/[0.045] text-slate-300';

  return (
    <article
      className="group min-w-0 cursor-pointer anim-fadeInUp"
      style={{ animationDelay: `${delay}s` }}
      onClick={handleCardClick}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleCardClick();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Xem chi tiết ${movie.title}`}
    >
      {/* Ảnh ngang: thẻ này chỉ được dùng trong lưới PC. */}
      <div className="relative isolate aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#111827] ring-1 ring-inset ring-white/[0.10] transition-[ring-color,box-shadow] duration-300 group-hover:ring-amber-300/35 group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.24)]">
        {!isImgLoaded && (
          <div className="absolute inset-0 z-0 animate-pulse bg-[#1e293b]" />
        )}

        {movie.poster ? (
          <Image
            src={movie.poster}
            alt={movie.title || 'Poster phim'}
            fill
            loader={imageKitPoster ? imageKitLoader : undefined}
            quality={78}
            priority={priority}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 25vw, 100vw"
            decoding="async"
            onLoad={() => setIsImgLoaded(true)}
            onError={() => setIsImgLoaded(true)}
            className={`z-10 object-cover transition-[transform,opacity,filter] duration-500 ease-out group-hover:scale-[1.035] ${
              isImgLoaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm'
            }`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500">
            <span className="text-xs">Chưa có ảnh</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/55 via-transparent to-black/10 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

        {movie.season && (
          <span className="absolute left-2 top-2 z-20 max-w-[65%] truncate rounded-md border border-white/10 bg-black/65 px-2 py-1 text-[10px] font-bold leading-none text-amber-300 shadow-sm backdrop-blur-md">
            {movie.season}
          </span>
        )}

        {movie.total_duration && (
          <span className="absolute bottom-2 left-2 z-20 inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/65 px-2 py-1 text-[10px] font-semibold leading-none text-white/95 backdrop-blur-md">
            <CardIcon name="clock" size={12} className="text-amber-300" />
            {movie.total_duration}
          </span>
        )}

        {/* Nút yêu thích dùng SVG đồng bộ với giao diện mobile. */}
        <button
          type="button"
          onClick={toggleLike}
          aria-label={liked ? 'Bỏ thích phim' : 'Thích phim'}
          aria-pressed={liked}
          title={liked ? 'Bỏ thích' : 'Yêu thích'}
          className="absolute right-2 top-2 z-30 inline-flex h-7 items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-2 text-white shadow-sm backdrop-blur-md transition-[transform,background-color,border-color] duration-200 hover:scale-105 hover:border-white/35 hover:bg-black/80 active:scale-95"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill={liked ? '#fb7185' : 'none'}
            stroke={liked ? '#fb7185' : 'rgba(255, 255, 255, 0.9)'}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transition: 'all 0.3s',
              filter: liked ? 'drop-shadow(0 0 4px rgba(251,113,133,0.9))' : 'none',
            }}
          >
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <span className="min-w-[7px] text-[10px] font-bold tabular-nums">
            {formatLikeCount(likeCount)}
          </span>
        </button>

        {/* Nút phát chỉ là chỉ báo trực quan; thao tác mở phim vẫn ở toàn thẻ. */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 scale-50 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:scale-100">
          <img
            src="/icons/play-center.png"
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="h-14 w-14 object-contain drop-shadow-[0_0_15px_rgba(251,113,133,0.8)]"
          />
        </div>
      </div>

      {/* Thông tin phim */}
      <div className="min-w-0 pt-2">
        <h3 className="line-clamp-2 min-h-[38px] text-[13px] font-semibold leading-[1.45] text-slate-100 transition-colors duration-200 group-hover:text-amber-200">
          {movie.title}
        </h3>

        {movie.title_goc ? (
          <p className="mt-0.5 line-clamp-1 text-[10px] leading-4 text-slate-500">
            {movie.title_goc}
          </p>
        ) : (
          <div className="h-4" />
        )}

        <div className="mt-2 flex min-h-[25px] items-center justify-between gap-2 border-t border-white/[0.07] pt-2">
          {movie.season ? (
            <span className="max-w-[45%] truncate rounded-md border border-rose-400/15 bg-rose-400/[0.08] px-2 py-1 text-[10px] font-semibold leading-none text-rose-300">
              {movie.season}
            </span>
          ) : (
            <span />
          )}

          <span
            className="inline-flex min-w-0 items-center gap-1.5 text-[10px] font-medium"
            title={formatFullDate(dateInput)}
          >
            <span className="shrink-0 text-slate-500">Cập nhật:</span>
            <span
              className={`inline-flex items-center whitespace-nowrap rounded-md border px-1.5 py-1 text-[10px] font-semibold leading-none ${dateBadgeClass}`}
            >
              {relativeDate}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
