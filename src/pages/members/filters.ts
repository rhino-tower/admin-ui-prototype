import { TRI_STATE_OPTIONS, toOptions, type FilterDef, type FilterOption, type SavedView } from '../../components/ListPage';
import {
  CAMPAIGNS,
  CATEGORIES,
  DEVICES,
  GENDERS,
  MEMBER_GROUPS,
  MEMBER_RANKS,
  MEMBER_STATUSES,
  OCCUPATIONS,
  PAYMENT_METHODS,
  ROUTES,
  STAFF,
  UPDATERS,
} from '../../mock/members';
import { PREFECTURES } from '../../mock/random';

const yesNo = (yes: string, no: string): FilterOption[] => [
  { label: 'すべて', value: 'all' },
  { label: yes, value: 'yes' },
  { label: no, value: 'no' },
];

const MONTH_OPTIONS: FilterOption[] = Array.from({ length: 12 }, (_, i) => ({ label: `${i + 1}月`, value: i + 1 }));

/**
 * 絞り込み条件（仕様書 §6.3）。6グループ・計50件。
 * quick（閉じた状態）: キーワード、会員ステータス、会員ランク、最終購入日、累計購入金額、メルマガ、登録日 の7件。
 */
export const FILTERS: FilterDef[] = [
  /* 基本（9） */
  { key: 'keyword', label: 'キーワード', pinned: true, wide: true, group: '基本', type: 'text', quick: 1, placeholder: '会員 ID・氏名・フリガナ・メール・電話' },
  { key: 'status', label: '会員ステータス', pinned: true, shortLabel: 'ステータス', group: '基本', type: 'multiSelect', quick: 2, options: toOptions(MEMBER_STATUSES) },
  { key: 'rank', label: '会員ランク', pinned: true, group: '基本', type: 'multiSelect', quick: 3, options: toOptions(MEMBER_RANKS) },
  { key: 'memberId', label: '会員 ID', pinned: true, group: '基本', type: 'text', placeholder: '例: M-0012345' },
  { key: 'name', label: '氏名', pinned: true, group: '基本', type: 'text' },
  { key: 'kana', label: 'フリガナ', group: '基本', type: 'text' },
  { key: 'email', label: 'メールアドレス', pinned: true, shortLabel: 'メール', group: '基本', type: 'text', placeholder: '一部でも可' },
  { key: 'phone', label: '電話番号', pinned: true, group: '基本', type: 'text', placeholder: 'ハイフンなしでも可' },
  { key: 'group', label: '会員グループ', pinned: true, group: '基本', type: 'multiSelect', options: toOptions(MEMBER_GROUPS) },

  /* 属性（7） */
  { key: 'gender', label: '性別', pinned: true, group: '属性', type: 'checkboxGroup', options: toOptions(GENDERS) },
  { key: 'birthDate', label: '生年月日', group: '属性', type: 'dateRange' },
  { key: 'birthMonth', label: '誕生月', pinned: true, group: '属性', type: 'select', options: MONTH_OPTIONS },
  { key: 'age', label: '年齢', pinned: true, group: '属性', type: 'numberRange', unit: '歳' },
  { key: 'prefecture', label: '都道府県', pinned: true, group: '属性', type: 'multiSelect', options: toOptions(PREFECTURES) },
  { key: 'address', label: '住所（市区町村以下）', shortLabel: '住所', group: '属性', type: 'text' },
  { key: 'occupation', label: '職業', group: '属性', type: 'multiSelect', options: toOptions(OCCUPATIONS) },

  /* 購入（11） */
  { key: 'lastPurchaseAt', label: '最終購入日', pinned: true, group: '購入', type: 'dateRange', quick: 5 },
  { key: 'totalAmount', label: '累計購入金額', pinned: true, group: '購入', type: 'numberRange', unit: '円', quick: 6 },
  { key: 'purchaseCount', label: '購入回数', pinned: true, group: '購入', type: 'numberRange', unit: '回' },
  { key: 'avgAmount', label: '平均購入単価', group: '購入', type: 'numberRange', unit: '円' },
  { key: 'firstPurchaseAt', label: '初回購入日', pinned: true, group: '購入', type: 'dateRange' },
  { key: 'daysSinceLastPurchase', label: '最終購入からの日数', pinned: true, shortLabel: '未購入日数', group: '購入', type: 'numberRange', unit: '日' },
  { key: 'subscription', label: '定期購入', pinned: true, group: '購入', type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'purchasedProducts', label: '購入商品', group: '購入', type: 'text', placeholder: '商品名の一部' },
  { key: 'purchasedCategories', label: '購入カテゴリ', pinned: true, group: '購入', type: 'multiSelect', options: toOptions(CATEGORIES) },
  { key: 'paymentMethod', label: 'よく使う支払方法', shortLabel: '支払方法', group: '購入', type: 'multiSelect', options: toOptions(PAYMENT_METHODS) },
  { key: 'returned', label: '返品の有無', group: '購入', type: 'radio', options: TRI_STATE_OPTIONS },

  /* ポイント・販促（9） */
  { key: 'newsletter', label: 'メルマガ', pinned: true, group: 'ポイント・販促', type: 'radio', quick: 7, options: yesNo('受信', '停止') },
  { key: 'points', label: '保有ポイント', pinned: true, group: 'ポイント・販促', type: 'numberRange', unit: 'pt' },
  { key: 'expiringPoints', label: '失効予定ポイント', shortLabel: '失効予定pt', group: 'ポイント・販促', type: 'numberRange', unit: 'pt' },
  { key: 'pointExpireDate', label: 'ポイント失効予定日', shortLabel: '失効予定日', group: 'ポイント・販促', type: 'dateRange' },
  { key: 'couponUsed', label: 'クーポン利用', pinned: true, group: 'ポイント・販促', type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'line', label: 'LINE 連携', group: 'ポイント・販促', type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'dmAllowed', label: 'DM 送付', group: 'ポイント・販促', type: 'radio', options: yesNo('可', '不可') },
  { key: 'campaign', label: '参加キャンペーン', shortLabel: 'キャンペーン', group: 'ポイント・販促', type: 'select', options: toOptions(CAMPAIGNS) },
  { key: 'reviewPosted', label: 'レビュー投稿', group: 'ポイント・販促', type: 'radio', options: TRI_STATE_OPTIONS },

  /* 利用状況（8） */
  { key: 'registeredAt', label: '登録日', pinned: true, group: '利用状況', type: 'dateRange', quick: 4 },
  { key: 'lastLoginAt', label: '最終ログイン', pinned: true, group: '利用状況', type: 'dateRange' },
  { key: 'loginCount30d', label: 'ログイン回数（30日）', shortLabel: 'ログイン30日', group: '利用状況', type: 'numberRange', unit: '回' },
  { key: 'route', label: '登録経路', pinned: true, group: '利用状況', type: 'multiSelect', options: toOptions(ROUTES) },
  { key: 'referrer', label: '紹介者', group: '利用状況', type: 'text', placeholder: '氏名または会員 ID' },
  { key: 'device', label: '端末', group: '利用状況', type: 'checkboxGroup', options: toOptions(DEVICES) },
  { key: 'appInstalled', label: 'アプリ利用', pinned: true, group: '利用状況', type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'cartAbandoned', label: 'カゴ落ち', group: '利用状況', type: 'radio', options: TRI_STATE_OPTIONS },

  /* 管理（6） */
  { key: 'hasMemo', label: 'メモの有無', pinned: true, group: '管理', type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'hasInquiry', label: 'お問い合わせの有無', shortLabel: '問い合わせ', group: '管理', type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'assignee', label: '担当者', pinned: true, group: '管理', type: 'multiSelect', options: toOptions(STAFF) },
  { key: 'identityVerified', label: '本人確認', group: '管理', type: 'radio', options: yesNo('済み', '未確認') },
  { key: 'updatedAt', label: '更新日', pinned: true, group: '管理', type: 'dateRange' },
  { key: 'updatedBy', label: '更新者', group: '管理', type: 'select', options: toOptions(UPDATERS) },
];

export const SAVED_VIEWS: SavedView[] = [
  { key: 'all', label: 'すべて', filters: {} },
  { key: 'regular', label: '本会員', filters: { status: ['本会員'] } },
  { key: 'provisional', label: '仮会員（未購入）', filters: { status: ['仮会員'], purchaseCount: [0, 0] } },
  { key: 'dormant', label: '休眠（180日以上購入なし）', filters: { status: ['本会員'], daysSinceLastPurchase: [180, null] } },
  { key: 'loyal', label: '優良（ゴールド以上）', filters: { status: ['本会員'], rank: ['ダイヤモンド', 'プラチナ', 'ゴールド'] } },
];
