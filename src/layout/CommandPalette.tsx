import { useEffect, useMemo, useRef, useState } from 'react';
import { Empty, Input, Modal, Typography } from 'antd';
import type { InputRef } from 'antd';
import { EnterOutlined, SearchOutlined } from '@ant-design/icons';
import { FLAT_LEAVES, matchLeaves } from './menu';
import { useFavorites } from './favorites';
import { Highlight } from './SiderMenu';

/** Ctrl+K で開く全体検索（全メニュー項目を検索して移動） */
export function CommandPalette({
  open,
  onClose,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<InputRef>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { favorites } = useFavorites();

  const results = useMemo(() => {
    if (query.trim()) return matchLeaves(query);
    // 未入力のときはお気に入り → 全項目の順
    const favs = favorites
      .map((p) => FLAT_LEAVES.find((l) => l.path === p))
      .filter((l): l is (typeof FLAT_LEAVES)[number] => l !== undefined);
    return [...favs, ...FLAT_LEAVES.filter((l) => !favorites.includes(l.path))];
  }, [query, favorites]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (index: number) => {
    const target = results[index];
    if (!target) return;
    onNavigate(target.path);
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={600}
      style={{ top: 96 }}
      styles={{ content: { padding: 0 } }}
      destroyOnHidden
    >
      <div style={{ padding: 12, borderBottom: '1px solid #F0F0F0' }}>
        <Input
          ref={inputRef}
          size="large"
          variant="borderless"
          prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />}
          placeholder="画面名で検索（例: 受注、在庫、ログ）"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              go(active);
            }
          }}
        />
      </div>
      <div ref={listRef} className="palette-list" role="listbox">
        {!query.trim() && <div className="palette-caption">お気に入り・すべての画面</div>}
        {results.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="該当する画面はありません" />
        ) : (
          results.map((l, i) => (
            <div
              key={l.path}
              data-index={i}
              role="option"
              aria-selected={i === active}
              className={`palette-item${i === active ? ' is-active' : ''}`}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(i)}
            >
              <span className="palette-item-icon">{l.icon}</span>
              <Typography.Text type="secondary" style={{ fontSize: 12, minWidth: 84 }}>
                {l.categoryLabel}
              </Typography.Text>
              <span style={{ flex: 1 }}>
                <Highlight text={l.label} query={query} />
              </span>
              {i === active && <EnterOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />}
            </div>
          ))
        )}
      </div>
      <div className="palette-footer">
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          <Typography.Text keyboard>↑</Typography.Text>
          <Typography.Text keyboard>↓</Typography.Text> 選択　<Typography.Text keyboard>Enter</Typography.Text> 移動
          <Typography.Text keyboard>Esc</Typography.Text> 閉じる
        </Typography.Text>
      </div>
    </Modal>
  );
}
