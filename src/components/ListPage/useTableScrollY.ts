import { useCallback, useEffect, useLayoutEffect, useState, type RefObject } from 'react';

/** 本文エリア下の余白（ProLayout の content padding） */
const PAGE_BOTTOM_PADDING = 24;
/** 開いた状態などで縦が足りないときの最低の高さ */
const MIN_BODY_HEIGHT = 240;

/**
 * 表の本体（.ant-table-body）が画面の下端に収まる scroll.y を計算する。
 * 本体より下にあるもの（ページ送り・カードの余白）は実測し、ページ自体がスクロールしないようにする。
 * 上の要素（絞り込みカード・適用中の条件）の高さが変わるたびに測り直す。
 */
export function useTableScrollY(wrapperRef: RefObject<HTMLElement>, watchRefs: RefObject<HTMLElement>[]) {
  const [y, setY] = useState(400);

  const measure = useCallback(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const body = wrapper.querySelector<HTMLElement>('.ant-table-body');
    if (!body) return;
    const bodyRect = body.getBoundingClientRect();
    const wrapperRect = wrapper.getBoundingClientRect();
    const top = bodyRect.top + window.scrollY;
    const below = wrapperRect.bottom - bodyRect.bottom; // ページ送り・余白
    const next = Math.max(MIN_BODY_HEIGHT, Math.floor(window.innerHeight - top - below - PAGE_BOTTOM_PADDING));
    setY((prev) => (Math.abs(prev - next) > 1 ? next : prev));
  }, [wrapperRef]);

  useLayoutEffect(() => {
    measure();
  });

  useEffect(() => {
    const ro = new ResizeObserver(() => measure());
    [wrapperRef, ...watchRefs].forEach((r) => r.current && ro.observe(r.current));
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]); // eslint-disable-line react-hooks/exhaustive-deps

  return { y, measure };
}
