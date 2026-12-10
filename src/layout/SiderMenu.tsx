import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Button, Empty, Input, Menu, Tooltip, theme } from 'antd';
import type { MenuProps } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SearchOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons';
import { FLAT_LEAVES, MENU, findLeafByPath, matchLeaves } from './menu';
import { useFavorites } from './favorites';

type MenuItem = Required<MenuProps>['items'][number];

/** 文字列中の一致部分を強調する */
export function Highlight({ text, query }: { text: string; query: string }) {
  const { token } = theme.useToken();
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span style={{ color: token.colorPrimary, fontWeight: 500 }}>{text.slice(idx, idx + q.length)}</span>
      {text.slice(idx + q.length)}
    </>
  );
}

function LeafLabel({
  label,
  path,
  isFavorite,
  onToggle,
  prefix,
}: {
  label: ReactNode;
  path: string;
  isFavorite: boolean;
  onToggle: (path: string) => void;
  prefix?: string;
}) {
  return (
    <span className="sider-leaf">
      <span className="sider-leaf-text">
        {prefix && <span className="sider-leaf-prefix">{prefix}</span>}
        {label}
      </span>
      <Tooltip title={isFavorite ? 'お気に入りから外す' : 'お気に入りに追加'} mouseEnterDelay={0.6}>
        <span
          role="button"
          aria-label={isFavorite ? 'お気に入りから外す' : 'お気に入りに追加'}
          className={`sider-fav-toggle${isFavorite ? ' is-fav' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(path);
          }}
        >
          {isFavorite ? <StarFilled /> : <StarOutlined />}
        </span>
      </Tooltip>
    </span>
  );
}

/** サイドメニュー上部の検索欄（ProLayout の menuExtraRender に入れる） */
export function SiderSearch({
  value,
  onChange,
  onEnter,
  collapsed,
  onOpenPalette,
}: {
  value: string;
  onChange: (v: string) => void;
  onEnter: () => void;
  collapsed: boolean;
  onOpenPalette: () => void;
}) {
  if (collapsed) {
    return (
      <div className="sider-search collapsed">
        <Tooltip title="メニューを検索（Ctrl K）" placement="right">
          <SearchOutlined className="sider-search-icon" onClick={onOpenPalette} />
        </Tooltip>
      </div>
    );
  }
  return (
    <div className="sider-search">
      <Input
        allowClear
        prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />}
        placeholder="メニューを検索"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPressEnter={onEnter}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onChange('');
        }}
      />
    </div>
  );
}

/** サイドメニュー本体（お気に入り＋アコーディオン、または検索結果） */
export function SiderMenuBody({
  pathname,
  collapsed,
  search,
  onNavigate,
}: {
  pathname: string;
  collapsed: boolean;
  search: string;
  onNavigate: (path: string) => void;
}) {
  const { favorites, toggle } = useFavorites();
  const current = findLeafByPath(pathname);
  const selectedKeys = current ? [current.path] : [];

  // アコーディオン: 開く大カテゴリは1つだけ。現在の画面を含むカテゴリを自動で開く。
  const [openKeys, setOpenKeys] = useState<string[]>(current ? [current.categoryKey] : []);
  useEffect(() => {
    if (current) setOpenKeys([current.categoryKey]);
  }, [current?.categoryKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const mainItems: MenuItem[] = useMemo(
    () =>
      MENU.map((c) => ({
        key: c.key,
        icon: c.icon,
        label: c.label,
        children: c.children.map((l) => ({
          key: l.path,
          label: (
            <LeafLabel label={l.label} path={l.path} isFavorite={favorites.includes(l.path)} onToggle={toggle} />
          ),
        })),
      })),
    [favorites, toggle],
  );

  const favoriteItems: MenuItem[] = useMemo(
    () =>
      favorites
        .map((p) => FLAT_LEAVES.find((l) => l.path === p))
        .filter((l): l is (typeof FLAT_LEAVES)[number] => l !== undefined)
        .map((l) => ({
          key: l.path,
          icon: l.icon,
          label: <LeafLabel label={l.label} path={l.path} isFavorite onToggle={toggle} />,
        })),
    [favorites, toggle],
  );

  const onClick: MenuProps['onClick'] = ({ key }) => onNavigate(String(key));

  if (!collapsed && search.trim()) {
    const results = matchLeaves(search);
    return (
      <div className="sider-body">
        <div className="sider-section-title">検索結果（{results.length}件）</div>
        {results.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="該当するメニューはありません" />
        ) : (
          <Menu
            mode="inline"
            selectedKeys={selectedKeys}
            onClick={onClick}
            items={results.map((l) => ({
              key: l.path,
              label: (
                <LeafLabel
                  prefix={l.categoryLabel}
                  label={<Highlight text={l.label} query={search} />}
                  path={l.path}
                  isFavorite={favorites.includes(l.path)}
                  onToggle={toggle}
                />
              ),
            }))}
          />
        )}
      </div>
    );
  }

  return (
    <div className="sider-body">
      {!collapsed && favoriteItems.length > 0 && (
        <>
          <div className="sider-section-title">お気に入り</div>
          <Menu mode="inline" selectedKeys={selectedKeys} onClick={onClick} items={favoriteItems} />
          <div className="sider-section-title">メニュー</div>
        </>
      )}
      <Menu
        mode="inline"
        inlineCollapsed={collapsed}
        selectedKeys={selectedKeys}
        openKeys={collapsed ? undefined : openKeys}
        onOpenChange={(keys) => {
          const latest = keys.find((k) => !openKeys.includes(k));
          setOpenKeys(latest ? [latest] : []);
        }}
        onClick={onClick}
        items={mainItems}
      />
    </div>
  );
}

export function SiderCollapseButton({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <div className="sider-footer">
      <Tooltip title={collapsed ? 'メニューを開く' : undefined} placement="right">
        <Button
          type="text"
          block={!collapsed}
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={onToggle}
          style={{ justifyContent: 'flex-start' }}
        >
          {collapsed ? null : 'メニューを折りたたむ'}
        </Button>
      </Tooltip>
    </div>
  );
}
