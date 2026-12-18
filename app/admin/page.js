'use client';
import { useState, useEffect } from 'react';

// 🎨 BẢNG MÀU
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

// 🎨 BẢNG ICON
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

// 🏷 THỂ LOẠI
const GENRE_PRESETS = [
  'Hoàn Thành', 'Nữ Chính', 'Nam Chính', 'Tu Tiên', 'Vả mặt',
  'Xuyên Không', 'Hài Hước', 'Tình Cảm', 'Main Có Não', 'Nghịch tập',
  'Hệ Thống', 'Hiện Đại', 'Vô địch lưu', 'Xuyên Thư', 'Đô thị dị năng',
  'Trọng sinh', 'Fantasy', 'Kinh Dị', 'Mạt thế', 'Võng du',
  'Học đường', 'Võ hiệp', 'Vô hạn lưu', '3D','2D', 'Huyền huyễn',
  'Chiến đấu', 'Dị giới', 

];

// 📅 TÍNH NGÀY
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

// ⏰ COMPONENT CHỌN GIỜ 24H
function DateTimePicker24h({ value, onChange, input, label }) {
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

  const handleHourChange = (newHour) => {
    if (!datePart) {
      alert('Vui lòng chọn ngày trước!');
      return;
    }
    onChange(`${datePart}T${newHour}:${minutePart}`);
  };

  const handleMinuteChange = (newMinute) => {
    if (!datePart) {
      alert('Vui lòng chọn ngày trước!');
      return;
    }
    onChange(`${datePart}T${hourPart}:${newMinute}`);
  };

  return (
    <div>
      <label className={label}>⏰ Giờ xem được (24h)</label>
      <input
        type="date"
        value={datePart}
        onChange={(e) => handleDateChange(e.target.value)}
        className={input + ' mb-2'}
      />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-slate-500 font-bold mb-1 block">
            Giờ (00-23)
          </label>
          <select value={hourPart} onChange={(e) => handleHourChange(e.target.value)} className={input}>
            {Array.from({ length: 24 }, (_, i) => {
              const h = String(i).padStart(2, '0');
              return <option key={h} value={h}>{h}</option>;
            })}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 font-bold mb-1 block">
            Phút
          </label>
          <select value={minutePart} onChange={(e) => handleMinuteChange(e.target.value)} className={input}>
            {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>
      {value && (
        <div className="mt-2 p-2 rounded-lg bg-sky-500/10 border border-sky-500/30">
          <p className="text-[10px] text-sky-300 font-bold">
            ⏰ Sẽ hiện lúc:{' '}
            <span className="text-white">
              {datePart.split('-').reverse().join('/')} — {hourPart}:{minutePart}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

function AdminVisualStyles() {
  return (
    <style jsx global>{`
        @keyframes adminRise {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes adminPop {
          0% { opacity: 0; transform: translateY(8px) scale(.985); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .admin-shell .admin-panel-enter { animation: adminRise .34s cubic-bezier(.2,.7,.2,1) both; }
        .admin-shell .admin-modal-enter { animation: adminPop .22s ease-out both; }
        .admin-shell .admin-toast-enter { animation: adminRise .24s ease-out both; }
        .admin-shell .admin-field { color-scheme: dark; border: 1px solid rgba(148,163,184,.16); transition: border-color .2s ease, box-shadow .2s ease, background .2s ease; }
        .admin-shell .admin-field::placeholder { color: #64748b; }
        .admin-shell .admin-field:hover { border-color: rgba(148,163,184,.30); }
        .admin-shell .admin-field:focus { border-color: rgba(251,146,60,.62); box-shadow: 0 0 0 4px rgba(251,146,60,.09); outline: none; }
        .admin-shell .btn-tap { transition-property: transform, background-color, border-color, box-shadow, color, opacity; transition-duration: .2s; }
        .admin-shell .btn-tap:active:not(:disabled) { transform: scale(.98); }
        .admin-shell .btn-tap:focus-visible { outline: 2px solid rgba(125,211,252,.85); outline-offset: 3px; }
        .admin-shell .btn-tap:disabled { cursor: not-allowed; }
        .admin-shell input, .admin-shell select, .admin-shell textarea { min-width: 0; max-width: 100%; }
        .admin-shell .admin-card { min-width: 0; }
        @media (max-width: 640px) {
          .admin-shell { overflow-x: clip; }
          .admin-shell .admin-card { gap: .65rem; padding: .75rem; }
          .admin-shell .admin-card img { flex: 0 0 auto; }
          .admin-shell .admin-card h3 { overflow-wrap: anywhere; }
          .admin-shell button { touch-action: manipulation; }
          .admin-shell .admin-panel-enter { animation-duration: .18s; }
        }
        @media (prefers-reduced-motion: reduce) {
          .admin-shell *, .admin-shell *::before, .admin-shell *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
      `}</style>
  );
}

export default function AdminPage() {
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
  const [movieSearch, setMovieSearch] = useState('');
  const [visibleMovieCount, setVisibleMovieCount] = useState(12);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editingOriginalTitle, setEditingOriginalTitle] = useState('');

  // 📅 SCHEDULE STATE
  const [scheduleItems, setScheduleItems] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);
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

  // 🎯 EDIT SCHEDULE STATE
  const [editingScheduleId, setEditingScheduleId] = useState(null);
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

  const loadMovies = async () => {
    setLoadingMovies(true);
    try {
      const res = await fetch('/api/movies');
      const data = await res.json();
      setMovies(data.movies || []);
    } catch {
      setMovies([]);
    }
    setLoadingMovies(false);
  };

  const loadSchedule = async () => {
    setLoadingSchedule(true);
    try {
      const res = await fetch('/api/schedule');
      const data = await res.json();
      setScheduleItems(data.schedule || []);
    } catch {
      setScheduleItems([]);
    }
    setLoadingSchedule(false);
  };

  useEffect(() => {
    if (unlocked && (tab === 'manage' || tab === 'edit' || tab === 'add')) {
      loadMovies();
    }
  }, [unlocked, tab]);

  useEffect(() => {
    if (unlocked) {
      loadSchedule();
    }
  }, [unlocked, tab]);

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

      if (res.ok) {
        setUnlocked(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setLoginMsg('❌ ' + (data.error || 'Sai email hoặc mật khẩu'));
      }
    } catch {
      setLoginMsg('❌ Không kết nối được server');
    }

    setChecking(false);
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

  // 🎯 Bắt đầu sửa LỊCH CHIẾU
  const startEditSchedule = async (item) => {
    setEditingScheduleId(item.id);

    // Parse show_at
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

    // Fetch full movie info
    let fullMovie = null;
    let movieSeasons = [{ name: 'Phần 1', facebook: '', youtube: '' }];
    let movieLinks = [
      {
        name: 'Vào nhóm Discord',
        url: '',
        color: 'indigo',
        icon: '/icons/discord.png',
      },
    ];

    if (item.movie_id) {
      try {
        const res = await fetch(`/api/movies/${item.movie_id}`);
        if (res.ok) {
          const data = await res.json();
          fullMovie = data.movie;

          if (fullMovie.seasons?.length) {
            movieSeasons = fullMovie.seasons.map((s) => ({
              name: s.name || '',
              facebook: s.facebook || '',
              youtube: s.youtube || '',
            }));
          }

          if (fullMovie.custom_links?.length) {
            movieLinks = fullMovie.custom_links.map((l) => ({
              ...l,
              icon: l.icon || '',
            }));
          }
        }
      } catch (err) {
        console.error('Lỗi load movie:', err);
      }
    }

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
    setMsg('');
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
      const data = await res.json();

      if (data.success) {
        setMovies((prev) => prev.filter((m) => m.id !== id));
        setToast(`✅ Đã xoá "${title}"`);
        setTimeout(() => setToast(''), 2500);
        setTimeout(() => loadMovies(), 800);
      } else {
        setToast(`❌ Lỗi: ${data.error || 'Không rõ'}`);
        setTimeout(() => setToast(''), 3000);
      }
    } catch (err) {
      setToast(`❌ Lỗi: ${err.message}`);
      setTimeout(() => setToast(''), 3000);
    }

    setDeletingId(null);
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

    const validLinks = customLinks.filter(
      (l) => l.name.trim() && l.url.trim()
    );

    const movieData = {
      title: movie.title,
      title_goc: movie.title_goc,
      poster: movie.poster,
      season: movie.season,
      tags: movie.tags.split(',').map((t) => t.trim()).filter(Boolean),
      total_duration: movie.duration,
      overview: movie.overview,
      custom_links: validLinks,
      seasons,
    };

    try {
      let res, data;

      if (editingId) {
        res = await fetch('/api/movies/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, id: editingId, movie: movieData }),
        });
        data = await res.json();

        if (data.success) {
          setMsg('✅ Đã cập nhật!');
          setTimeout(() => {
            resetForm();
            setTab('edit');
            loadMovies();
          }, 1200);
        } else {
          setMsg('❌ Lỗi: ' + (data.error || 'Không rõ'));
        }
      } else {
        const newId = slugify(movie.title);
        res = await fetch('/api/movies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            password,
            movie: { id: newId, ...movieData },
          }),
        });
        data = await res.json();

        if (data.success) {
          setMsg('✅ Đã thêm!');
          resetForm();
          setTimeout(() => loadMovies(), 500);
        } else {
          setMsg('❌ Lỗi: ' + (data.error || 'Không rõ'));
        }
      }
    } catch (err) {
      setMsg('❌ Lỗi: ' + err.message);
    }

    setLoading(false);
  };

  // 🎯 SUBMIT SỬA LỊCH CHIẾU
  const handleEditScheduleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    const validLinks = editCustomLinks.filter(
      (l) => l.name.trim() && l.url.trim()
    );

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
      const data = await res.json();

      if (data.success) {
        setMsg('✅ Đã cập nhật lịch chiếu!');
        setTimeout(() => {
          resetEditScheduleForm();
          loadSchedule();
          loadMovies();
        }, 1200);
      } else {
        setMsg('❌ Lỗi: ' + (data.error || 'Không rõ'));
      }
    } catch (err) {
      setMsg('❌ Lỗi: ' + err.message);
    }

    setLoading(false);
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          item: scheduleForm,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setMsg('✅ Đã thêm lịch chiếu!');
        resetScheduleForm();
        setTimeout(() => loadSchedule(), 500);
      } else {
        setMsg('❌ Lỗi: ' + (data.error || 'Không rõ'));
      }
    } catch (err) {
      setMsg('❌ Lỗi: ' + err.message);
    }

    setLoading(false);
  };

  const handleNewMovieSchedule = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg('');

    const validLinks = customLinks.filter(
      (l) => l.name.trim() && l.url.trim()
    );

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
            tags: movie.tags.split(',').map((t) => t.trim()).filter(Boolean),
            total_duration: movie.duration,
            overview: movie.overview,
            custom_links: validLinks,
          },
          seasons: seasons,
        }),
      });
      const scheduleData = await scheduleRes.json();

      if (scheduleData.success) {
        setMsg('✅ Đã tạo phim + lịch chiếu!');
        resetForm();
        resetScheduleForm();
        setTimeout(() => {
          loadMovies();
          loadSchedule();
        }, 500);
      } else {
        setMsg('❌ Lỗi: ' + (scheduleData.error || 'Không rõ'));
      }
    } catch (err) {
      setMsg('❌ Lỗi: ' + err.message);
    }

    setLoading(false);
  };

  const handleScheduleDelete = async (id) => {
    const item = scheduleItems.find((s) => s.id === id);
    const hasMovie = item?.movie_id;

    const confirmMsg = hasMovie
      ? `⚠️ XOÁ LỊCH CHIẾU SẼ XOÁ LUÔN PHIM "${item.title}"!\n\nPhim sẽ bị xoá hoàn toàn khỏi web.\n\nBạn có chắc không?`
      : 'Xoá lịch chiếu này?';

    if (!confirm(confirmMsg)) return;

    try {
      const res = await fetch('/api/schedule/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, id }),
      });
      const data = await res.json();

      if (data.success) {
        if (data.deletedMovie) {
          setToast(`✅ Đã xoá lịch + phim "${item?.title || ''}"`);
        } else {
          setToast('✅ Đã xoá lịch chiếu');
        }
        setTimeout(() => setToast(''), 3000);
        loadSchedule();
        loadMovies();
      }
    } catch (err) {
      setToast('❌ Lỗi: ' + err.message);
      setTimeout(() => setToast(''), 2000);
    }
  };

  const input =
    'admin-field w-full h-11 rounded-xl card-bg px-4 text-sm text-slate-100 focus:outline-none focus:border-rose-400/70 focus:ring-4 focus:ring-rose-400/10';
  const label = 'text-[11px] font-semibold tracking-wide text-slate-400 mb-2 block';
  const normalizedMovieSearch = movieSearch.trim().toLocaleLowerCase('vi');
  const filteredMovies = movies.filter((m) => {
    if (!normalizedMovieSearch) return true;
    const searchable = `${m.title || ''} ${m.title_goc || ''} ${m.id || ''}`.toLocaleLowerCase('vi');
    return searchable.includes(normalizedMovieSearch);
  });
  const visibleMovies = filteredMovies.slice(0, visibleMovieCount);
  const showMoreMovies = () => setVisibleMovieCount((count) => Math.min(count + 12, filteredMovies.length));
  const handleMovieSearch = (value) => {
    setMovieSearch(value);
    setVisibleMovieCount(12);
  };

  // ═══════════════════════════════════════════
  // 🔐 FORM ĐĂNG NHẬP (EMAIL + MẬT KHẨU)
  // ═══════════════════════════════════════════
  if (!unlocked) {
    return (
      <div className="admin-shell relative isolate flex min-h-[85vh] items-center justify-center overflow-hidden px-4 py-10">
        <AdminVisualStyles />
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-amber-500/[0.10] blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-orange-500/[0.08] blur-3xl" />
        <div className="relative w-full max-w-[420px] anim-fadeInUp">
          <div className="rounded-[30px] border border-white/10 bg-gradient-to-br from-[#172238]/95 via-[#101a2d]/95 to-[#0d1525]/95 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.62)] backdrop-blur-2xl sm:p-9">
            {/* ICON */}
            <div className="flex justify-center mb-4">
              <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-amber-400/30 bg-gradient-to-br from-amber-400/20 to-orange-500/10 shadow-[0_12px_35px_rgba(245,158,11,0.16)] animate-[iconBounce_0.6s_cubic-bezier(0.34,1.56,0.64,1)_both]">
                <span className="text-3xl">🛡</span>
              </div>
            </div>

            {/* TIÊU ĐỀ */}
            <div className="text-center mb-6">
              <h1 className="mb-2 text-2xl font-black tracking-tight text-white sm:text-[28px]">
                Đăng nhập Quản trị
              </h1>
              <p className="text-xs leading-6 text-slate-400">
                Đăng nhập để quản lý phim, lịch chiếu và liên kết trên website.
              </p>
            </div>

            {/* FORM */}
            <form onSubmit={handleUnlock} className="space-y-5">
              {/* EMAIL */}
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block">
                  Email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
                    ✉
                  </span>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#111b2e] pl-11 pr-4 text-sm text-white placeholder:text-slate-500 transition-all focus:border-amber-400/70 focus:outline-none focus:ring-4 focus:ring-amber-400/10"
                  />
                </div>
              </div>

              {/* MẬT KHẨU */}
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block">
                  Mật khẩu
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
                    🔒
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#111b2e] pl-11 pr-4 text-sm text-white placeholder:text-slate-500 transition-all focus:border-amber-400/70 focus:outline-none focus:ring-4 focus:ring-amber-400/10"
                  />
                </div>
              </div>

              {/* NÚT ĐĂNG NHẬP */}
              <button
                type="submit"
                disabled={checking}
                className={`group relative mt-1 w-full overflow-hidden rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3.5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(251,146,60,0.28)] btn-tap transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(251,146,60,0.36)] ${
                  checking ? 'opacity-50' : ''
                }`}
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
                <span className="relative flex items-center justify-center gap-2">
                  <span className="text-lg">{checking ? '⏳' : '🔓'}</span>
                  <span>{checking ? 'Đang kiểm tra...' : 'Đăng nhập'}</span>
                </span>
              </button>

              {/* THÔNG BÁO LỖI */}
              {loginMsg && (
                <div className="text-sm text-center py-2.5 px-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 anim-fadeIn">
                  {loginMsg}
                </div>
              )}
            </form>
          </div>

          <p className="text-center text-[10px] text-slate-600 mt-4">
            Chỉ admin mới có thể truy cập trang này
          </p>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════
  // 🔓 SAU KHI ĐĂNG NHẬP
  // ═══════════════════════════════════════════
  return (
    <div className="admin-shell relative isolate min-h-[80vh] overflow-hidden px-3 py-6 sm:px-5 sm:py-10">
      <AdminVisualStyles />
      {/* Lớp nền ánh sáng nhẹ, giữ nguyên bảng màu tối hiện tại */}
      <div className="pointer-events-none absolute -top-32 left-1/4 h-80 w-80 rounded-full bg-rose-500/[0.09] blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-sky-500/[0.07] blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-0 h-80 w-80 rounded-full bg-amber-500/[0.06] blur-3xl" />

      <div className="relative mx-auto w-full max-w-5xl">
        <header className="mb-5 flex flex-col gap-5 rounded-[28px] border border-white/10 bg-gradient-to-br from-[#172238]/95 via-[#101a2d]/95 to-[#101827]/95 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:mb-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="min-w-0">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] animate-pulse" />
              CONTROL CENTER
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
              Quản trị <span className="grad-text">nội dung</span>
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-6 text-slate-400 sm:text-sm">
              Quản lý phim, tập phát sóng, lịch chiếu và liên kết trên hệ thống của bạn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <div className="flex min-w-[104px] items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-lg">🎬</span>
              <span className="min-w-0">
                <span className="block text-[9px] font-bold tracking-wider text-slate-500">PHIM</span>
                <strong className="block text-lg leading-5 text-white tabular-nums">{movies.length}</strong>
              </span>
            </div>
            <div className="flex min-w-[104px] items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-lg">📅</span>
              <span className="min-w-0">
                <span className="block text-[9px] font-bold tracking-wider text-slate-500">LỊCH CHIẾU</span>
                <strong className="block text-lg leading-5 text-white tabular-nums">{scheduleItems.length}</strong>
              </span>
            </div>
            <button
              onClick={() => {
                setUnlocked(false);
                setEmail('');
                setPassword('');
                resetForm();
                resetScheduleForm();
                setTab('add');
                setAddMode('movie');
              }}
              className="btn-tap inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 text-xs font-bold text-rose-200 hover:border-rose-300/40 hover:bg-rose-500/15 hover:text-white"
            >
              <span>🔒</span> Đăng xuất
            </button>
          </div>
        </header>

        <nav className="mb-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/[0.07] bg-[#0b1322]/80 p-1.5 shadow-lg backdrop-blur-xl sm:mb-6 sm:gap-3 sm:p-2" aria-label="Điều hướng quản trị">
        <button
          onClick={() => {
            setTab('add');
            resetForm();
            resetScheduleForm();
          }}
          aria-pressed={tab === 'add'}
          className={`min-h-[54px] rounded-xl px-2 py-3 text-[11px] font-bold btn-tap transition-all duration-300 sm:text-sm ${
            tab === 'add'
              ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-[0_8px_24px_rgba(244,63,94,0.22)] ring-1 ring-white/15'
              : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          <span className="mb-1 block text-base sm:inline sm:mb-0 sm:mr-2">✚</span>Thêm / Lịch
        </button>
        <button
          onClick={() => setTab('edit')}
          aria-pressed={tab === 'edit'}
          className={`min-h-[54px] rounded-xl px-2 py-3 text-[11px] font-bold btn-tap transition-all duration-300 sm:text-sm ${
            tab === 'edit'
              ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-[0_8px_24px_rgba(59,130,246,0.22)] ring-1 ring-white/15'
              : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          <span className="mb-1 block text-base sm:inline sm:mb-0 sm:mr-2">✏️</span>Sửa
        </button>
        <button
          onClick={() => setTab('manage')}
          aria-pressed={tab === 'manage'}
          className={`min-h-[54px] rounded-xl px-2 py-3 text-[11px] font-bold btn-tap transition-all duration-300 sm:text-sm ${
            tab === 'manage'
              ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-[0_8px_24px_rgba(244,63,94,0.22)] ring-1 ring-white/15'
              : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          <span className="mb-1 block text-base sm:inline sm:mb-0 sm:mr-2">🗑</span>Xoá
        </button>
        </nav>

        <main className="admin-panel-enter rounded-[26px] border border-white/[0.08] bg-[#0c1525]/80 p-3 shadow-[0_24px_70px_rgba(0,0,0,0.26)] backdrop-blur-xl sm:rounded-[30px] sm:p-6">
      {tab === 'add' && (
        <div className="admin-panel-enter">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-white/[0.07] bg-black/20 p-1.5">
            <button
              onClick={() => setAddMode('movie')}
              className={`min-h-[44px] rounded-xl px-3 py-2.5 text-xs font-bold btn-tap transition-all duration-300 flex items-center justify-center gap-2 ${
                addMode === 'movie'
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg ring-1 ring-white/15'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
              }`}
            >
              🎬 Thêm phim
            </button>
            <button
              onClick={() => setAddMode('schedule')}
              className={`min-h-[44px] rounded-xl px-3 py-2.5 text-xs font-bold btn-tap transition-all duration-300 flex items-center justify-center gap-2 ${
                addMode === 'schedule'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg ring-1 ring-white/15'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
              }`}
            >
              📅 Ra lịch phim
            </button>
          </div>

          {addMode === 'movie' && (
            <form onSubmit={handleSubmit} className="space-y-5">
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

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-white font-bold btn-tap ${
                  loading ? 'opacity-50' : ''
                }`}
              >
                {loading ? '⏳ Đang xử lý...' : '✚ Tạo phim'}
              </button>

              {msg && (
                <div role="status" aria-live="polite" className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-sm text-slate-200 shadow-inner admin-panel-enter">
                  {msg}
                </div>
              )}
            </form>
          )}

          {addMode === 'schedule' && (
            <div>
              <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.07] bg-black/25 p-1.5">
                <button
                  type="button"
                  onClick={() => setScheduleMode('existing')}
                  className={`min-h-[40px] rounded-lg px-2 py-2 text-[10px] font-bold btn-tap transition-all duration-300 sm:text-xs ${
                    scheduleMode === 'existing'
                      ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                  }`}
                >
                  🎬 Chọn phim có sẵn
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleMode('new')}
                  className={`min-h-[40px] rounded-lg px-2 py-2 text-[10px] font-bold btn-tap transition-all duration-300 sm:text-xs ${
                    scheduleMode === 'new'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                  }`}
                >
                  ➕ Tạo phim mới + Lên lịch
                </button>
              </div>

              {scheduleMode === 'existing' && (
                <form
                  onSubmit={handleScheduleSubmit}
                  className="admin-card card-bg rounded-2xl border border-white/[0.08] p-4 sm:p-5 mb-5 space-y-4 shadow-lg"
                >
                  <h3 className="text-sm font-bold text-amber-400 mb-2">
                    📅 Ra lịch chiếu (chọn phim có sẵn)
                  </h3>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={label}>Ngày</label>
                      <select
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
                      <label className={label}>Ngày cụ thể</label>
                      <input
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
                    <label className={label}>🎬 Chọn phim có sẵn</label>
                    <select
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
                        ✅ Đã chọn: <span className="text-white">{scheduleForm.title}</span>
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={label}>Mùa</label>
                      <input
                        value={scheduleForm.season}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, season: e.target.value })
                        }
                        placeholder="Mùa 9"
                        className={input}
                      />
                    </div>
                    <div>
                      <label className={label}>Trạng thái</label>
                      <input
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

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-sm btn-tap ${
                      loading ? 'opacity-50' : ''
                    }`}
                  >
                    {loading ? '⏳ Đang lưu...' : '📅 Thêm lịch chiếu'}
                  </button>

                  {msg && (
                    <div role="status" aria-live="polite" className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-xs text-slate-200 admin-panel-enter">
                      {msg}
                    </div>
                  )}
                </form>
              )}

              {scheduleMode === 'new' && (
                <form
                  onSubmit={handleNewMovieSchedule}
                  className="admin-card card-bg rounded-2xl border border-white/[0.08] p-4 sm:p-5 mb-5 space-y-4 shadow-lg"
                >
                  <h3 className="text-sm font-bold text-amber-400 mb-2">
                    🎬➕📅 Tạo phim mới + Lên lịch
                  </h3>

                  <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.10] to-orange-500/[0.04] p-4 space-y-3">
                    <h4 className="text-xs font-bold text-amber-300">
                      📅 Thông tin lịch chiếu
                    </h4>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={label}>Ngày</label>
                        <select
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
                        <label className={label}>Ngày cụ thể</label>
                        <input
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
                      <label className={label}>Trạng thái</label>
                      <input
                        value={scheduleForm.status}
                        onChange={(e) =>
                          setScheduleForm({ ...scheduleForm, status: e.target.value })
                        }
                        placeholder="Sắp chiếu"
                        className={input}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-500/[0.10] to-indigo-500/[0.04] p-4">
                    <h4 className="text-xs font-bold text-sky-300 mb-3">
                      🎬 Thông tin phim
                    </h4>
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
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-sm btn-tap ${
                      loading ? 'opacity-50' : ''
                    }`}
                  >
                    {loading ? '⏳ Đang xử lý...' : '🎬📅 Tạo phim + Lên lịch'}
                  </button>

                  {msg && (
                    <div role="status" aria-live="polite" className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-xs text-slate-200 admin-panel-enter">
                      {msg}
                    </div>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'edit' && (
        <div className="admin-panel-enter">
          <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl border border-white/[0.07] bg-black/20 p-1.5">
            <button
              onClick={() => {
                setEditMode('movie');
                resetForm();
              }}
              className={`min-h-[44px] rounded-xl px-3 py-2.5 text-xs font-bold btn-tap transition-all duration-300 flex items-center justify-center gap-2 ${
                editMode === 'movie'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg ring-1 ring-white/15'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
              }`}
            >
              🎬 Sửa phim
            </button>
            <button
              onClick={() => {
                setEditMode('schedule');
                resetEditScheduleForm();
              }}
              className={`min-h-[44px] rounded-xl px-3 py-2.5 text-xs font-bold btn-tap transition-all duration-300 flex items-center justify-center gap-2 ${
                editMode === 'schedule'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg ring-1 ring-white/15'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
              }`}
            >
              📅 Sửa lịch chiếu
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

                  <div className="relative mb-3">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">⌕</span>
                    <input
                      type="search"
                      value={movieSearch}
                      onChange={(e) => handleMovieSearch(e.target.value)}
                      placeholder="Tìm theo tên phim, tên gốc hoặc ID..."
                      aria-label="Tìm phim cần sửa"
                      className="admin-field h-11 w-full rounded-xl bg-black/20 pl-10 pr-4 text-sm text-white placeholder:text-slate-500"
                    />
                  </div>

                  {loadingMovies && movies.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-14 text-center text-sm text-slate-400">
                      Đang tải danh sách...
                    </div>
                  )}

                  {!loadingMovies && movies.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-14 text-center">
                      <div className="text-4xl mb-3 opacity-30">🎬</div>
                      <p className="text-sm text-slate-500">
                        Chưa có phim nào trong database
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    {visibleMovies.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => startEdit(m)}
                        className="admin-card group w-full card-bg rounded-2xl border border-white/[0.07] p-3.5 flex items-center gap-3.5 text-left btn-tap hover:-translate-y-0.5 hover:border-sky-400/40 hover:bg-white/[0.025] hover:shadow-xl transition-all duration-300"
                      >
                        <img
                          src={m.poster}
                          alt={m.title}
                          width="56"
                          height="76"
                          loading="lazy"
                          decoding="async"
                          fetchPriority="low"
                          className="h-[76px] w-[56px] object-cover rounded-xl shrink-0 bg-[#1e293b] ring-1 ring-white/10 shadow-lg"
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
                        <div className="text-sky-400 text-lg">✏️</div>
                      </button>
                    ))}
                  </div>
                  {!loadingMovies && filteredMovies.length === 0 && movies.length > 0 && (
                    <div className="rounded-xl border border-dashed border-white/10 py-8 text-center text-sm text-slate-500">
                      Không tìm thấy phim phù hợp.
                    </div>
                  )}
                  {visibleMovieCount < filteredMovies.length && (
                    <button
                      type="button"
                      onClick={showMoreMovies}
                      className="btn-tap mt-3 min-h-11 w-full rounded-xl border border-sky-400/25 bg-sky-500/10 px-4 py-2.5 text-sm font-bold text-sky-200 hover:border-sky-300/40 hover:bg-sky-500/15"
                    >
                      Hiển thị thêm {Math.min(12, filteredMovies.length - visibleMovieCount)} phim
                      <span className="ml-1 text-sky-300/70">({visibleMovieCount}/{filteredMovies.length})</span>
                    </button>
                  )}
                </div>
              )}

              {editingId && (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-sky-500/10 border border-sky-500/30">
                    <div className="text-xs text-sky-300">
                      ✏️ Đang sửa: <span className="font-bold">{editingOriginalTitle}</span>
                    </div>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs text-slate-400 hover:text-rose-300 btn-tap"
                    >
                      ✕ Huỷ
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

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-bold btn-tap ${
                      loading ? 'opacity-50' : ''
                    }`}
                  >
                    {loading ? '⏳ Đang lưu...' : '💾 Lưu thay đổi'}
                  </button>

                  {msg && (
                    <div role="status" aria-live="polite" className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-sm text-slate-200 shadow-inner admin-panel-enter">
                      {msg}
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {/* 🎯 SỬA LỊCH CHIẾU */}
          {editMode === 'schedule' && (
            <div>
              {!editingScheduleId && (
                <div>
                  <p className="text-xs text-slate-500 mb-3">
                    Chọn lịch chiếu cần sửa:
                  </p>

                  {loadingSchedule && scheduleItems.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-14 text-center text-sm text-slate-400">
                      Đang tải danh sách...
                    </div>
                  )}

                  {!loadingSchedule && scheduleItems.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-14 text-center">
                      <div className="text-4xl mb-3 opacity-30">📅</div>
                      <p className="text-sm text-slate-500">
                        Chưa có lịch chiếu nào
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    {scheduleItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => startEditSchedule(item)}
                        className="admin-card group w-full card-bg rounded-2xl border border-white/[0.07] p-3.5 flex items-center gap-3.5 text-left btn-tap hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-white/[0.025] hover:shadow-xl transition-all duration-300"
                      >
                        {item.poster ? (
                          <img
                            src={item.poster}
                            alt=""
                            width="56"
                            height="76"
                            loading="lazy"
                            decoding="async"
                            fetchPriority="low"
                            className="h-[76px] w-[56px] object-cover rounded-xl shrink-0 bg-[#1e293b] ring-1 ring-white/10 shadow-lg"
                          />
                        ) : (
                          <div className="h-[76px] w-[56px] rounded-xl bg-slate-700/70 flex items-center justify-center text-slate-400 text-xl shrink-0 ring-1 ring-white/10">
                            🎬
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[10px] font-bold text-amber-300">
                              {item.day}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {item.date}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-white line-clamp-1">
                            {item.title}
                          </h3>
                          <p className="text-[10px] text-slate-500 line-clamp-1">
                            {item.season} · {item.status}
                          </p>
                          {item.show_at && (
                            <p className="text-[10px] text-amber-400 font-bold truncate mt-0.5">
                              ⏰{' '}
                              {new Date(item.show_at).toLocaleString('vi-VN', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                                hour12: false,
                              })}
                            </p>
                          )}
                        </div>
                        <div className="text-amber-400 text-lg">✏️</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {editingScheduleId && (
                <form onSubmit={handleEditScheduleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <div className="text-xs text-amber-300">
                      ✏️ Đang sửa lịch: <span className="font-bold">{editScheduleForm.title}</span>
                    </div>
                    <button
                      type="button"
                      onClick={resetEditScheduleForm}
                      className="text-xs text-slate-400 hover:text-rose-300 btn-tap"
                    >
                      ✕ Huỷ
                    </button>
                  </div>

                  {/* 📅 THÔNG TIN LỊCH CHIẾU — CARD VÀNG */}
                  <div className="admin-card rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.08] to-orange-500/[0.025] p-4 sm:p-5 space-y-4 shadow-lg">
                    <h3 className="text-sm font-bold text-amber-300">
                      📅 Thông tin lịch chiếu
                    </h3>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className={label}>Ngày</label>
                        <select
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
                        <label className={label}>Ngày cụ thể</label>
                        <input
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
                      <label className={label}>Trạng thái</label>
                      <input
                        value={editScheduleForm.status}
                        onChange={(e) =>
                          setEditScheduleForm({ ...editScheduleForm, status: e.target.value })
                        }
                        placeholder="Sắp chiếu"
                        className={input}
                      />
                    </div>
                  </div>

                  {/* 🎬 + 🔗 + 🎞 — CARD XANH DƯƠNG */}
                  <div className="admin-card rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-500/[0.07] to-indigo-500/[0.025] p-4 sm:p-5 shadow-lg">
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

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold btn-tap ${
                      loading ? 'opacity-50' : ''
                    }`}
                  >
                    {loading ? '⏳ Đang lưu...' : '💾 Lưu thay đổi'}
                  </button>

                  {msg && (
                    <div role="status" aria-live="polite" className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-center text-sm text-slate-200 shadow-inner admin-panel-enter">
                      {msg}
                    </div>
                  )}
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'manage' && (
        <div className="admin-panel-enter">
          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Đang hiển thị <span className="font-bold text-amber-400">{Math.min(visibleMovieCount, filteredMovies.length)}</span> / <span className="font-bold text-amber-400">{filteredMovies.length}</span> phim
              {normalizedMovieSearch && <span className="ml-1 text-slate-600">(lọc từ {movies.length} phim)</span>}
            </p>
            <button
              onClick={loadMovies}
              disabled={loadingMovies}
              className="text-xs px-3 py-1.5 rounded-lg card-bg text-slate-300 btn-tap"
            >
              {loadingMovies ? '⏳ Đang tải...' : '🔄 Làm mới'}
            </button>
          </div>

          <div className="relative mb-4">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">⌕</span>
            <input
              type="search"
              value={movieSearch}
              onChange={(e) => handleMovieSearch(e.target.value)}
              placeholder="Tìm phim theo tên, tên gốc hoặc ID..."
              aria-label="Tìm kiếm phim trong danh sách quản lý"
              className="admin-field h-12 w-full rounded-xl bg-black/20 pl-10 pr-4 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          {loadingMovies && movies.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-14 text-center text-sm text-slate-400">
              Đang tải danh sách...
            </div>
          )}

          {!loadingMovies && movies.length === 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-14 text-center">
              <div className="text-4xl mb-3 opacity-30">🎬</div>
              <p className="text-sm text-slate-500">Chưa có phim nào</p>
            </div>
          )}

          <div className="space-y-2">
            {visibleMovies.map((m) => (
              <div key={m.id} className="admin-card card-bg rounded-2xl border border-white/[0.07] p-3.5 flex min-w-0 items-center gap-3 transition-all duration-300 hover:border-rose-400/25">
                <img
                  src={m.poster}
                  alt={m.title}
                  width="56"
                  height="76"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  className="h-[76px] w-[56px] object-cover rounded-xl shrink-0 bg-[#1e293b] ring-1 ring-white/10 shadow-lg"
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
                  onClick={() => askDelete(m.id, m.title)}
                  disabled={deletingId === m.id}
                  className="shrink-0 w-9 h-9 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 btn-tap flex items-center justify-center disabled:opacity-50"
                >
                  {deletingId === m.id ? '⏳' : '🗑'}
                </button>
              </div>
            ))}
          </div>
          {!loadingMovies && filteredMovies.length === 0 && movies.length > 0 && (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-10 text-center text-sm text-slate-500">
              Không tìm thấy phim phù hợp với từ khoá “{movieSearch}”.
            </div>
          )}
          {visibleMovieCount < filteredMovies.length && (
            <button
              type="button"
              onClick={showMoreMovies}
              className="btn-tap mt-4 min-h-12 w-full rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-200 hover:border-amber-300/40 hover:bg-amber-500/15"
            >
              ＋ Hiển thị thêm {Math.min(12, filteredMovies.length - visibleMovieCount)} phim
              <span className="ml-1 text-amber-300/70">({visibleMovieCount}/{filteredMovies.length})</span>
            </button>
          )}
        </div>
      )}

        </main>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030712]/80 p-4 backdrop-blur-md anim-fadeIn">
          <div className="admin-modal-enter w-full max-w-sm rounded-[26px] border border-white/10 bg-[#101a2d] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.65)]">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">⚠️</div>
              <h3 className="text-lg font-bold text-white mb-1">Xoá phim?</h3>
              <p className="text-sm text-slate-400">
                Bạn sắp xoá{' '}
                <span className="text-rose-300 font-bold">"{confirmDelete.title}"</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-xl card-bg text-slate-300 font-bold text-sm btn-tap"
              >
                Huỷ
              </button>
              <button
                onClick={doDelete}
                className="flex-1 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-sm btn-tap"
              >
                🗑 Xoá
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="admin-toast-enter fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border border-white/10 bg-[#172238]/95 px-4 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:bottom-8">
          <p className="text-sm text-white text-center">{toast}</p>
        </div>
      )}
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
  return (
    <>
      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
      <div>
        <label className={label}>Tên phim *</label>
        <input
          required
          value={movie.title}
          onChange={(e) => setMovie({ ...movie, title: e.target.value })}
          className={input}
          placeholder="VD: Quỷ Tiên Ô Đỏ"
        />
      </div>

      <div>
        <label className={label}>Tên gốc</label>
        <input
          value={movie.title_goc}
          onChange={(e) => setMovie({ ...movie, title_goc: e.target.value })}
          className={input}
          placeholder="Ta Chính Là Quỷ Tiên Đế"
        />
      </div>

      <div className="sm:col-span-2">
        <label className={label}>Link ảnh poster *</label>
        <input
          required
          value={movie.poster}
          onChange={(e) => setMovie({ ...movie, poster: e.target.value })}
          className={input}
          placeholder="https://... hoặc /posters/abc.jpg"
        />
        {movie.poster && (
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-black/20 p-3">
            <img
              src={movie.poster}
              alt="Xem trước poster"
              width="56"
              height="80"
              decoding="async"
              className="h-20 w-14 shrink-0 rounded-lg bg-[#1e293b] object-cover shadow-lg ring-1 ring-white/10"
              onError={(e) => { e.currentTarget.style.opacity = '0.25'; }}
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-200">Xem trước poster</p>
              <p className="mt-1 break-all text-[10px] leading-5 text-slate-500">Ảnh sẽ được sử dụng làm ảnh đại diện cho phim.</p>
            </div>
          </div>
        )}
      </div>

      <div>
        <label className={label}>Mùa (VD: Mùa 9, Phần 2...)</label>
        <input
          value={movie.season}
          onChange={(e) => setMovie({ ...movie, season: e.target.value })}
          className={input}
          placeholder="Mùa 9"
        />
      </div>

      <div>
        <label className={label}>Thời lượng tổng</label>
        <input
          value={movie.duration}
          onChange={(e) => setMovie({ ...movie, duration: e.target.value })}
          className={input}
          placeholder="28h 48p"
        />
      </div>
      </section>

      <section className="space-y-3.5">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-bold text-slate-400">
            Thể loại ({movie.tags.split(',').filter((t) => t.trim()).length} đã chọn)
          </label>
          {movie.tags && (
            <button
              type="button"
              onClick={() => setMovie({ ...movie, tags: '' })}
              className="text-[10px] text-rose-300 hover:text-rose-200 btn-tap font-bold"
            >
              ✕ Xoá hết
            </button>
          )}
        </div>

        {movie.tags.split(',').filter((t) => t.trim()).length > 0 && (
          <div className="mb-2 p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 flex flex-wrap gap-1.5">
            {movie.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
              .map((tag, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/20 border border-amber-500/40 text-[10px] font-bold text-amber-300"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className="text-amber-300 hover:text-rose-300 font-bold"
                  >
                    ✕
                  </button>
                </span>
              ))}
          </div>
        )}

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-1.5 max-h-[220px] overflow-y-auto no-scrollbar p-2 rounded-xl bg-black/30 border border-white/5">
          {GENRE_PRESETS.map((tag) => {
            const isSelected = movie.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
              .includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`px-2 py-1.5 rounded-lg text-[10px] font-bold btn-tap transition-all border ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-400 shadow-lg scale-105'
                    : 'bg-[#151d2e] text-slate-400 border-[#1e293b] hover:text-slate-200 hover:border-amber-500/50'
                }`}
              >
                {isSelected && '✓ '}
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className={label}>Mô tả phim</label>
        <textarea
          value={movie.overview}
          onChange={(e) => setMovie({ ...movie, overview: e.target.value })}
          rows={3}
          className="admin-field w-full rounded-xl card-bg px-4 py-3 text-sm leading-6 focus:outline-none focus:border-rose-400/70 focus:ring-4 focus:ring-rose-400/10"
          placeholder="Nội dung phim..."
        />
      </div>
      </section>

      <hr className="my-5 border-white/10" />

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-sky-400">
          🔗 Link liên hệ ({customLinks.length})
        </h2>
        <button
          type="button"
          onClick={addCustomLink}
          className="text-xs px-3 py-1.5 rounded-lg bg-sky-500/20 text-sky-300 border border-sky-500/30 btn-tap"
        >
          + Thêm link
        </button>
      </div>

      {customLinks.map((link, i) => {
        const selectedColor = LINK_COLORS.find((c) => c.id === link.color);
        return (
          <div key={i} className="admin-card card-bg rounded-2xl border border-white/[0.07] p-4 space-y-3 shadow-sm transition-all duration-300 hover:border-white/[0.14]">
            <div className="flex items-center gap-2">
              <input
                value={link.name}
                onChange={(e) => updateCustomLink(i, 'name', e.target.value)}
                placeholder="Tên (VD: Vào nhóm Discord...)"
                className="admin-field h-10 flex-1 rounded-xl bg-black/25 px-3 text-sm font-semibold"
              />
              {customLinks.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeCustomLink(i)}
                  className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 btn-tap"
                >
                  ✕
                </button>
              )}
            </div>

            <input
              value={link.url}
              onChange={(e) => updateCustomLink(i, 'url', e.target.value)}
              placeholder="https://..."
              className="admin-field h-10 w-full rounded-xl bg-black/25 px-3 text-xs"
            />

            <div>
              <label className="text-[10px] font-bold text-slate-500 mb-1.5 block">
                Icon
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {ICON_PRESETS.map((ic, idx) => {
                  const isSelected = link.icon === ic.path;
                  return (
                    <button
                      key={idx}
                      type="button"
                      title={ic.name}
                      onClick={() => {
                        updateCustomLink(i, 'icon', ic.path);
                        updateCustomLink(i, 'color', ic.color);
                      }}
                      className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-1 p-1.5 transition-all border-2 ${
                        isSelected
                          ? 'border-sky-400 bg-sky-500/20 scale-105 shadow-[0_0_12px_rgba(56,189,248,0.5)]'
                          : 'border-white/10 bg-black/30 hover:border-sky-400/50 hover:bg-black/50'
                      }`}
                    >
                      <img src={ic.path} alt={ic.name} className="w-6 h-6 object-contain" loading="lazy" />
                      <span className="text-[8px] text-slate-400 font-bold truncate w-full text-center">
                        {ic.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2">
                <label className="text-[10px] text-slate-500 font-bold block mb-1">
                  Hoặc dán URL icon tùy chỉnh:
                </label>
                <input
                  value={link.icon || ''}
                  onChange={(e) => updateCustomLink(i, 'icon', e.target.value)}
                  placeholder="https://..."
                  className="admin-field h-9 w-full rounded-xl bg-black/30 px-3 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 mb-1.5 block">
                Màu hiển thị
              </label>
              <div className="flex flex-wrap gap-1.5">
                {LINK_COLORS.map((c) => {
                  const active = link.color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => updateCustomLink(i, 'color', c.id)}
                      title={c.name}
                      className={`w-7 h-7 rounded-lg border-2 transition-all ${c.bg} ${c.border} ${
                        active ? 'scale-110 ring-2 ring-white/50 shadow-lg' : 'opacity-60 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 mb-1.5 block">
                Xem trước
              </label>
              <div
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 ${selectedColor?.bg} ${selectedColor?.border} ${selectedColor?.text}`}
              >
                {link.icon && <img src={link.icon} alt="" className="w-4 h-4 object-contain" />}
                <span className="truncate">{link.name || 'Tên link'}</span>
              </div>
            </div>
          </div>
        );
      })}

      <hr className="my-5 border-white/10" />

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-bold text-amber-400">
          🎞 Danh sách tập ({seasons.length})
        </h2>
        <button
          type="button"
          onClick={addSeason}
          className="text-xs px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/30 btn-tap"
        >
          + Thêm tập
        </button>
      </div>

      {seasons.map((s, i) => (
        <div key={i} className="admin-card card-bg rounded-2xl border border-white/[0.07] p-4 space-y-3 shadow-sm transition-all duration-300 hover:border-white/[0.14]">
          <div className="flex items-center gap-2">
            <input
              value={s.name}
              onChange={(e) => updateSeason(i, 'name', e.target.value)}
              placeholder="Tên tập"
              className="admin-field h-10 flex-1 rounded-xl bg-black/25 px-3 text-sm"
            />
            {seasons.length > 1 && (
              <button
                type="button"
                onClick={() => removeSeason(i)}
                className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 btn-tap"
              >
                ✕
              </button>
            )}
          </div>
          <input
            value={s.facebook}
            onChange={(e) => updateSeason(i, 'facebook', e.target.value)}
            placeholder="Link Facebook"
            className="admin-field h-10 w-full rounded-xl bg-black/25 px-3 text-xs"
          />
          <input
            value={s.youtube}
            onChange={(e) => updateSeason(i, 'youtube', e.target.value)}
            placeholder="Link YouTube (nếu có)"
            className="admin-field h-10 w-full rounded-xl bg-black/25 px-3 text-xs"
          />
        </div>
      ))}
    </>
  );
}
