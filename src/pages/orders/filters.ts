/**
 * 受注一覧の絞り込み条件（6グループ・計50件、quick 7件）と保存した条件、擬似サーバー用の判定。
 */
import { TRI_STATE_OPTIONS, toOptions, type FilterDef, type FilterValue, type SavedView } from '../../components/ListPage';
import type { FilterPredicate } from '../../mock';
import { PREFECTURES } from '../../mock/random';
import {
  ASSIGNEES,
  CARRIERS,
  CHANNELS,
  COUPONS,
  DEVICES,
  MEMBER_RANKS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PRODUCTS,
  PRODUCT_CATEGORIES,
  SHIPPING_METHODS,
  SHIPPING_STATUSES,
  TIME_SLOTS,
  TODAY,
  WAREHOUSES,
  skuSuffix,
  type Order,
} from '../../mock/orders';

const G1 = '受注';
const G2 = '注文者';
const G3 = '配送';
const G4 = '支払';
const G5 = '商品';
const G6 = 'その他';

/*
 * quick は仕様 §6.2 の7条件（キーワード、受注日時、受注ステータス、支払状況、出荷状況、支払方法、合計金額）。
 * 閉じた状態は配列の順に並ぶので、支払状況・出荷状況は「受注」グループに置いてこの順にしている。
 */
export const FILTERS: FilterDef[] = [
  /* 受注（8） */
  { key: 'keyword', label: 'キーワード', pinned: true, wide: true, group: G1, type: 'text', quick: 1, placeholder: '受注番号・氏名・会員 ID・電話・伝票番号' },
  { key: 'orderNo', label: '受注番号', pinned: true, group: G1, type: 'text', placeholder: '例: ORD-20261210' },
  { key: 'orderedAt', label: '受注日時', pinned: true, group: G1, type: 'dateRange', quick: 2 },
  { key: 'status', label: '受注ステータス', pinned: true, shortLabel: 'ステータス', group: G1, type: 'multiSelect', quick: 3, options: toOptions(ORDER_STATUSES) },
  { key: 'channel', label: '販売チャネル', pinned: true, group: G1, type: 'checkboxGroup', options: toOptions(CHANNELS) },
  { key: 'device', label: '受注端末', group: G1, type: 'checkboxGroup', options: toOptions(DEVICES) },
  { key: 'assignee', label: '担当者', pinned: true, group: G1, type: 'multiSelect', options: toOptions(ASSIGNEES) },
  { key: 'mallOrderNo', label: 'モール注文番号', shortLabel: 'モール番号', group: G1, type: 'text' },

  /* 注文者（9） */
  { key: 'memberId', label: '会員 ID', pinned: true, group: G2, type: 'text', placeholder: '例: M-0001234' },
  { key: 'customerName', label: '注文者名', pinned: true, group: G2, type: 'text' },
  { key: 'customerKana', label: 'フリガナ', group: G2, type: 'text' },
  { key: 'customerPhone', label: '電話番号', pinned: true, group: G2, type: 'text' },
  { key: 'customerEmail', label: 'メールアドレス', pinned: true, shortLabel: 'メール', group: G2, type: 'text' },
  { key: 'memberRank', label: '会員ランク', pinned: true, group: G2, type: 'checkboxGroup', options: toOptions(MEMBER_RANKS) },
  { key: 'customerPrefecture', label: '注文者の都道府県', shortLabel: '注文者の県', group: G2, type: 'multiSelect', options: toOptions(PREFECTURES) },
  { key: 'firstPurchase', label: '初回購入', group: G2, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'customerOrderCount', label: '購入回数', group: G2, type: 'numberRange', unit: '回' },

  /* 配送（12） */
  { key: 'shippingStatus', label: '出荷状況', pinned: true, group: G3, type: 'multiSelect', quick: 5, options: toOptions(SHIPPING_STATUSES) },
  { key: 'shipName', label: '配送先名', pinned: true, group: G3, type: 'text' },
  { key: 'prefecture', label: '配送先の都道府県', pinned: true, shortLabel: '配送先の県', group: G3, type: 'multiSelect', options: toOptions(PREFECTURES) },
  { key: 'shippingMethod', label: '配送方法', pinned: true, group: G3, type: 'checkboxGroup', options: toOptions(SHIPPING_METHODS) },
  { key: 'carrier', label: '配送業者', pinned: true, group: G3, type: 'multiSelect', options: toOptions(CARRIERS) },
  { key: 'trackingNo', label: '伝票番号', pinned: true, group: G3, type: 'text' },
  { key: 'warehouse', label: '出荷倉庫', group: G3, type: 'checkboxGroup', options: toOptions(WAREHOUSES) },
  { key: 'scheduledShipDate', label: '出荷予定日', pinned: true, group: G3, type: 'dateRange' },
  { key: 'shippedDate', label: '出荷日', pinned: true, group: G3, type: 'dateRange' },
  { key: 'deliveredDate', label: '配送完了日', group: G3, type: 'dateRange' },
  { key: 'desiredDate', label: '配達希望日', group: G3, type: 'dateRange' },
  { key: 'timeSlot', label: '時間帯', group: G3, type: 'multiSelect', options: toOptions(TIME_SLOTS) },

  /* 支払（10） */
  { key: 'paymentStatus', label: '支払状況', pinned: true, group: G4, type: 'multiSelect', quick: 4, options: toOptions(PAYMENT_STATUSES) },
  { key: 'paymentMethod', label: '支払方法', pinned: true, group: G4, type: 'multiSelect', quick: 6, options: toOptions(PAYMENT_METHODS) },
  { key: 'total', label: '合計金額', pinned: true, group: G4, type: 'numberRange', unit: '円', quick: 7 },
  { key: 'paidAt', label: '入金日', pinned: true, group: G4, type: 'dateRange' },
  { key: 'shippingFee', label: '送料', group: G4, type: 'numberRange', unit: '円' },
  { key: 'discount', label: '値引', group: G4, type: 'numberRange', unit: '円' },
  { key: 'pointsUsed', label: 'ポイント利用', group: G4, type: 'numberRange', unit: 'pt' },
  { key: 'couponUse', label: 'クーポン利用', pinned: true, group: G4, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'coupon', label: 'クーポンコード', shortLabel: 'クーポン', group: G4, type: 'select', options: toOptions(COUPONS) },
  { key: 'paymentId', label: '決済 ID', group: G4, type: 'text' },

  /* 商品（6）: 受注の明細に対して判定 */
  { key: 'itemCode', label: '商品コード', pinned: true, group: G5, type: 'text', placeholder: '例: P-100101' },
  { key: 'itemName', label: '商品名', pinned: true, group: G5, type: 'text' },
  { key: 'sku', label: 'SKU', group: G5, type: 'text' },
  { key: 'itemCategory', label: '商品カテゴリ', pinned: true, group: G5, type: 'multiSelect', options: toOptions(PRODUCT_CATEGORIES) },
  { key: 'itemCount', label: '商品点数', group: G5, type: 'numberRange', unit: '点' },
  { key: 'lineCount', label: '明細行数', group: G5, type: 'numberRange', unit: '行' },

  /* その他（5） */
  { key: 'gift', label: 'ギフト', pinned: true, group: G6, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'hasNote', label: '備考', group: G6, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'subscription', label: '定期受注', pinned: true, group: G6, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'preorder', label: '予約受注', group: G6, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'updatedAt', label: '更新日時', group: G6, type: 'dateRange' },
];

export const SAVED_VIEWS: SavedView[] = [
  { key: 'all', label: 'すべて', filters: {} },
  { key: 'new', label: '新規受付', filters: { status: ['新規受付'] } },
  { key: 'awaiting-payment', label: '入金待ち', filters: { status: ['入金待ち'], paymentStatus: ['未入金'] } },
  { key: 'preparing', label: '出荷準備中', filters: { status: ['出荷準備中'] } },
  {
    key: 'ship-today',
    label: '本日出荷予定',
    filters: { scheduledShipDate: [TODAY, TODAY], shippingStatus: ['未出荷', '出荷準備中'] },
  },
];

/* ---------- 判定（既定の判定で足りないもの） ---------- */

type DateKey = 'orderedAt' | 'scheduledShipDate' | 'shippedDate' | 'deliveredDate' | 'desiredDate' | 'paidAt' | 'updatedAt';

/** 日付の範囲。値は 'YYYY-MM-DD…' の文字列なので先頭10文字の比較で済ませる（dayjs を行ごとに呼ばない） */
const dateRange =
  (k: DateKey): FilterPredicate<Order> =>
  (row, value) => {
    const v = row[k];
    if (!v) return false;
    const d = v.slice(0, 10);
    const [a, b] = value as [string | null, string | null];
    return (!a || d >= a) && (!b || d <= b);
  };

const includesText = (list: string[], value: FilterValue) => {
  const q = String(value).trim().toLowerCase();
  return list.some((s) => s.toLowerCase().includes(q));
};

export const FILTER_MAP: Record<string, FilterPredicate<Order> | (keyof Order & string)> = {
  orderedAt: dateRange('orderedAt'),
  scheduledShipDate: dateRange('scheduledShipDate'),
  shippedDate: dateRange('shippedDate'),
  deliveredDate: dateRange('deliveredDate'),
  desiredDate: dateRange('desiredDate'),
  paidAt: dateRange('paidAt'),
  updatedAt: dateRange('updatedAt'),
  couponUse: 'coupon',
  hasNote: 'note',
  itemCode: (row, v) => includesText(row.itemIdx.map((i) => PRODUCTS[i].code), v),
  itemName: (row, v) => includesText(row.itemIdx.map((i) => PRODUCTS[i].name), v),
  sku: (row, v) => includesText(row.itemIdx.map((i, li) => `${PRODUCTS[i].code}-${skuSuffix(PRODUCTS[i], row.seq, li)}`), v),
  itemCategory: (row, v) => {
    const wanted = (v as string[]).map(String);
    return row.itemIdx.some((i) => wanted.includes(PRODUCTS[i].category));
  },
};

/**
 * 並べ替えの列の置き換え。文字列の列は数値の列で速く並べる（受注番号は受注日時と同じ順）。
 * 出荷予定日・出荷日の降順は、空の行が先頭に来ないよう空を 0 にした列で並べる。
 */
export function sortField(field: string, order: 'ascend' | 'descend'): string {
  if (field === 'orderNo' || field === 'orderedAt') return 'seq';
  if (field === 'updatedAt') return 'updatedTs';
  if (order === 'descend' && field === 'scheduledShipDate') return 'scheduledShipDesc';
  if (order === 'descend' && field === 'shippedDate') return 'shippedDesc';
  return field;
}
