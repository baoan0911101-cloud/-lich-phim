'use client';
import { useState, useEffect, useMemo, useRef, useCallback, useId } from 'react';

//  BẢNG MÀU
const LINK_COLORS = [
  { id: 'sky', name: 'Xanh dương', bg: 'bg-sky-500/15', border: 'border-sky-500/40', text: 'text-sky-300' },
  { id: 'indigo', name: 'Tím', bg: 'bg-indigo-500/15', border: 'border-indigo-500/40', text: 'text-indigo-300' },
  { id: 'blue', name: 'Xanh đậm', bg: 'bg-blue-500/15', border: 'border-blue-500/40', text: 'text-blue-300' },
  { id: 'emerald', name: 'Xanh lá', bg: 'bg-emerald-500/15', border: 'border-emerald-500/40', text: 'text-emerald-300' },
  { id: 'rose', name: 'Hồng', bg: 'bg-rose-500/15', border: 'border-rose-500/40', text: 'text-rose-300' },
  { id: 'amber', name: 'Vàng', bg: 'bg-amber-500/15', border: 'border-amber-500/40', text: 'text-amber-300' },
  { id: 'red', name: 'Đỏ', bg: 'bg-red-500/15', border: 'border-red-500/40', text: 'text-red-300' },
  { id: 'pink', name: 'Hồng đậm', bg: 'bg-pink-500/15', border: 'border-pink-500/40', text: 'text-pink-300' },
  { id: 'purple', name: 'Tím đậm', bg: 'bg-purple-500/15', border: 'border-purple-500/40', text: 'text-purple-300' },
  { id: 'slate', name: 'Xám', bg: 'bg-slate-500/15', border: 'border-slate-500/40', text: 'text-slate-300' },
];

//  BẢNG ICON
const ICON_PRESETS = [
  { name: 'Telegram', path: '/icons/telegram.png', color: 'sky' },
  { name: 'Facebook', path: '/icons/facebook.png', color: 'blue' },
  { name: 'TikTok', path: '/icons/tiktok.png', color: 'slate' },
  { name: 'Discord', path: '/icons/discord.png', color: 'indigo' },
  { name: 'Twitter', path: '/icons/twitter.png', color: 'sky' },
  { name: 'WhatsApp', path: '/icons/whatsapp.png', color: 'emerald' },
  { name: 'Reddit', path: '/icons/reddit.png', color: 'red' },
  { name: 'Snapchat', path: '/icons/snapchat.png', color: 'amber' },
];

//  THỂ LOẠI
const GENRE_PRESETS = [
  'Hoàn Thành', 'Nữ Chính', 'Nam Chính', 'Tu Tiên', 'Vả mặt',
  'Xuyên Không', 'Hài Hước', 'Tình Cảm', 'Main Có Não', 'Nghịch tập',
  'Hệ Thống', 'Hiện Đại', 'Vô địch lưu', 'Xuyên Thư', 'Đô thị dị năng',
  'Trọng sinh', 'Fantasy', 'Kinh Dị', 'Mạt thế', 'Võng du',
  'Học đường', 'Võ hiệp', 'Vô hạn lưu', '3D','2D', 'Huyền huyễn',
  'Chiến đấu', 'Dị giới', 

];

//  TÍNH NGÀY
const calculateDate = (day) => {
  const today = new Date();
  let targetDate = new Date(today);
  const dayUpper = day.toUpperCase();

  if (dayUpper === 'HÔM NAY') {
    targetDate = today;
  } else if (dayUpper === 'NGÀY MAI') {
    targetDate.setDate(today.getDate() + 1);
  } else if (dayUpper === 'THỨ 2') {
    const currentDay = today.getDay();
    const daysUntil = (1 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  } else if (dayUpper === 'THỨ 3') {
    const currentDay = today.getDay();
    const daysUntil = (2 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  } else if (dayUpper === 'THỨ 4') {
    const currentDay = today.getDay();
    const daysUntil = (3 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  } else if (dayUpper === 'THỨ 5') {
    const currentDay = today.getDay();
    const daysUntil = (4 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  } else if (dayUpper === 'THỨ 6') {
    const currentDay = today.getDay();
    const daysUntil = (5 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  } else if (dayUpper === 'THỨ 7') {
    const currentDay = today.getDay();
    const daysUntil = (6 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  } else if (dayUpper === 'CHỦ NHẬT') {
    const currentDay = today.getDay();
    const daysUntil = (0 - currentDay + 7) % 7;
    targetDate.setDate(today.getDate() + (daysUntil || 7));
  }

  const d = String(targetDate.getDate()).padStart(2, '0');
  const m = String(targetDate.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}`;
};

//  COMPONENT CHỌN GIỜ 24H
function DateTimePicker24h({ value, onChange, input, label }) {
  const id = useId();
  const datePart = value ? value.split('T')[0] : '';
  const hourPart = value ? value.split('T')[1]?.split(':')[0] || '00' : '00';
  const minutePart = value ? value.split('T')[1]?.split(':')[1] || '00' : '00';

  const handleDateChange = (newDate) => {
    if (!newDate) {
      onChange('');
      return;
    }
    onChange(`${newDate}T${hourPart}:${minutePart}`);
  };

  return (
    <div className="space-y-2">
      <label htmlFor={`${id}-date`} className={label}>Giờ chiếu (định dạng 24 giờ)</label>
      <input
        id={`${id}-date`}
        type="date"
        value={datePart}
        onChange={(e) => handleDateChange(e.target.value)}
        className={input}
      />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${id}-hour`} className="mb-1.5 block text-xs font-medium text-slate-400">
            Giờ (00–23)
          </label>
          <select
            id={`${id}-hour`}
            value={hourPart}
            onChange={(e) => onChange(`${datePart}T${e.target.value}:${minutePart}`)}
            disabled={!datePart}
            className={input}
          >
            {Array.from({ length: 24 }, (_, i) => {
              const h = String(i).padStart(2, '0');
              return <option key={h} value={h}>{h}</option>;
            })}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-minute`} className="mb-1.5 block text-xs font-medium text-slate-400">
            Phút
          </label>
          <select
            id={`${id}-minute`}
            value={minutePart}
            onChange={(e) => onChange(`${datePart}T${hourPart}:${e.target.value}`)}
            disabled={!datePart}
            className={input}
          >
            {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
      {value && (
        <p className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs text-slate-300" aria-live="polite">
          Dự kiến hiển thị: <span className="font-semibold text-slate-100">{datePart.split('-').reverse().join('/')} — {hourPart}:{minutePart}</span>
        </p>
      )}
    </div>
  );
}

export default function AdminPage() {
  const scheduleFieldId = useId();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loginMsg, setLoginMsg] = useState('');
  const [tab, setTab] = useState('add');
  const [addMode, setAddMode] = useState('movie');
  const [editMode, setEditMode] = useState('movie');

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [movie, setMovie] = useState({
    title: '',
    title_goc: '',
    poster: '',
    season: '',
    duration: '',
    tags: '',
    overview: '',
  });
  const [seasons, setSeasons] = useState([
    { name: 'Phần 1', facebook: '', youtube: '' },
  ]);
  const [customLinks, setCustomLinks] = useState([
    {
      name: 'Vào nhóm Discord',
      url: '',
      color: 'indigo',
      icon: '/icons/discord.png',
    },
  ]);

  const [movies, setMovies] = useState([]);
  const [loadingMovies, setLoadingMovies] = useState(false);
  const [moviesError, setMoviesError] = useState('');
  const [moviesLoaded, setMoviesLoaded] = useState(false);
  const moviesRequestRef = useRef(null);
  // Tìm kiếm và hiển thị từng đợt để tránh render hàng trăm poster cùng lúc.
  const [movieSearch, setMovieSearch] = useState('');
  const [debouncedMovieSearch, setDebouncedMovieSearch] = useState('');
  const [visibleMovieCount, setVisibleMovieCount] = useState(12);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editingOriginalTitle, setEditingOriginalTitle] = useState('');

  //  SCHEDULE STATE
  const [scheduleItems, setScheduleItems] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleLoaded, setScheduleLoaded] = useState(false);
  const scheduleRequestRef = useRef(null);
  const scheduleDetailRequestRef = useRef(null);
  const toastTimeoutRef = useRef(null);
  const formTimeoutRef = useRef(null);
  const isMountedRef = useRef(true);
  const [scheduleForm, setScheduleForm] = useState({
    day: 'HÔM NAY',
    date: calculateDate('HÔM NAY'),
    movie_id: '',
    title: '',
    poster: '',
    season: '',
    status: 'Sắp chiếu',
    show_at: '',
  });
  const [scheduleMode, setScheduleMode] = useState('existing');

  //  EDIT SCHEDULE STATE
  const [editingScheduleId, setEditingScheduleId] = useState(null);
  const [deletingScheduleId, setDeletingScheduleId] = useState(null);
  const [editScheduleForm, setEditScheduleForm] = useState({
    day: 'HÔM NAY',
    date: '',
    movie_id: '',
    title: '',
    title_goc: '',
    poster: '',
    season: '',
    tags: '',
    duration: '',
    overview: '',
    status: 'Sắp chiếu',
    show_at: '',
  });
  const [editSeasons, setEditSeasons] = useState([
    { name: 'Phần 1', facebook: '', youtube: '' },
  ]);
  const [editCustomLinks, setEditCustomLinks] = useState([
    {
      name: 'Vào nhóm Discord',
      url: '',
      color: 'indigo',
      icon: '/icons/discord.png',
    },
  ]);

  const loadMovies = useCallback(async (signal) => {
    setLoadingMovies(true);
    setMoviesError('');
    try {
      const res = await fetch('/api/movies', { signal });
      if (!res.ok) throw new Error(`Không thể tải danh sách phim (HTTP ${res.status}).`);
      const data = await res.json();
      if (signal?.aborted || !isMountedRef.current) return;
      setMovies(Array.isArray(data.movies) ? data.movies : []);
      setVisibleMovieCount(12);
      setMoviesLoaded(true);
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted || !isMountedRef.current) return;
      setMoviesError(err.message || 'Đã xảy ra lỗi khi tải danh sách phim.');
    } finally {
      if (isMountedRef.current && (!signal?.aborted || moviesRequestRef.current?.signal === signal)) setLoadingMovies(false);
      if (moviesRequestRef.current?.signal === signal) moviesRequestRef.current = null;
    }
  }, []);

  const loadSchedule = useCallback(async (signal) => {
    setLoadingSchedule(true);
    setScheduleError('');
    try {
      const res = await fetch('/api/schedule', { signal });
      if (!res.ok) throw new Error(`Không thể tải lịch chiếu (HTTP ${res.status}).`);
      const data = await res.json();
      if (signal?.aborted || !isMountedRef.current) return;
      setScheduleItems(Array.isArray(data.schedule) ? data.schedule : []);
      setScheduleLoaded(true);
    } catch (err) {
      if (err.name === 'AbortError' || signal?.aborted || !isMountedRef.current) return;
      setScheduleError(err.message || 'Đã xảy ra lỗi khi tải lịch chiếu.');
    } finally {
      if (isMountedRef.current && (!signal?.aborted || scheduleRequestRef.current?.signal === signal)) setLoadingSchedule(false);
      if (scheduleRequestRef.current?.signal === signal) scheduleRequestRef.current = null;
    }
  }, []);

  const refreshMovies = useCallback(async () => {
    moviesRequestRef.current?.abort();
    const controller = new AbortController();
    moviesRequestRef.current = controller;
    await loadMovies(controller.signal);
  }, [loadMovies]);

  const refreshSchedule = useCallback(async () => {
    scheduleRequestRef.current?.abort();
    const controller = new AbortController();
    scheduleRequestRef.current = controller;
    await loadSchedule(controller.signal);
  }, [loadSchedule]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedMovieSearch(movieSearch), 180);
    return () => window.clearTimeout(timer);
  }, [movieSearch]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      moviesRequestRef.current?.abort();
      scheduleRequestRef.current?.abort();
      scheduleDetailRequestRef.current?.abort();
      if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
      if (formTimeoutRef.current) window.clearTimeout(formTimeoutRef.current);
    };
  }, []);

  // Chỉ tải phim khi tab hiện tại thực sự cần danh sách phim.
  useEffect(() => {
    const needsMovies = unlocked && (
      tab === 'manage' ||
      (tab === 'edit' && editMode === 'movie' && !editingId) ||
      (tab === 'add' && addMode === 'schedule' && scheduleMode === 'existing')
    );
    if (!needsMovies || moviesLoaded) return undefined;

    const controller = new AbortController();
    moviesRequestRef.current?.abort();
    moviesRequestRef.current = controller;
    loadMovies(controller.signal);
    return () => controller.abort();
  }, [unlocked, tab, editMode, editingId, addMode, scheduleMode, moviesLoaded, loadMovies]);

  // Lịch chiếu chỉ được tải khi mở màn hình chỉnh sửa lịch.
  useEffect(() => {
    const needsSchedule = unlocked && tab === 'edit' && editMode === 'schedule' && !editingScheduleId;
    if (!needsSchedule || scheduleLoaded) return undefined;

    const controller = new AbortController();
    scheduleRequestRef.current?.abort();
    scheduleRequestRef.current = controller;
    loadSchedule(controller.signal);
    return () => controller.abort();
  }, [unlocked, tab, editMode, editingScheduleId, scheduleLoaded, loadSchedule]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setChecking(true);
    setLoginMsg('');

    try {
      const res = await fetch('/api/check-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!res.ok) {
        setLoginMsg(data.error || 'Sai email hoặc mật khẩu');
        return;
      }
      setMoviesLoaded(false);
      setScheduleLoaded(false);
      setUnlocked(true);
    } catch {
      if (isMountedRef.current) setLoginMsg('Không kết nối được server. Vui lòng thử lại.');
    } finally {
      if (isMountedRef.current) setChecking(false);
    }
  };

  const resetForm = () => {
    setMovie({
      title: '',
      title_goc: '',
      poster: '',
      season: '',
      duration: '',
      tags: '',
      overview: '',
    });
    setSeasons([{ name: 'Phần 1', facebook: '', youtube: '' }]);
    setCustomLinks([
      {
        name: 'Vào nhóm Discord',
        url: '',
        color: 'indigo',
        icon: '/icons/discord.png',
      },
    ]);
    setEditingId(null);
    setEditingOriginalTitle('');
    setMsg('');
  };

  const resetScheduleForm = () => {
    setScheduleForm({
      day: 'HÔM NAY',
      date: calculateDate('HÔM NAY'),
      movie_id: '',
      title: '',
      poster: '',
      season: '',
      status: 'Sắp chiếu',
      show_at: '',
    });
  };

  const resetEditScheduleForm = () => {
    scheduleDetailRequestRef.current?.abort();
    setEditScheduleForm({
      day: 'HÔM NAY',
      date: '',
      movie_id: '',
      title: '',
      title_goc: '',
      poster: '',
      season: '',
      tags: '',
      duration: '',
      overview: '',
      status: 'Sắp chiếu',
      show_at: '',
    });
    setEditSeasons([{ name: 'Phần 1', facebook: '', youtube: '' }]);
    setEditCustomLinks([
      {
        name: 'Vào nhóm Discord',
        url: '',
        color: 'indigo',
        icon: '/icons/discord.png',
      },
    ]);
    setEditingScheduleId(null);
    setMsg('');
  };

  const selectMovieForSchedule = (movieId) => {
    if (!movieId) {
      setScheduleForm({
        ...scheduleForm,
        movie_id: '',
        title: '',
        poster: '',
        season: '',
      });
      return;
    }
    const selectedMovie = movies.find((m) => m.id === movieId);
    if (!selectedMovie) return;
    setScheduleForm({
      ...scheduleForm,
      movie_id: movieId,
      title: selectedMovie.title || '',
      poster: selectedMovie.poster || '',
      season: selectedMovie.season || '',
    });
  };

  const startEdit = (m) => {
    setEditingId(m.id);
    setEditingOriginalTitle(m.title);
    setMovie({
      title: m.title || '',
      title_goc: m.title_goc || '',
      poster: m.poster || '',
      season: m.season || '',
      duration: m.total_duration || '',
      tags: (m.tags || []).join(', '),
      overview: m.overview || '',
    });
    setSeasons(
      m.seasons?.length
        ? m.seasons.map((s) => ({
            name: s.name || '',
            facebook: s.facebook || '',
            youtube: s.youtube || '',
          }))
        : [{ name: 'Phần 1', facebook: '', youtube: '' }]
    );

    if (m.custom_links?.length) {
      setCustomLinks(
        m.custom_links.map((l) => ({
          ...l,
          icon: l.icon || '',
        }))
      );
    } else {
      setCustomLinks([
        {
          name: 'Vào nhóm Discord',
          url: '',
          color: 'indigo',
          icon: '/icons/discord.png',
        },
      ]);
    }

    setMsg('');
    setEditMode('movie');
    setTab('edit');
  };

  //  Bắt đầu sửa LỊCH CHIẾU
  const startEditSchedule = async (item) => {
    scheduleDetailRequestRef.current?.abort();
    const controller = new AbortController();
    scheduleDetailRequestRef.current = controller;
    setEditingScheduleId(item.id);
    setMsg('');

    let showAtValue = '';
    if (item.show_at) {
      const dateStr = item.show_at.toString();
      if (dateStr.includes('T')) {
        const cleanStr = dateStr.replace('Z', '').replace(/\.\d{3}/, '');
        showAtValue = cleanStr.slice(0, 16);
      } else if (dateStr.includes(' ')) {
        showAtValue = dateStr.replace(' ', 'T').slice(0, 16);
      }
    }

    let fullMovie = null;
    let movieSeasons = [{ name: 'Phần 1', facebook: '', youtube: '' }];
    let movieLinks = [
      { name: 'Vào nhóm Discord', url: '', color: 'indigo', icon: '/icons/discord.png' },
    ];
    let detailError = '';

    if (item.movie_id) {
      try {
        const res = await fetch(`/api/movies/${item.movie_id}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Không thể tải thông tin phim (HTTP ${res.status}).`);
        const data = await res.json();
        if (controller.signal.aborted || !isMountedRef.current) return;
        fullMovie = data.movie;

        if (fullMovie?.seasons?.length) {
          movieSeasons = fullMovie.seasons.map((season) => ({
            name: season.name || '',
            facebook: season.facebook || '',
            youtube: season.youtube || '',
          }));
        }
        if (fullMovie?.custom_links?.length) {
          movieLinks = fullMovie.custom_links.map((link) => ({ ...link, icon: link.icon || '' }));
        }
      } catch (err) {
        if (err.name === 'AbortError' || controller.signal.aborted || !isMountedRef.current) return;
        detailError = err.message || 'Không tải được thông tin phim đầy đủ.';
      }
    }

    if (controller.signal.aborted || !isMountedRef.current) return;
    setEditScheduleForm({
      day: item.day || 'HÔM NAY',
      date: item.date || '',
      movie_id: item.movie_id || '',
      title: fullMovie?.title || item.title || '',
      title_goc: fullMovie?.title_goc || '',
      poster: fullMovie?.poster || item.poster || '',
      season: fullMovie?.season || item.season || '',
      tags: (fullMovie?.tags || []).join(', '),
      duration: fullMovie?.total_duration || '',
      overview: fullMovie?.overview || '',
      status: item.status || 'Sắp chiếu',
      show_at: showAtValue,
    });
    setEditSeasons(movieSeasons);
    setEditCustomLinks(movieLinks);
    if (detailError) setMsg(`Không tải được dữ liệu phim liên kết: ${detailError}`);
  };

  const notify = (message, duration = 2500) => {
    if (!isMountedRef.current) return;
    if (toastTimeoutRef.current) window.clearTimeout(toastTimeoutRef.current);
    setToast(message);
    toastTimeoutRef.current = window.setTimeout(() => {
      if (isMountedRef.current) setToast('');
      toastTimeoutRef.current = null;
    }, duration);
  };

  const askDelete = (id, title) => {
    setConfirmDelete({ id, title });
  };

  const doDelete = async () => {
    if (!confirmDelete) return;
    const { id, title } = confirmDelete;
    setDeletingId(id);
    setConfirmDelete(null);

    try {
      const res = await fetch('/api/movies/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!res.ok || !data.success) throw new Error(data.error || `Không thể xoá phim (HTTP ${res.status}).`);

      setMovies((prev) => prev.filter((movieItem) => movieItem.id !== id));
      notify(`Đã xoá "${title}"`);
    } catch (err) {
      if (isMountedRef.current) notify(`Lỗi: ${err.message}`, 3000);
    } finally {
      if (isMountedRef.current) setDeletingId(null);
    }
  };

  const addSeason = () => {
    setSeasons([
      ...seasons,
      { name: `Phần ${seasons.length + 1}`, facebook: '', youtube: '' },
    ]);
  };

  const removeSeason = (i) => {
    setSeasons(seasons.filter((_, idx) => idx !== i));
  };

  const updateSeason = (i, key, value) => {
    const newSeasons = [...seasons];
    newSeasons[i][key] = value;
    setSeasons(newSeasons);
  };

  const addCustomLink = () => {
    setCustomLinks([
      ...customLinks,
      { name: '', url: '', color: 'slate', icon: '' },
    ]);
  };

  const removeCustomLink = (i) => {
    setCustomLinks(customLinks.filter((_, idx) => idx !== i));
  };

  const updateCustomLink = (i, key, value) => {
    const newLinks = [...customLinks];
    newLinks[i][key] = value;
    setCustomLinks(newLinks);
  };

  const toggleTag = (tag) => {
    const currentTags = movie.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (currentTags.includes(tag)) {
      const newTags = currentTags.filter((t) => t !== tag);
      setMovie({ ...movie, tags: newTags.join(', ') });
    } else {
      const newTags = [...currentTags, tag];
      setMovie({ ...movie, tags: newTags.join(', ') });
    }
  };

  const slugify = (str) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    const validLinks = customLinks.filter((link) => link.name.trim() && link.url.trim());
    const movieData = {
      title: movie.title,
      title_goc: movie.title_goc,
      poster: movie.poster,
      season: movie.season,
      tags: movie.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      total_duration: movie.duration,
      overview: movie.overview,
      custom_links: validLinks,
      seasons,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch('/api/movies/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, id: editingId, movie: movieData }),
        });
      } else {
        const newId = slugify(movie.title);
        res = await fetch('/api/movies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, movie: { id: newId, ...movieData } }),
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!res.ok || !data.success) throw new Error(data.error || `Yêu cầu thất bại (HTTP ${res.status}).`);

      setMoviesLoaded(false);
      setMsg(editingId ? 'Đã cập nhật phim.' : 'Đã thêm phim.');
      if (editingId) {
        if (formTimeoutRef.current) window.clearTimeout(formTimeoutRef.current);
        formTimeoutRef.current = window.setTimeout(() => {
          if (!isMountedRef.current) return;
          resetForm();
          setTab('edit');
          formTimeoutRef.current = null;
        }, 700);
      } else {
        resetForm();
        setMsg('Đã thêm phim.');
      }
    } catch (err) {
      if (isMountedRef.current) setMsg(`Lỗi: ${err.message}`);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  const handleEditScheduleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    const validLinks = editCustomLinks.filter((link) => link.name.trim() && link.url.trim());

    try {
      const res = await fetch('/api/schedule/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          id: editingScheduleId,
          item: editScheduleForm,
          seasons: editSeasons,
          custom_links: validLinks,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!res.ok || !data.success) throw new Error(data.error || `Không thể cập nhật lịch chiếu (HTTP ${res.status}).`);

      setMsg('Đã cập nhật lịch chiếu.');
      setMoviesLoaded(false);
      await refreshSchedule();
      if (!isMountedRef.current) return;
      resetEditScheduleForm();
      notify('Đã cập nhật lịch chiếu.');
    } catch (err) {
      if (isMountedRef.current) setMsg(`Lỗi: ${err.message}`);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, item: scheduleForm }),
      });
      const data = await res.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!res.ok || !data.success) throw new Error(data.error || `Không thể thêm lịch chiếu (HTTP ${res.status}).`);

      setMsg('Đã thêm lịch chiếu.');
      resetScheduleForm();
      setScheduleLoaded(false);
    } catch (err) {
      if (isMountedRef.current) setMsg(`Lỗi: ${err.message}`);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  const handleNewMovieSchedule = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');
    const validLinks = customLinks.filter((link) => link.name.trim() && link.url.trim());

    try {
      const newId = slugify(movie.title);
      const scheduleRes = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          item: {
            ...scheduleForm,
            movie_id: newId,
            title: movie.title,
            title_goc: movie.title_goc,
            poster: movie.poster,
            season: movie.season,
            tags: movie.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
            total_duration: movie.duration,
            overview: movie.overview,
            custom_links: validLinks,
          },
          seasons,
        }),
      });
      const scheduleData = await scheduleRes.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!scheduleRes.ok || !scheduleData.success) {
        throw new Error(scheduleData.error || `Không thể tạo phim và lịch chiếu (HTTP ${scheduleRes.status}).`);
      }

      setMsg('Đã tạo phim và lịch chiếu.');
      resetForm();
      resetScheduleForm();
      setMoviesLoaded(false);
      setScheduleLoaded(false);
      setMsg('Đã tạo phim và lịch chiếu.');
    } catch (err) {
      if (isMountedRef.current) setMsg(`Lỗi: ${err.message}`);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  const handleScheduleDelete = async (id) => {
    const item = scheduleItems.find((scheduleItem) => scheduleItem.id === id);
    const hasMovie = item?.movie_id;
    const confirmMsg = hasMovie
      ? `Xoá lịch chiếu này cũng sẽ xoá phim "${item.title}" khỏi website. Bạn có chắc chắn không?`
      : 'Xoá lịch chiếu này?';
    if (!window.confirm(confirmMsg)) return;

    setDeletingScheduleId(id);
    try {
      const res = await fetch('/api/schedule/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!isMountedRef.current) return;
      if (!res.ok || !data.success) throw new Error(data.error || `Không thể xoá lịch chiếu (HTTP ${res.status}).`);

      notify(data.deletedMovie ? `Đã xoá lịch và phim "${item?.title || ''}"` : 'Đã xoá lịch chiếu', 3000);
      setMoviesLoaded(false);
      await refreshSchedule();
    } catch (err) {
      if (isMountedRef.current) notify(`Lỗi: ${err.message}`, 3000);
    } finally {
      if (isMountedRef.current) setDeletingScheduleId(null);
    }
  };

  const input =
    'h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50';
  const label = 'mb-1.5 block text-sm font-medium text-slate-300';

  const normalizedMovieSearch = debouncedMovieSearch.trim().toLocaleLowerCase('vi');
  const filteredMovies = useMemo(() => movies.filter((m) => {
    if (!normalizedMovieSearch) return true;
    const searchable = `${m.title || ''} ${m.title_goc || ''} ${m.id || ''}`.toLocaleLowerCase('vi');
    return searchable.includes(normalizedMovieSearch);
  }), [movies, normalizedMovieSearch]);
  const visibleMovies = useMemo(
    () => filteredMovies.slice(0, visibleMovieCount),
    [filteredMovies, visibleMovieCount]
  );

  const handleMovieSearch = (value) => {
    setMovieSearch(value);
    setVisibleMovieCount(12);
  };

  const showMoreMovies = () => {
    setVisibleMovieCount((count) => Math.min(count + 12, filteredMovies.length));
  };

  // ═══════════════════════════════════════════
  //  FORM ĐĂNG NHẬP (EMAIL + MẬT KHẨU)
  // ═══════════════════════════════════════════
  if (!unlocked) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
        <div className="w-full max-w-md">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 sm:p-8">
            <div className="mb-6">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-sm font-bold text-sky-300" aria-hidden="true">
                AD
              </div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-sky-400">Khu vực bảo mật</p>
              <h1 className="text-2xl font-semibold tracking-tight text-white">Đăng nhập quản trị</h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Đăng nhập để quản lý phim, dữ liệu mùa và lịch chiếu trên website.
              </p>
            </div>

            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-slate-300">Email</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-slate-300">Mật khẩu</label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="h-11 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={checking}
                aria-busy={checking}
                className="flex min-h-11 w-full items-center justify-center rounded-lg bg-sky-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {checking ? 'Đang kiểm tra...' : 'Đăng nhập'}
              </button>
              {loginMsg && (
                <p role="alert" className="rounded-lg border border-rose-900 bg-rose-950/50 px-3 py-2.5 text-sm text-rose-300">
                  {loginMsg}
                </p>
              )}
            </form>
          </div>
          <p className="mt-4 text-center text-xs text-slate-500">Chỉ tài khoản quản trị mới có quyền truy cập.</p>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════
  //  SAU KHI ĐĂNG NHẬP
  // ═══════════════════════════════════════════
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="border-b border-slate-800 bg-slate-900/70 px-4 py-4 lg:min-h-screen lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
          <div className="mb-5 flex items-center gap-3 lg:mb-9">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-sm font-bold text-sky-300" aria-hidden="true">AD</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">Movie Admin</p>
              <p className="text-xs text-slate-500">Bảng điều khiển</p>
            </div>
          </div>

          <p className="mb-2 hidden px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 lg:block">Điều hướng</p>
          <nav aria-label="Điều hướng quản trị" className="grid grid-cols-3 gap-2 lg:flex lg:flex-col">
            <button
              type="button"
              aria-current={tab === 'add' ? 'page' : undefined}
              onClick={() => { setTab('add'); resetForm(); resetScheduleForm(); }}
              className={`min-w-0 rounded-lg px-2 py-2.5 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 lg:px-3 lg:text-left ${tab === 'add' ? 'border border-sky-800 bg-sky-950/70 text-sky-300' : 'border border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
            >
              Thêm mới
            </button>
            <button
              type="button"
              aria-current={tab === 'edit' ? 'page' : undefined}
              onClick={() => setTab('edit')}
              className={`min-w-0 rounded-lg px-2 py-2.5 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 lg:px-3 lg:text-left ${tab === 'edit' ? 'border border-sky-800 bg-sky-950/70 text-sky-300' : 'border border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
            >
              Chỉnh sửa
            </button>
            <button
              type="button"
              aria-current={tab === 'manage' ? 'page' : undefined}
              onClick={() => setTab('manage')}
              className={`min-w-0 rounded-lg px-2 py-2.5 text-center text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 lg:px-3 lg:text-left ${tab === 'manage' ? 'border border-sky-800 bg-sky-950/70 text-sky-300' : 'border border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
            >
              Quản lý phim
            </button>
          </nav>

          <div className="mt-8 hidden border-t border-slate-800 pt-5 lg:block">
            <p className="text-xs leading-5 text-slate-500">Quản lý nội dung phim, thông tin mùa, liên kết tập và lịch phát hành.</p>
          </div>
        </aside>

        <main className="min-w-0 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <header className="mb-7 flex flex-col gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="mb-2 text-xs font-medium text-slate-500">Quản trị / {tab === 'add' ? 'Thêm mới' : tab === 'edit' ? 'Chỉnh sửa' : 'Quản lý phim'}</p>
                <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  {tab === 'add' ? 'Thêm phim và lịch chiếu' : tab === 'edit' ? 'Chỉnh sửa dữ liệu' : 'Quản lý phim'}
                </h1>
                <p className="mt-1.5 text-sm text-slate-400">
                  {tab === 'add' ? 'Tạo phim mới hoặc thêm lịch phát hành.' : tab === 'edit' ? 'Cập nhật thông tin phim và lịch chiếu.' : 'Tìm kiếm, chỉnh sửa hoặc xoá phim đã đăng.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {tab === 'manage' && (
                  <button
                    type="button"
                    onClick={refreshMovies}
                    disabled={loadingMovies}
                    className="min-h-10 rounded-lg border border-slate-700 bg-slate-900 px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loadingMovies ? 'Đang tải...' : 'Làm mới'}
                  </button>
                )}
                {tab !== 'add' && (
                  <button
                    type="button"
                    onClick={() => { setTab('add'); setAddMode('movie'); resetForm(); }}
                    className="min-h-10 rounded-lg bg-sky-600 px-3 text-sm font-semibold text-white transition-colors hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
                  >
                    Thêm phim
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    moviesRequestRef.current?.abort();
                    scheduleRequestRef.current?.abort();
                    scheduleDetailRequestRef.current?.abort();
                    setUnlocked(false);
                    setEmail('');
                    setPassword('');
                    setMoviesLoaded(false);
                    setScheduleLoaded(false);
                    resetForm();
                    resetScheduleForm();
                    resetEditScheduleForm();
                    setTab('add');
                    setAddMode('movie');
                  }}
                  className="min-h-10 rounded-lg border border-slate-700 px-3 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  Đăng xuất
                </button>
              </div>
            </header>

      {tab === 'add' && (
        <div>
          <div className="flex gap-2 mb-5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              aria-pressed={addMode === 'movie'}
              onClick={() => setAddMode('movie')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                addMode === 'movie'
                  ? 'bg-sky-600 hover:bg-sky-500 text-white '
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
               Thêm phim
            </button>
            <button
              type="button"
              aria-pressed={addMode === 'schedule'}
              onClick={() => setAddMode('schedule')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                addMode === 'schedule'
                  ? 'bg-sky-600 hover:bg-sky-500 text-white '
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
               Ra lịch phim
            </button>
          </div>

          {addMode === 'movie' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <MovieForm
                movie={movie}
                setMovie={setMovie}
                seasons={seasons}
                addSeason={addSeason}
                removeSeason={removeSeason}
                updateSeason={updateSeason}
                customLinks={customLinks}
                addCustomLink={addCustomLink}
                removeCustomLink={removeCustomLink}
                updateCustomLink={updateCustomLink}
                toggleTag={toggleTag}
                input={input}
                label={label}
              />

              <div className="sticky bottom-0 z-20 flex flex-col-reverse gap-2 border-t border-slate-800 bg-slate-950 py-3 sm:flex-row sm:justify-end">
                <button type="button" onClick={resetForm} disabled={loading} className="min-h-11 rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-300 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:opacity-50">Huỷ</button>
                <button
                  type="submit"
                  disabled={loading}
                  aria-busy={loading}
                  className="min-h-11 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Đang xử lý...' : 'Tạo phim'}
                </button>
              </div>
              {msg && <p className="text-sm text-slate-300" role="status">{msg}</p>}
            </form>
          )}

          {addMode === 'schedule' && (
            <div>
              <div className="flex gap-1.5 mb-4 p-1 rounded-xl bg-slate-950">
                <button
                  type="button"
                  onClick={() => setScheduleMode('existing')}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-bold btn-tap transition-all ${
                    scheduleMode === 'existing'
                      ? 'bg-sky-600 hover:bg-sky-500 text-white'
                      : 'text-slate-400'
                  }`}
                >
                   Chọn phim có sẵn
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleMode('new')}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-bold btn-tap transition-all ${
                    scheduleMode === 'new'
                      ? 'bg-sky-600 hover:bg-sky-500 text-white'
                      : 'text-slate-400'
                  }`}
                >
                   Tạo phim mới + Lên lịch
                </button>
              </div>

              {scheduleMode === 'existing' && (
                <form
                  onSubmit={handleScheduleSubmit}
                  className="mb-5 space-y-5"
                >
                  <h3 className="text-base font-semibold text-white">
                     Ra lịch chiếu (chọn phim có sẵn)
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`${scheduleFieldId}-day`} className={label}>Ngày</label>
                      <select
                        id={`${scheduleFieldId}-day`}
                        value={scheduleForm.day}
                        onChange={(e) => {
                          const newDay = e.target.value;
                          setScheduleForm({
                            ...scheduleForm,
                            day: newDay,
                            date: calculateDate(newDay),
                          });
                        }}
                        className={input}
                      >
                        <option value="HÔM NAY">HÔM NAY</option>
                        <option value="NGÀY MAI">NGÀY MAI</option>
                        <option value="THỨ 2">THỨ 2</option>
                        <option value="THỨ 3">THỨ 3</option>
                        <option value="THỨ 4">THỨ 4</option>
                        <option value="THỨ 5">THỨ 5</option>
                        <option value="THỨ 6">THỨ 6</option>
                        <option value="THỨ 7">THỨ 7</option>
                        <option value="CHỦ NHẬT">CHỦ NHẬT</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`${scheduleFieldId}-date`} className={label}>Ngày cụ thể</label>
                      <input
                        id={`${scheduleFieldId}-date`}
                        value={scheduleForm.date}
                        onChange={(e) =>
                          setScheduleForm({
                            ...scheduleForm,
                            date: e.target.value,
                          })
                        }
                        placeholder="28/09"
                        className={input}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor={`${scheduleFieldId}-movie`} className={label}>Chọn phim có sẵn</label>
                    <select
                      id={`${scheduleFieldId}-movie`}
                      value={scheduleForm.movie_id || ''}
                      onChange={(e) => selectMovieForSchedule(e.target.value)}
                      className={input}
                    >
                      <option value="">-- Không chọn (chỉ lên lịch) --</option>
                      {movies.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} {m.season ? `(${m.season})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {scheduleForm.movie_id && (
                    <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/30">
                      <p className="text-[10px] text-sky-300 font-bold">
                         Đã chọn: <span className="text-white">{scheduleForm.title}</span>
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`${scheduleFieldId}-season`} className={label}>Mùa</label>
                      <input
                        id={`${scheduleFieldId}-season`}
                        value={scheduleForm.season}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, season: e.target.value })
                        }
                        placeholder="Mùa 9"
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor={`${scheduleFieldId}-status`} className={label}>Trạng thái</label>
                      <input
                        id={`${scheduleFieldId}-status`}
                        value={scheduleForm.status}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, status: e.target.value })
                        }
                        placeholder="Sắp chiếu"
                        className={input}
                      />
                    </div>
                  </div>

                  <DateTimePicker24h
                    value={scheduleForm.show_at}
                    onChange={(val) => setScheduleForm({ ...scheduleForm, show_at: val })}
                    input={input}
                    label={label}
                  />

                  <div className="sticky bottom-0 z-20 flex flex-col-reverse gap-2 border-t border-slate-800 bg-slate-950 py-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={resetScheduleForm} className="min-h-11 rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-300 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">Huỷ</button>
                    <button
                      type="submit"
                      disabled={loading}
                      aria-busy={loading}
                      className="min-h-11 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? 'Đang lưu...' : 'Thêm lịch chiếu'}
                    </button>
                  </div>
                  {msg && <p className="text-sm text-slate-300" role="status">{msg}</p>}
                </form>
              )}

              {scheduleMode === 'new' && (
                <form
                  onSubmit={handleNewMovieSchedule}
                  className="mb-5 space-y-5"
                >
                  <h3 className="text-base font-semibold text-white">
                     Tạo phim mới + Lên lịch
                  </h3>

                  <section className="space-y-3 border-b border-slate-800 pb-5">
                    <h4 className="text-sm font-semibold text-white">
                       Thông tin lịch chiếu
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor={`${scheduleFieldId}-new-day`} className={label}>Ngày</label>
                        <select
                          id={`${scheduleFieldId}-new-day`}
                          value={scheduleForm.day}
                          onChange={(e) => {
                            const newDay = e.target.value;
                            setScheduleForm({
                              ...scheduleForm,
                              day: newDay,
                              date: calculateDate(newDay),
                            });
                          }}
                          className={input}
                        >
                          <option value="HÔM NAY">HÔM NAY</option>
                          <option value="NGÀY MAI">NGÀY MAI</option>
                          <option value="THỨ 2">THỨ 2</option>
                          <option value="THỨ 3">THỨ 3</option>
                          <option value="THỨ 4">THỨ 4</option>
                          <option value="THỨ 5">THỨ 5</option>
                          <option value="THỨ 6">THỨ 6</option>
                          <option value="THỨ 7">THỨ 7</option>
                          <option value="CHỦ NHẬT">CHỦ NHẬT</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`${scheduleFieldId}-new-date`} className={label}>Ngày cụ thể</label>
                        <input
                          id={`${scheduleFieldId}-new-date`}
                          value={scheduleForm.date}
                          onChange={(e) =>
                            setScheduleForm({ ...scheduleForm, date: e.target.value })
                          }
                          placeholder="28/09"
                          className={input}
                        />
                      </div>
                    </div>

                    <DateTimePicker24h
                      value={scheduleForm.show_at}
                      onChange={(val) => setScheduleForm({ ...scheduleForm, show_at: val })}
                      input={input}
                      label={label}
                    />

                    <div>
                      <label htmlFor={`${scheduleFieldId}-new-status`} className={label}>Trạng thái</label>
                      <input
                        id={`${scheduleFieldId}-new-status`}
                        value={scheduleForm.status}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, status: e.target.value })
                        }
                        placeholder="Sắp chiếu"
                        className={input}
                      />
                    </div>
                  </section>

                  <MovieForm
                      movie={movie}
                      setMovie={setMovie}
                      seasons={seasons}
                      addSeason={addSeason}
                      removeSeason={removeSeason}
                      updateSeason={updateSeason}
                      customLinks={customLinks}
                      addCustomLink={addCustomLink}
                      removeCustomLink={removeCustomLink}
                      updateCustomLink={updateCustomLink}
                      toggleTag={toggleTag}
                      input={input}
                      label={label}
                    />

                  <div className="sticky bottom-0 z-20 flex flex-col-reverse gap-2 border-t border-slate-800 bg-slate-950 py-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={() => { resetForm(); resetScheduleForm(); }} className="min-h-11 rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-300 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">Huỷ</button>
                    <button
                    type="submit"
                    disabled={loading}
                    aria-busy={loading}
                    className={`min-h-11 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50 ${
                      loading ? 'opacity-50' : ''
                    }`}
                  >
                    {loading ? 'Đang xử lý...' : 'Tạo phim + lên lịch'}
                    </button>
                  </div>
                  {msg && <p className="text-sm text-slate-300" role="status">{msg}</p>}
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'edit' && (
        <div>
          <div className="flex gap-2 mb-5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              aria-pressed={editMode === 'movie'}
              onClick={() => {
                setEditMode('movie');
                resetForm();
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                editMode === 'movie'
                  ? 'bg-sky-600 hover:bg-sky-500 text-white '
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
               Sửa phim
            </button>
            <button
              type="button"
              aria-pressed={editMode === 'schedule'}
              onClick={() => {
                setEditMode('schedule');
                resetEditScheduleForm();
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                editMode === 'schedule'
                  ? 'bg-sky-600 hover:bg-sky-500 text-white '
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
               Sửa lịch chiếu
            </button>
          </div>

          {/* SỬA PHIM */}
          {editMode === 'movie' && (
            <div>
              {!editingId && (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Chọn phim cần sửa:
                  </p>

                  <label htmlFor="movie-search-edit" className="sr-only">Tìm phim cần chỉnh sửa</label>
                  <input
                    id="movie-search-edit"
                    type="search"
                    value={movieSearch}
                    onChange={(e) => handleMovieSearch(e.target.value)}
                    placeholder="Tìm theo tên phim, tên gốc hoặc ID..."
                    aria-label="Tìm phim cần sửa"
                    className="w-full h-11 mb-3 rounded-xl bg-slate-900 border border-slate-800 px-4 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                  />

                  {loadingMovies && movies.length === 0 && (
                    <p className="py-10 text-center text-sm text-slate-400" role="status">Đang tải danh sách phim...</p>
                  )}
                  {moviesError && (
                    <div className="mb-4 flex flex-col gap-3 rounded-lg border border-rose-900 bg-rose-950/40 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
                      <p className="text-sm text-rose-200">{moviesError}</p>
                      <button type="button" onClick={refreshMovies} disabled={loadingMovies} className="min-h-9 rounded-lg border border-rose-800 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-950 disabled:opacity-50">Thử tải lại</button>
                    </div>
                  )}
                  {moviesLoaded && !loadingMovies && !moviesError && movies.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-700 px-4 py-12 text-center">
                      <p className="text-sm font-medium text-slate-300">Chưa có phim nào</p>
                      <p className="mt-1 text-xs text-slate-500">Thêm phim mới để bắt đầu quản lý nội dung.</p>
                    </div>
                  )}

                  <div className="space-y-2">
                    {visibleMovies.map((m) => (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => startEdit(m)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center gap-3 hover:border-sky-400/50 transition-colors btn-tap text-left"
                      >
                        <img
                          src={m.poster}
                          alt={m.title}
                          width="48"
                          height="64"
                          loading="lazy"
                          decoding="async"
                          className="w-12 h-16 object-cover rounded-lg shrink-0 bg-[#1e293b]"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-white line-clamp-1">
                            {m.title}
                          </h3>
                          <p className="text-[10px] text-slate-500 line-clamp-1">
                            {m.title_goc || '—'}
                          </p>
                          <p className="text-[10px] text-slate-600 mt-0.5">
                            {m.seasons?.length || 0} tập
                          </p>
                        </div>
                        <span className="text-xs font-medium text-sky-300">Sửa</span>
                      </button>
                    ))}
                  </div>

                  {moviesLoaded && !loadingMovies && !moviesError && filteredMovies.length === 0 && movies.length > 0 && (
                    <p className="text-center text-xs text-slate-500 py-5">
                      Không tìm thấy phim phù hợp.
                    </p>
                  )}

                  {visibleMovieCount < filteredMovies.length && (
                    <button
                      type="button"
                      onClick={showMoreMovies}
                      className="w-full mt-3 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sky-300 text-sm font-bold btn-tap"
                    >
                      ＋ Hiển thị thêm {Math.min(12, filteredMovies.length - visibleMovieCount)} phim
                      <span className="ml-1 text-slate-500">({visibleMovieCount}/{filteredMovies.length})</span>
                    </button>
                  )}
                </div>
              )}

              {editingId && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-sky-500/10 border border-sky-500/30">
                    <div className="text-xs text-sky-300">
                       Đang sửa: <span className="font-bold">{editingOriginalTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs text-slate-400 hover:text-rose-300 btn-tap"
                    >
                       Huỷ
                    </button>
                  </div>

                  <MovieForm
                    movie={movie}
                    setMovie={setMovie}
                    seasons={seasons}
                    addSeason={addSeason}
                    removeSeason={removeSeason}
                    updateSeason={updateSeason}
                    customLinks={customLinks}
                    addCustomLink={addCustomLink}
                    removeCustomLink={removeCustomLink}
                    updateCustomLink={updateCustomLink}
                    toggleTag={toggleTag}
                    input={input}
                    label={label}
                  />

                  <div className="sticky bottom-0 z-20 flex flex-col-reverse gap-2 border-t border-slate-800 bg-slate-950 py-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={resetForm} disabled={loading} className="min-h-11 rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-300 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:opacity-50">Huỷ</button>
                    <button
                      type="submit"
                      disabled={loading}
                      aria-busy={loading}
                      className="min-h-11 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                  </div>
                  {msg && <p className="text-sm text-slate-300" role="status">{msg}</p>}
                </form>
              )}
            </div>
          )}

          {/*  SỬA LỊCH CHIẾU */}
          {editMode === 'schedule' && (
            <div>
              {!editingScheduleId && (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Chọn lịch chiếu cần sửa:
                  </p>

                  {loadingSchedule && scheduleItems.length === 0 && (
                    <p className="py-10 text-center text-sm text-slate-400" role="status">Đang tải lịch chiếu...</p>
                  )}
                  {scheduleError && (
                    <div className="mb-4 flex flex-col gap-3 rounded-lg border border-rose-900 bg-rose-950/40 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
                      <p className="text-sm text-rose-200">{scheduleError}</p>
                      <button type="button" onClick={refreshSchedule} disabled={loadingSchedule} className="min-h-9 rounded-lg border border-rose-800 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-950 disabled:opacity-50">Thử tải lại</button>
                    </div>
                  )}
                  {scheduleLoaded && !loadingSchedule && !scheduleError && scheduleItems.length === 0 && (
                    <div className="rounded-lg border border-dashed border-slate-700 px-4 py-12 text-center">
                      <p className="text-sm font-medium text-slate-300">Chưa có lịch chiếu nào</p>
                      <p className="mt-1 text-xs text-slate-500">Lịch chiếu mới sẽ xuất hiện tại đây.</p>
                    </div>
                  )}

                  <div className="space-y-2">
                    {scheduleItems.map((item) => (
                      <div key={item.id} className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 p-2 sm:p-3">
                        <button
                          type="button"
                          onClick={() => startEditSchedule(item)}
                          className="flex min-w-0 flex-1 items-center gap-3 rounded-md p-1 text-left transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                        >
                          {item.poster ? (
                            <img
                              src={item.poster}
                              alt={`Poster ${item.title || 'phim'}`}
                              width="48"
                              height="64"
                              loading="lazy"
                              decoding="async"
                              className="h-16 w-12 shrink-0 rounded-md bg-slate-800 object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-md border border-slate-700 bg-slate-800 text-[10px] font-medium text-slate-500">Không có ảnh</div>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="mb-1 flex flex-wrap items-center gap-x-2 text-[11px]">
                              <span className="font-semibold text-sky-300">{item.day}</span>
                              <span className="text-slate-500">{item.date}</span>
                            </span>
                            <span className="block truncate text-sm font-semibold text-white">{item.title}</span>
                            <span className="mt-0.5 block truncate text-xs text-slate-500">{item.season} · {item.status}</span>
                            {item.show_at && (
                              <span className="mt-1 block truncate text-xs text-slate-400">
                                {new Date(item.show_at).toLocaleString('vi-VN', {
                                  day: '2-digit',
                                  month: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  hour12: false,
                                })}
                              </span>
                            )}
                          </span>
                          <span className="hidden shrink-0 text-xs font-medium text-sky-300 sm:inline">Chỉnh sửa</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleScheduleDelete(item.id)}
                          disabled={deletingScheduleId === item.id}
                          aria-label={`Xoá lịch chiếu ${item.title}`}
                          className="min-h-9 shrink-0 rounded-lg border border-rose-900 bg-rose-950/40 px-2.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-3"
                        >
                          {deletingScheduleId === item.id ? 'Đang xoá...' : 'Xoá'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {editingScheduleId && (
                <form onSubmit={handleEditScheduleSubmit} className="space-y-4">
                  <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div className="text-xs text-sky-300">
                       Đang sửa lịch: <span className="font-bold">{editScheduleForm.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={resetEditScheduleForm}
                      className="text-xs text-slate-400 hover:text-rose-300 btn-tap"
                    >
                       Huỷ
                    </button>
                  </div>

                  {/*  THÔNG TIN LỊCH CHIẾU — CARD VÀNG */}
                  <div className="space-y-3 border-b border-slate-800 pb-5">
                    <h3 className="text-sm font-bold text-sky-300">
                       Thông tin lịch chiếu
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor={`${scheduleFieldId}-edit-day`} className={label}>Ngày</label>
                        <select
                          id={`${scheduleFieldId}-edit-day`}
                          value={editScheduleForm.day}
                          onChange={(e) => {
                            const newDay = e.target.value;
                            setEditScheduleForm({
                              ...editScheduleForm,
                              day: newDay,
                              date: calculateDate(newDay),
                            });
                          }}
                          className={input}
                        >
                          <option value="HÔM NAY">HÔM NAY</option>
                          <option value="NGÀY MAI">NGÀY MAI</option>
                          <option value="THỨ 2">THỨ 2</option>
                          <option value="THỨ 3">THỨ 3</option>
                          <option value="THỨ 4">THỨ 4</option>
                          <option value="THỨ 5">THỨ 5</option>
                          <option value="THỨ 6">THỨ 6</option>
                          <option value="THỨ 7">THỨ 7</option>
                          <option value="CHỦ NHẬT">CHỦ NHẬT</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor={`${scheduleFieldId}-edit-date`} className={label}>Ngày cụ thể</label>
                        <input
                          id={`${scheduleFieldId}-edit-date`}
                          value={editScheduleForm.date}
                          onChange={(e) =>
                            setEditScheduleForm({ ...editScheduleForm, date: e.target.value })
                          }
                          placeholder="28/09"
                          className={input}
                        />
                      </div>
                    </div>

                    <DateTimePicker24h
                      value={editScheduleForm.show_at}
                      onChange={(val) =>
                        setEditScheduleForm({ ...editScheduleForm, show_at: val })
                      }
                      input={input}
                      label={label}
                    />

                    <div>
                      <label htmlFor={`${scheduleFieldId}-edit-status`} className={label}>Trạng thái</label>
                      <input
                        id={`${scheduleFieldId}-edit-status`}
                        value={editScheduleForm.status}
                        onChange={(e) =>
                          setEditScheduleForm({ ...editScheduleForm, status: e.target.value })
                        }
                        placeholder="Sắp chiếu"
                        className={input}
                      />
                    </div>
                  </div>

                  {/*  +  +  — CARD XANH DƯƠNG */}
                  <div className="min-w-0">
                    <MovieForm
                      movie={{
                        title: editScheduleForm.title,
                        title_goc: editScheduleForm.title_goc,
                        poster: editScheduleForm.poster,
                        season: editScheduleForm.season,
                        duration: editScheduleForm.duration,
                        tags: editScheduleForm.tags,
                        overview: editScheduleForm.overview,
                      }}
                      setMovie={(newMovie) => {
                        setEditScheduleForm({
                          ...editScheduleForm,
                          title: newMovie.title,
                          title_goc: newMovie.title_goc,
                          poster: newMovie.poster,
                          season: newMovie.season,
                          duration: newMovie.duration,
                          tags: newMovie.tags,
                          overview: newMovie.overview,
                        });
                      }}
                      seasons={editSeasons}
                      addSeason={() =>
                        setEditSeasons([
                          ...editSeasons,
                          {
                            name: `Phần ${editSeasons.length + 1}`,
                            facebook: '',
                            youtube: '',
                          },
                        ])
                      }
                      removeSeason={(i) =>
                        setEditSeasons(editSeasons.filter((_, idx) => idx !== i))
                      }
                      updateSeason={(i, key, value) => {
                        const newSeasons = [...editSeasons];
                        newSeasons[i][key] = value;
                        setEditSeasons(newSeasons);
                      }}
                      customLinks={editCustomLinks}
                      addCustomLink={() =>
                        setEditCustomLinks([
                          ...editCustomLinks,
                          { name: '', url: '', color: 'slate', icon: '' },
                        ])
                      }
                      removeCustomLink={(i) =>
                        setEditCustomLinks(editCustomLinks.filter((_, idx) => idx !== i))
                      }
                      updateCustomLink={(i, key, value) => {
                        const newLinks = [...editCustomLinks];
                        newLinks[i][key] = value;
                        setEditCustomLinks(newLinks);
                      }}
                      toggleTag={(tag) => {
                        const currentTags = editScheduleForm.tags
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean);

                        if (currentTags.includes(tag)) {
                          setEditScheduleForm({
                            ...editScheduleForm,
                            tags: currentTags.filter((t) => t !== tag).join(', '),
                          });
                        } else {
                          setEditScheduleForm({
                            ...editScheduleForm,
                            tags: [...currentTags, tag].join(', '),
                          });
                        }
                      }}
                      input={input}
                      label={label}
                    />
                  </div>

                  <div className="sticky bottom-0 z-20 flex flex-col-reverse gap-2 border-t border-slate-800 bg-slate-950 py-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={resetEditScheduleForm} disabled={loading} className="min-h-11 rounded-lg border border-slate-700 px-4 text-sm font-medium text-slate-300 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:opacity-50">Huỷ</button>
                    <button
                      type="submit"
                      disabled={loading}
                      aria-busy={loading}
                      className="min-h-11 rounded-lg bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                  </div>
                  {msg && <p className="text-sm text-slate-300" role="status">{msg}</p>}
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'manage' && (
        <div>
          <div className="mb-4 flex items-center justify-between gap-2">
            <p className="text-sm text-slate-400">Tổng cộng <span className="font-semibold text-white">{movies.length}</span> phim</p>
            {loadingMovies && <span className="text-xs text-slate-500" role="status">Đang cập nhật...</span>}
          </div>

          <label htmlFor="movie-search-manage" className="sr-only">Tìm kiếm phim</label>
          <input
            id="movie-search-manage"
            type="search"
            value={movieSearch}
            onChange={(e) => handleMovieSearch(e.target.value)}
            placeholder="Tìm phim theo tên, tên gốc hoặc ID..."
            aria-label="Tìm kiếm phim"
            className="w-full h-11 mb-4 rounded-xl bg-slate-900 border border-slate-800 px-4 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          />

          {loadingMovies && movies.length === 0 && (
            <p className="py-10 text-center text-sm text-slate-400" role="status">Đang tải danh sách phim...</p>
          )}
          {moviesError && (
            <div className="mb-4 flex flex-col gap-3 rounded-lg border border-rose-900 bg-rose-950/40 p-4 sm:flex-row sm:items-center sm:justify-between" role="alert">
              <p className="text-sm text-rose-200">{moviesError}</p>
              <button type="button" onClick={refreshMovies} disabled={loadingMovies} className="min-h-9 rounded-lg border border-rose-800 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-950 disabled:opacity-50">Thử tải lại</button>
            </div>
          )}
          {moviesLoaded && !loadingMovies && !moviesError && movies.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-700 px-4 py-12 text-center">
              <p className="text-sm font-medium text-slate-300">Chưa có phim nào</p>
              <p className="mt-1 text-xs text-slate-500">Danh sách phim sẽ hiển thị sau khi được thêm.</p>
            </div>
          )}

          <div className="space-y-2">
            {visibleMovies.map((m) => (
              <div key={m.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
                <img
                  src={m.poster}
                  alt={m.title}
                  width="48"
                  height="64"
                  loading="lazy"
                  decoding="async"
                  className="w-12 h-16 object-cover rounded-lg shrink-0 bg-[#1e293b]"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-white line-clamp-1">
                    {m.title}
                  </h3>
                  <p className="text-[10px] text-slate-500 line-clamp-1">
                    {m.title_goc || '—'}
                  </p>
                  <p className="text-[10px] text-slate-600 mt-0.5">ID: {m.id}</p>
                </div>
                <button
                  type="button"
                  aria-label={`Xoá phim ${m.title}`}
                  onClick={() => askDelete(m.id, m.title)}
                  disabled={deletingId === m.id}
                  className="min-h-9 shrink-0 rounded-lg border border-rose-900 bg-rose-950/50 px-3 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingId === m.id ? 'Đang xoá...' : 'Xoá'}
                </button>
              </div>
            ))}
          </div>

          {moviesLoaded && !loadingMovies && !moviesError && filteredMovies.length === 0 && movies.length > 0 && (
            <p className="text-center text-xs text-slate-500 py-6">
              Không tìm thấy phim phù hợp với từ khoá “{movieSearch}”.
            </p>
          )}

          {visibleMovieCount < filteredMovies.length && (
            <button
              type="button"
              onClick={showMoreMovies}
              className="w-full mt-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sky-300 text-sm font-bold btn-tap"
            >
              ＋ Hiển thị thêm {Math.min(12, filteredMovies.length - visibleMovieCount)} phim
              <span className="ml-1 text-slate-500">({visibleMovieCount}/{filteredMovies.length})</span>
            </button>
          )}
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="presentation">
          <div className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-900 p-5" role="dialog" aria-modal="true" aria-labelledby="confirm-delete-title">
            <div className="text-center mb-4">
              
              <h3 id="confirm-delete-title" className="mb-1 text-lg font-semibold text-white">Xoá phim?</h3>
              <p className="text-sm text-slate-400">
                Bạn sắp xoá{' '}
                <span className="text-rose-300 font-bold">"{confirmDelete.title}"</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-bold text-sm btn-tap"
              >
                Huỷ
              </button>
              <button
                type="button"
                onClick={doDelete}
                disabled={deletingId !== null}
                className="flex-1 rounded-lg bg-rose-700 py-2.5 text-sm font-semibold text-white hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                 Xoá
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3  anim-fadeInUp max-w-sm">
          <p className="text-sm text-white text-center">{toast}</p>
        </div>
      )}
          </div>
        </main>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// COMPONENT FORM PHIM
// ═══════════════════════════════════════════
function MovieForm({
  movie,
  setMovie,
  seasons,
  addSeason,
  removeSeason,
  updateSeason,
  customLinks,
  addCustomLink,
  removeCustomLink,
  updateCustomLink,
  toggleTag,
  input,
  label,
}) {
  const id = useId();
  const selectedTags = movie.tags.split(',').map((tag) => tag.trim()).filter(Boolean);

  return (
    <div className="space-y-6">
      <section aria-labelledby={`${id}-details-title`} className="space-y-4 border-b border-slate-800 pb-6">
        <div>
          <h2 id={`${id}-details-title`} className="text-base font-semibold text-white">Thông tin phim</h2>
          <p className="mt-1 text-xs text-slate-500">Tên hiển thị, poster và thông tin mô tả.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-title`} className={label}>Tên phim *</label>
            <input
              id={`${id}-title`}
              required
              value={movie.title}
              onChange={(e) => setMovie({ ...movie, title: e.target.value })}
              className={input}
              placeholder="VD: Quỷ Tiên Ô Đỏ"
            />
          </div>
          <div>
            <label htmlFor={`${id}-original-title`} className={label}>Tên gốc</label>
            <input
              id={`${id}-original-title`}
              value={movie.title_goc}
              onChange={(e) => setMovie({ ...movie, title_goc: e.target.value })}
              className={input}
              placeholder="Tên phim nguyên bản"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}-poster`} className={label}>Link ảnh poster *</label>
            <input
              id={`${id}-poster`}
              required
              value={movie.poster}
              onChange={(e) => setMovie({ ...movie, poster: e.target.value })}
              className={input}
              placeholder="https://... hoặc /posters/abc.jpg"
            />
          </div>
          <div>
            <label htmlFor={`${id}-season`} className={label}>Mùa / Phần</label>
            <input
              id={`${id}-season`}
              value={movie.season}
              onChange={(e) => setMovie({ ...movie, season: e.target.value })}
              className={input}
              placeholder="Mùa 9"
            />
          </div>
          <div>
            <label htmlFor={`${id}-duration`} className={label}>Thời lượng tổng</label>
            <input
              id={`${id}-duration`}
              value={movie.duration}
              onChange={(e) => setMovie({ ...movie, duration: e.target.value })}
              className={input}
              placeholder="28h 48p"
            />
          </div>
        </div>

        <fieldset className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="text-sm font-medium text-slate-300">Thể loại ({selectedTags.length} đã chọn)</legend>
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setMovie({ ...movie, tags: '' })}
                className="text-xs font-medium text-slate-400 underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                Xoá lựa chọn
              </button>
            )}
          </div>
          {selectedTags.length > 0 && (
            <div className="flex flex-wrap gap-2" aria-label="Các thể loại đã chọn">
              {selectedTags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-2 rounded-md border border-sky-800 bg-sky-950/60 px-2.5 py-1.5 text-xs font-medium text-sky-200">
                  {tag}
                  <button
                    type="button"
                    aria-label={`Bỏ thể loại ${tag}`}
                    onClick={() => toggleTag(tag)}
                    className="rounded px-1 text-sky-200 hover:bg-sky-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="grid max-h-52 grid-cols-2 gap-2 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 p-3 sm:grid-cols-3 lg:grid-cols-4">
            {GENRE_PRESETS.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleTag(tag)}
                  className={`min-h-9 rounded-md border px-2 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    isSelected
                      ? 'border-sky-700 bg-sky-950 text-sky-200'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${id}-overview`} className={label}>Mô tả phim</label>
          <textarea
            id={`${id}-overview`}
            value={movie.overview}
            onChange={(e) => setMovie({ ...movie, overview: e.target.value })}
            rows={4}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            placeholder="Nội dung phim..."
          />
        </div>
      </section>

      <section aria-labelledby={`${id}-links-title`} className="space-y-4 border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id={`${id}-links-title`} className="text-base font-semibold text-white">Liên kết tuỳ chỉnh</h2>
            <p className="mt-1 text-xs text-slate-500">Các nút liên hệ hoặc liên kết ngoài hiển thị cùng phim.</p>
          </div>
          <button
            type="button"
            onClick={addCustomLink}
            className="min-h-9 rounded-lg border border-slate-700 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            + Thêm liên kết
          </button>
        </div>

        <div className="divide-y divide-slate-800">
          {customLinks.map((link, i) => {
            const selectedColor = LINK_COLORS.find((color) => color.id === link.color);
            return (
              <div key={i} className="space-y-3 py-4 first:pt-0 last:pb-0">
                <div className="flex items-end gap-2">
                  <div className="min-w-0 flex-1">
                    <label htmlFor={`${id}-link-name-${i}`} className={label}>Tên liên kết</label>
                    <input
                      id={`${id}-link-name-${i}`}
                      value={link.name}
                      onChange={(e) => updateCustomLink(i, 'name', e.target.value)}
                      placeholder="VD: Vào nhóm Discord"
                      className={input}
                    />
                  </div>
                  {customLinks.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Xoá liên kết ${i + 1}`}
                      onClick={() => removeCustomLink(i)}
                      className="mb-0.5 min-h-10 shrink-0 rounded-lg border border-rose-900 bg-rose-950/50 px-3 text-xs font-medium text-rose-300 hover:bg-rose-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    >
                      Xoá
                    </button>
                  )}
                </div>
                <div>
                  <label htmlFor={`${id}-link-url-${i}`} className={label}>Đường dẫn</label>
                  <input
                    id={`${id}-link-url-${i}`}
                          value={link.url}
                    onChange={(e) => updateCustomLink(i, 'url', e.target.value)}
                    placeholder="https://..."
                    className={input}
                  />
                </div>

                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium text-slate-400">Biểu tượng</legend>
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                    {ICON_PRESETS.map((iconPreset) => {
                      const isSelected = link.icon === iconPreset.path;
                      return (
                        <button
                          key={iconPreset.path}
                          type="button"
                          aria-label={`Chọn biểu tượng ${iconPreset.name}`}
                          aria-pressed={isSelected}
                          onClick={() => {
                            updateCustomLink(i, 'icon', iconPreset.path);
                            updateCustomLink(i, 'color', iconPreset.color);
                          }}
                          className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg border p-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                            isSelected ? 'border-sky-700 bg-sky-950' : 'border-slate-800 bg-slate-950 hover:border-slate-600'
                          }`}
                        >
                          <img src={iconPreset.path} alt="" width="24" height="24" loading="lazy" decoding="async" className="h-6 w-6 object-contain" />
                          <span className="w-full truncate text-center text-[10px] text-slate-400">{iconPreset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div>
                    <label htmlFor={`${id}-link-icon-${i}`} className="mb-1.5 block text-xs font-medium text-slate-400">Hoặc nhập URL biểu tượng</label>
                    <input
                      id={`${id}-link-icon-${i}`}
                      value={link.icon || ''}
                      onChange={(e) => updateCustomLink(i, 'icon', e.target.value)}
                      placeholder="https://... hoặc /icons/custom.png"
                      className={input}
                    />
                  </div>
                </fieldset>

                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium text-slate-400">Màu hiển thị</legend>
                  <div className="flex flex-wrap gap-2">
                    {LINK_COLORS.map((color) => {
                      const active = link.color === color.id;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          aria-label={`Màu ${color.name}`}
                          aria-pressed={active}
                          onClick={() => updateCustomLink(i, 'color', color.id)}
                          className={`h-8 w-8 rounded-md border-2 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${color.bg} ${color.border} ${active ? 'ring-2 ring-sky-300' : 'opacity-60 hover:opacity-100'}`}
                        />
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <p className="mb-1.5 text-xs font-medium text-slate-400">Xem trước</p>
                  <div className={`flex min-h-10 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${selectedColor?.bg || 'bg-slate-900'} ${selectedColor?.border || 'border-slate-700'} ${selectedColor?.text || 'text-slate-200'}`}>
                    {link.icon && <img src={link.icon} alt="" width="16" height="16" loading="lazy" className="h-4 w-4 object-contain" />}
                    <span className="truncate">{link.name || 'Tên liên kết'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby={`${id}-seasons-title`} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id={`${id}-seasons-title`} className="text-base font-semibold text-white">Danh sách tập / mùa ({seasons.length})</h2>
            <p className="mt-1 text-xs text-slate-500">Tên phần và đường dẫn phát tập tương ứng.</p>
          </div>
          <button
            type="button"
            onClick={addSeason}
            className="min-h-9 rounded-lg border border-slate-700 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            + Thêm phần
          </button>
        </div>

        <div className="divide-y divide-slate-800">
          {seasons.map((season, i) => (
            <div key={i} className="space-y-3 py-4 first:pt-0 last:pb-0">
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${id}-season-name-${i}`} className={label}>Tên phần / tập</label>
                  <input
                    id={`${id}-season-name-${i}`}
                    value={season.name}
                    onChange={(e) => updateSeason(i, 'name', e.target.value)}
                    placeholder={`Phần ${i + 1}`}
                    className={input}
                  />
                </div>
                {seasons.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Xoá phần ${i + 1}`}
                    onClick={() => removeSeason(i)}
                    className="mb-0.5 min-h-10 shrink-0 rounded-lg border border-rose-900 bg-rose-950/50 px-3 text-xs font-medium text-rose-300 hover:bg-rose-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    Xoá
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${id}-season-facebook-${i}`} className={label}>Link Facebook</label>
                  <input
                    id={`${id}-season-facebook-${i}`}
                          value={season.facebook}
                    onChange={(e) => updateSeason(i, 'facebook', e.target.value)}
                    placeholder="https://facebook.com/..."
                    className={input}
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-season-youtube-${i}`} className={label}>Link YouTube</label>
                  <input
                    id={`${id}-season-youtube-${i}`}
                          value={season.youtube}
                    onChange={(e) => updateSeason(i, 'youtube', e.target.value)}
                    placeholder="https://youtube.com/..."
                    className={input}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
