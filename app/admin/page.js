'use client';
import { useState, useEffect, useMemo } from 'react';
import ImageUploader from '@/components/ImageUploader';


function AdminIcon({ name, className = 'h-4 w-4' }) {
  let shape = null;
  switch (name) {
    case 'shield':
      shape = <><path d="M12 3 20 6v5c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>;
      break;
    case 'mail':
      shape = <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>;
      break;
    case 'lock':
      shape = <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>;
      break;
    case 'unlock':
      shape = <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 7.5-2" /></>;
      break;
    case 'add':
      shape = <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><path d="M12 8v8M8 12h8" /></>;
      break;
    case 'edit':
      shape = <><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /><path d="M13 20h7" /></>;
      break;
    case 'trash':
      shape = <><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></>;
      break;
    case 'activity':
      shape = <><path d="M3 12h4l3-8 4 16 3-8h4" /></>;
      break;
    case 'calendar':
      shape = <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>;
      break;
    case 'film':
      shape = <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></>;
      break;
    case 'logout':
      shape = <><path d="M10 17 15 12 10 7M15 12H3" /><path d="M13 4h5a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-5" /></>;
      break;
    case 'refresh':
      shape = <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9A7 7 0 0 1 18 6l2 1M4 17l2 1a7 7 0 0 0 12.4-3" /></>;
      break;
    default:
      shape = <><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>;
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {shape}
    </svg>
  );
}

function AdminStyles() {
  return (
    <style jsx global>{`
      @keyframes admin-page-in {
        from { opacity: 0; transform: translateY(12px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @keyframes admin-panel-in {
        from { opacity: 0; transform: translateY(9px) scale(.995); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes admin-modal-in {
        from { opacity: 0; transform: translateY(14px) scale(.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes admin-toast-in {
        from { opacity: 0; transform: translate(-50%, 12px); }
        to { opacity: 1; transform: translate(-50%, 0); }
      }
      @keyframes admin-spin { to { transform: rotate(360deg); } }
      @keyframes admin-shimmer {
        0% { transform: translateX(-120%); }
        100% { transform: translateX(220%); }
      }

      .admin-page {
        --admin-bg: #090f1a;
        --admin-panel: #101a29;
        --admin-panel-soft: #0c1522;
        --admin-border: rgba(148, 163, 184, .14);
        --admin-muted: #8290a5;
        --admin-accent: #3b82f6;
        position: relative;
        isolation: isolate;
        max-width: 1120px;
        color: #e6edf7;
        animation: admin-page-in .45s cubic-bezier(.2,.7,.2,1) both;
      }
      .admin-page::before {
        content: "";
        position: absolute;
        z-index: -1;
        pointer-events: none;
        width: 520px;
        height: 520px;
        top: -210px;
        right: -180px;
        border-radius: 999px;
        background: radial-gradient(circle, rgba(37,99,235,.10), transparent 68%);
      }
      .admin-page > div:first-of-type {
        position: relative;
        padding: 20px 22px;
        margin-bottom: 18px;
        border: 1px solid var(--admin-border);
        border-radius: 18px;
        background: linear-gradient(140deg, rgba(17,27,43,.98), rgba(12,20,33,.96));
        box-shadow: 0 12px 34px rgba(0,0,0,.12);
      }
      .admin-page > div:first-of-type h1 {
        color: #f8fafc;
        letter-spacing: -.04em;
        font-size: 25px;
        line-height: 1.15;
      }
      .admin-page > div:first-of-type h1::after {
        content: "CONTROL CENTER";
        display: block;
        margin-top: 7px;
        color: #718198;
        font-size: 9px;
        font-weight: 800;
        letter-spacing: .22em;
      }
      .admin-page > div:first-of-type button {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 12px;
        border: 1px solid rgba(248,113,113,.16);
        border-radius: 10px;
        background: rgba(248,113,113,.06);
        color: #fca5a5;
        transition: background .2s ease, border-color .2s ease, transform .2s ease;
      }
      .admin-page > div:first-of-type button:hover {
        background: rgba(248,113,113,.12);
        border-color: rgba(248,113,113,.35);
        transform: translateY(-1px);
      }
      .admin-page > .grid.grid-cols-4 {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
        padding: 6px;
        border: 1px solid var(--admin-border);
        border-radius: 15px;
        background: rgba(13,22,36,.92);
        box-shadow: inset 0 1px 0 rgba(255,255,255,.025);
      }
      .admin-page > .grid.grid-cols-4 button {
        min-height: 46px;
        border: 1px solid transparent;
        border-radius: 10px;
        background: transparent;
        color: #8d9bb0;
        transition: color .2s ease, background .2s ease, border-color .2s ease, transform .2s ease;
      }
      .admin-page > .grid.grid-cols-4 button:hover {
        color: #e6edf7;
        background: rgba(148,163,184,.07);
      }
      .admin-page > .grid.grid-cols-4 button[class*="from-"] {
        color: #fff !important;
        background: #2563eb !important;
        border-color: rgba(96,165,250,.28) !important;
        box-shadow: 0 5px 16px rgba(37,99,235,.20) !important;
      }
      .admin-page > div:nth-of-type(3) {
        animation: admin-panel-in .34s cubic-bezier(.2,.7,.2,1) both;
      }
      .admin-page .card-bg {
        border: 1px solid var(--admin-border);
        background-color: var(--admin-panel);
        transition: border-color .2s ease, background-color .2s ease, box-shadow .2s ease, transform .2s ease;
      }
      .admin-page form.card-bg,
      .admin-page .rounded-2xl.card-bg {
        border-color: rgba(148,163,184,.16);
        background: linear-gradient(155deg, rgba(17,27,43,.98), rgba(12,20,32,.98));
        box-shadow: 0 12px 30px rgba(0,0,0,.10);
      }
      .admin-page input:not([type="checkbox"]),
      .admin-page select,
      .admin-page textarea {
        color: #e8eef8;
        background-color: rgba(5,12,22,.56);
        border: 1px solid rgba(125,145,170,.20);
        border-radius: 11px;
        transition: border-color .18s ease, box-shadow .18s ease, background-color .18s ease;
      }
      .admin-page input:not([type="checkbox"]):hover,
      .admin-page select:hover,
      .admin-page textarea:hover {
        border-color: rgba(125,145,170,.38);
      }
      .admin-page input:not([type="checkbox"]):focus,
      .admin-page select:focus,
      .admin-page textarea:focus {
        outline: none;
        border-color: rgba(59,130,246,.72) !important;
        background-color: rgba(8,19,34,.92);
        box-shadow: 0 0 0 3px rgba(59,130,246,.13);
      }
      .admin-page input::placeholder,
      .admin-page textarea::placeholder { color: #65748a; }
      .admin-page select option { background: #101a29; color: #e8eef8; }
      .admin-page label { color: #a7b4c7; }
      .admin-page button {
        -webkit-tap-highlight-color: transparent;
        transition: transform .18s ease, background-color .18s ease, border-color .18s ease, color .18s ease, box-shadow .18s ease;
      }
      .admin-page button:not(:disabled):active { transform: scale(.975); }
      .admin-page button:disabled { cursor: not-allowed; }
      .admin-page button[class*="from-rose-500"],
      .admin-page button[class*="from-sky-500"],
      .admin-page button[class*="from-amber-500"] {
        background-image: none !important;
        background-color: #2563eb !important;
        border: 1px solid rgba(96,165,250,.28) !important;
        box-shadow: 0 5px 16px rgba(37,99,235,.16) !important;
      }
      .admin-page button[class*="from-rose-500"]:hover,
      .admin-page button[class*="from-sky-500"]:hover,
      .admin-page button[class*="from-amber-500"]:hover {
        background-color: #3478f6 !important;
        box-shadow: 0 8px 22px rgba(37,99,235,.24) !important;
        transform: translateY(-1px);
      }
      .admin-page .flex.gap-2.mb-5.p-1,
      .admin-page .flex.gap-1\.5.mb-4.p-1 {
        border: 1px solid var(--admin-border);
        background: rgba(5,12,22,.62);
      }
      .admin-page .flex.gap-2.mb-5.p-1 button,
      .admin-page .flex.gap-1\.5.mb-4.p-1 button {
        border-radius: 10px;
        min-height: 39px;
      }
      .admin-page .flex.gap-2.mb-5.p-1 button[class*="from-"],
      .admin-page .flex.gap-1\.5.mb-4.p-1 button[class*="from-"] {
        background: #1d4ed8 !important;
        box-shadow: 0 4px 14px rgba(37,99,235,.18) !important;
      }
      .admin-page .space-y-2 > .card-bg,
      .admin-page .space-y-2 > button.card-bg,
      .admin-page button.w-full.card-bg {
        border-color: rgba(148,163,184,.14);
        background: rgba(15,25,40,.92);
      }
      .admin-page button.w-full.card-bg:hover {
        border-color: rgba(96,165,250,.38);
        background: #142238;
        transform: translateX(3px);
      }
      .admin-page img[loading="lazy"] {
        background: #152238;
        transition: transform .25s ease, filter .25s ease;
      }
      .admin-page button.w-full.card-bg:hover img[loading="lazy"] { transform: scale(1.035); }
      .admin-page .fixed.inset-0 {
        animation: admin-page-in .2s ease both;
      }
      .admin-page .fixed.inset-0 > div {
        animation: admin-modal-in .25s cubic-bezier(.2,.75,.25,1) both;
        border: 1px solid rgba(148,163,184,.20);
        box-shadow: 0 24px 80px rgba(0,0,0,.42);
      }
      .admin-page .fixed.bottom-24 {
        animation: admin-toast-in .24s cubic-bezier(.2,.75,.25,1) both;
        border: 1px solid rgba(148,163,184,.18);
        background: #142033;
      }
      .admin-page .animate-spin { animation: admin-spin .8s linear infinite; }
      .admin-page hr { border-color: rgba(148,163,184,.16); }
      .admin-page .admin-section-title {
        display: flex;
        align-items: center;
        gap: 10px;
        color: #e5edf8;
        font-size: 14px;
        font-weight: 800;
        letter-spacing: -.01em;
      }
      .admin-page .admin-section-title::before {
        content: "";
        width: 3px;
        height: 17px;
        border-radius: 9px;
        background: #3b82f6;
      }

      .admin-login-page {
        position: relative;
        min-height: 80vh;
        isolation: isolate;
        background: radial-gradient(ellipse at 50% 35%, rgba(37,99,235,.09), transparent 52%);
      }
      .admin-login-card {
        position: relative;
        overflow: hidden;
        border: 1px solid rgba(148,163,184,.18) !important;
        border-radius: 22px !important;
        background: linear-gradient(150deg, #111c2c, #0b1320) !important;
        box-shadow: 0 24px 70px rgba(0,0,0,.34) !important;
        animation: admin-panel-in .5s cubic-bezier(.2,.7,.2,1) both;
      }
      .admin-login-card::before {
        content: "";
        position: absolute;
        left: 12%; right: 12%; top: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(96,165,250,.65), transparent);
      }
      .admin-login-card input {
        color: #e8eef8 !important;
        background: rgba(5,12,22,.56) !important;
        border: 1px solid rgba(125,145,170,.20) !important;
        border-radius: 11px !important;
        transition: border-color .18s ease, box-shadow .18s ease !important;
      }
      .admin-login-card input:focus {
        border-color: rgba(59,130,246,.72) !important;
        box-shadow: 0 0 0 3px rgba(59,130,246,.13) !important;
      }
      .admin-login-card button[type="submit"] {
        background: #2563eb !important;
        border: 1px solid rgba(96,165,250,.35) !important;
        box-shadow: 0 8px 22px rgba(37,99,235,.20) !important;
      }
      .admin-login-card button[type="submit"]:hover {
        background: #3478f6 !important;
        transform: translateY(-1px);
        box-shadow: 0 12px 28px rgba(37,99,235,.28) !important;
      }

      @media (max-width: 640px) {
        .admin-page { padding-left: 12px !important; padding-right: 12px !important; }
        .admin-page > div:first-of-type { padding: 16px; border-radius: 15px; }
        .admin-page > div:first-of-type h1 { font-size: 22px; }
        .admin-page > .grid.grid-cols-4 { gap: 5px; padding: 4px; }
        .admin-page > .grid.grid-cols-4 button { min-height: 43px; padding-left: 3px; padding-right: 3px; font-size: 10px; }
        .admin-page .card-bg { border-radius: 13px; }
        .admin-login-card { padding: 25px 21px !important; }
      }
      @media (prefers-reduced-motion: reduce) {
        .admin-page, .admin-page *, .admin-login-page, .admin-login-page * {
          animation-duration: .01ms !important;
          animation-iteration-count: 1 !important;
          scroll-behavior: auto !important;
          transition-duration: .01ms !important;
        }
      }
    `}</style>
  );
}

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
  // Tìm kiếm và hiển thị từng đợt để tránh render hàng trăm poster cùng lúc.
  const [movieSearch, setMovieSearch] = useState('');
  const [visibleMovieCount, setVisibleMovieCount] = useState(12);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast] = useState('');

  // ⚡ CẤU HÌNH SỐ LIỆU MÔ PHỎNG (không ghi đè tương tác thật)
  const [onlineBoostInput, setOnlineBoostInput] = useState('0');
  const [onlineRandomEnabled, setOnlineRandomEnabled] = useState(false);
  const [onlineRandomMin, setOnlineRandomMin] = useState('0');
  const [onlineRandomMax, setOnlineRandomMax] = useState('0');
  const [onlineRandomMode, setOnlineRandomMode] = useState('both');
  const [onlineRandomIntervalSeconds, setOnlineRandomIntervalSeconds] = useState('60');
  const [onlineRandomCurrentDelta, setOnlineRandomCurrentDelta] = useState(0);
  const [allLikesValue, setAllLikesValue] = useState('0');
  const [allLikesMin, setAllLikesMin] = useState('100');
  const [allLikesMax, setAllLikesMax] = useState('1000');
  const [onlineRealCount, setOnlineRealCount] = useState(1);
  const [movieBuffs, setMovieBuffs] = useState({});
  const [buffMovieId, setBuffMovieId] = useState('');
  const [buffMovieSearch, setBuffMovieSearch] = useState('');
  const [fakeLikesInput, setFakeLikesInput] = useState('0');
  const [loadingBuffSettings, setLoadingBuffSettings] = useState(false);
  const [savingBuff, setSavingBuff] = useState(false);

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
      setVisibleMovieCount(12);
    } catch {
      setMovies([]);
      setVisibleMovieCount(12);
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

  const loadBuffSettings = async () => {
    setLoadingBuffSettings(true);
    try {
      const res = await fetch('/api/admin/buff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, action: 'get' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không tải được cấu hình buff');
      setOnlineBoostInput(String(data.settings?.onlineBoost || 0));
      setMovieBuffs(data.settings?.movieLikes || {});
      const random = data.settings?.onlineRandom || {};
      setOnlineRandomEnabled(Boolean(random.enabled));
      setOnlineRandomMin(String(random.min ?? 0));
      setOnlineRandomMax(String(random.max ?? 0));
      setOnlineRandomMode(random.mode || 'both');
      setOnlineRandomIntervalSeconds(String(random.intervalSeconds ?? 60));
    } catch (error) {
      setToast(error.message || 'Không tải được cấu hình buff');
      setTimeout(() => setToast(''), 3000);
    }
    setLoadingBuffSettings(false);
  };

  const loadOnlineStats = async () => {
    try {
      const res = await fetch('/api/online');
      const data = await res.json();
      const realCount = Number(data.realOnline ?? data.online);
      if (Number.isFinite(realCount)) setOnlineRealCount(Math.max(1, realCount));
      setOnlineRandomCurrentDelta(Number(data.randomDelta) || 0);
    } catch {
      // Giữ số liệu xem trước gần nhất nếu mất kết nối.
    }
  };

  const saveOnlineBuff = async () => {
    setSavingBuff(true);
    try {
      const res = await fetch('/api/admin/buff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          action: 'save_online',
          onlineBoost: Number(onlineBoostInput) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không lưu được buff online');
      setOnlineBoostInput(String(data.settings?.onlineBoost || 0));
      await loadOnlineStats();
      setToast('Đã lưu cấu hình buff online.');
    } catch (error) {
      setToast(error.message || 'Không lưu được buff online');
    }
    setSavingBuff(false);
    setTimeout(() => setToast(''), 3000);
  };

  const saveOnlineRandomBuff = async () => {
    setSavingBuff(true);
    try {
      const res = await fetch('/api/admin/buff', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, action: 'save_online_random', enabled: onlineRandomEnabled, min: Number(onlineRandomMin) || 0, max: Number(onlineRandomMax) || 0, mode: onlineRandomMode, intervalSeconds: Number(onlineRandomIntervalSeconds) || 60 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không lưu được buff online ngẫu nhiên');
      await loadOnlineStats();
      setToast(onlineRandomEnabled ? `Đã bật biến động online mỗi ${Math.max(1, Number(onlineRandomIntervalSeconds) || 60)} giây.` : 'Đã tắt biến động online ngẫu nhiên.');
    } catch (error) { setToast(error.message || 'Không lưu được cấu hình'); }
    setSavingBuff(false);
    setTimeout(() => setToast(''), 3000);
  };

  const saveAllMovieLikesBuff = async (randomize = false) => {
    setSavingBuff(true);
    try {
      const res = await fetch('/api/admin/buff', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, action: randomize ? 'random_all_movie_likes' : 'save_all_movie_likes', fakeLikes: Number(allLikesValue) || 0, min: Number(allLikesMin) || 0, max: Number(allLikesMax) || 0 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không thể buff tất cả phim');
      setMovieBuffs(data.settings?.movieLikes || {});
      await loadMovies();
      setToast(randomize ? `Đã buff tim ngẫu nhiên cho ${data.affected || 0} phim.` : `Đã áp dụng buff cho ${data.affected || 0} phim.`);
    } catch (error) { setToast(error.message || 'Không thể buff tất cả phim'); }
    setSavingBuff(false);
    setTimeout(() => setToast(''), 3500);
  };

  const saveMovieLikesBuff = async (nextValue = fakeLikesInput) => {
    if (!buffMovieId) {
      setToast('Vui lòng chọn phim trước.');
      setTimeout(() => setToast(''), 2500);
      return;
    }

    setSavingBuff(true);
    try {
      const res = await fetch('/api/admin/buff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          action: 'save_movie_likes',
          movieId: buffMovieId,
          fakeLikes: Number(nextValue) || 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Không lưu được buff tim phim');
      const nextBuffs = data.settings?.movieLikes || {};
      setMovieBuffs(nextBuffs);
      const realLikes = Math.max(0, Number(movies.find((item) => String(item.id) === String(buffMovieId))?.likes_real ?? movies.find((item) => String(item.id) === String(buffMovieId))?.likes) || 0);
      const fakeLikes = Number(nextBuffs[String(buffMovieId)] || 0);
      setMovies((current) => current.map((item) => String(item.id) === String(buffMovieId)
        ? { ...item, likes_fake: fakeLikes, likes_display: realLikes + fakeLikes }
        : item));
      setFakeLikesInput(String(fakeLikes));
      setToast(fakeLikes > 0 ? 'Đã lưu lượt tim mô phỏng cho phim.' : 'Đã xóa lượt tim mô phỏng của phim.');
    } catch (error) {
      setToast(error.message || 'Không lưu được buff tim phim');
    }
    setSavingBuff(false);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    if (unlocked && (tab === 'manage' || tab === 'edit' || tab === 'add' || tab === 'buff')) {
      loadMovies();
    }
  }, [unlocked, tab]);

  useEffect(() => {
    if (unlocked && (tab === 'add' || tab === 'edit')) {
      loadSchedule();
    }
  }, [unlocked, tab]);

  useEffect(() => {
    if (unlocked && tab === 'buff') {
      loadBuffSettings();
      loadOnlineStats();
    }
  }, [unlocked, tab]);

  useEffect(() => {
    if (!buffMovieId && movies.length > 0) {
      setBuffMovieId(String(movies[0].id));
    }
  }, [movies, buffMovieId]);

  useEffect(() => {
    if (buffMovieId) {
      setFakeLikesInput(String(movieBuffs[String(buffMovieId)] || 0));
    }
  }, [buffMovieId, movieBuffs]);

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
    'w-full h-11 rounded-xl card-bg px-4 text-sm focus:outline-none focus:border-rose-400/50';
  const label = 'text-xs font-bold text-slate-400 mb-1.5 block';

  const normalizedMovieSearch = movieSearch.trim().toLocaleLowerCase('vi');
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
  // 🔐 FORM ĐĂNG NHẬP (EMAIL + MẬT KHẨU)
  // ═══════════════════════════════════════════
  if (!unlocked) {
    return (
      <div className="admin-login-page min-h-[80vh] flex items-center justify-center px-4">
        <AdminStyles />
        <div className="w-full max-w-sm anim-fadeInUp">
          <div className="admin-login-card rounded-3xl bg-[#0f1729] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-8">
            {/* ICON */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-500/40 flex items-center justify-center animate-[iconBounce_0.6s_cubic-bezier(0.34,1.56,0.64,1)_both]">
                <AdminIcon name="shield" className="h-8 w-8 text-blue-300" />
              </div>
            </div>

            {/* TIÊU ĐỀ */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-black text-white mb-2">
                Đăng nhập Quản trị
              </h1>
              <p className="text-xs text-slate-500">
                Nhập tài khoản để quản lý cơ sở dữ liệu phim & liên kết
              </p>
            </div>

            {/* FORM */}
            <form onSubmit={handleUnlock} className="space-y-4">
              {/* EMAIL */}
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block">
                  Email
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"><AdminIcon name="mail" className="h-4 w-4" /></span>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full h-12 rounded-xl bg-[#151d2e] border border-[#1e293b] pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20 transition-all"
                  />
                </div>
              </div>

              {/* MẬT KHẨU */}
              <div>
                <label className="text-xs font-bold text-slate-400 mb-2 block">
                  Mật khẩu
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"><AdminIcon name="lock" className="h-4 w-4" /></span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-12 rounded-xl bg-[#151d2e] border border-[#1e293b] pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/20 transition-all"
                  />
                </div>
              </div>

              {/* NÚT ĐĂNG NHẬP */}
              <button
                type="submit"
                disabled={checking}
                className={`group relative w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-sm overflow-hidden btn-tap shadow-[0_8px_24px_rgba(251,146,60,0.4)] hover:shadow-[0_12px_32px_rgba(251,146,60,0.6)] transition-all ${
                  checking ? 'opacity-50' : ''
                }`}
              >
                <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
                <span className="relative flex items-center justify-center gap-2">
                  <AdminIcon name={checking ? "activity" : "unlock"} className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} />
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
    <div className="admin-page w-full min-w-0 px-3 py-4 sm:px-4 sm:py-6 max-w-5xl mx-auto">
      <AdminStyles />
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-black grad-text">Quản trị</h1>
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
          className="text-xs text-slate-500 hover:text-rose-300 btn-tap"
        >
          <AdminIcon name="logout" className="h-3.5 w-3.5" />
          <span>Đăng xuất</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5 mb-6">
        <button
          onClick={() => {
            setTab('add');
            resetForm();
            resetScheduleForm();
          }}
          className={`min-w-0 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold btn-tap transition-all ${
            tab === 'add'
              ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg'
              : 'card-bg text-slate-400'
          }`}
        >
          <span className="inline-flex items-center justify-center gap-1.5"><AdminIcon name="add" className="h-4 w-4" /><span>Thêm / Lịch</span></span>
        </button>
        <button
          onClick={() => setTab('edit')}
          className={`min-w-0 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold btn-tap transition-all ${
            tab === 'edit'
              ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg'
              : 'card-bg text-slate-400'
          }`}
        >
          <span className="inline-flex items-center justify-center gap-1.5"><AdminIcon name="edit" className="h-4 w-4" /><span>Sửa</span></span>
        </button>
        <button
          onClick={() => setTab('manage')}
          className={`min-w-0 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold btn-tap transition-all ${
            tab === 'manage'
              ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg'
              : 'card-bg text-slate-400'
          }`}
        >
          <span className="inline-flex items-center justify-center gap-1.5"><AdminIcon name="trash" className="h-4 w-4" /><span>Xoá</span></span>
        </button>
        <button
          onClick={() => setTab('buff')}
          className={`min-w-0 py-2.5 rounded-xl text-[11px] sm:text-xs font-bold btn-tap transition-all ${
            tab === 'buff'
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
              : 'card-bg text-slate-400'
          }`}
        >
          <span className="inline-flex items-center justify-center gap-1.5"><AdminIcon name="activity" className="h-4 w-4" /><span>Buff ảo</span></span>
        </button>
      </div>

      {tab === 'add' && (
        <div>
          <div className="flex gap-2 mb-5 p-1 rounded-2xl card-bg">
            <button
              onClick={() => setAddMode('movie')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                addMode === 'movie'
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AdminIcon name="film" className="h-4 w-4" /> Thêm phim
            </button>
            <button
              onClick={() => setAddMode('schedule')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                addMode === 'schedule'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AdminIcon name="calendar" className="h-4 w-4" /> Ra lịch phim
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
                password={password}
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
                <div className="text-sm text-center py-2 rounded-xl card-bg">
                  {msg}
                </div>
              )}
            </form>
          )}

          {addMode === 'schedule' && (
            <div>
              <div className="flex gap-1.5 mb-4 p-1 rounded-xl bg-black/30">
                <button
                  type="button"
                  onClick={() => setScheduleMode('existing')}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-bold btn-tap transition-all ${
                    scheduleMode === 'existing'
                      ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white'
                      : 'text-slate-400'
                  }`}
                >
                  🎬 Chọn phim có sẵn
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleMode('new')}
                  className={`flex-1 py-2 rounded-lg text-[10px] font-bold btn-tap transition-all ${
                    scheduleMode === 'new'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                      : 'text-slate-400'
                  }`}
                >
                  ➕ Tạo phim mới + Lên lịch
                </button>
              </div>

              {scheduleMode === 'existing' && (
                <form
                  onSubmit={handleScheduleSubmit}
                  className="card-bg rounded-2xl p-4 mb-5 space-y-3"
                >
                  <h3 className="admin-section-title text-sm font-bold text-amber-400 mb-2">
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
                    <div className="text-xs text-center py-2 rounded-lg card-bg">
                      {msg}
                    </div>
                  )}
                </form>
              )}

              {scheduleMode === 'new' && (
                <form
                  onSubmit={handleNewMovieSchedule}
                  className="card-bg rounded-2xl p-4 mb-5 space-y-3"
                >
                  <h3 className="admin-section-title text-sm font-bold text-amber-400 mb-2">
                    🎬➕📅 Tạo phim mới + Lên lịch
                  </h3>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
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

                  <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/30">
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
                password={password}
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
                    <div className="text-xs text-center py-2 rounded-lg card-bg">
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
        <div>
          <div className="flex gap-2 mb-5 p-1 rounded-2xl card-bg">
            <button
              onClick={() => {
                setEditMode('movie');
                resetForm();
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                editMode === 'movie'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AdminIcon name="film" className="h-4 w-4" /> Sửa phim
            </button>
            <button
              onClick={() => {
                setEditMode('schedule');
                resetEditScheduleForm();
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold btn-tap transition-all flex items-center justify-center gap-1.5 ${
                editMode === 'schedule'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AdminIcon name="calendar" className="h-4 w-4" /> Sửa lịch chiếu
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

                  <input
                    type="search"
                    value={movieSearch}
                    onChange={(e) => handleMovieSearch(e.target.value)}
                    placeholder="Tìm theo tên phim, tên gốc hoặc ID..."
                    aria-label="Tìm phim cần sửa"
                    className="w-full h-11 mb-3 rounded-xl card-bg px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400/50"
                  />

                  {loadingMovies && movies.length === 0 && (
                    <div className="text-center py-12 text-slate-500 text-sm">
                      Đang tải danh sách...
                    </div>
                  )}

                  {!loadingMovies && movies.length === 0 && (
                    <div className="text-center py-12">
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
                        className="w-full card-bg rounded-xl p-3 flex items-center gap-3 hover:border-sky-400/50 transition-colors btn-tap text-left"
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
                        <div className="text-sky-400 text-lg">✏️</div>
                      </button>
                    ))}
                  </div>

                  {!loadingMovies && filteredMovies.length === 0 && movies.length > 0 && (
                    <p className="text-center text-xs text-slate-500 py-5">
                      Không tìm thấy phim phù hợp.
                    </p>
                  )}

                  {visibleMovieCount < filteredMovies.length && (
                    <button
                      type="button"
                      onClick={showMoreMovies}
                      className="w-full mt-3 py-3 rounded-xl card-bg text-sky-300 text-sm font-bold btn-tap"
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
                password={password}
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
                    <div className="text-sm text-center py-2 rounded-xl card-bg">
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
                    <div className="text-center py-12 text-slate-500 text-sm">
                      Đang tải danh sách...
                    </div>
                  )}

                  {!loadingSchedule && scheduleItems.length === 0 && (
                    <div className="text-center py-12">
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
                        className="w-full card-bg rounded-xl p-3 flex items-center gap-3 hover:border-amber-400/50 transition-colors btn-tap text-left"
                      >
                        {item.poster ? (
                          <img
                            src={item.poster}
                            alt=""
                            width="48"
                            height="64"
                            loading="lazy"
                            decoding="async"
                            className="w-12 h-16 object-cover rounded-lg shrink-0 bg-[#1e293b]"
                          />
                        ) : (
                          <div className="w-12 h-16 rounded-lg bg-slate-700 flex items-center justify-center text-slate-500 text-xl shrink-0">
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
                <form onSubmit={handleEditScheduleSubmit} className="space-y-4">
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
                  <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/30 space-y-3">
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
                  <div className="p-4 rounded-2xl bg-sky-500/5 border border-sky-500/30">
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
                      password={password}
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
                    <div className="text-sm text-center py-2 rounded-xl card-bg">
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
        <div>
          <div className="flex items-center justify-between mb-4 gap-2">
            <p className="text-xs text-slate-500">
              Tổng: <span className="text-amber-400 font-bold">{movies.length}</span> phim
            </p>
            <button
              onClick={loadMovies}
              disabled={loadingMovies}
              className="text-xs px-3 py-1.5 rounded-lg card-bg text-slate-300 btn-tap"
            >
              {loadingMovies ? '⏳ Đang tải...' : '🔄 Làm mới'}
            </button>
          </div>

          <input
            type="search"
            value={movieSearch}
            onChange={(e) => handleMovieSearch(e.target.value)}
            placeholder="Tìm phim theo tên, tên gốc hoặc ID..."
            aria-label="Tìm kiếm phim"
            className="w-full h-11 mb-4 rounded-xl card-bg px-4 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/50"
          />

          {loadingMovies && movies.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-sm">
              Đang tải danh sách...
            </div>
          )}

          {!loadingMovies && movies.length === 0 && (
            <div className="text-center py-12">
              <div className="text-4xl mb-3 opacity-30">🎬</div>
              <p className="text-sm text-slate-500">Chưa có phim nào</p>
            </div>
          )}

          <div className="space-y-2">
            {visibleMovies.map((m) => (
              <div key={m.id} className="card-bg rounded-xl p-3 flex items-center gap-3">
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
            <p className="text-center text-xs text-slate-500 py-6">
              Không tìm thấy phim phù hợp với từ khoá “{movieSearch}”.
            </p>
          )}

          {visibleMovieCount < filteredMovies.length && (
            <button
              type="button"
              onClick={showMoreMovies}
              className="w-full mt-4 py-3 rounded-xl card-bg text-amber-300 text-sm font-bold btn-tap"
            >
              ＋ Hiển thị thêm {Math.min(12, filteredMovies.length - visibleMovieCount)} phim
              <span className="ml-1 text-slate-500">({visibleMovieCount}/{filteredMovies.length})</span>
            </button>
          )}
        </div>
      )}

      {tab === 'buff' && (
        <div className="space-y-4 anim-fadeIn">
          <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/[0.10] via-orange-500/[0.06] to-transparent p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/20 bg-amber-400/10 text-xl">⚡</div>
              <div className="min-w-0">
                <h2 className="text-base font-black text-white">Điều chỉnh số liệu hiển thị</h2>
                <p className="mt-1 text-[11px] leading-5 text-slate-400">
                  Các giá trị mô phỏng được lưu riêng, không cộng vào dữ liệu online thật hoặc cột lượt tim thật trong database.
                </p>
              </div>
            </div>
          </div>

          {/* BUFF ONLINE */}
          <section className="rounded-2xl border border-emerald-400/15 card-bg p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/></svg>
                </span>
                <div>
                  <h3 className="text-sm font-black text-white">Buff online</h3>
                  <p className="text-[10px] text-slate-500">Cộng thêm vào số người đang online thật</p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[9px] font-bold text-emerald-300">ONLINE</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              <div className="rounded-xl border border-white/[0.06] bg-black/15 p-3">
                <p className="text-[10px] text-slate-500">Online thật hiện tại</p>
                <p className="mt-1 text-xl font-black tabular-nums text-white">{onlineRealCount.toLocaleString('vi-VN')}</p>
              </div>
              <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] p-3">
                <p className="text-[10px] text-emerald-200/70">Số sẽ hiển thị</p>
                <p className="mt-1 text-xl font-black tabular-nums text-emerald-300">
                  {Math.max(1, onlineRealCount + (Number(onlineBoostInput) || 0) + onlineRandomCurrentDelta).toLocaleString('vi-VN')}
                </p>
              </div>
            </div>

            <label className="mb-1.5 block text-xs font-bold text-slate-300">Số online mô phỏng muốn cộng thêm</label>
            <input
              type="number"
              min="0"
              max="1000000"
              step="1"
              value={onlineBoostInput}
              onChange={(e) => setOnlineBoostInput(e.target.value)}
              className="w-full h-11 rounded-xl card-bg px-4 text-sm text-white focus:outline-none focus:border-emerald-400/50"
              placeholder="Ví dụ: 50"
            />
            <p className="mt-1.5 text-[10px] text-slate-500">Nhập 0 để tắt buff online. Giá trị thật vẫn được cập nhật bình thường.</p>
            <button
              type="button"
              onClick={saveOnlineBuff}
              disabled={savingBuff || loadingBuffSettings}
              className="mt-3 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-xs font-black text-white shadow-lg shadow-emerald-900/20 btn-tap disabled:opacity-50"
            >
              {savingBuff ? 'Đang lưu...' : 'Lưu buff online'}
            </button>

            <div className="mt-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black text-cyan-200">Biến động online ngẫu nhiên</p>
                  <p className="mt-1 text-[10px] text-slate-500">Tự đổi mức buff theo chu kỳ, không cần tải lại trang.</p>
                </div>
                <input type="checkbox" checked={onlineRandomEnabled} onChange={(e) => setOnlineRandomEnabled(e.target.checked)} className="h-4 w-4 accent-cyan-400" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <label className="text-[10px] text-slate-400">Từ<input type="number" min="0" value={onlineRandomMin} onChange={(e) => setOnlineRandomMin(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-sm text-white" /></label>
                <label className="text-[10px] text-slate-400">Đến<input type="number" min="0" value={onlineRandomMax} onChange={(e) => setOnlineRandomMax(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-sm text-white" /></label>
              </div>
              <label className="mt-2 block text-[10px] text-slate-400">Mỗi lần tự buff sau (giây)
                <input type="number" min="1" max="86400" value={onlineRandomIntervalSeconds} onChange={(e) => setOnlineRandomIntervalSeconds(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-sm text-white" placeholder="60" />
              </label>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">Ví dụ: nhập 60 thì cứ mỗi 60 giây hệ thống chọn mức tăng/giảm mới. Giá trị tối đa 86.400 giây.</p>
              <label className="mt-2 block text-[10px] text-slate-400">Kiểu biến động</label>
              <select value={onlineRandomMode} onChange={(e) => setOnlineRandomMode(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-xs text-white">
                <option value="both">Tăng hoặc giảm ngẫu nhiên</option><option value="up">Chỉ tăng ngẫu nhiên</option><option value="down">Chỉ giảm ngẫu nhiên</option>
              </select>
              <button type="button" onClick={saveOnlineRandomBuff} disabled={savingBuff || loadingBuffSettings} className="mt-3 w-full rounded-lg border border-cyan-400/20 bg-cyan-400/10 py-2.5 text-xs font-bold text-cyan-200 disabled:opacity-50">Lưu biến động ngẫu nhiên</button>
            </div>
          </section>

          {/* BUFF TIM PHIM */}
          <section className="rounded-2xl border border-rose-400/15 card-bg p-4">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20.8 4.7a5.45 5.45 0 0 0-7.7 0L12 5.8l-1.1-1.1a5.45 5.45 0 0 0-7.7 7.7l1.1 1.1L12 21l7.7-7.5 1.1-1.1a5.45 5.45 0 0 0 0-7.7Z"/></svg>
              </span>
              <div>
                <h3 className="text-sm font-black text-white">Buff tim phim ảo</h3>
                <p className="text-[10px] text-slate-500">Thiết lập lượt tim mô phỏng riêng cho từng phim</p>
              </div>
            </div>

            <input
              type="search"
              value={buffMovieSearch}
              onChange={(e) => setBuffMovieSearch(e.target.value)}
              placeholder="Tìm phim theo tên hoặc ID..."
              className="mb-2 h-10 w-full rounded-xl card-bg px-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-rose-400/50"
            />
            <label className="mb-1.5 block text-xs font-bold text-slate-300">Chọn phim</label>
            <select
              value={buffMovieId}
              onChange={(e) => setBuffMovieId(e.target.value)}
              className="mb-3 h-11 w-full rounded-xl card-bg px-3 text-xs text-white focus:outline-none focus:border-rose-400/50"
            >
              <option value="">-- Chọn phim --</option>
              <option value="__all__">⚡ Tất cả phim</option>
              {movies
                .filter((item) => `${item.title || ''} ${item.title_goc || ''} ${item.id || ''}`.toLocaleLowerCase('vi').includes(buffMovieSearch.trim().toLocaleLowerCase('vi')))
                .map((item) => (
                  <option key={item.id} value={String(item.id)}>{item.title} · ID {item.id}</option>
                ))}
            </select>

            {buffMovieId === '__all__' && (
              <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-3">
                <p className="text-xs font-black text-amber-200">Buff tất cả phim</p>
                <p className="mt-1 text-[10px] text-slate-500">Áp dụng số tim mô phỏng cho toàn bộ phim. Không thay đổi tim thật.</p>
                <label className="mt-3 block text-[10px] text-slate-400">Số tim cộng cho mỗi phim</label>
                <input type="number" min="0" value={allLikesValue} onChange={(e) => setAllLikesValue(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-sm text-white" />
                <button type="button" onClick={() => saveAllMovieLikesBuff(false)} disabled={savingBuff || loadingBuffSettings} className="mt-2 w-full rounded-lg bg-amber-500 py-2.5 text-xs font-black text-slate-950 disabled:opacity-50">Áp dụng cho tất cả phim</button>
                <div className="mt-4 border-t border-white/10 pt-3">
                  <p className="text-xs font-bold text-rose-200">Buff tim ngẫu nhiên</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="text-[10px] text-slate-400">Ngẫu nhiên từ<input type="number" min="0" value={allLikesMin} onChange={(e) => setAllLikesMin(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-sm text-white" /></label>
                    <label className="text-[10px] text-slate-400">Đến<input type="number" min="0" value={allLikesMax} onChange={(e) => setAllLikesMax(e.target.value)} className="mt-1 h-10 w-full rounded-lg card-bg px-3 text-sm text-white" /></label>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">Mỗi phim được gán một số tim ngẫu nhiên trong khoảng trên.</p>
                  <button type="button" onClick={() => saveAllMovieLikesBuff(true)} disabled={savingBuff || loadingBuffSettings} className="mt-2 w-full rounded-lg bg-gradient-to-r from-rose-500 to-pink-500 py-2.5 text-xs font-black text-white disabled:opacity-50">Tạo buff ngẫu nhiên cho tất cả</button>
                </div>
              </div>
            )}
            {(() => {
              const selected = movies.find((item) => String(item.id) === String(buffMovieId));
              if (buffMovieId === '__all__') return null;
              const realLikes = Math.max(0, Number(selected?.likes_real ?? selected?.likes) || 0);
              const fakeLikes = Number(movieBuffs[String(buffMovieId)] || 0);
              return (
                <>
                  <div className="mb-3 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-white/[0.06] bg-black/15 p-2.5">
                      <p className="text-[9px] text-slate-500">Tim thật</p>
                      <p className="mt-1 text-base font-black tabular-nums text-white">{realLikes.toLocaleString('vi-VN')}</p>
                    </div>
                    <div className="rounded-xl border border-rose-400/15 bg-rose-400/[0.06] p-2.5">
                      <p className="text-[9px] text-rose-200/70">Tim mô phỏng</p>
                      <p className="mt-1 text-base font-black tabular-nums text-rose-300">{fakeLikes.toLocaleString('vi-VN')}</p>
                    </div>
                    <div className="rounded-xl border border-amber-400/15 bg-amber-400/[0.06] p-2.5">
                      <p className="text-[9px] text-amber-200/70">Tổng hiển thị</p>
                      <p className="mt-1 text-base font-black tabular-nums text-amber-300">{(realLikes + fakeLikes).toLocaleString('vi-VN')}</p>
                    </div>
                  </div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">Số lượt tim mô phỏng muốn cộng thêm</label>
                  <input
                    type="number"
                    min="0"
                    max="10000000"
                    step="1"
                    value={fakeLikesInput}
                    onChange={(e) => setFakeLikesInput(e.target.value)}
                    disabled={!selected}
                    className="h-11 w-full rounded-xl card-bg px-4 text-sm text-white focus:outline-none focus:border-rose-400/50 disabled:opacity-40"
                    placeholder="Ví dụ: 1200"
                  />
                  <p className="mt-1.5 text-[10px] text-slate-500">Nhập 0 để xóa toàn bộ tim mô phỏng của phim đang chọn. Lượt tim thật không bị thay đổi.</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => saveMovieLikesBuff(fakeLikesInput)}
                      disabled={savingBuff || loadingBuffSettings || !selected}
                      className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 py-3 text-xs font-black text-white shadow-lg shadow-rose-900/20 btn-tap disabled:opacity-50"
                    >
                      {savingBuff ? 'Đang lưu...' : 'Lưu buff tim'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFakeLikesInput('0');
                        saveMovieLikesBuff('0');
                      }}
                      disabled={savingBuff || loadingBuffSettings || !selected || !fakeLikes}
                      className="rounded-xl border border-white/10 bg-white/[0.04] py-3 text-xs font-bold text-slate-300 btn-tap disabled:opacity-40"
                    >
                      Xóa buff phim này
                    </button>
                  </div>
                </>
              );
            })()}
            {loadingMovies && <p className="mt-3 text-center text-[10px] text-slate-500">Đang tải danh sách phim...</p>}
            {loadingBuffSettings && <p className="mt-2 text-center text-[10px] text-slate-500">Đang tải cấu hình...</p>}
          </section>
        </div>
      )}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 anim-fadeIn">
          <div className="card-bg rounded-2xl p-5 max-w-sm w-full anim-fadeInUp">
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
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 card-bg rounded-xl px-4 py-3 shadow-2xl anim-fadeInUp max-w-sm">
          <p className="text-sm text-white text-center">{toast}</p>
        </div>
      )}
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
  password,
  input,
  label,
}) {
  return (
    <>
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

      <ImageUploader
        value={movie.poster}
        onChange={(url) => setMovie({ ...movie, poster: url })}
        password={password}
        folder="posters"
        label="Ảnh poster *"
        input={input}
        labelClass={label}
        required
      />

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

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5 max-h-[200px] overflow-y-auto no-scrollbar p-2 rounded-xl bg-black/30 border border-white/5">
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
          className="w-full rounded-xl card-bg px-4 py-2 text-sm focus:outline-none focus:border-rose-400/50"
          placeholder="Nội dung phim..."
        />
      </div>

      <hr className="border-[#1e293b]" />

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
          <div key={i} className="card-bg rounded-xl p-3 space-y-2">
            <div className="flex items-center gap-2">
              <input
                value={link.name}
                onChange={(e) => updateCustomLink(i, 'name', e.target.value)}
                placeholder="Tên (VD: Vào nhóm Discord...)"
                className="flex-1 h-9 rounded-lg bg-black/30 px-3 text-sm font-bold"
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
              className="w-full h-9 rounded-lg bg-black/30 px-3 text-xs"
            />

            <div>
              <label className="text-[10px] font-bold text-slate-500 mb-1.5 block">
                Icon
              </label>
              <div className="grid grid-cols-4 gap-2">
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
                  className="w-full h-8 rounded-lg bg-black/40 px-3 text-xs"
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

      <hr className="border-[#1e293b]" />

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
        <div key={i} className="card-bg rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-2">
            <input
              value={s.name}
              onChange={(e) => updateSeason(i, 'name', e.target.value)}
              placeholder="Tên tập"
              className="flex-1 h-9 rounded-lg bg-black/30 px-3 text-sm"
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
            className="w-full h-9 rounded-lg bg-black/30 px-3 text-xs"
          />
          <input
            value={s.youtube}
            onChange={(e) => updateSeason(i, 'youtube', e.target.value)}
            placeholder="Link YouTube (nếu có)"
            className="w-full h-9 rounded-lg bg-black/30 px-3 text-xs"
          />
        </div>
      ))}
    </>
  );
}
