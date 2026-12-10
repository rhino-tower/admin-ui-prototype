/**
 * 商品一覧の絞り込み条件（仕様 §6.1: 7グループ・計50件、閉じた状態に出すのは7件）。
 *
 * 並び順の注意: グループの表示順は「最初に出てきた順」、閉じた状態の並びは「配列の順」で決まる。
 * 閉じた状態を キーワード→ステータス→カテゴリ→ブランド→在庫状況→販売価格→更新日 の順にしつつ、
 * グループを 基本情報→販売→価格→在庫→配送→評価・実績→管理 の順にするため、
 * 「定価」（価格・quick なし）を「在庫状況」より前に置いている。
 */
import { TRI_STATE_OPTIONS, toOptions, type FilterDef, type SavedView } from '../../components/ListPage';
import {
  BRANDS,
  CATEGORY_OPTIONS,
  DELIVERY_METHODS,
  LEAD_TIMES,
  PRODUCT_STATUSES,
  PRODUCT_TAGS,
  SALES_CHANNELS,
  SHIPPING_CLASSES,
  SIZE_CLASSES,
  STAFF,
  STOCK_STATUSES,
  SUPPLIERS,
  TAX_CLASSES,
  WAREHOUSES,
} from '../../mock/products';

const G = {
  basic: '基本情報',
  sales: '販売',
  price: '価格',
  stock: '在庫',
  ship: '配送',
  rating: '評価・実績',
  admin: '管理',
} as const;

export const FILTERS: FilterDef[] = [
  /* ---- 閉じた状態にも出す条件（と、グループ順を保つための「定価」） ---- */
  { key: 'keyword', label: 'キーワード', pinned: true, wide: true, group: G.basic, type: 'text', quick: 1, placeholder: '商品コード・商品名・JAN・型番' },
  { key: 'status', label: 'ステータス', pinned: true, group: G.sales, type: 'multiSelect', quick: 2, options: toOptions(PRODUCT_STATUSES) },
  { key: 'category', label: 'カテゴリ', pinned: true, group: G.basic, type: 'multiSelect', quick: 3, options: toOptions(CATEGORY_OPTIONS) },
  { key: 'brand', label: 'ブランド', pinned: true, group: G.basic, type: 'multiSelect', quick: 4, options: toOptions(BRANDS) },
  { key: 'salePrice', label: '販売価格（税込）', pinned: true, shortLabel: '販売価格', group: G.price, type: 'numberRange', unit: '円', quick: 6 },
  { key: 'listPrice', label: '定価', pinned: true, group: G.price, type: 'numberRange', unit: '円' },
  { key: 'stockStatus', label: '在庫状況', pinned: true, group: G.stock, type: 'multiSelect', quick: 5, options: toOptions(STOCK_STATUSES) },

  /* ---- 基本情報（計9） ---- */
  { key: 'productCode', label: '商品コード', pinned: true, group: G.basic, type: 'text', placeholder: '例: PRD-000123' },
  { key: 'name', label: '商品名', pinned: true, group: G.basic, type: 'text' },
  { key: 'jan', label: 'JAN コード', pinned: true, group: G.basic, type: 'text', placeholder: '13桁（一部でも可）' },
  { key: 'modelNo', label: '型番', group: G.basic, type: 'text' },
  { key: 'tags', label: 'タグ', group: G.basic, type: 'multiSelect', options: toOptions(PRODUCT_TAGS) },
  { key: 'supplier', label: '仕入先', pinned: true, group: G.basic, type: 'multiSelect', options: toOptions(SUPPLIERS) },

  /* ---- 販売（計8） ---- */
  { key: 'channels', label: '販売チャネル', pinned: true, group: G.sales, type: 'checkboxGroup', options: toOptions(SALES_CHANNELS) },
  { key: 'salePeriod', label: '販売期間', pinned: true, group: G.sales, type: 'dateRange' },
  { key: 'saleStart', label: '販売開始日', group: G.sales, type: 'dateRange' },
  { key: 'saleEnd', label: '販売終了日', group: G.sales, type: 'dateRange' },
  { key: 'reservable', label: '予約販売', pinned: true, group: G.sales, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'subscription', label: '定期購入の対象', pinned: true, shortLabel: '定期購入', group: G.sales, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'giftWrap', label: 'ギフト対応', group: G.sales, type: 'radio', options: TRI_STATE_OPTIONS },

  /* ---- 価格（計8） ---- */
  { key: 'costPrice', label: '原価（税抜）', pinned: true, group: G.price, type: 'numberRange', unit: '円' },
  { key: 'marginRate', label: '粗利率', pinned: true, group: G.price, type: 'numberRange', unit: '%' },
  { key: 'discountRate', label: '割引率（定価比）', shortLabel: '割引率', group: G.price, type: 'numberRange', unit: '%' },
  { key: 'pointRate', label: 'ポイント率', group: G.price, type: 'numberRange', unit: '%' },
  { key: 'taxClass', label: '税区分', group: G.price, type: 'checkboxGroup', options: toOptions(TAX_CLASSES) },
  { key: 'onSale', label: 'セール対象', pinned: true, group: G.price, type: 'radio', options: TRI_STATE_OPTIONS },

  /* ---- 在庫（計8） ---- */
  { key: 'stock', label: '在庫数', pinned: true, group: G.stock, type: 'numberRange', unit: '個' },
  { key: 'availableStock', label: '有効在庫', pinned: true, group: G.stock, type: 'numberRange', unit: '個' },
  { key: 'allocated', label: '引当数', group: G.stock, type: 'numberRange', unit: '個' },
  { key: 'reserved', label: '予約数', group: G.stock, type: 'numberRange', unit: '個' },
  { key: 'skuCount', label: 'SKU 数', group: G.stock, type: 'numberRange', unit: '件' },
  { key: 'warehouse', label: '倉庫', pinned: true, group: G.stock, type: 'checkboxGroup', options: toOptions(WAREHOUSES) },
  { key: 'belowReorder', label: '発注点割れ', pinned: true, group: G.stock, type: 'radio', options: TRI_STATE_OPTIONS },

  /* ---- 配送（計6） ---- */
  { key: 'shippingClass', label: '送料区分', pinned: true, group: G.ship, type: 'checkboxGroup', options: toOptions(SHIPPING_CLASSES) },
  { key: 'weight', label: '重量', group: G.ship, type: 'numberRange', unit: 'g' },
  { key: 'sizeClass', label: '配送サイズ', group: G.ship, type: 'multiSelect', options: toOptions(SIZE_CLASSES) },
  { key: 'deliveryMethods', label: '配送方法', group: G.ship, type: 'checkboxGroup', options: toOptions(DELIVERY_METHODS) },
  { key: 'leadTime', label: '発送目安', pinned: true, group: G.ship, type: 'select', options: toOptions(LEAD_TIMES) },
  { key: 'directShip', label: 'メーカー直送', group: G.ship, type: 'radio', options: TRI_STATE_OPTIONS },

  /* ---- 評価・実績（計5） ---- */
  { key: 'reviewCount', label: 'レビュー数', pinned: true, group: G.rating, type: 'numberRange', unit: '件' },
  { key: 'avgRating', label: '平均評価', group: G.rating, type: 'numberRange', unit: '点' },
  { key: 'sales30d', label: '売上数（30日）', pinned: true, shortLabel: '売上数30日', group: G.rating, type: 'numberRange', unit: '個' },
  { key: 'pageViews30d', label: '閲覧数（30日）', shortLabel: '閲覧数30日', group: G.rating, type: 'numberRange', unit: '回' },
  { key: 'favoriteCount', label: 'お気に入り登録数', shortLabel: 'お気に入り数', group: G.rating, type: 'numberRange', unit: '件' },

  /* ---- 管理（計6） ---- */
  { key: 'createdAt', label: '登録日', pinned: true, group: G.admin, type: 'dateRange' },
  { key: 'updatedAt', label: '更新日', pinned: true, group: G.admin, type: 'dateRange', quick: 7 },
  { key: 'updatedBy', label: '更新者', pinned: true, group: G.admin, type: 'multiSelect', options: toOptions(STAFF) },
  { key: 'createdBy', label: '登録者', group: G.admin, type: 'multiSelect', options: toOptions(STAFF) },
  { key: 'hasImages', label: '画像の有無', group: G.admin, type: 'radio', options: TRI_STATE_OPTIONS },
  { key: 'hasMemo', label: 'メモの有無', group: G.admin, type: 'radio', options: TRI_STATE_OPTIONS },
];

export const SAVED_VIEWS: SavedView[] = [
  { key: 'all', label: 'すべて', filters: {} },
  { key: 'public', label: '公開中', filters: { status: ['公開中'] } },
  { key: 'soldout', label: '在庫切れ', filters: { status: ['公開中', '非公開'], stockStatus: ['在庫切れ'] } },
  { key: 'low', label: '残りわずか（発注要）', filters: { status: ['公開中'], stockStatus: ['残りわずか'], belowReorder: 'yes' } },
];
