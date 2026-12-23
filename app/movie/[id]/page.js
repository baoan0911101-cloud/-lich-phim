'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { formatRelativeDate } from '@/lib/formatDate';
import { getImageKitSrcSet, getImageKitUrl } from '@/lib/imageOptimization';

// 🎯 HÀM PARSE GIỜ TỪ DB (giờ VN, không convert timezone)
const parseShowAt = (showAt) => {
  if (!showAt) return null;

  const dateStr = showAt.toString();

  // Trường hợp 1: PostgreSQL trả về ISO string "2026-10-11T12:25:00.000Z"
  if (dateStr.includes('T')) {
    const cleanStr = dateStr.replace('Z', '').replace(/\.\d{3}/, '');
    const [datePart, timePart] = cleanStr.split('T');
    const [year, month, day] = datePart.split('-');
    const [hour, minute] = timePart.split(':');

    return {
      hour,
      minute,
      day,
      month,
      year,
      date: new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day),
        parseInt(hour),
        parseInt(minute)
      ),
    };
  }

  // Trường hợp 2: PostgreSQL trả về "2026-10-11 12:25:00"
  if (dateStr.includes(' ')) {
    const [datePart, timePart] = dateStr.split(' ');
    const [year, month, day] = datePart.split('-');
    const [hour, minute] = timePart.split(':');

    return {
      hour,
      minute,
      day,
      month,
      year,
      date: new Date(
        parseInt(year),
        parseInt(month) - 1,
        parseInt(day),
        parseInt(hour),
        parseInt(minute)
      ),
    };
  }

  // Fallback
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;

  return {
    hour: String(d.getHours()).padStart(2, '0'),
    minute: String(d.getMinutes()).padStart(2, '0'),
    day: String(d.getDate()).padStart(2, '0'),
    month: String(d.getMonth() + 1).padStart(2, '0'),
    year: String(d.getFullYear()),
    date: d,
  };
};

export default function MoviePage() {
  const { id } = useParams();
  const router = useRouter();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    fetch(`/api/movies/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((data) => {
        setMovie(data.movie);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        router.push('/');
      });
  }, [id, router]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('savedMovies') || '[]');
    setLiked(saved.includes(id));
  }, [id]);

  useEffect(() => {
    const handleChange = () => {
      const saved = JSON.parse(localStorage.getItem('savedMovies') || '[]');
      setLiked(saved.includes(id));
    };
    window.addEventListener('savedMoviesChanged', handleChange);
    return () => window.removeEventListener('savedMoviesChanged', handleChange);
  }, [id]);

  const toggleLike = () => {
    const saved = JSON.parse(localStorage.getItem('savedMovies') || '[]');
    let newSaved;

    if (saved.includes(id)) {
      newSaved = saved.filter((mid) => mid !== id);
      setLiked(false);
    } else {
      newSaved = [...saved, id];
      setLiked(true);
    }

    localStorage.setItem('savedMovies', JSON.stringify(newSaved));
    window.dispatchEvent(new Event('savedMoviesChanged'));
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500">Đang tải...</div>
    );
  }

  if (!movie) return null;

  // 🎯 CHECK GIỜ XEM — Dùng hàm parse (không lệch timezone)
  const showAtInfo = parseShowAt(movie.show_at);
  const isTimeLocked = showAtInfo ? showAtInfo.date > new Date() : false;
  const showAtText = showAtInfo
    ? `${showAtInfo.hour}:${showAtInfo.minute} ${showAtInfo.day}/${showAtInfo.month}/${showAtInfo.year}`
    : '';

  const customLinks = (movie.custom_links || []).filter(
    (l) => l.name && l.url
  );

  return (
    <div className="min-h-screen">
      <div className="relative aspect-[16/10] anim-fadeIn bg-[#151d2e]">
        <img
          src={getImageKitUrl(movie.poster, 1280, 80)}
          srcSet={getImageKitSrcSet(movie.poster, [640, 960, 1280, 1600], 80)}
          sizes="100vw"
          alt={movie.title}
          width="1280"
          height="800"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/40 to-transparent" />
        <Link
          href="/"
          className="absolute top-4 left-4 w-9 h-9 rounded-xl glass flex items-center justify-center text-white btn-tap hover:scale-110 transition-transform z-10"
        >
          ←
        </Link>
      </div>

      <div className="px-4 -mt-16 relative z-10">
        <div className="flex gap-4 anim-fadeInUp d-1">
          <img
            src={getImageKitUrl(movie.poster, 320, 78)}
            srcSet={getImageKitSrcSet(movie.poster, [240, 320, 480], 78)}
            sizes="96px"
            alt={movie.title}
            width="320"
            height="480"
            loading="eager"
            decoding="async"
            className="w-24 h-36 object-cover rounded-xl shadow-2xl border border-[#1e293b]"
          />
          <div className="flex-1 pt-2">
            <h1 className="text-xl font-black leading-tight text-white mb-1 line-clamp-2">
              {movie.title}
            </h1>
            <p className="text-xs text-slate-500 italic mb-2">
              {movie.title_goc}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {movie.season && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/30">
                  <span className="text-rose-400 text-xs">🎬</span>
                  <span className="text-xs font-bold text-rose-300">
                    {movie.season}
                  </span>
                </div>
              )}
              {movie.total_duration && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30">
                  <span className="text-amber-400 text-xs">⏱</span>
                  <span className="text-xs font-bold text-amber-300">
                    {movie.total_duration}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-4 anim-fadeInUp d-2">
          {movie.tags?.map((t) => (
            <span
              key={t}
              className="px-2.5 py-1 rounded-md bg-[#151d2e] border border-[#1e293b] text-slate-300 text-[10px] font-medium"
            >
              {t}
            </span>
          ))}
        </div>

        {movie.overview && (
          <div className="mt-5 anim-fadeInUp d-3">
            <h2 className="text-xs font-bold text-slate-400 tracking-widest mb-2">
              NỘI DUNG
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {movie.overview}
            </p>
          </div>
        )}

        {/* THÔNG BÁO CHỜ GIỜ */}
        {isTimeLocked && (
          <div className="mt-5 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/40 anim-fadeInUp d-3">
            <div className="flex items-start gap-3">
              <div className="text-3xl anim-float">⏰</div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-amber-300 mb-1">
                  Chưa đến giờ xem
                </h3>
                <p className="text-xs text-amber-200/80">
                  Phim sẽ mở vào lúc{' '}
                  <span className="font-bold text-amber-300">
                    {showAtText}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* BUTTONS */}
        <div className="flex gap-1.5 mt-5 anim-fadeInUp d-4">
          <button
            onClick={toggleLike}
            className={`flex-1 min-w-0 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 btn-tap transition-all duration-300 ${
              liked
                ? 'bg-rose-500/20 border border-rose-500/50 text-rose-300 shadow-[0_0_15px_rgba(251,113,133,0.3)]'
                : 'card-bg text-slate-200 border border-[#1e293b] hover:border-rose-400/50'
            }`}
          >
            <span className={liked ? 'animate-pulse' : ''}>
              {liked ? '♥' : '♡'}
            </span>
            <span className="truncate">{liked ? 'Đã lưu' : 'Lưu phim'}</span>
          </button>

          {customLinks.map((link, i) => {
            const colorMap = {
              sky: 'bg-sky-500/10 border-sky-500/30 text-sky-300',
              indigo: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300',
              blue: 'bg-blue-500/10 border-blue-500/30 text-blue-300',
              emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
              rose: 'bg-rose-500/10 border-rose-500/30 text-rose-300',
              amber: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
              red: 'bg-red-500/10 border-red-500/30 text-red-300',
              pink: 'bg-pink-500/10 border-pink-500/30 text-pink-300',
              purple: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
              slate: 'bg-slate-500/10 border-slate-500/30 text-slate-300',
            };
            const colorClass = colorMap[link.color] || colorMap.slate;

            return (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener"
                className={`flex-1 min-w-0 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 btn-tap hover:opacity-90 transition-opacity ${colorClass}`}
              >
                {link.icon ? (
                  <img
                    src={link.icon}
                    alt=""
                    className="w-4 h-4 object-contain shrink-0"
                    loading="lazy"
                  />
                ) : (
                  <span>🔗</span>
                )}
                <span className="truncate">{link.name}</span>
              </a>
            );
          })}

          {customLinks.length === 0 && movie.telegram_url && (
            <a
              href={movie.telegram_url}
              target="_blank"
              rel="noopener"
              className="flex-1 min-w-0 py-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-300 text-xs font-bold flex items-center justify-center gap-1 btn-tap"
            >
              ✈ Telegram
            </a>
          )}
          {customLinks.length === 0 && movie.messenger_url && (
            <a
              href={movie.messenger_url}
              target="_blank"
              rel="noopener"
              className="flex-1 min-w-0 py-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold flex items-center justify-center gap-1 btn-tap"
            >
              💬 Chat
            </a>
          )}
        </div>

        <div className="mt-6 pb-6">
          <h2 className="text-xs font-bold text-slate-400 tracking-widest mb-3">
            DANH SÁCH TẬP ({movie.seasons?.length || 0})
          </h2>

          <div className="space-y-3">
            {movie.seasons?.map((s, i) => {
              // 🎯 CHECK ĐỘC LẬP FB + YT
              const hasFb = !!s.facebook;
              const hasYt = !!s.youtube;
              const hasAnyLink = hasFb || hasYt;
              const isAvailable = hasAnyLink && !isTimeLocked;
              const isLocked = hasAnyLink && isTimeLocked;
              const primaryLink = s.youtube || s.facebook;

              return (
                <div
                  key={i}
                  className={`card-bg rounded-2xl p-3.5 anim-fadeInUp transition-all duration-300 ${
                    isAvailable ? 'hover:border-rose-400/50' : ''
                  }`}
                  style={{ animationDelay: `${0.25 + i * 0.06}s` }}
                >
                  {/* HEADER TẬP */}
                  {isAvailable ? (
                    <a
                      href={primaryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 mb-3 group cursor-pointer"
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-400/30 to-orange-500/30 border border-rose-400/50 flex items-center justify-center text-sm shrink-0 group-hover:from-rose-400/50 group-hover:to-orange-500/50 transition-colors">
                        🎥
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-white group-hover:text-rose-300 transition-colors truncate">
                          {s.name}
                        </div>
                        <div className="text-[10px] mt-0.5">
                          <span className="text-emerald-400 font-bold">
                            ●{' '}
                            {hasFb && hasYt
                              ? 'Có Facebook + YouTube'
                              : hasFb
                              ? 'Có Facebook'
                              : 'Có YouTube'}
                          </span>
                        </div>
                      </div>
                      <div className="text-rose-400 text-lg group-hover:translate-x-1 transition-transform">
                        →
                      </div>
                    </a>
                  ) : isLocked ? (
                    <div
                      onClick={() => setShowNotice(true)}
                      className="flex items-center gap-3 mb-3 cursor-pointer group"
                    >
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center text-sm shrink-0">
                        🔒
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-300 truncate">
                          {s.name}
                        </div>
                        <div className="text-[10px] text-amber-400 font-bold mt-0.5">
                          ⏰ Chờ giờ xem
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 mb-3 opacity-60">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-400/10 to-slate-500/10 border border-slate-500/20 flex items-center justify-center text-sm shrink-0">
                        🎞
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-400 truncate">
                          {s.name}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          ⏱ {s.duration || 'Đang cập nhật'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* NÚT PHỤ — FB + YT ĐỘC LẬP */}
                  <div className="flex gap-2">
                    {isLocked ? (
                      <button
                        onClick={() => setShowNotice(true)}
                        className="flex-1 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5"
                      >
                        🔒 Chờ giờ xem
                      </button>
                    ) : (
                      <>
                        {hasFb ? (
                          <a
                            href={s.facebook}
                            target="_blank"
                            rel="noopener"
                            className="flex-1 py-2.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300 font-bold text-xs flex items-center justify-center gap-1.5 btn-tap hover:bg-blue-500/20 transition-colors"
                          >
                            <span className="font-black">f</span> Facebook
                          </a>
                        ) : (
                          !hasYt && (
                            <div className="flex-1 py-2.5 rounded-xl bg-[#151d2e] border border-[#1e293b] text-slate-500 text-xs font-bold flex items-center justify-center">
                              Chưa có link
                            </div>
                          )
                        )}
                        {hasYt && (
                          <a
                            href={s.youtube}
                            target="_blank"
                            rel="noopener"
                            className="flex-1 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 font-bold text-xs flex items-center justify-center gap-1.5 btn-tap hover:bg-red-500/20 transition-colors"
                          >
                            ▶ YouTube
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MODAL THÔNG BÁO */}
      {showNotice && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm anim-fadeIn"
          onClick={() => setShowNotice(false)}
        >
          <div
            className="card-bg rounded-2xl p-5 max-w-sm w-full text-center anim-scaleIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-5xl mb-3 anim-float">⏰</div>
            <h3 className="text-lg font-black text-white mb-2">
              Chưa đến giờ xem
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              Phim sẽ mở vào lúc{' '}
              <span className="font-bold text-amber-300">{showAtText}</span>
            </p>
            <button
              onClick={() => setShowNotice(false)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold text-sm btn-tap"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
