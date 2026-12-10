import dayjs from 'dayjs';
import { code, createRandom, dateBetween, email, personName, prefecture, type Random } from './random';
import { orderForCustomer, type Order, type OrderCustomer } from './orders';

/**
 * 会員一覧（仕様書 §6.3）の擬似データ。seed 303 で毎回同じ 24,650 件を作る。
 * 人物はすべて架空（氏名は共通の生成器、メールは example.com、電話は 0X0-0000-XXXX の架空番号）。
 * 基準日は 2026/12/10。
 */

export const TODAY = '2026-12-10';
const NOW = dayjs('2026-12-10T18:00:00+09:00');

export const MEMBER_STATUSES = ['本会員', '仮会員', '休会', '退会', 'ブラックリスト'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];
export const MEMBER_RANKS = ['ダイヤモンド', 'プラチナ', 'ゴールド', 'シルバー', 'レギュラー'] as const;
export type MemberRank = (typeof MEMBER_RANKS)[number];
export const MEMBER_GROUPS = ['一般', '法人', '社員', 'VIP', 'モニター'] as const;
export const ROUTES = ['自然検索', '広告', 'SNS', '紹介', '店舗', 'メルマガ', 'アプリ'] as const;
export const GENDERS = ['男性', '女性', 'その他', '回答しない'] as const;
export const OCCUPATIONS = ['会社員', '公務員', '自営業', '経営者・役員', 'パート・アルバイト', '学生', '主婦・主夫', '無職', 'その他'] as const;
export const DEVICES = ['PC', 'スマートフォン', 'タブレット'] as const;
export const PAYMENT_METHODS = ['クレジットカード', 'コンビニ払い', '代金引換', '銀行振込', '後払い', 'スマホ決済'] as const;
export const CATEGORIES = ['家電', '食品', '日用品', 'ファッション', 'インテリア', '美容・健康', 'スポーツ', '書籍・文具', 'ベビー・キッズ', 'ペット用品'] as const;
export const CAMPAIGNS = ['春の新生活フェア', '夏のまとめ買いセール', '秋の感謝祭', '年末ポイント3倍', '友だち紹介キャンペーン'] as const;
export const STAFF = ['山田 太郎', '佐藤 花子', '鈴木 健太', '高橋 美咲', '田中 翔太', '伊藤 葵'] as const;
export const UPDATERS = [...STAFF, 'システム', '会員本人'] as const;

/** 購入商品の名前（架空） */
export const PRODUCT_NAMES = [
  'ステンレス電気ケトル 1.0L', 'コードレススティック掃除機', '低温調理ポット', '国産はちみつ 500g', 'ドリップコーヒー 30袋',
  '無添加だしパック', 'やわらかタオル 3枚組', '詰め替え用ハンドソープ', '竹製キッチンツール 5点', 'リネンシャツ',
  'ウールブレンドニット', '撥水ウォーキングシューズ', '木製サイドテーブル', '遮光カーテン 2枚組', 'クッションカバー',
  '保湿フェイスクリーム', 'オーガニックシャンプー', 'ヨガマット 6mm', '折りたたみ自転車用ライト', 'A5 方眼ノート 5冊',
  '多機能ボールペン', 'ベビー用おくるみ', '知育積み木セット', '国産チキンのドッグフード', '猫用爪とぎ',
] as const;

export interface Member {
  memberId: string;
  name: string;
  kana: string;
  status: MemberStatus;
  rank: MemberRank;
  /** 実際の値（一覧・ピークでは伏せて表示する） */
  email: string;
  phone: string;
  gender: (typeof GENDERS)[number];
  /** YYYY-MM-DD */
  birthDate: string;
  age: number;
  birthMonth: number;
  postalCode: string;
  prefecture: string;
  /** 市区町村・町名 */
  address1: string;
  /** 番地・建物 */
  address2: string;
  occupation: string;
  registeredAt: string;
  lastLoginAt: string;
  lastPurchaseAt: string | null;
  firstPurchaseAt: string | null;
  daysSinceLastPurchase: number | null;
  purchaseCount: number;
  totalAmount: number;
  avgAmount: number;
  points: number;
  expiringPoints: number;
  pointExpireDate: string | null;
  newsletter: boolean;
  route: (typeof ROUTES)[number];
  referrer: string;
  referrerId: string;
  line: boolean;
  subscription: boolean;
  group: (typeof MEMBER_GROUPS)[number];
  memo: string;
  assignee: string;
  updatedAt: string;
  updatedBy: string;
  device: (typeof DEVICES)[number];
  appInstalled: boolean;
  loginCount30d: number;
  purchasedCategories: string[];
  purchasedProducts: string[];
  paymentMethod: string;
  returned: boolean;
  couponUsed: boolean;
  dmAllowed: boolean;
  campaign: string;
  reviewPosted: boolean;
  cartAbandoned: boolean;
  identityVerified: boolean;
  inquiryCount: number;
  hasOpenInquiry: boolean;
  /** 休会・退会・ブラックリスト登録日時（該当しなければ null） */
  statusChangedAt: string | null;
  /** 仮会員 → 本会員になった日時 */
  activatedAt: string | null;
  /** 履歴・購入履歴などの関連データを作るための種 */
  seed: number;
}

export function rankOf(total: number): MemberRank {
  if (total >= 500000) return 'ダイヤモンド';
  if (total >= 200000) return 'プラチナ';
  if (total >= 100000) return 'ゴールド';
  if (total >= 30000) return 'シルバー';
  return 'レギュラー';
}

export const RANK_THRESHOLDS: [MemberRank, number][] = [
  ['シルバー', 30000],
  ['ゴールド', 100000],
  ['プラチナ', 200000],
  ['ダイヤモンド', 500000],
];

const CITIES = ['桜台市', '青葉市', '若葉区', '緑ヶ丘市', '朝日町', '中央区', '港南市', '東山市', '西原市', '北野区', '南浜市', '泉ヶ丘市'];
const TOWNS = ['本町', '栄町', '旭町', '幸町', '緑町', '花園', '春日', '若松', '松風', '桜木町'];
const BUILDINGS = ['', '', '', 'コーポ桜 101', 'サンハイツ 203', 'グリーンメゾン 305', 'ハイム若葉 402', 'パークサイド 1102'];
const MEMOS = [
  '配送は平日夜間を希望。',
  '電話は午前中につながりやすい。',
  '法人請求書払いの相談あり。',
  'ギフト包装の利用が多い。',
  '過去に配送遅延のお詫び対応あり。',
  '担当者からの連絡を希望。',
  'サイズ交換の問い合わせが多い。',
];

const iso = (d: dayjs.Dayjs) => d.second(0).millisecond(0).toISOString();
const between = (rnd: Random, a: dayjs.Dayjs, b: dayjs.Dayjs) =>
  b.isAfter(a) ? dayjs(a.valueOf() + Math.floor(rnd.next() * (b.valueOf() - a.valueOf()))).second(0).millisecond(0) : a;

/** 架空の電話番号（中央の4桁を 0000 に固定） */
function dummyPhone(rnd: Random): string {
  return `${rnd.pick(['090', '080', '070'])}-0000-${String(rnd.int(0, 9999)).padStart(4, '0')}`;
}

export function memberIdOf(n: number) {
  return code('M-', 10000 + n, 7);
}

let membersCache: Member[] | null = null;

/** 会員を count 件作る（一度作ったものを使い回す） */
export function generateMembers(count = 24650): Member[] {
  if (membersCache && membersCache.length === count) return membersCache;
  membersCache = buildMembers(count);
  return membersCache;
}

function buildMembers(count: number): Member[] {
  const rnd = createRandom(303);
  const out: Member[] = [];
  for (let i = 0; i < count; i++) {
    const p = personName(rnd);
    const status = rnd.weighted(MEMBER_STATUSES, [800, 80, 40, 77, 3]);

    // 登録日（状態ごとに範囲を変える）
    const regTo =
      status === '退会'
        ? NOW.subtract(240, 'day')
        : status === '休会'
          ? NOW.subtract(150, 'day')
          : status === 'ブラックリスト'
            ? NOW.subtract(90, 'day')
            : NOW.subtract(1, 'day');
    const regFrom = status === '仮会員' ? NOW.subtract(400, 'day') : dayjs('2018-04-01T09:00:00+09:00');
    const registered = between(rnd, regFrom, regTo);

    // 活動の終わり（休会・退会・ブラックリストの日時）
    let statusChanged: dayjs.Dayjs | null = null;
    if (status === '退会') statusChanged = between(rnd, registered.add(60, 'day'), NOW.subtract(180, 'day'));
    else if (status === '休会') statusChanged = between(rnd, registered.add(60, 'day'), NOW.subtract(60, 'day'));
    else if (status === 'ブラックリスト') statusChanged = between(rnd, registered.add(30, 'day'), NOW.subtract(5, 'day'));
    const endAt = statusChanged ?? NOW;

    // 本会員になった日時（メール認証）。購入はこれ以降
    const activatedRaw = registered.add(rnd.int(5, 4320), 'minute');
    const activated =
      status === '仮会員' ? null : activatedRaw.isAfter(NOW.subtract(12, 'hour')) ? registered.add(10, 'minute') : activatedRaw;
    const activeFrom = activated ?? registered;

    // 購入
    let purchaseCount = 0;
    if (status !== '仮会員' && !(status === '本会員' && rnd.bool(0.12))) {
      const bucket = rnd.weighted([0, 1, 2, 3], [45, 30, 18, 7]);
      purchaseCount = bucket === 0 ? rnd.int(1, 3) : bucket === 1 ? rnd.int(4, 12) : bucket === 2 ? rnd.int(13, 40) : rnd.int(41, 130);
    }
    let totalAmount = 0;
    let avgAmount = 0;
    let first: dayjs.Dayjs | null = null;
    let last: dayjs.Dayjs | null = null;
    if (purchaseCount > 0) {
      const base = rnd.weighted([3000, 6000, 10000, 18000], [30, 40, 22, 8]);
      const unit = Math.round((base * (0.6 + rnd.next() * 0.9)) / 10) * 10;
      totalAmount = Math.round((purchaseCount * unit * (0.96 + rnd.next() * 0.08)) / 10) * 10;
      avgAmount = Math.round(totalAmount / purchaseCount);
      const recentDays =
        status === '本会員'
          ? rnd.weighted([rnd.int(0, 30), rnd.int(31, 179), rnd.int(180, 720)], [40, 38, 22])
          : rnd.int(0, 200);
      last = endAt.subtract(recentDays, 'day').subtract(rnd.int(0, 600), 'minute');
      if (last.isBefore(activeFrom)) last = activeFrom.add(rnd.int(10, 600), 'minute');
      first = purchaseCount === 1 ? last : between(rnd, activeFrom, last);
    }

    // ログイン
    const loginFrom = last && last.isAfter(registered) ? last : registered;
    let lastLogin: dayjs.Dayjs;
    if (status === '本会員' && rnd.bool(0.7)) lastLogin = between(rnd, NOW.subtract(45, 'day'), NOW.subtract(10, 'minute'));
    else lastLogin = between(rnd, loginFrom, endAt);
    if (lastLogin.isBefore(loginFrom)) lastLogin = loginFrom.add(rnd.int(1, 30), 'minute');
    if (lastLogin.isAfter(endAt)) lastLogin = endAt;
    const loginCount30d = NOW.diff(lastLogin, 'day') <= 30 && status === '本会員' ? rnd.int(1, 30) : 0;

    // 属性
    const birth = dayjs(dateBetween(rnd, '1946-01-01', '2007-12-01'));
    const birthDate = birth.format('YYYY-MM-DD');
    const age = dayjs(TODAY).diff(dayjs(birthDate), 'year');
    const genderRoll = rnd.next();
    const gender: Member['gender'] =
      genderRoll < 0.01 ? 'その他' : genderRoll < 0.04 ? '回答しない' : p.gender === 'male' ? '男性' : '女性';
    const occupation =
      age < 23 && rnd.bool(0.6)
        ? '学生'
        : age >= 66 && rnd.bool(0.6)
          ? '無職'
          : rnd.weighted(OCCUPATIONS, [40, 6, 8, 3, 14, 2, 12, 3, 4]);
    const pref = prefecture(rnd);

    // 区分
    const group: Member['group'] =
      totalAmount >= 300000 && rnd.bool(0.4) ? 'VIP' : rnd.weighted(MEMBER_GROUPS, [880, 40, 20, 15, 30]);
    const route = rnd.weighted(ROUTES, [30, 20, 15, 8, 10, 7, 10]);
    let referrer = '';
    let referrerId = '';
    if (route === '紹介') {
      referrer = personName(rnd).name;
      referrerId = memberIdOf(rnd.int(1, Math.max(1, i)));
    }
    const assignee = group === '法人' || group === 'VIP' || rnd.bool(0.12) ? rnd.pick(STAFF) : '';

    // ポイント
    let points = 0;
    if (purchaseCount > 0 && status !== '退会') points = Math.round((totalAmount * rnd.int(0, 30)) / 1000);
    else if (status === '本会員' || status === '仮会員') points = rnd.bool(0.5) ? 100 : 0;
    const expiringPoints = points > 0 && rnd.bool(0.35) ? Math.min(points, Math.max(10, Math.round((points * rnd.int(10, 60)) / 100))) : 0;
    const pointExpireDate = expiringPoints > 0 ? NOW.add(rnd.int(5, 90), 'day').format('YYYY-MM-DD') : null;

    const categories = purchaseCount > 0 ? rnd.pickMany(CATEGORIES, Math.min(4, 1 + Math.floor(purchaseCount / 8) + rnd.int(0, 1))) : [];
    const products = purchaseCount > 0 ? rnd.pickMany(PRODUCT_NAMES, Math.min(3, purchaseCount)) : [];

    const inquiryCount = rnd.weighted([0, 1, 2, 3, 4], [70, 16, 8, 4, 2]);
    const updated = between(rnd, registered, statusChanged ? statusChanged.subtract(1, 'day') : NOW.subtract(1, 'hour'));

    const row: Member = {
      memberId: memberIdOf(i + 1),
      name: p.name,
      kana: p.kana,
      status,
      rank: rankOf(totalAmount),
      email: email(rnd, p),
      phone: dummyPhone(rnd),
      gender,
      birthDate,
      age,
      birthMonth: birth.month() + 1,
      postalCode: `${String(rnd.int(100, 999))}-${String(rnd.int(0, 9999)).padStart(4, '0')}`,
      prefecture: pref,
      address1: `${rnd.pick(CITIES)}${rnd.pick(TOWNS)}${rnd.int(1, 5)}丁目`,
      address2: `${rnd.int(1, 30)}-${rnd.int(1, 20)} ${rnd.pick(BUILDINGS)}`.trim(),
      occupation,
      registeredAt: iso(registered),
      lastLoginAt: iso(lastLogin),
      lastPurchaseAt: last ? iso(last) : null,
      firstPurchaseAt: first ? iso(first) : null,
      daysSinceLastPurchase: last ? dayjs(TODAY).diff(last.startOf('day'), 'day') : null,
      purchaseCount,
      totalAmount,
      avgAmount,
      points,
      expiringPoints,
      pointExpireDate,
      newsletter: status === '退会' ? false : rnd.bool(0.62),
      route,
      referrer,
      referrerId,
      line: status !== '退会' && rnd.bool(route === 'アプリ' || route === 'SNS' ? 0.6 : 0.3),
      subscription: purchaseCount >= 3 && status === '本会員' && rnd.bool(0.15),
      group,
      memo: rnd.bool(0.1) || group === '法人' ? rnd.pick(MEMOS) : '',
      assignee,
      updatedAt: iso(updated),
      updatedBy: rnd.weighted(UPDATERS, [6, 6, 6, 6, 6, 6, 30, 34]),
      device: rnd.weighted(DEVICES, [30, 62, 8]),
      appInstalled: route === 'アプリ' || rnd.bool(0.25),
      loginCount30d,
      purchasedCategories: categories,
      purchasedProducts: products,
      paymentMethod: purchaseCount > 0 ? rnd.weighted(PAYMENT_METHODS, [55, 12, 6, 5, 12, 10]) : '',
      returned: purchaseCount > 0 && rnd.bool(0.08),
      couponUsed: purchaseCount > 0 && rnd.bool(0.4),
      dmAllowed: status !== '退会' && rnd.bool(0.45),
      campaign: purchaseCount > 0 && rnd.bool(0.3) ? rnd.pick(CAMPAIGNS) : '',
      reviewPosted: purchaseCount > 0 && rnd.bool(0.18),
      cartAbandoned: status === '本会員' && rnd.bool(0.15),
      identityVerified: group === '法人' || rnd.bool(status === '仮会員' ? 0.1 : 0.55),
      inquiryCount,
      hasOpenInquiry: inquiryCount > 0 && rnd.bool(0.25),
      statusChangedAt: statusChanged ? iso(statusChanged) : null,
      activatedAt: activated ? iso(activated) : null,
      seed: 303000 + i,
    };
    out.push(row);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* ピークの関連データ（会員ごとに seed から作るので毎回同じ）               */
/* ------------------------------------------------------------------ */

export const ORDER_STATUSES = ['新規受付', '入金待ち', '出荷準備中', '出荷済み', '配送完了', 'キャンセル', '返品'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface MemberOrder {
  orderNo: string;
  orderedAt: string;
  itemCount: number;
  amount: number;
  status: OrderStatus;
}

/** 会員を、受注の「注文者」の形にする */
export function memberAsCustomer(m: Member): OrderCustomer {
  return {
    id: m.memberId,
    name: m.name,
    kana: m.kana,
    phone: m.phone,
    email: m.email,
    rank: m.rank,
    prefecture: m.prefecture,
    postal: m.postalCode,
    address: `${m.address1}${m.address2}`,
  };
}

/**
 * 購入履歴の受注番号の連番部分は「50000 + 会員の通し番号」。
 * 受注一覧の日次連番（1〜数百）と重ならず、番号だけから会員をたどれる（受注画面で開けるようにするため）。
 */
const HISTORY_SEQ_BASE = 50000;
const memberNo = (m: Member) => Number(m.memberId.slice(2)) - 10000;

/** 直近の受注（最大 limit 件、新しい順）を、受注画面で開ける完全な形で作る */
function historyOrders(m: Member, limit: number): Order[] {
  if (m.purchaseCount === 0 || !m.lastPurchaseAt || !m.firstPurchaseAt) return [];
  const rnd = createRandom(m.seed);
  const n = Math.min(limit, m.purchaseCount);
  const last = dayjs(m.lastPurchaseAt);
  const first = dayjs(m.firstPurchaseAt);
  // 表示する範囲の最古日: 全件表示なら初回購入日、そうでなければ間のどこか
  const span = last.valueOf() - first.valueOf();
  const oldest =
    n === m.purchaseCount ? first : dayjs(last.valueOf() - Math.floor(span * Math.min(1, (n / m.purchaseCount) * (0.8 + rnd.next() * 0.4))));
  const dates: dayjs.Dayjs[] = [last];
  for (let k = 1; k < n; k++) dates.push(k === n - 1 && n === m.purchaseCount ? oldest : between(rnd, oldest, last));
  dates.sort((a, b) => b.valueOf() - a.valueOf());
  // 受注番号に日付を使うので、同じ日が重なったら1日ずつ前へずらす
  const used = new Set<string>();
  const customer = memberAsCustomer(m);
  return dates.map((raw, k) => {
    let d = raw;
    while (used.has(d.format('YYYYMMDD'))) d = d.subtract(1, 'day');
    used.add(d.format('YYYYMMDD'));
    const orderNo = `ORD-${d.format('YYYYMMDD')}-${String(HISTORY_SEQ_BASE + memberNo(m)).padStart(5, '0')}`;
    return orderForCustomer(customer, orderNo, d.valueOf(), m.purchaseCount - k);
  });
}

/** 直近の受注（最大 limit 件、新しい順）。金額・点数・ステータスは受注画面で開いたときの内容と同じ */
export function memberOrders(m: Member, limit = 10): MemberOrder[] {
  return historyOrders(m, limit).map((o) => ({
    orderNo: o.orderNo,
    orderedAt: o.orderedAt,
    itemCount: o.itemCount,
    amount: o.total,
    status: o.status,
  }));
}

/** 購入履歴に出している受注を、受注番号から1件取り出す（受注画面の1件取得の補助。なければ undefined） */
export function findHistoryOrder(orderNo: string): Order | undefined {
  const hit = /^ORD-\d{8}-(\d{5})$/.exec(orderNo);
  if (!hit) return undefined;
  const member = generateMembers()[Number(hit[1]) - HISTORY_SEQ_BASE - 1];
  return member ? historyOrders(member, 10).find((o) => o.orderNo === orderNo) : undefined;
}

export type PointKind = '付与' | '利用' | '失効';
export interface PointEntry {
  at: string;
  kind: PointKind;
  delta: number;
  balance: number;
  note: string;
}

/** ポイントの履歴（新しい順）。最新の残高が保有ポイントと一致し、残高が負にならない */
export function memberPointHistory(m: Member): PointEntry[] {
  const rnd = createRandom(m.seed + 7);
  type Draft = Omit<PointEntry, 'balance'>;
  const drafts: Draft[] = [];
  memberOrders(m, 10).slice(0, 8).forEach((o, k) => {
    const grant = Math.round(o.amount * 0.01);
    if (grant > 0 && o.status !== 'キャンセル') {
      drafts.push({ at: dayjs(o.orderedAt).add(1, 'hour').toISOString(), kind: '付与', delta: grant, note: `${o.orderNo} の購入ポイント（1%）` });
    }
    if (k > 0 && rnd.bool(0.25)) {
      const used = Math.min(1000, Math.max(50, Math.round((o.amount * 0.05) / 10) * 10));
      drafts.push({ at: o.orderedAt, kind: '利用', delta: -used, note: `${o.orderNo} で利用` });
    }
    if (k === 3 && rnd.bool(0.3)) {
      drafts.push({ at: dayjs(o.orderedAt).subtract(1, 'day').toISOString(), kind: '失効', delta: -rnd.int(1, 20) * 10, note: '有効期限切れ' });
    }
  });
  if (m.status === '退会' && m.statusChangedAt) {
    drafts.push({ at: m.statusChangedAt, kind: '失効', delta: -Math.max(10, Math.round(m.totalAmount * 0.003)), note: '退会に伴う失効' });
  }
  drafts.sort((a, b) => dayjs(b.at).valueOf() - dayjs(a.at).valueOf());

  // 新しい順にさかのぼって残高を決める（付与で残高が負になるものは載せない）
  const entries: PointEntry[] = [];
  let cur = m.points;
  drafts.forEach((d) => {
    if (d.delta > 0 && d.delta > cur) return;
    entries.push({ ...d, balance: cur });
    cur -= d.delta;
  });
  if (cur > 0) {
    // 購入がなければ入会特典（本会員になった時点）。購入があれば表示範囲より前からの繰越として、最も古い履歴の直前に置く
    const welcome = entries.length === 0;
    const oldest = welcome ? Infinity : dayjs(entries[entries.length - 1].at).subtract(1, 'day').startOf('day').valueOf();
    const base = dayjs(m.activatedAt ?? m.registeredAt).valueOf();
    const at = welcome ? base : Math.max(dayjs(m.registeredAt).valueOf(), oldest);
    entries.push({
      at: dayjs(at).toISOString(),
      kind: '付与',
      delta: cur,
      balance: cur,
      note: welcome && cur === 100 ? '入会特典ポイント' : 'これより前の履歴からの繰越',
    });
  }
  return entries;
}

export interface Inquiry {
  at: string;
  subject: string;
  status: '対応中' | '完了';
  assignee: string;
}

const INQUIRY_SUBJECTS = [
  '配送日時を変更したい',
  '届いた商品のサイズを交換したい',
  'ポイントの有効期限について',
  '領収書を発行してほしい',
  'ログインできない',
  'メルマガの配信を停止したい',
  '注文をキャンセルしたい',
  '商品の在庫について',
];

export function memberInquiries(m: Member): Inquiry[] {
  const rnd = createRandom(m.seed + 13);
  const from = dayjs(m.registeredAt);
  const to = m.statusChangedAt ? dayjs(m.statusChangedAt) : NOW.subtract(1, 'hour');
  const list = Array.from({ length: m.inquiryCount }, () => ({
    at: iso(between(rnd, from, to)),
    subject: rnd.pick(INQUIRY_SUBJECTS),
    assignee: m.assignee || rnd.pick(STAFF),
  })).sort((a, b) => dayjs(b.at).valueOf() - dayjs(a.at).valueOf());
  return list.map((x, k) => ({ ...x, status: k === 0 && m.hasOpenInquiry ? '対応中' : '完了' }));
}

export interface HistoryEvent {
  at: string;
  text: string;
  actor: string;
  color: 'blue' | 'green' | 'gray' | 'red' | 'orange' | 'purple';
}

/** 会員の履歴（新しい順） */
export function memberHistory(m: Member): HistoryEvent[] {
  const rnd = createRandom(m.seed + 29);
  const ev: HistoryEvent[] = [];
  const registrant = m.route === '店舗' ? m.assignee || rnd.pick(STAFF) : '会員本人';
  ev.push({ at: m.registeredAt, text: `仮会員として登録（登録経路: ${m.route}）`, actor: registrant, color: 'gray' });
  if (m.activatedAt) ev.push({ at: m.activatedAt, text: 'メール認証が完了し本会員に変更', actor: 'システム', color: 'green' });
  // ランク変更: 初回〜最終購入の間で、到達した順に
  if (m.firstPurchaseAt && m.lastPurchaseAt) {
    const reached = RANK_THRESHOLDS.filter(([, th]) => m.totalAmount >= th);
    const a = dayjs(m.firstPurchaseAt);
    const b = dayjs(m.lastPurchaseAt);
    reached.forEach(([rank, th], k) => {
      const t = a.valueOf() + ((b.valueOf() - a.valueOf()) * Math.min(0.98, th / m.totalAmount + k * 0.01));
      ev.push({ at: dayjs(t).toISOString(), text: `会員ランクを「${rank}」に変更`, actor: 'システム', color: 'purple' });
    });
  }
  if (!m.newsletter && m.status !== '退会') {
    ev.push({ at: iso(between(rnd, dayjs(m.registeredAt), dayjs(m.updatedAt))), text: 'メルマガの配信を停止', actor: '会員本人', color: 'gray' });
  }
  ev.push({ at: m.updatedAt, text: '会員情報（連絡先）を変更', actor: m.updatedBy, color: 'blue' });
  if (m.statusChangedAt) {
    const text =
      m.status === '退会' ? '退会（会員本人の申請）' : m.status === '休会' ? '休会に変更（会員本人の申請）' : 'ブラックリストに登録（未払いが続いたため）';
    const color = m.status === 'ブラックリスト' ? 'red' : m.status === '休会' ? 'orange' : 'gray';
    ev.push({ at: m.statusChangedAt, text, actor: m.status === 'ブラックリスト' ? m.assignee || STAFF[0] : '会員本人', color });
  }
  return ev.sort((x, y) => dayjs(y.at).valueOf() - dayjs(x.at).valueOf());
}
