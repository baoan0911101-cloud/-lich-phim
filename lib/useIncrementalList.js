'use client';

import { useEffect, useRef, useState } from 'react';

const INITIAL_BATCH_SIZE = 30;
const NEXT_BATCH_SIZE = 24;

/**
 * Hiển thị danh sách theo từng đợt và nạp thêm khi người dùng cuộn gần cuối.
 * Không thay đổi dữ liệu gốc, thứ tự hoặc cách lọc danh sách.
 */
export function useIncrementalList(items, resetKey = '') {
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);
  const sentinelRef = useRef(null);

  useEffect(() => {
    setVisibleCount(INITIAL_BATCH_SIZE);
  }, [resetKey, items.length]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || visibleCount >= items.length) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisibleCount((current) => Math.min(current + NEXT_BATCH_SIZE, items.length));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((current) =>
            Math.min(current + NEXT_BATCH_SIZE, items.length)
          );
        }
      },
      {
        root: null,
        rootMargin: '350px 0px',
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [items.length, visibleCount]);

  return {
    visibleItems: items.slice(0, visibleCount),
    sentinelRef,
    hasMore: visibleCount < items.length,
    visibleCount: Math.min(visibleCount, items.length),
    totalCount: items.length,
  };
}
