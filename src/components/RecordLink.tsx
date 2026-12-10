import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ExportOutlined } from '@ant-design/icons';

/**
 * 別のレコードへのリンクの標準（仕様書 §5「別のレコードへのリンク」）。
 *
 * - 同じ機能のレコード（会員の詳細 → 別の会員）: いまのタブのまま、サイドピークの中身を切り替える。
 * - 別の機能のレコード（会員の詳細 → 受注）: その機能専用のブラウザタブで開く。
 *   専用タブは機能ごとに1つ。すでに開いていればそのタブを使い回し、なければ新しく開く。
 *   開いた先は「一覧（初期状態）＋そのレコードのサイドピーク」（URL は /<機能>?peek=<キー>）。
 *
 * 専用タブの見分けにはウィンドウ名（window.name）を使う。各タブは、表示中の機能の名前を自分に付ける
 * （useFeatureTabName）。window.open(url, 名前) は、同じ名前のタブがあればそこへ移動し、なければ新しく開く。
 */

/** 機能（＝一覧画面の単位）。キーは URL の先頭（/orders → orders） */
export const FEATURES = {
  products: { path: '/products', label: '商品' },
  orders: { path: '/orders', label: '受注' },
  members: { path: '/members', label: '会員' },
} as const;
export type FeatureKey = keyof typeof FEATURES;

const tabName = (feature: string) => `admin-ui:${feature}`;
/** URL の先頭の区切りを機能のキーとして扱う（/orders/ORD-1 → orders） */
const featureOf = (pathname: string) => pathname.split('/')[1] ?? '';

export function featureUrl(feature: FeatureKey, id?: string): string {
  const { path } = FEATURES[feature];
  return id ? `${path}?peek=${encodeURIComponent(id)}` : path;
}

/** 機能の専用タブで開く（あれば使い回し、なければ新しく開く）。クリックなどの利用者の操作の中で呼ぶこと */
export function openInFeatureTab(feature: FeatureKey, id?: string) {
  const w = window.open(featureUrl(feature, id), tabName(feature));
  w?.focus();
}

/** いま表示している機能の名前を、このタブに付ける（骨組みで1回だけ呼ぶ） */
export function useFeatureTabName() {
  const { pathname } = useLocation();
  useEffect(() => {
    const feature = featureOf(pathname);
    window.name = feature ? tabName(feature) : '';
  }, [pathname]);
}

export function RecordLink({
  feature,
  id,
  children,
}: {
  feature: FeatureKey;
  /** レコードのキー。省略すると一覧を開く */
  id?: string;
  /** 表示する文字。省略するとキー */
  children?: ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const same = featureOf(pathname) === feature;
  const url = featureUrl(feature, id);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();
    // Ctrl / Shift / 中ボタンは、ブラウザの「新しいタブ・ウィンドウで開く」に任せる
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (same) navigate(url);
    else openInFeatureTab(feature, id);
  };

  if (same) {
    return (
      <a href={url} onClick={onClick}>
        {children ?? id}
      </a>
    );
  }
  return (
    <a
      className="record-link"
      href={url}
      target={tabName(feature)}
      title={`${FEATURES[feature].label}の画面を別のタブで開きます`}
      onClick={onClick}
    >
      {children ?? id}
      <ExportOutlined className="record-link-icon" />
    </a>
  );
}
