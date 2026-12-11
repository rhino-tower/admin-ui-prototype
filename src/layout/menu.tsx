import type { ReactNode } from 'react';
import {
  AccountBookOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  FileTextOutlined,
  GiftOutlined,
  InboxOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  TeamOutlined,
} from '@ant-design/icons';

/** サイドメニューの小カテゴリ（画面へのリンク） */
export interface MenuLeaf {
  /** ルートのパス（例: /products/sku）。キーとしても使う */
  path: string;
  label: string;
}

/** サイドメニューの大カテゴリ */
export interface MenuCategory {
  key: string;
  label: string;
  icon: ReactNode;
  children: MenuLeaf[];
}

const leaves = (base: string, items: [slug: string, label: string][]): MenuLeaf[] =>
  items.map(([slug, label]) => ({ path: slug === '' ? base : `${base}/${slug}`, label }));

/** 仕様書 §3 の大カテゴリ 12件と小カテゴリ（全件）。画面に出すのは下の MENU（SHOWN_CATEGORIES で絞る）。 */
export const ALL_MENU: MenuCategory[] = [
  {
    key: 'dashboard',
    label: 'ダッシュボード',
    icon: <DashboardOutlined />,
    children: [
      { path: '/dashboard/overview', label: '全体概況' },
      { path: '/dashboard/sales-flash', label: '売上速報' },
      { path: '/sample', label: '本日の作業' },
    ],
  },
  {
    key: 'products',
    label: '商品',
    icon: <ShoppingOutlined />,
    children: leaves('/products', [
      ['', '商品一覧'],
      ['new', '商品登録'],
      ['sku', 'SKU 管理'],
      ['categories', 'カテゴリ管理'],
      ['brands', 'ブランド管理'],
      ['attributes', '商品属性'],
      ['bundles', 'セット商品'],
      ['related', '関連商品'],
      ['images', '商品画像'],
      ['reviews', '商品レビュー'],
      ['bulk-price', '価格一括変更'],
      ['csv-import', '商品 CSV 取込'],
    ]),
  },
  {
    key: 'inventory',
    label: '在庫',
    icon: <InboxOutlined />,
    children: leaves('/inventory', [
      ['list', '在庫一覧'],
      ['receiving', '入庫登録'],
      ['shipping', '出庫登録'],
      ['transfer', '在庫移動'],
      ['stocktaking', '棚卸'],
      ['adjustment', '在庫調整'],
      ['allocation', '引当状況'],
      ['reorder-point', '発注点管理'],
      ['warehouses', '倉庫管理'],
      ['locations', 'ロケーション管理'],
    ]),
  },
  {
    key: 'orders',
    label: '受注',
    icon: <ShoppingCartOutlined />,
    children: leaves('/orders', [
      ['', '受注一覧'],
      ['new', '受注登録'],
      ['pending-confirmation', '受注確認待ち'],
      ['payment-check', '入金確認'],
      ['shipping-instructions', '出荷指示'],
      ['shipments', '出荷実績'],
      ['delivery-status', '配送状況'],
      ['returns', 'キャンセル・返品'],
      ['exchanges', '交換対応'],
      ['subscriptions', '定期受注'],
      ['preorders', '予約受注'],
      ['csv-import', '受注 CSV 取込'],
    ]),
  },
  {
    key: 'members',
    label: '会員',
    icon: <TeamOutlined />,
    children: leaves('/members', [
      ['', '会員一覧'],
      ['new', '会員登録'],
      ['ranks', '会員ランク'],
      ['points', 'ポイント管理'],
      ['point-history', 'ポイント履歴'],
      ['groups', '会員グループ'],
      ['withdrawn', '退会者'],
      ['blacklist', 'ブラックリスト'],
      ['inquiries', 'お問い合わせ'],
      ['csv-import', '会員 CSV 取込'],
    ]),
  },
  {
    key: 'promotion',
    label: '販促',
    icon: <GiftOutlined />,
    children: leaves('/promotion', [
      ['coupons', 'クーポン'],
      ['campaigns', 'キャンペーン'],
      ['sales', 'セール設定'],
      ['point-multiplier', 'ポイント倍率'],
      ['newsletters', 'メルマガ配信'],
      ['mailing-lists', '配信リスト'],
      ['step-mails', 'ステップメール'],
      ['recommendations', 'レコメンド設定'],
      ['banners', 'バナー管理'],
      ['landing-pages', 'LP 管理'],
    ]),
  },
  {
    key: 'purchasing',
    label: '仕入・発注',
    icon: <AppstoreOutlined />,
    children: leaves('/purchasing', [
      ['suppliers', '仕入先一覧'],
      ['purchase-orders', '発注一覧'],
      ['purchase-orders-new', '発注登録'],
      ['arrivals', '入荷予定'],
      ['results', '仕入実績'],
      ['payments', '支払管理'],
      ['csv-import', '仕入 CSV 取込'],
      ['costs', '原価管理'],
    ]),
  },
  {
    key: 'billing',
    label: '請求・入金',
    icon: <AccountBookOutlined />,
    children: leaves('/billing', [
      ['invoices', '請求一覧'],
      ['receipts', '入金一覧'],
      ['reconciliation', '入金消込'],
      ['refunds', '返金処理'],
      ['receivables', '売掛管理'],
      ['settlements', '決済明細'],
      ['receipt-issue', '領収書発行'],
      ['dunning', '督促管理'],
    ]),
  },
  {
    key: 'analytics',
    label: '分析',
    icon: <BarChartOutlined />,
    children: leaves('/analytics', [
      ['sales', '売上分析'],
      ['products', '商品別分析'],
      ['members', '会員分析'],
      ['rfm', 'RFM 分析'],
      ['traffic', '流入分析'],
      ['inventory-turnover', '在庫回転'],
      ['ltv', 'LTV 分析'],
      ['reports', '帳票出力'],
    ]),
  },
  {
    key: 'content',
    label: 'コンテンツ',
    icon: <FileTextOutlined />,
    children: leaves('/content', [
      ['news', 'お知らせ'],
      ['features', '特集ページ'],
      ['blog', 'ブログ'],
      ['faq', 'FAQ'],
      ['mail-templates', 'メールテンプレート'],
      ['report-templates', '帳票テンプレート'],
      ['files', 'ファイル管理'],
    ]),
  },
  {
    key: 'master',
    label: 'マスタ',
    icon: <DatabaseOutlined />,
    children: leaves('/master', [
      ['delivery-methods', '配送方法'],
      ['carriers', '配送業者'],
      ['payment-methods', '支払方法'],
      ['tax-rates', '税率'],
      ['shipping-fees', '送料テーブル'],
      ['stores', '店舗'],
      ['holidays', '祝日カレンダー'],
      ['units', '単位'],
      ['codes', 'コード定義'],
    ]),
  },
  {
    key: 'system',
    label: 'システム',
    icon: <SettingOutlined />,
    children: leaves('/system', [
      ['users', '利用者管理'],
      ['roles', '権限ロール'],
      ['audit-logs', '操作ログ'],
      ['login-history', 'ログイン履歴'],
      ['batches', 'バッチ管理'],
      ['integrations', '外部連携'],
      ['api-keys', 'API キー'],
      ['notifications', '通知設定'],
      ['settings', 'システム設定'],
    ]),
  },
];

/**
 * サイドメニューに出す大カテゴリ。いまは試作の対象（商品・受注・会員）だけにしている（2026-12-11）。
 * 全部に戻すときは ALL_MENU をそのまま使う。
 */
export const SHOWN_CATEGORIES = ['products', 'orders', 'members'];

export const MENU: MenuCategory[] = ALL_MENU.filter((c) => SHOWN_CATEGORIES.includes(c.key));

export interface FlatLeaf extends MenuLeaf {
  categoryKey: string;
  categoryLabel: string;
  icon: ReactNode;
}

/** 全小カテゴリのフラットな一覧（検索・コマンドパレット・ルート登録用） */
export const FLAT_LEAVES: FlatLeaf[] = MENU.flatMap((c) =>
  c.children.map((l) => ({ ...l, categoryKey: c.key, categoryLabel: c.label, icon: c.icon })),
);

/** 試作で実装する画面のパス（それ以外はプレースホルダー） */
export const REAL_SCREEN_PATHS = ['/sample', '/products', '/orders', '/members'];

/** パスに一致する小カテゴリを返す。/products/P-0001 のような詳細パスは親（/products）に寄せる */
export function findLeafByPath(pathname: string): FlatLeaf | undefined {
  const exact = FLAT_LEAVES.find((l) => l.path === pathname);
  if (exact) return exact;
  const base = REAL_SCREEN_PATHS.find((p) => pathname.startsWith(`${p}/`));
  return base ? FLAT_LEAVES.find((l) => l.path === base) : undefined;
}

/** 文字列検索（大文字小文字・全角半角スペースを無視） */
export function matchLeaves(query: string): FlatLeaf[] {
  const q = normalize(query);
  if (!q) return [];
  return FLAT_LEAVES.filter((l) => normalize(l.label).includes(q) || normalize(l.categoryLabel).includes(q));
}

export function normalize(s: string): string {
  return s.toLowerCase().replace(/[\s　]/g, '');
}
