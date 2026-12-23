
'use client';

import { useState, useEffect, useRef } from 'react';
import Pusher from 'pusher-js';

const AVATARS = [
  '👤', '🐱', '🐶', '🦊', '🐼',
  '🐯', '🦁', '🐸', '🐵', '🐧',
];

const QUICK_EMOJIS = [
  '😂', '😭', '🔥', '👏', '❤️',
  '👍', '🙏', '😱', '🌸',
];

const DEFAULT_PROFILE = {
  name: '',
  avatar: '👤',
};

const formatTime = (value) => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');

  const [userId, setUserId] = useState('');

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [draftProfile, setDraftProfile] = useState(DEFAULT_PROFILE);

  const [showEditProfile, setShowEditProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [pusherStatus, setPusherStatus] = useState('connecting');

  const [replyTo, setReplyTo] = useState(null);

  const [floatingPos, setFloatingPos] = useState(null);
  const [panelSide, setPanelSide] = useState('right');

  const [onlineCount, setOnlineCount] = useState(1);

  // Tính năng mới
  const [unreadCount, setUnreadCount] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newBelowCount, setNewBelowCount] = useState(0);
  const [copiedId, setCopiedId] = useState(null);

  // Refs
  const messagesEndRef = useRef(null);
  const chatScrollRef = useRef(null);
  const bubbleRef = useRef(null);

  const isOpenRef = useRef(false);
  const nearBottomRef = useRef(true);

  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    left: 0,
    top: 0,
  });

  const suppressClickRef = useRef(false);

  // Ghi nhớ ID tin nhắn đã nhận để tránh đếm trùng.
  const seenMessageIdsRef = useRef(new Set());

  isOpenRef.current = isOpen;

  // =========================================
  // KHỞI TẠO TÀI KHOẢN VÀ HỒ SƠ
  // =========================================

  useEffect(() => {
    let id = localStorage.getItem('chat_userId');

    if (!id) {
      id = 'user_' + Math.random().toString(36).substring(2, 9);

      localStorage.setItem('chat_userId', id);
    }

    setUserId(id);

    const fallbackProfile = {
      name: `Khách #${id.slice(-4)}`,
      avatar: '👤',
    };

    try {
      const savedProfile = localStorage.getItem('chat_profile');

      if (savedProfile) {
        const parsed = JSON.parse(savedProfile);

        if (parsed && typeof parsed === 'object') {
          const nextProfile = {
            name: parsed.name || fallbackProfile.name,
            avatar: parsed.avatar || '👤',
          };

          setProfile(nextProfile);
          setDraftProfile(nextProfile);
        } else {
          setProfile(fallbackProfile);
          setDraftProfile(fallbackProfile);
        }
      } else {
        setProfile(fallbackProfile);
        setDraftProfile(fallbackProfile);
      }

      const savedPosition = localStorage.getItem(
        'chat_widget_position'
      );

      if (savedPosition) {
        const parsed = JSON.parse(savedPosition);

        if (
          Number.isFinite(parsed?.x) &&
          Number.isFinite(parsed?.y)
        ) {
          setFloatingPos(parsed);
        }
      }
    } catch {
      setProfile(fallbackProfile);
      setDraftProfile(fallbackProfile);
    }
  }, []);

  // =========================================
  // CẬP NHẬT SỐ NGƯỜI ONLINE
  // =========================================

  useEffect(() => {
    const fetchOnline = () => {
      fetch('/api/online')
        .then((response) => response.json())
        .then((data) => {
          const count = Number(data?.online);

          if (Number.isFinite(count)) {
            setOnlineCount(Math.max(0, count));
          }
        })
        .catch(() => {});
    };

    fetchOnline();

    const interval = setInterval(fetchOnline, 30000);

    return () => clearInterval(interval);
  }, []);

  // =========================================
  // TẢI TIN NHẮN VÀ KẾT NỐI PUSHER
  // =========================================

  useEffect(() => {
    if (!userId) return;

    let mounted = true;

    fetch('/api/chat')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Không tải được tin nhắn');
        }

        return response.json();
      })
      .then((data) => {
        if (!mounted) return;

        const serverMessages = Array.isArray(data.messages)
          ? data.messages
          : [];

        serverMessages.forEach((item) => {
          if (item?.id != null) {
            seenMessageIdsRef.current.add(String(item.id));
          }
        });

        setMessages((previous) => {
          const merged = [...serverMessages];

          const knownIds = new Set(
            serverMessages
              .filter((item) => item?.id != null)
              .map((item) => String(item.id))
          );

          previous.forEach((item) => {
            const id =
              item?.id != null ? String(item.id) : null;

            if (!id || !knownIds.has(id)) {
              merged.push(item);

              if (id) knownIds.add(id);
            }
          });

          return merged.sort((a, b) => {
            return (
              new Date(a.created_at || 0).getTime() -
              new Date(b.created_at || 0).getTime()
            );
          });
        });
      })
      .catch(() => {});

    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;

    const pusherCluster =
      process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (!pusherKey) {
      setPusherStatus('unavailable');

      return () => {
        mounted = false;
      };
    }

    setPusherStatus('connecting');

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster || 'ap1',
    });

    const handleConnection = (states) => {
      if (!mounted) return;

      if (states.current === 'connected') {
        setPusherStatus('connected');
      } else if (states.current === 'connecting') {
        setPusherStatus('connecting');
      } else {
        setPusherStatus('offline');
      }
    };

    pusher.connection.bind(
      'state_change',
      handleConnection
    );

    const channel = pusher.subscribe('chat-global');

    const onNewMessage = (data) => {
      if (!data || typeof data !== 'object') return;

      // Kiểm tra tin nhắn trùng.
      const messageId =
        data.id != null ? String(data.id) : null;

      if (
        messageId &&
        seenMessageIdsRef.current.has(messageId)
      ) {
        return;
      }

      if (messageId) {
        seenMessageIdsRef.current.add(messageId);
      }

      setMessages((previous) => {
        if (
          messageId &&
          previous.some(
            (item) => String(item.id) === messageId
          )
        ) {
          return previous;
        }

        // Xóa tin nhắn tạm trùng với tin thật.
        const withoutTemp = previous.filter((item) => {
          const isTemp = String(item.id || '').startsWith(
            'temp_'
          );

          return !(
            isTemp &&
            item.content === data.content &&
            String(item.user_id) === String(data.user_id)
          );
        });

        return [...withoutTemp, data];
      });

      // Không thông báo tin nhắn do chính mình gửi.
      if (String(data.user_id) !== String(userId)) {
        if (!isOpenRef.current) {
          setUnreadCount((count) =>
            Math.min(99, count + 1)
          );
        } else if (!nearBottomRef.current) {
          setNewBelowCount((count) =>
            Math.min(99, count + 1)
          );
        }
      }
    };

    channel.bind('new-message', onNewMessage);

    return () => {
      mounted = false;

      channel.unbind('new-message', onNewMessage);

      pusher.connection.unbind(
        'state_change',
        handleConnection
      );

      pusher.unsubscribe('chat-global');
      pusher.disconnect();
    };
  }, [userId]);

  // =========================================
  // CUỘN TIN NHẮN THÔNG MINH
  // =========================================

  useEffect(() => {
    if (isOpen && nearBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'end',
      });
    }
  }, [messages, isOpen]);

  const handleMessagesScroll = () => {
    const element = chatScrollRef.current;

    if (!element) return;

    const distance =
      element.scrollHeight -
      element.scrollTop -
      element.clientHeight;

    const nearBottom = distance < 90;

    nearBottomRef.current = nearBottom;

    if (nearBottom) {
      setNewBelowCount(0);
    }
  };

  const jumpToLatest = () => {
    nearBottomRef.current = true;

    setNewBelowCount(0);

    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  };

  // =========================================
  // GIỮ VỊ TRÍ NÚT CHAT TRONG MÀN HÌNH
  // =========================================

  useEffect(() => {
    if (!floatingPos) return;

    const handleResize = () => {
      setFloatingPos((position) => {
        if (!position) return position;

        const next = {
          x: Math.max(
            8,
            Math.min(
              position.x,
              Math.max(8, window.innerWidth - 88)
            )
          ),
          y: Math.max(
            8,
            Math.min(
              position.y,
              Math.max(8, window.innerHeight - 88)
            )
          ),
        };

        if (
          next.x !== position.x ||
          next.y !== position.y
        ) {
          localStorage.setItem(
            'chat_widget_position',
            JSON.stringify(next)
          );

          return next;
        }

        return position;
      });
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [floatingPos]);

  // =========================================
  // KÉO THẢ NÚT CHAT
  // =========================================

  const handlePointerDown = (event) => {
    if (
      event.button !== undefined &&
      event.button !== 0
    ) {
      return;
    }

    const rect = bubbleRef.current?.getBoundingClientRect();

    if (!rect) return;

    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      left: rect.left,
      top: rect.top,
    };

    event.currentTarget.setPointerCapture?.(
      event.pointerId
    );
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;

    if (!drag.active) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      drag.moved = true;
    }

    if (!drag.moved) return;

    const x = Math.max(
      8,
      Math.min(drag.left + dx, window.innerWidth - 88)
    );

    const y = Math.max(
      8,
      Math.min(drag.top + dy, window.innerHeight - 88)
    );

    setFloatingPos({ x, y });
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;

    drag.active = false;

    if (drag.moved) {
      setFloatingPos((position) => {
        if (position) {
          localStorage.setItem(
            'chat_widget_position',
            JSON.stringify(position)
          );
        }

        return position;
      });

      suppressClickRef.current = true;

      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 200);
    }
  };

  const handleBubbleClick = () => {
    if (suppressClickRef.current) return;

    const rect = bubbleRef.current?.getBoundingClientRect();

    setPanelSide(
      rect &&
        rect.left + rect.width / 2 <
          window.innerWidth / 2
        ? 'left'
        : 'right'
    );

    setUnreadCount(0);
    setNewBelowCount(0);

    nearBottomRef.current = true;

    setIsOpen(true);
  };

  // =========================================
  // GỬI TIN NHẮN
  // =========================================

  const handleSend = async (event) => {
    event.preventDefault();

    const content = newMsg.trim();

    if (!content || !userId) return;

    const replyName = replyTo?.name || null;
    const replyContent = replyTo?.content || null;

    const tempId = 'temp_' + Date.now();

    const tempMessage = {
      id: tempId,
      user_id: userId,
      name: profile.name,
      avatar: profile.avatar,
      content,
      reply_to_name: replyName,
      reply_to_content: replyContent,
      created_at: new Date().toISOString(),
      isPending: true,
    };

    // Hiển thị ngay lập tức.
    setMessages((previous) => [
      ...previous,
      tempMessage,
    ]);

    setNewMsg('');
    setReplyTo(null);

    nearBottomRef.current = true;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          content,
          replyToName: replyName,
          replyToContent: replyContent,
        }),
      });

      if (!response.ok) {
        throw new Error('Không thể gửi tin nhắn');
      }

      // Đánh dấu tin nhắn gửi thành công.
      setMessages((previous) =>
        previous.map((item) =>
          item.id === tempId
            ? { ...item, isPending: false }
            : item
        )
      );
    } catch {
      setMessages((previous) =>
        previous.filter((item) => item.id !== tempId)
      );

      setNewMsg((current) =>
        current.trim() ? current : content
      );

      alert(
        'Không thể gửi tin nhắn. Vui lòng thử lại!'
      );
    }
  };

  // =========================================
  // TÌM KIẾM TIN NHẮN
  // =========================================

  const normalizedSearch = searchQuery
    .trim()
    .toLocaleLowerCase('vi');

  const filteredMessages = normalizedSearch
    ? messages.filter((msg) =>
        `${msg.name || ''} ${msg.content || ''}`
          .toLocaleLowerCase('vi')
          .includes(normalizedSearch)
      )
    : messages;

  const handleSearchToggle = () => {
    setShowSearch((previous) => !previous);
    setSearchQuery('');
  };

  // =========================================
  // SAO CHÉP TIN NHẮN
  // =========================================

  const handleCopyMessage = async (msg) => {
    try {
      await navigator.clipboard.writeText(
        String(msg.content || '')
      );

      setCopiedId(String(msg.id));

      window.setTimeout(() => {
        setCopiedId((current) =>
          current === String(msg.id) ? null : current
        );
      }, 1500);
    } catch {
      alert(
        'Không thể sao chép. Hãy kiểm tra quyền clipboard của trình duyệt.'
      );
    }
  };

  // =========================================
  // EMOJI
  // =========================================

  const addEmoji = (emoji) => {
    setNewMsg((current) => {
      if (current.length >= 150) return current;

      return (current + emoji).slice(0, 150);
    });
  };

  // =========================================
  // CHỈNH SỬA HỒ SƠ
  // =========================================

  const openProfileEditor = () => {
    setDraftProfile({ ...profile });
    setShowEditProfile(true);
  };

  const handleSaveProfile = async () => {
    const cleanName =
      draftProfile.name.trim().slice(0, 15) ||
      `Khách #${userId.slice(-4)}`;

    const nextProfile = {
      name: cleanName,
      avatar: draftProfile.avatar || '👤',
    };

    setIsSavingProfile(true);

    setProfile(nextProfile);

    try {
      localStorage.setItem(
        'chat_profile',
        JSON.stringify(nextProfile)
      );

      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: userId,
          ...nextProfile,
        }),
      });

      if (!response.ok) {
        throw new Error('Không thể đồng bộ hồ sơ');
      }
    } catch {
      // Hồ sơ vẫn được lưu trên thiết bị.
    } finally {
      setIsSavingProfile(false);
      setShowEditProfile(false);
    }
  };

  // =========================================
  // TRẠNG THÁI PUSHER
  // =========================================

  const connectionInfo = {
    connected: {
      label: 'TRỰC TUYẾN',
      color: 'bg-emerald-400',
      text: 'text-emerald-300',
    },
    connecting: {
      label: 'ĐANG KẾT NỐI',
      color: 'bg-amber-400',
      text: 'text-amber-300',
    },
    offline: {
      label: 'MẤT KẾT NỐI',
      color: 'bg-rose-400',
      text: 'text-rose-300',
    },
    unavailable: {
      label: 'CHẾ ĐỘ CƠ BẢN',
      color: 'bg-slate-400',
      text: 'text-slate-300',
    },
  }[pusherStatus] || {
    label: 'ĐANG KẾT NỐI',
    color: 'bg-amber-400',
    text: 'text-amber-300',
  };

  const positionStyle = floatingPos
    ? {
        left: `${floatingPos.x}px`,
        top: `${floatingPos.y}px`,
        right: 'auto',
        bottom: 'auto',
      }
    : undefined;

  // =========================================
  // GIAO DIỆN
  // =========================================

  return (
    <>
      <style jsx global>{`
        @keyframes aurora-chat-in {
          from {
            opacity: 0;
            transform: translateY(14px) scale(.96);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes aurora-message-in {
          from {
            opacity: 0;
            transform: translateY(7px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes aurora-float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        @keyframes aurora-glow {
          0%, 100% {
            filter:
              drop-shadow(0 0 12px rgba(139, 92, 246, .48))
              drop-shadow(0 0 24px rgba(34, 211, 238, .20));
          }
          50% {
            filter:
              drop-shadow(0 0 22px rgba(139, 92, 246, .75))
              drop-shadow(0 0 40px rgba(34, 211, 238, .42));
          }
        }

        .chat-widget-panel {
          animation: aurora-chat-in .25s cubic-bezier(.2,.8,.2,1) both;
          transform-origin: bottom right;
        }

        .chat-widget-bubble {
          animation: aurora-float 3.4s ease-in-out infinite;
          touch-action: none;
          cursor: grab;
          background: transparent !important;
          border: none !important;
          outline: none;
        }

        .chat-widget-bubble:active {
          cursor: grabbing;
        }

        .chat-widget-bubble-img {
          animation: aurora-glow 3s ease-in-out infinite;
          border: none !important;
          border-radius: 0 !important;
        }

        .chat-scroll {
          scrollbar-width: thin;
          scrollbar-color: rgba(148,163,184,.24) transparent;
          overscroll-behavior: contain;
        }

        .chat-scroll::-webkit-scrollbar {
          width: 5px;
        }

        .chat-scroll::-webkit-scrollbar-track {
          background: transparent;
        }

        .chat-scroll::-webkit-scrollbar-thumb {
          background: rgba(148,163,184,.24);
          border-radius: 20px;
        }

        .chat-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(148,163,184,.42);
        }

        .chat-message {
          animation: aurora-message-in .2s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .chat-widget-panel,
          .chat-widget-bubble,
          .chat-widget-bubble-img,
          .chat-message {
            animation: none !important;
          }
        }
      `}</style>

      {/* =====================================
          CHAT FLOATING BUTTON / CHAT PANEL
      ===================================== */}

      <div
        className={
          isOpen
            ? `fixed z-[90] bottom-3 sm:bottom-5 ${
                panelSide === 'left'
                  ? 'left-3 sm:left-5'
                  : 'right-3 sm:right-5'
              }`
            : `fixed z-[90] ${
                floatingPos ? '' : 'bottom-5 right-5'
              }`
        }
        style={isOpen ? undefined : positionStyle}
      >
        {/* NÚT CHAT NỔI */}

        {!isOpen && (
          <button
            ref={bubbleRef}
            type="button"
            aria-label="Mở trò chuyện cộng đồng"
            title="Giữ và kéo để di chuyển"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClick={handleBubbleClick}
            className="chat-widget-bubble group relative flex h-[76px] w-[76px] select-none items-center justify-center p-1"
          >
            {/* Chỉ giữ hiệu ứng phát sáng, không có khung viền. */}

            <img
              src="/chat-icon.png"
              alt="Trò chuyện"
              draggable={false}
              className="chat-widget-bubble-img relative z-10 h-full w-full object-contain transition-transform duration-300 group-hover:scale-110 group-active:scale-95"
            />

            {/* Chấm trạng thái */}

            <span className="absolute right-1.5 top-1.5 z-20 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#0b1020] bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.8)]">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </span>

            {/* Số tin nhắn chưa đọc */}

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 z-30 flex h-[23px] min-w-[23px] items-center justify-center rounded-full border-2 border-[#0b1020] bg-rose-500 px-1 text-[10px] font-black text-white shadow-[0_0_15px_rgba(244,63,94,.65)]">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}

            {/* Tooltip */}

            <span className="pointer-events-none absolute -bottom-9 left-1/2 z-30 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-xl border border-white/10 bg-[#111827]/95 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white opacity-0 shadow-xl backdrop-blur-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
              ✦ Trò chuyện cộng đồng
            </span>
          </button>
        )}

        {/* KHUNG CHAT */}

        {isOpen && (
          <section className="chat-widget-panel relative flex h-[min(680px,calc(100dvh-24px))] w-[min(400px,calc(100vw-24px))] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[28px] border border-white/[0.11] bg-[#0b1020] text-white shadow-[0_30px_100px_rgba(0,0,0,.75)] ring-1 ring-black/30">

            {/* HEADER */}

            <header className="relative shrink-0 overflow-hidden border-b border-white/[0.07] bg-gradient-to-br from-[#22204a] via-[#171c39] to-[#101b31] px-4 pb-4 pt-4">
              <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full bg-violet-500/20 blur-[60px]" />

              <div className="pointer-events-none absolute -bottom-20 left-1/3 h-36 w-36 rounded-full bg-cyan-400/10 blur-[55px]" />

              <div className="relative flex items-center gap-3">

                {/* AVATAR */}

                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[17px] border border-white/15 bg-gradient-to-br from-violet-400/20 to-cyan-400/10 text-2xl shadow-lg shadow-violet-950/30">
                  {profile.avatar}

                  <span
                    className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-[2.5px] border-[#1b2040] ${connectionInfo.color}`}
                  />
                </div>

                {/* TÊN VÀ TRẠNG THÁI */}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15px] font-extrabold tracking-tight text-white">
                      Sảnh trò chuyện
                    </h2>

                    <span className="rounded-md border border-violet-300/20 bg-violet-300/10 px-1.5 py-0.5 text-[8px] font-extrabold tracking-[.12em] text-violet-200">
                      COMMUNITY
                    </span>
                  </div>

                  <div className="mt-1 flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 rounded-full ${connectionInfo.color}`} />

                    <span className={`text-[10px] font-semibold ${connectionInfo.text}`}>
                      {connectionInfo.label}
                    </span>

                    <span className="text-[10px] text-slate-500">
                      ·
                    </span>

                    <span className="max-w-[130px] truncate text-[10px] text-slate-400">
                      {profile.name || 'Khách'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={openProfileEditor}
                    className="mt-1 text-[10px] font-semibold text-violet-300 transition hover:text-cyan-300"
                  >
                    Chỉnh sửa hồ sơ
                    <span className="ml-1">↗</span>
                  </button>
                </div>

                {/* ĐÓNG CHAT */}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Đóng chat"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.05] text-slate-400 transition duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white active:scale-90"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[17px] w-[17px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </header>

            {/* ONLINE BAR */}

            <div className="shrink-0 px-3.5 pb-2.5 pt-3">
              <div className="relative flex items-center justify-between gap-2 overflow-hidden rounded-[17px] border border-violet-400/15 bg-gradient-to-r from-violet-500/[0.12] via-indigo-500/[0.08] to-cyan-500/[0.10] px-3 py-2.5">

                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.5)]" />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-slate-100">
                      Cộng đồng đang hoạt động
                    </p>

                    <p className="mt-0.5 text-[9px] text-slate-500">
                      Cùng kết nối và trò chuyện
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.07] bg-black/20 px-2.5 py-1.5">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 text-cyan-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="10" cy="7" r="4" />
                    <path d="M20 8v6M23 11h-6" />
                  </svg>

                  <span className="text-[10px] font-bold tabular-nums text-cyan-200">
                    {onlineCount}
                  </span>

                  <span className="text-[9px] text-slate-400">
                    Online
                  </span>
                </div>

                {/* NÚT TÌM KIẾM */}

                <button
                  type="button"
                  onClick={handleSearchToggle}
                  title="Tìm kiếm tin nhắn"
                  aria-label="Tìm kiếm tin nhắn"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition ${
                    showSearch
                      ? 'border-violet-400/40 bg-violet-400/20 text-violet-200'
                      : 'border-white/[0.07] bg-white/[0.04] text-slate-400 hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-violet-300'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                </button>
              </div>
            </div>

            {/* SEARCH BAR */}

            {showSearch && (
              <div className="shrink-0 px-3.5 pb-2">
                <div className="flex items-center gap-2 rounded-xl border border-violet-400/20 bg-[#080e1b] px-3 py-2.5 transition focus-within:border-violet-400/50">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0 text-violet-300"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>

                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    placeholder="Tìm tên hoặc nội dung tin nhắn..."
                    className="min-w-0 flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-slate-600"
                  />

                  <span className="shrink-0 text-[9px] tabular-nums text-slate-500">
                    {filteredMessages.length}/{messages.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setShowSearch(false);
                    }}
                    aria-label="Đóng tìm kiếm"
                    className="shrink-0 text-xs text-slate-500 transition hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* DANH SÁCH TIN NHẮN */}

            <div
              ref={chatScrollRef}
              onScroll={handleMessagesScroll}
              className="chat-scroll relative flex-1 space-y-4 overflow-y-auto px-3.5 pb-4 pt-2"
            >
              {/* EMPTY STATE */}

              {messages.length === 0 && (
                <div className="flex h-full min-h-[230px] flex-col items-center justify-center px-8 text-center">
                  <div className="relative mb-5 flex h-[76px] w-[76px] items-center justify-center rounded-[27px] border border-violet-400/15 bg-gradient-to-br from-violet-500/15 to-cyan-500/10 shadow-[0_0_45px_rgba(139,92,246,.12)]">
                    <span className="text-3xl">✦</span>

                    <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-[3px] border-[#0b1020] bg-cyan-400" />
                  </div>

                  <h3 className="text-sm font-bold tracking-tight text-slate-100">
                    Chào mừng đến cộng đồng!
                  </h3>

                  <p className="mt-2 max-w-[230px] text-[11px] leading-[1.8] text-slate-500">
                    Chưa có tin nhắn nào. Hãy gửi lời chào đầu tiên và kết nối với mọi người nhé!
                  </p>

                  <div className="mt-5 flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5">
                    <span className="text-[10px]">💬</span>

                    <span className="text-[9px] font-medium text-slate-400">
                      Không gian trò chuyện chung
                    </span>
                  </div>
                </div>
              )}

              {/* KHÔNG TÌM THẤY KẾT QUẢ */}

              {messages.length > 0 &&
                filteredMessages.length === 0 && (
                  <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                    <span className="text-3xl text-slate-500">
                      ⌕
                    </span>

                    <p className="mt-3 text-sm font-bold text-slate-300">
                      Không tìm thấy tin nhắn
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      Thử một từ khóa khác nhé.
                    </p>
                  </div>
                )}

              {/* NÚT TIN NHẮN MỚI */}

              {!normalizedSearch && newBelowCount > 0 && (
                <div className="sticky top-1 z-30 flex justify-center">
                  <button
                    type="button"
                    onClick={jumpToLatest}
                    className="flex items-center gap-2 rounded-full border border-violet-400/25 bg-[#1a2040]/95 px-4 py-2 text-[10px] font-bold text-violet-200 shadow-xl backdrop-blur-xl transition hover:bg-violet-500/20"
                  >
                    <span>↓</span>

                    {newBelowCount} tin nhắn mới
                  </button>
                </div>
              )}

              {/* MESSAGE ITEMS */}

              {filteredMessages.map((msg, index) => {
                const isMe =
                  String(msg.user_id) === String(userId);

                const userAvatar = isMe
                  ? profile.avatar
                  : msg.avatar || '👤';

                const isPending = Boolean(msg.isPending);

                const messageKey = String(
                  msg.id ?? `message-${index}`
                );

                return (
                  <div
                    key={messageKey}
                    className={`chat-message group flex items-end gap-2.5 ${
                      isMe ? 'flex-row-reverse' : ''
                    }`}
                  >
                    {/* USER AVATAR */}

                    <div
                      className={`mb-1 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[12px] border text-[16px] shadow-sm ${
                        isMe
                          ? 'border-violet-300/20 bg-gradient-to-br from-violet-500/20 to-indigo-500/10'
                          : 'border-white/[0.07] bg-gradient-to-br from-slate-700/80 to-slate-800/80'
                      }`}
                    >
                      {userAvatar}
                    </div>

                    {/* MESSAGE BODY */}

                    <div
                      className={`flex min-w-0 max-w-[79%] flex-col ${
                        isMe ? 'items-end' : 'items-start'
                      }`}
                    >
                      {/* NAME + TIME */}

                      <div className="mb-1.5 flex items-center gap-2 px-1">
                        <span className="max-w-[145px] truncate text-[10px] font-bold text-slate-400">
                          {isMe ? 'Bạn' : msg.name || 'Khách'}
                        </span>

                        <span
                          className={`text-[9px] tabular-nums ${
                            isPending
                              ? 'animate-pulse text-amber-300'
                              : 'text-slate-600'
                          }`}
                        >
                          {isPending
                            ? 'Đang gửi...'
                            : formatTime(msg.created_at)}
                        </span>
                      </div>

                      {/* BUBBLE */}

                      <div
                        className={`relative whitespace-pre-wrap break-words rounded-[19px] px-3.5 py-2.5 text-[12px] leading-[1.75] shadow-md ${
                          isMe
                            ? 'rounded-br-[6px] border border-violet-300/20 bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-violet-950/25'
                            : 'rounded-bl-[6px] border border-white/[0.07] bg-gradient-to-br from-[#202a40] to-[#151d30] text-slate-100 shadow-black/10'
                        } ${
                          isPending ? 'opacity-60' : ''
                        }`}
                      >
                        {/* REPLY PREVIEW */}

                        {msg.reply_to_name && (
                          <div
                            className={`mb-2.5 overflow-hidden rounded-[10px] border-l-[3px] px-2.5 py-1.5 ${
                              isMe
                                ? 'border-violet-200/70 bg-black/15 text-violet-50'
                                : 'border-cyan-400 bg-cyan-400/[0.08] text-cyan-100'
                            }`}
                          >
                            <p className="mb-0.5 truncate text-[9px] font-extrabold">
                              ↳ {msg.reply_to_name}
                            </p>

                            <p className="line-clamp-2 text-[10px] opacity-75">
                              {msg.reply_to_content}
                            </p>
                          </div>
                        )}

                        {/* MESSAGE CONTENT */}

                        <span>{msg.content}</span>

                        {/* REPLY BUTTON */}

                        {!isPending && (
                          <button
                            type="button"
                            onClick={() =>
                              setReplyTo({
                                name: msg.name || 'Khách',
                                content: msg.content,
                              })
                            }
                            title="Trả lời tin nhắn"
                            aria-label="Trả lời tin nhắn"
                            className={`absolute top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-xl border border-white/10 bg-[#11182a] text-slate-300 opacity-60 shadow-xl transition-all duration-200 hover:scale-105 hover:border-violet-400/40 hover:bg-violet-500 hover:text-white sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100 ${
                              isMe ? '-left-9' : '-right-9'
                            }`}
                          >
                            <svg
                              viewBox="0 0 24 24"
                              className="h-3.5 w-3.5"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M9 10 4 15l5 5" />
                              <path d="M4 15h9a7 7 0 0 0 7-7V5" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {/* COPY MESSAGE */}

                      {!isPending && (
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyMessage(msg)
                          }
                          className="mt-1 px-1 text-[9px] text-slate-500 transition hover:text-cyan-300"
                        >
                          {copiedId === messageKey
                            ? '✓ Đã sao chép'
                            : 'Sao chép'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <div
                ref={messagesEndRef}
                className="h-1"
              />
            </div>

            {/* REPLY PREVIEW */}

            {replyTo && (
              <div className="mx-3.5 mb-2 flex items-center gap-3 rounded-[15px] border border-violet-400/20 bg-gradient-to-r from-violet-500/[0.12] to-indigo-500/[0.07] px-3 py-2.5">
                <div className="h-9 w-[3px] shrink-0 rounded-full bg-gradient-to-b from-violet-400 to-cyan-400" />

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold text-violet-300">
                    Đang trả lời {replyTo.name}
                  </p>

                  <p className="mt-0.5 truncate text-[10px] text-slate-400">
                    {replyTo.content}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setReplyTo(null)}
                  aria-label="Hủy trả lời"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              </div>
            )}

            {/* MESSAGE COMPOSER */}

            <footer className="shrink-0 border-t border-white/[0.07] bg-[#0d1424] px-3.5 pb-3.5 pt-3">

              {/* EMOJI HEADER */}

              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px]">✨</span>

                  <span className="text-[9px] font-extrabold uppercase tracking-[.15em] text-slate-400">
                    Emoji nhanh
                  </span>
                </div>

                <span
                  className={`text-[10px] font-semibold tabular-nums ${
                    newMsg.length >= 140
                      ? 'text-amber-300'
                      : 'text-slate-500'
                  }`}
                >
                  {newMsg.length}/150
                </span>
              </div>

              {/* QUICK EMOJIS */}

              <div className="chat-scroll mb-3 flex gap-1.5 overflow-x-auto pb-0.5">
                {QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => addEmoji(emoji)}
                    aria-label={`Thêm ${emoji}`}
                    className="flex h-[34px] min-w-[36px] flex-1 items-center justify-center rounded-[11px] border border-white/[0.055] bg-white/[0.035] text-[16px] transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/25 hover:bg-violet-400/10 active:scale-90"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* INPUT */}

              <form
                onSubmit={handleSend}
                className="group/input flex items-center gap-2 rounded-[18px] border border-white/[0.10] bg-[#080e1b] p-1.5 pl-3.5 shadow-inner transition-all duration-200 focus-within:border-violet-400/50 focus-within:shadow-[0_0_0_3px_rgba(139,92,246,.09)]"
              >
                <span className="shrink-0 text-[15px] text-slate-500 transition-colors group-focus-within/input:text-violet-300">
                  ✎
                </span>

                <input
                  type="text"
                  value={newMsg}
                  onChange={(event) =>
                    setNewMsg(
                      event.target.value.slice(0, 150)
                    )
                  }
                  placeholder="Viết lời nhắn của bạn..."
                  maxLength={150}
                  aria-label="Nội dung tin nhắn"
                  className="h-[38px] min-w-0 flex-1 bg-transparent text-[11px] text-white outline-none placeholder:text-slate-600"
                />

                <button
                  type="submit"
                  disabled={!newMsg.trim()}
                  aria-label="Gửi tin nhắn"
                  className="flex h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-[13px] bg-gradient-to-br from-violet-500 to-indigo-600 px-3.5 text-[11px] font-extrabold text-white shadow-lg shadow-violet-950/35 transition-all duration-200 hover:brightness-110 hover:shadow-violet-500/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  Gửi

                  <svg
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </form>

              <div className="mt-2.5 flex items-center justify-center gap-1.5">
                <svg
                  viewBox="0 0 24 24"
                  className="h-3 w-3 text-slate-600"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 11V7a2 2 0 0 0-4 0v4" />
                  <rect
                    x="5"
                    y="11"
                    width="14"
                    height="10"
                    rx="2"
                  />
                  <path d="M12 15v2" />
                </svg>

                <p className="text-[9px] text-slate-600">
                  Enter để gửi
                  <span className="mx-1.5 text-slate-700">
                    ·
                  </span>
                  Tối đa 150 ký tự
                </p>
              </div>
            </footer>
          </section>
        )}
      </div>

      {/* =====================================
          PROFILE EDITOR MODAL
      ===================================== */}

      {showEditProfile && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#030611]/75 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowEditProfile(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chat-profile-title"
            className="relative w-full max-w-[370px] overflow-hidden rounded-[28px] border border-white/[0.12] bg-gradient-to-b from-[#19213a] via-[#111a2d] to-[#0b1220] p-5 shadow-[0_35px_110px_rgba(0,0,0,.8)]"
          >
            {/* DECORATION */}

            <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-violet-500/15 blur-[65px]" />

            <div className="pointer-events-none absolute -bottom-20 -left-12 h-40 w-40 rounded-full bg-cyan-400/10 blur-[60px]" />

            {/* MODAL HEADER */}

            <div className="relative mb-6 flex items-start justify-between">
              <div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-violet-300/15 bg-violet-300/[0.08] px-2 py-1">
                  <span className="text-[10px]">✦</span>

                  <span className="text-[9px] font-extrabold uppercase tracking-[.17em] text-violet-300">
                    Tài khoản
                  </span>
                </div>

                <h2
                  id="chat-profile-title"
                  className="text-xl font-extrabold tracking-tight text-white"
                >
                  Hồ sơ cá nhân
                </h2>

                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                  Cá nhân hóa diện mạo của bạn trong cộng đồng.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                aria-label="Đóng"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.05] text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* AVATAR PREVIEW */}

            <div className="relative mb-6 flex flex-col items-center rounded-[20px] border border-white/[0.07] bg-white/[0.025] py-5">
              <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-[25px] border border-violet-300/30 bg-gradient-to-br from-violet-500/20 to-cyan-400/10 text-4xl shadow-[0_0_35px_rgba(139,92,246,.15)]">
                {draftProfile.avatar}

                <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-[#17213a] bg-emerald-400" />
              </div>

              <p className="mt-3 text-[12px] font-bold text-slate-100">
                {draftProfile.name.trim() || 'Khách'}
              </p>

              <p className="mt-1 text-[9px] font-medium uppercase tracking-[.13em] text-slate-500">
                Thành viên cộng đồng
              </p>
            </div>

            {/* NAME INPUT */}

            <label
              className="mb-2 block text-[11px] font-bold text-slate-300"
              htmlFor="chat-profile-name"
            >
              Tên hiển thị
            </label>

            <div className="relative mb-5">
              <input
                id="chat-profile-name"
                type="text"
                value={draftProfile.name}
                maxLength={15}
                onChange={(event) =>
                  setDraftProfile((previous) => ({
                    ...previous,
                    name: event.target.value.slice(0, 15),
                  }))
                }
                placeholder="Nhập tên của bạn..."
                className="h-11 w-full rounded-[13px] border border-white/[0.09] bg-[#080f1d] px-3.5 pr-12 text-[12px] font-medium text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/50 focus:ring-4 focus:ring-violet-400/[0.07]"
              />

              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] tabular-nums text-slate-600">
                {draftProfile.name.length}/15
              </span>
            </div>

            {/* AVATAR SELECTOR */}

            <div className="mb-5 flex items-center justify-between">
              <p className="text-[11px] font-bold text-slate-300">
                Chọn avatar
              </p>

              <p className="text-[9px] text-slate-500">
                Chọn biểu tượng yêu thích
              </p>
            </div>

            <div className="mb-7 grid grid-cols-5 gap-2">
              {AVATARS.map((avatar) => {
                const selected =
                  draftProfile.avatar === avatar;

                return (
                  <button
                    key={avatar}
                    type="button"
                    onClick={() =>
                      setDraftProfile((previous) => ({
                        ...previous,
                        avatar,
                      }))
                    }
                    aria-label={`Chọn avatar ${avatar}`}
                    aria-pressed={selected}
                    className={`relative flex aspect-square items-center justify-center rounded-[15px] border text-[25px] transition-all duration-200 hover:-translate-y-0.5 ${
                      selected
                        ? 'border-violet-300/65 bg-gradient-to-br from-violet-500/25 to-indigo-500/15 shadow-[0_0_0_3px_rgba(139,92,246,.10)]'
                        : 'border-white/[0.07] bg-white/[0.035] hover:border-white/20 hover:bg-white/[0.08]'
                    }`}
                  >
                    {avatar}

                    {selected && (
                      <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-violet-400 text-[8px] font-black text-white shadow-lg">
                        ✓
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ACTION BUTTONS */}

            <div className="relative flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="flex-1 rounded-[13px] border border-white/[0.09] bg-white/[0.04] py-3 text-[11px] font-bold text-slate-300 transition hover:bg-white/[0.08] hover:text-white"
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                disabled={isSavingProfile}
                onClick={handleSaveProfile}
                className="flex flex-1 items-center justify-center gap-2 rounded-[13px] bg-gradient-to-r from-violet-500 to-indigo-600 py-3 text-[11px] font-extrabold text-white shadow-lg shadow-violet-950/40 transition hover:brightness-110 active:scale-[.98] disabled:opacity-50"
              >
                {isSavingProfile ? (
                  <>
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />

                    Đang lưu...
                  </>
                ) : (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>

                    Lưu hồ sơ
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
