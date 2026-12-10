/**
 * 受注一覧の擬似データ（seed 202、38,214件、すべて架空）。
 *
 * - 受注日時は 2025/10/11 〜 2026/12/10 15:00（「今」= 2026/12/10 15:00）。配列は新しい順。
 * - 受注ステータス・支払状況・出荷状況・各日付は、受注ごとに作った出来事の時刻と「今」から決める（矛盾しない）。
 * - 明細は商品マスタ（80件）の添字と数量だけを持ち、表示用の明細は lineItems() でその都度作る。
 * - 日時は 'YYYY-MM-DDTHH:mm:00'（ローカル時刻）、日付は 'YYYY-MM-DD'。文字列のまま比較できる。
 */
import { createRandom, email, personName, phone, prefecture, PREFECTURES, type Random } from './random';
import { generateMembers, memberAsCustomer } from './members';

/* ------------------------------------------------------------------ */
/* 区分                                                                 */
/* ------------------------------------------------------------------ */

export const ORDER_STATUSES = ['新規受付', '入金待ち', '出荷準備中', '出荷済み', '配送完了', 'キャンセル', '返品'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const PAYMENT_STATUSES = ['未入金', '入金済', '返金済', '一部返金'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
export const SHIPPING_STATUSES = ['未出荷', '出荷準備中', '出荷済み', '配送完了', '返送'] as const;
export type ShippingStatus = (typeof SHIPPING_STATUSES)[number];
export const PAYMENT_METHODS = ['クレジットカード', '銀行振込', 'コンビニ払い', '代金引換', '後払い', 'ポイント全額'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const CHANNELS = ['自社 EC', 'モール A', 'モール B', '電話受注', '店舗'] as const;
export type Channel = (typeof CHANNELS)[number];
export const DEVICES = ['PC', 'スマートフォン', 'アプリ', '電話', '店頭'] as const;
export const SHIPPING_METHODS = ['宅配便', 'メール便', 'クール便', '大型配送'] as const;
export type ShippingMethod = (typeof SHIPPING_METHODS)[number];
export const CARRIERS = ['ひかり運輸', 'つばさ急便', 'こだま配送'] as const;
export const TIME_SLOTS = ['指定なし', '午前中', '14〜16時', '16〜18時', '18〜20時', '19〜21時'] as const;
export const MEMBER_RANKS = ['レギュラー', 'シルバー', 'ゴールド', 'プラチナ', 'ダイヤモンド'] as const;
export const WAREHOUSES = ['東日本センター', '西日本センター', '九州センター'] as const;
export const ASSIGNEES = ['中島 由佳', '石井 拓海', '原田 早紀', '小野 健一', '岡本 真理', '宮本 隼人', '西村 香織'] as const;
export const COUPONS = ['WELCOME500', 'WINTER10', 'SAVE1000', 'FREESHIP', 'MEMBER5'] as const;
export const PRODUCT_CATEGORIES = [
  'キッチン用品',
  '生活雑貨',
  '食品・飲料',
  '家電',
  'インテリア',
  'ファッション',
  'ビューティー',
  'アウトドア',
] as const;

/** 「今」。本日 = 2026/12/10、受注はこの時刻まで */
export const NOW = new Date(2026, 11, 10, 15, 0, 0).getTime();
export const TODAY = '2026-12-10';

/* ------------------------------------------------------------------ */
/* 商品マスタ（架空）                                                    */
/* ------------------------------------------------------------------ */

type ShipClass = '宅配便' | 'メール便可' | 'クール便' | '大型配送';

export interface Product {
  code: string;
  name: string;
  category: (typeof PRODUCT_CATEGORIES)[number];
  price: number;
  variants: string[];
  ship: ShipClass;
}

const COLORS = ['BK', 'WH', 'GY', 'NV', 'BE'];
const SIZES = ['S', 'M', 'L'];
const ONE = ['01'];

/** [商品名, 税込価格, 区分, 配送区分] */
const PRODUCT_SEEDS: [string, number, number, ShipClass, string[]][] = [
  ['ステンレス保温タンブラー 450ml', 2480, 0, 'メール便可', COLORS],
  ['木製カッティングボード L', 3280, 0, '宅配便', ONE],
  ['琺瑯ミルクパン 14cm', 3980, 0, '宅配便', COLORS.slice(0, 3)],
  ['ダブルウォールグラス 2個組', 2980, 0, '宅配便', ONE],
  ['シリコン菜箸 2膳セット', 980, 0, 'メール便可', COLORS.slice(0, 3)],
  ['鋳物ホーロー鍋 20cm', 12800, 0, '宅配便', COLORS.slice(0, 4)],
  ['ガラス保存容器 5点セット', 4280, 0, '宅配便', ONE],
  ['竹製せいろ 2段 21cm', 5480, 0, '宅配便', ONE],
  ['ステンレスケトル 1.2L', 6980, 0, '宅配便', COLORS.slice(0, 2)],
  ['今治タオル フェイス 3枚組', 2980, 1, 'メール便可', COLORS],
  ['珪藻土バスマット', 3480, 1, '宅配便', COLORS.slice(1, 3)],
  ['詰め替えボトル 3本セット', 1980, 1, '宅配便', COLORS.slice(0, 2)],
  ['折りたたみ収納ボックス', 1680, 1, '宅配便', COLORS.slice(1, 4)],
  ['アロマディフューザー', 5980, 1, '宅配便', COLORS.slice(0, 2)],
  ['天然素材ほうき＆ちりとり', 3980, 1, '宅配便', ONE],
  ['リネンエプロン', 4280, 1, 'メール便可', COLORS],
  ['国産はちみつ 300g', 2160, 2, '宅配便', ONE],
  ['有機ドリップコーヒー 20袋', 2700, 2, 'メール便可', ONE],
  ['手焼きせんべい詰め合わせ', 3240, 2, '宅配便', ONE],
  ['ご当地カレー 5食セット', 3500, 2, '宅配便', ONE],
  ['冷凍ハンバーグ 10個入', 4980, 2, 'クール便', ONE],
  ['生チョコレート 16粒', 2800, 2, 'クール便', ONE],
  ['季節のフルーツゼリー 6個', 3600, 2, 'クール便', ONE],
  ['国産緑茶ティーバッグ 50袋', 1620, 2, 'メール便可', ONE],
  ['天然水 2L × 6本', 1280, 2, '宅配便', ONE],
  ['コンパクト電気ケトル 0.8L', 4980, 3, '宅配便', COLORS.slice(0, 2)],
  ['ハンディ掃除機', 12800, 3, '宅配便', COLORS.slice(0, 2)],
  ['オーブントースター 4枚焼き', 14800, 3, '宅配便', COLORS.slice(0, 2)],
  ['加湿器 スチーム式', 16800, 3, '宅配便', COLORS.slice(1, 2)],
  ['LED デスクライト', 6980, 3, '宅配便', COLORS.slice(0, 3)],
  ['ワイヤレスイヤホン', 8980, 3, 'メール便可', COLORS.slice(0, 2)],
  ['ドラム式洗濯乾燥機 11kg', 198000, 3, '大型配送', COLORS.slice(1, 2)],
  ['冷蔵庫 2ドア 150L', 59800, 3, '大型配送', COLORS.slice(0, 2)],
  ['ロボット掃除機', 39800, 3, '宅配便', COLORS.slice(0, 2)],
  ['オーク材ダイニングテーブル', 89800, 4, '大型配送', ONE],
  ['ファブリック 2人掛けソファ', 69800, 4, '大型配送', COLORS.slice(2, 5)],
  ['ウォールナット本棚 3段', 24800, 4, '大型配送', ONE],
  ['ラタンスツール', 7980, 4, '宅配便', ONE],
  ['リネンクッションカバー 45cm', 2480, 4, 'メール便可', COLORS],
  ['ウールラグ 140×200', 19800, 4, '宅配便', COLORS.slice(2, 5)],
  ['陶器フラワーベース', 3980, 4, '宅配便', COLORS.slice(1, 3)],
  ['遮光カーテン 2枚組', 8980, 4, '宅配便', COLORS.slice(1, 5)],
  ['オーガニックコットン T シャツ', 3980, 5, 'メール便可', SIZES],
  ['ウールニットカーディガン', 12800, 5, '宅配便', SIZES],
  ['撥水ナイロンジャケット', 16800, 5, '宅配便', SIZES],
  ['ストレッチテーパードパンツ', 7980, 5, '宅配便', SIZES],
  ['帆布トートバッグ', 4980, 5, '宅配便', COLORS.slice(0, 3)],
  ['レザー二つ折り財布', 15800, 5, 'メール便可', COLORS.slice(0, 2)],
  ['カシミヤ混マフラー', 8980, 5, 'メール便可', COLORS],
  ['ソックス 3足組', 1980, 5, 'メール便可', SIZES],
  ['保湿ハンドクリーム 50g', 1650, 6, 'メール便可', ONE],
  ['薬用化粧水 200ml', 3300, 6, '宅配便', ONE],
  ['オールインワンジェル 80g', 3980, 6, '宅配便', ONE],
  ['ボタニカルシャンプー 480ml', 2860, 6, '宅配便', ONE],
  ['UV ミルク SPF50', 2420, 6, 'メール便可', ONE],
  ['入浴剤ギフト 12包', 2200, 6, '宅配便', ONE],
  ['ヘアドライヤー 大風量', 13800, 6, '宅配便', COLORS.slice(0, 2)],
  ['ワンタッチテント 4人用', 24800, 7, '宅配便', COLORS.slice(2, 4)],
  ['アルミローチェア', 6980, 7, '宅配便', COLORS.slice(0, 3)],
  ['シングルバーナー', 5480, 7, '宅配便', ONE],
  ['チタンマグ 450ml', 3980, 7, 'メール便可', ONE],
  ['LED ランタン 充電式', 4480, 7, '宅配便', COLORS.slice(0, 2)],
  ['寝袋 3シーズン', 9980, 7, '宅配便', COLORS.slice(2, 4)],
  ['保冷クーラーボックス 25L', 11800, 7, '宅配便', COLORS.slice(1, 3)],
  ['トレッキングポール 2本組', 7480, 7, '宅配便', ONE],
];

export const PRODUCTS: Product[] = PRODUCT_SEEDS.map(([name, p, cat, ship, variants], i) => ({
  code: `P-${String(100101 + i * 7).padStart(6, '0')}`,
  name,
  category: PRODUCT_CATEGORIES[cat],
  price: p,
  variants,
  ship,
}));

const PRODUCT_IDX = PRODUCTS.map((_, i) => i);
/** 安い商品ほど出やすい */
const PRODUCT_WEIGHTS = PRODUCTS.map((p) => (p.price >= 50000 ? 0.15 : p.price >= 15000 ? 0.6 : p.price >= 6000 ? 1.2 : 2));

/* ------------------------------------------------------------------ */
/* 受注の型                                                             */
/* ------------------------------------------------------------------ */

export interface Order {
  orderNo: string;
  /** 並べ替え用の通し番号（古い順に 1〜） */
  seq: number;
  orderedAt: string;
  /** 並べ替え用（ミリ秒） */
  orderedTs: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingStatus: ShippingStatus;
  channel: Channel;
  device: string;
  mallOrderNo: string;
  assignee: string;

  memberId: string;
  customerName: string;
  customerKana: string;
  customerPhone: string;
  customerEmail: string;
  memberRank: string;
  customerPrefecture: string;
  firstPurchase: boolean;
  /** この受注を含む購入回数 */
  customerOrderCount: number;

  shipName: string;
  shipKana: string;
  shipPostal: string;
  prefecture: string;
  shipAddress: string;
  shipPhone: string;
  shippingMethod: ShippingMethod;
  carrier: string;
  trackingNo: string | null;
  warehouse: string;
  scheduledShipDate: string | null;
  shippedDate: string | null;
  deliveredDate: string | null;
  desiredDate: string | null;
  timeSlot: string;

  itemCount: number;
  lineCount: number;
  /** 商品マスタの添字（明細の並び） */
  itemIdx: number[];
  itemQty: number[];
  subtotal: number;
  shippingFee: number;
  fee: number;
  discount: number;
  pointsUsed: number;
  total: number;

  paymentMethod: PaymentMethod;
  paymentId: string | null;
  paidAt: string | null;
  refundedAt: string | null;
  refundAmount: number;
  coupon: string | null;

  gift: boolean;
  note: string;
  subscription: boolean;
  preorder: boolean;

  confirmedAt: string | null;
  shipInstructedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  returnedAt: string | null;
  updatedAt: string;
  updatedTs: number;
  /** 降順の並べ替え用（YYYYMMDD の数値、空は 0）。共通の並べ替えは空を降順で先頭に出すため、その回避 */
  scheduledShipDesc: number;
  shippedDesc: number;
}

export interface LineItem {
  no: number;
  code: string;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  quantity: number;
  amount: number;
}

/** 明細（表示用）。保存してある添字・数量から作る */
export function lineItems(o: Pick<Order, 'itemIdx' | 'itemQty' | 'seq'>): LineItem[] {
  return o.itemIdx.map((pi, li) => {
    const p = PRODUCTS[pi];
    const qty = o.itemQty[li];
    return {
      no: li + 1,
      code: p.code,
      name: p.name,
      sku: `${p.code}-${skuSuffix(p, o.seq, li)}`,
      category: p.category,
      unitPrice: p.price,
      quantity: qty,
      amount: p.price * qty,
    };
  });
}

export function skuSuffix(p: Product, seq: number, li: number): string {
  return p.variants[(seq * 7 + li * 3) % p.variants.length];
}

/* ------------------------------------------------------------------ */
/* 日付の小道具（dayjs を使わず軽くする）                                  */
/* ------------------------------------------------------------------ */

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const p2 = (n: number) => (n < 10 ? `0${n}` : String(n));
/*
 * 38,214件 × 十数回の Date 生成は重い（約1秒）ので、時差を固定して算術で日付を扱う。
 * 日本時間（夏時間なし）なら正確。夏時間のある地域で開いても、時刻が1時間ずれるだけで矛盾は出ない。
 */
const OFFSET = new Date(2026, 11, 10).getTimezoneOffset() * MIN;
const localDay = (ms: number) => Math.floor((ms - OFFSET) / DAY);
const dayStrCache = new Map<number, string>();
function dayStr(day: number): string {
  let s = dayStrCache.get(day);
  if (s === undefined) {
    const d = new Date(day * DAY);
    s = `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
    dayStrCache.set(day, s);
  }
  return s;
}
/** 'YYYY-MM-DD' */
function fmtD(ms: number): string {
  return dayStr(localDay(ms));
}
/** 'YYYY-MM-DDTHH:mm:00' */
function fmtDT(ms: number): string {
  const inDay = Math.floor(((ms - OFFSET) % DAY) / MIN);
  return `${fmtD(ms)}T${p2(Math.floor(inDay / 60))}:${p2(inDay % 60)}:00`;
}
const hourOf = (ms: number) => Math.floor(((ms - OFFSET) % DAY) / HOUR);
/** ms の日の n 日後の h:m */
function dayAt(ms: number, n: number, h = 0, m = 0): number {
  return (localDay(ms) + n) * DAY + OFFSET + (h * 60 + m) * MIN;
}

/* ------------------------------------------------------------------ */
/* 住所（架空の市町村名）                                                 */
/* ------------------------------------------------------------------ */

const CITIES = ['若葉市', '青葉市', '桜川市', '緑ヶ丘市', 'みなと台市', '朝日野市', '星見町', '白浜市', '松風市', 'ひばり野市', '花園町', '東雲市', '高砂市', '泉ヶ原市', '柳台市', '水穂町'];
const TOWNS = ['本町', '中央', '旭町', '栄町', '新町', '緑町', '桜木町', '松原', '若宮', '富士見', '日の出町', '宮下', '北口', '南台'];
const BUILDINGS = ['コーポみどり', 'サンハイツ', 'グリーンコート', 'メゾン若葉', 'パークサイド', 'リバーテラス'];

function address(rnd: Random): string {
  const base = `${rnd.pick(CITIES)}${rnd.pick(TOWNS)}${rnd.int(1, 5)}-${rnd.int(1, 28)}-${rnd.int(1, 20)}`;
  return rnd.bool(0.35) ? `${base} ${rnd.pick(BUILDINGS)} ${rnd.int(1, 9)}0${rnd.int(1, 9)}` : base;
}
const postal = (rnd: Random) => `${rnd.int(100, 999)}-${String(rnd.int(0, 9999)).padStart(4, '0')}`;

const WEST = new Set<string>(PREFECTURES.slice(23, 39));
const KYUSHU = new Set<string>(PREFECTURES.slice(39));
const warehouseFor = (pref: string) => (KYUSHU.has(pref) ? WAREHOUSES[2] : WEST.has(pref) ? WAREHOUSES[1] : WAREHOUSES[0]);

/* ------------------------------------------------------------------ */
/* 会員（注文者）                                                        */
/* ------------------------------------------------------------------ */

/** 注文者（会員）の、受注に写す項目 */
export interface OrderCustomer {
  id: string;
  name: string;
  kana: string;
  phone: string;
  email: string;
  rank: string;
  prefecture: string;
  postal: string;
  address: string;
}

interface Customer {
  id: string;
  name: string;
  kana: string;
  phone: string;
  email: string;
  rank: string;
  prefecture: string;
  postal: string;
  address: string;
  orders: number;
}

function makeCustomers(rnd: Random, n: number): Customer[] {
  return Array.from({ length: n }, (_, i) => {
    const person = personName(rnd);
    return {
      id: `M-${String(1000 + i * 3 + rnd.int(0, 2)).padStart(7, '0')}`,
      name: person.name,
      kana: person.kana,
      phone: phone(rnd),
      email: email(rnd, person),
      rank: rnd.weighted(MEMBER_RANKS, [50, 25, 15, 7, 3]),
      prefecture: prefecture(rnd),
      postal: postal(rnd),
      address: address(rnd),
      orders: 0,
    };
  });
}

/* ------------------------------------------------------------------ */
/* 生成                                                                 */
/* ------------------------------------------------------------------ */

const NOTES = [
  '置き配希望（玄関前）',
  '不在時は宅配ボックスへ',
  'のし紙を付けてください（御歳暮）',
  '領収書を同梱してください',
  '請求書は別送でお願いします',
  '配送前に電話連絡を希望',
  '簡易包装で可',
];
const CANCEL_REASONS = ['お客様都合', '入金期限切れ', '在庫不足', '重複注文'];
const CHANNEL_DEVICES: Record<Channel, readonly string[]> = {
  '自社 EC': ['PC', 'スマートフォン', 'アプリ'],
  'モール A': ['PC', 'スマートフォン'],
  'モール B': ['PC', 'スマートフォン'],
  電話受注: ['電話'],
  店舗: ['店頭'],
};

const START = new Date(2025, 9, 11).getTime();
const DAYS = Math.round((new Date(2026, 11, 10).getTime() - START) / (24 * HOUR)) + 1; // 426 日
const HOUR_WEIGHTS = [2, 1, 1, 0.5, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 6, 6, 6, 7, 8, 9, 10, 8, 4];
const HOURS = HOUR_WEIGHTS.map((_, h) => h);

/** rnd.weighted と同じ結果を返すが、累積の重みを先に作っておく（生成を軽くするため） */
function picker<V>(list: readonly V[], weights: readonly number[]): (rnd: Random) => V {
  const cum: number[] = [];
  weights.reduce((sum, w, i) => (cum[i] = sum + w), 0);
  const total = cum[cum.length - 1];
  return (rnd) => {
    const r = rnd.next() * total;
    for (let i = 0; i < cum.length; i++) if (r < cum[i]) return list[i];
    return list[list.length - 1];
  };
}
const pickHour = picker(HOURS, HOUR_WEIGHTS);
const pickChannel = picker(CHANNELS, [55, 18, 12, 8, 7]);
const pickLineCount = picker([1, 2, 3, 4, 5, 6], [45, 25, 14, 8, 5, 3]);
const pickProduct = picker(PRODUCT_IDX, PRODUCT_WEIGHTS);
const pickQty = picker([1, 2, 3, 4], [72, 18, 7, 3]);
const pickCarrier = picker(CARRIERS, [5, 3, 2]);
const pickPayment = picker(PAYMENT_METHODS, [52, 8, 10, 10, 18, 2]);
const pickShipDelay = picker([0, 1, 2], [6, 3, 1]);
const WINTER_FROM = new Date(2025, 11, 1).getTime();
const PREPAID = new Set<PaymentMethod>(['銀行振込', 'コンビニ払い']);

let cache: Order[] | null = null;
let pending: Promise<Order[]> | null = null;

/** 受注を count 件作る（同期。一度作ったものを使い回す）。新しい順 */
export function generateOrders(count = 38214): Order[] {
  if (cache && cache.length === count) return cache;
  const gen = orderGenerator(count, Infinity);
  let r = gen.next();
  while (!r.done) r = gen.next();
  cache = r.value;
  return cache;
}

/**
 * 受注を count 件作る（非同期）。数千件ごとにブラウザへ処理を返すので、生成中も画面が固まらない。
 * 結果は generateOrders と同じ（同じ seed・同じ順序）。
 */
export function loadOrders(count = 38214): Promise<Order[]> {
  if (cache && cache.length === count) return Promise.resolve(cache);
  pending ??= (async () => {
    const gen = orderGenerator(count, 2500);
    let r = gen.next();
    while (!r.done) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      r = gen.next();
    }
    cache = r.value;
    return cache;
  })();
  return pending;
}

function* orderGenerator(count: number, chunk: number): Generator<void, Order[], void> {
  const rnd = createRandom(202);
  const customers = makeCustomers(rnd, 14000);
  // 注文者を会員一覧（./members）の実在の会員に対応させる（受注 → 会員のリンクが繋がるように）。
  // 乱数の並びを変えないよう、作った注文者の「誰か」だけを差し替える。購入のある本会員だけを使う。
  const buyers = generateMembers().filter((m) => m.purchaseCount > 0 && m.status === '本会員');
  customers.forEach((c, i) => Object.assign(c, memberAsCustomer(buyers[(i * 7919) % buyers.length])));

  // 受注日時（後ろの月ほど多い）を作って古い順に並べる
  const times: number[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const u = rnd.next();
    const day = Math.min(DAYS - 1, Math.floor((0.55 * u + 0.45 * Math.sqrt(u)) * DAYS));
    let h = pickHour(rnd);
    if (day === DAYS - 1 && h >= 15) h = rnd.int(0, 14);
    times[i] = dayAt(START, day, h, rnd.int(0, 59));
  }
  times.sort((a, b) => a - b);

  const out: Order[] = new Array(count);
  let curDay = '';
  let daySeq = 0;
  for (let i = 0; i < count; i++) {
    if (i > 0 && i % chunk === 0) yield;
    const t = times[i];
    const dayStr = fmtD(t);
    daySeq = dayStr === curDay ? daySeq + 1 : 1;
    curDay = dayStr;
    const o = makeOrder(rnd, customers, i + 1, t, `ORD-${dayStr.replace(/-/g, '')}-${String(daySeq).padStart(5, '0')}`);
    o.scheduledShipDesc = o.scheduledShipDate ? Number(o.scheduledShipDate.replace(/-/g, '')) : 0;
    o.shippedDesc = o.shippedDate ? Number(o.shippedDate.replace(/-/g, '')) : 0;
    out[count - 1 - i] = o;
  }
  return out;
}

function hashOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * 指定した注文者・受注番号・受注日時の受注を1件作る（受注番号が同じなら毎回同じ内容）。
 * 会員の購入履歴（./members の memberOrders）に出す受注に使う。受注一覧の 38,214件には含まれない。
 * @param nth その会員の何回目の購入か（1 始まり）
 */
export function orderForCustomer(customer: OrderCustomer, orderNo: string, orderedMs: number, nth: number): Order {
  const seed = hashOf(orderNo);
  const o = makeOrder(createRandom(seed), [{ ...customer, orders: nth - 1 }], seed % 100000, Math.min(orderedMs, NOW - 60000), orderNo);
  o.scheduledShipDesc = o.scheduledShipDate ? Number(o.scheduledShipDate.replace(/-/g, '')) : 0;
  o.shippedDesc = o.shippedDate ? Number(o.shippedDate.replace(/-/g, '')) : 0;
  return o;
}

function makeOrder(rnd: Random, customers: Customer[], seq: number, orderedMs: number, orderNo: string): Order {
  // 注文者（よく買う人に偏らせる）
  const c = customers[Math.floor(rnd.next() * rnd.next() * customers.length)];
  c.orders += 1;
  const channel = pickChannel(rnd);
  const device = rnd.pick(CHANNEL_DEVICES[channel]);
  const assignee = rnd.pick(ASSIGNEES);

  // 明細
  const lineCount = pickLineCount(rnd);
  const itemIdx: number[] = [];
  while (itemIdx.length < lineCount) {
    const pi = pickProduct(rnd);
    if (!itemIdx.includes(pi)) itemIdx.push(pi);
  }
  const itemQty = itemIdx.map((pi) => (PRODUCTS[pi].price >= 50000 ? 1 : pickQty(rnd)));
  let subtotal = 0;
  let itemCount = 0;
  itemIdx.forEach((pi, li) => {
    subtotal += PRODUCTS[pi].price * itemQty[li];
    itemCount += itemQty[li];
  });
  const classes = itemIdx.map((pi) => PRODUCTS[pi].ship);

  // 配送方法・業者・送料
  const shippingMethod: ShippingMethod = classes.includes('大型配送')
    ? '大型配送'
    : classes.includes('クール便')
      ? 'クール便'
      : lineCount === 1 && itemCount === 1 && classes[0] === 'メール便可' && rnd.bool(0.7)
        ? 'メール便'
        : '宅配便';
  const carrier =
    shippingMethod === 'メール便'
      ? 'こだま配送'
      : shippingMethod === '大型配送'
        ? 'つばさ急便'
        : shippingMethod === 'クール便'
          ? rnd.pick(['ひかり運輸', 'つばさ急便'])
          : pickCarrier(rnd);
  const shippingFee =
    shippingMethod === 'メール便' ? 220 : subtotal >= 5000 ? (shippingMethod === 'クール便' ? 330 : 0) : shippingMethod === 'クール便' ? 880 : 550;

  // 支払方法・手数料
  let paymentMethod = pickPayment(rnd);
  if (paymentMethod === 'ポイント全額' && subtotal > 5000) paymentMethod = 'クレジットカード';
  if (paymentMethod === '代金引換' && shippingMethod === 'メール便') paymentMethod = '後払い';
  const fee = paymentMethod === '代金引換' ? 330 : paymentMethod === 'コンビニ払い' ? 220 : paymentMethod === '後払い' ? 250 : 0;

  // クーポン・ポイント
  const firstPurchase = c.orders === 1;
  let coupon: string | null = null;
  let discount = 0;
  if (rnd.bool(0.13) && paymentMethod !== 'ポイント全額') {
    const cand = rnd.pick(COUPONS);
    if (cand === 'WELCOME500' && firstPurchase) [coupon, discount] = [cand, 500];
    else if (cand === 'WINTER10' && orderedMs >= WINTER_FROM) [coupon, discount] = [cand, Math.floor(subtotal * 0.1 / 10) * 10];
    else if (cand === 'SAVE1000' && subtotal >= 8000) [coupon, discount] = [cand, 1000];
    else if (cand === 'FREESHIP' && shippingFee > 0) [coupon, discount] = [cand, shippingFee];
    else if (cand === 'MEMBER5') [coupon, discount] = [cand, Math.floor(subtotal * 0.05 / 10) * 10];
  }
  const payable = subtotal + shippingFee + fee - discount;
  const pointsUsed = paymentMethod === 'ポイント全額' ? payable : rnd.bool(0.18) ? Math.min(rnd.int(1, 30) * 100, payable) : 0;
  const total = payable - pointsUsed;

  // 配送先（15% は別の宛先）
  const other = rnd.bool(0.15);
  const rp = other ? personName(rnd) : null;
  const shipPref = other ? prefecture(rnd) : c.prefecture;
  const gift = other ? rnd.bool(0.6) : rnd.bool(0.03);
  const note = rnd.bool(0.08) ? rnd.pick(NOTES) : '';
  const subscription = channel === '自社 EC' && rnd.bool(0.12);
  const preorder = !subscription && rnd.bool(0.04);

  /* ---------- 出来事の時刻 ---------- */
  const prepaid = PREPAID.has(paymentMethod);
  const neverPays = prepaid && rnd.bool(0.07);
  const confirmMs = orderedMs + rnd.int(5, 180) * MIN;
  let paidMs =
    paymentMethod === 'クレジットカード' || paymentMethod === 'ポイント全額'
      ? orderedMs + MIN
      : prepaid
        ? neverPays
          ? Infinity
          : orderedMs + rnd.int(1, 72) * HOUR + rnd.int(0, 59) * MIN
        : 0; // 代引・後払いは配達時に決める
  const readyMs = Math.max(confirmMs, prepaid ? paidMs : 0) + (preorder ? rnd.int(7, 20) * 24 * HOUR : 0);
  const shipDayOffset = (hourOf(readyMs) < 12 ? 0 : 1) + pickShipDelay(rnd);
  let scheduledMs = Number.isFinite(readyMs) ? dayAt(readyMs, shipDayOffset) : Infinity;
  let desiredMs: number | null = null;
  let timeSlot: string = TIME_SLOTS[0];
  if (Number.isFinite(scheduledMs) && rnd.bool(0.3)) {
    desiredMs = dayAt(scheduledMs, rnd.int(2, 5));
    scheduledMs = dayAt(desiredMs, -(shippingMethod === 'メール便' ? 2 : 1));
  }
  if (rnd.bool(0.4)) timeSlot = rnd.pick(TIME_SLOTS.slice(1));
  if (shippingMethod === 'メール便') timeSlot = TIME_SLOTS[0];
  const shippedMs = Number.isFinite(scheduledMs) ? dayAt(scheduledMs, rnd.bool(0.05) ? 1 : 0, rnd.int(15, 18), rnd.int(0, 59)) : Infinity;
  const deliveredMs = Number.isFinite(shippedMs)
    ? desiredMs != null
      ? dayAt(desiredMs, 0, timeSlot === '午前中' ? rnd.int(9, 11) : rnd.int(12, 20), rnd.int(0, 59))
      : dayAt(shippedMs, shippingMethod === 'メール便' ? rnd.int(2, 3) : rnd.int(1, 2), rnd.int(9, 20), rnd.int(0, 59))
    : Infinity;
  if (paymentMethod === '代金引換' || paymentMethod === '後払い') paidMs = deliveredMs;
  const instructMs = Number.isFinite(scheduledMs) ? Math.max(dayAt(scheduledMs, 0, 9, rnd.int(0, 50)), confirmMs + 5 * MIN) : Infinity;

  // キャンセル・返品
  let cancelMs = Infinity;
  let cancelReason: string | null = null;
  if (neverPays) {
    cancelMs = dayAt(orderedMs, 8, 10, 0);
    cancelReason = '入金期限切れ';
  } else if (rnd.bool(0.05)) {
    cancelMs = Math.min(orderedMs + rnd.int(20, 48 * 60) * MIN, shippedMs - 2 * HOUR);
    cancelReason = rnd.weighted(CANCEL_REASONS, [6, 0, 2, 2]);
  }
  const cancelled = cancelMs <= NOW;
  const returnMs = !cancelled && rnd.bool(0.025) ? dayAt(deliveredMs, rnd.int(2, 7), rnd.int(10, 17), rnd.int(0, 59)) : Infinity;
  const returned = returnMs <= NOW;

  let status: OrderStatus;
  if (cancelled) status = 'キャンセル';
  else if (returned) status = '返品';
  else if (deliveredMs <= NOW) status = '配送完了';
  else if (shippedMs <= NOW) status = '出荷済み';
  else if (confirmMs > NOW) status = '新規受付';
  else if (prepaid && paidMs > NOW) status = '入金待ち';
  else status = '出荷準備中';

  const paidNow = paidMs <= NOW && (!cancelled || paidMs <= cancelMs);
  let paymentStatus: PaymentStatus = paidNow ? '入金済' : '未入金';
  let refundedMs: number | null = null;
  let refundAmount = 0;
  if (cancelled && paidNow) {
    paymentStatus = '返金済';
    refundedMs = cancelMs + rnd.int(1, 24) * HOUR;
    refundAmount = total;
  }
  if (returned) {
    const partial = lineCount > 1 && rnd.bool(0.4);
    paymentStatus = partial ? '一部返金' : '返金済';
    refundedMs = returnMs + rnd.int(1, 3) * 24 * HOUR;
    refundAmount = partial ? Math.min(total, PRODUCTS[itemIdx[0]].price * itemQty[0]) : total;
  }
  if (refundedMs != null && refundedMs > NOW) refundedMs = NOW - 10 * MIN;

  const shippingStatus: ShippingStatus =
    status === '出荷準備中'
      ? '出荷準備中'
      : status === '出荷済み'
        ? '出荷済み'
        : status === '配送完了'
          ? '配送完了'
          : status === '返品'
            ? '返送'
            : '未出荷';
  const shipped = status === '出荷済み' || status === '配送完了' || status === '返品';
  const delivered = status === '配送完了' || status === '返品';
  const hasSchedule = status !== '入金待ち' && status !== 'キャンセル';

  const events = [orderedMs, confirmMs, paidMs, refundedMs ?? 0, instructMs, shippedMs, deliveredMs, cancelMs, returnMs].filter(
    (x) => x <= NOW,
  );
  const lastEvent = Math.max(...events);
  const updatedTs = lastEvent + Math.floor(rnd.next() * Math.min(30, (NOW - lastEvent) / MIN)) * MIN;
  const mallOrderNo =
    channel === 'モール A' ? `A${rnd.int(10000000, 99999999)}` : channel === 'モール B' ? `B-${rnd.int(1000, 9999)}-${rnd.int(100000, 999999)}` : '';

  return {
    orderNo,
    seq,
    orderedAt: fmtDT(orderedMs),
    orderedTs: orderedMs,
    status,
    paymentStatus,
    shippingStatus,
    channel,
    device,
    mallOrderNo,
    assignee,

    memberId: c.id,
    customerName: c.name,
    customerKana: c.kana,
    customerPhone: c.phone,
    customerEmail: c.email,
    memberRank: c.rank,
    customerPrefecture: c.prefecture,
    firstPurchase,
    customerOrderCount: c.orders,

    shipName: rp ? rp.name : c.name,
    shipKana: rp ? rp.kana : c.kana,
    shipPostal: rp ? postal(rnd) : c.postal,
    prefecture: shipPref,
    shipAddress: rp ? address(rnd) : c.address,
    shipPhone: rp ? phone(rnd) : c.phone,
    shippingMethod,
    carrier,
    trackingNo: shipped ? `${rnd.int(1000, 9999)}${String(rnd.int(0, 99999999)).padStart(8, '0')}` : null,
    warehouse: warehouseFor(shipPref),
    scheduledShipDate: hasSchedule && Number.isFinite(scheduledMs) ? fmtD(scheduledMs) : null,
    shippedDate: shipped ? fmtD(shippedMs) : null,
    deliveredDate: delivered ? fmtD(deliveredMs) : null,
    desiredDate: desiredMs != null ? fmtD(desiredMs) : null,
    timeSlot,

    itemCount,
    lineCount,
    itemIdx,
    itemQty,
    subtotal,
    shippingFee,
    fee,
    discount,
    pointsUsed,
    total,

    paymentMethod,
    paymentId:
      paymentMethod === 'クレジットカード' || paymentMethod === 'コンビニ払い' || paymentMethod === '後払い'
        ? `PAY-${rnd.int(100000, 999999)}${String(rnd.int(0, 999999)).padStart(6, '0')}`
        : null,
    paidAt: paidNow ? fmtDT(paidMs) : null,
    refundedAt: refundedMs != null ? fmtDT(refundedMs) : null,
    refundAmount,
    coupon,

    gift,
    note,
    subscription,
    preorder,

    confirmedAt: confirmMs <= NOW && (!cancelled || confirmMs <= cancelMs) ? fmtDT(confirmMs) : null,
    shipInstructedAt: instructMs <= NOW && !cancelled ? fmtDT(instructMs) : null,
    shippedAt: shipped ? fmtDT(shippedMs) : null,
    deliveredAt: delivered ? fmtDT(deliveredMs) : null,
    cancelledAt: cancelled ? fmtDT(cancelMs) : null,
    cancelReason: cancelled ? cancelReason : null,
    returnedAt: returned ? fmtDT(returnMs) : null,
    updatedAt: fmtDT(updatedTs),
    updatedTs,
    scheduledShipDesc: 0,
    shippedDesc: 0,
  };
}
