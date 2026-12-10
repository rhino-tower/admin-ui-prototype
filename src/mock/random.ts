import dayjs from 'dayjs';

/**
 * 種（seed）付きの疑似乱数。同じ seed なら再読み込みしても同じデータになる。
 * 画面ごとに別の seed を使う（例: 商品 101、受注 202、会員 303）。
 */
export interface Random {
  /** 0 以上 1 未満 */
  next(): number;
  /** min 以上 max 以下の整数 */
  int(min: number, max: number): number;
  /** 配列から1つ */
  pick<V>(list: readonly V[]): V;
  /** 重み付きで1つ（weights は list と同じ長さ） */
  weighted<V>(list: readonly V[], weights: readonly number[]): V;
  /** 配列から重複なしで n 個 */
  pickMany<V>(list: readonly V[], n: number): V[];
  /** 確率 p で true */
  bool(p?: number): boolean;
}

export function createRandom(seed: number): Random {
  let s = seed >>> 0;
  const next = () => {
    // mulberry32
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min;
  return {
    next,
    int,
    pick: (list) => list[Math.floor(next() * list.length)],
    weighted: (list, weights) => {
      const total = weights.reduce((a, b) => a + b, 0);
      let r = next() * total;
      for (let i = 0; i < list.length; i++) {
        r -= weights[i];
        if (r < 0) return list[i];
      }
      return list[list.length - 1];
    },
    pickMany: (list, n) => {
      const copy = [...list];
      const out: (typeof list)[number][] = [];
      while (out.length < n && copy.length > 0) out.push(copy.splice(Math.floor(next() * copy.length), 1)[0]);
      return out;
    },
    bool: (p = 0.5) => next() < p,
  };
}

/* ------------------------------------------------------------------ */
/* 架空の日本語データ                                                   */
/* ------------------------------------------------------------------ */

const LAST_NAMES: [string, string][] = [
  ['佐藤', 'サトウ'], ['鈴木', 'スズキ'], ['高橋', 'タカハシ'], ['田中', 'タナカ'], ['伊藤', 'イトウ'],
  ['渡辺', 'ワタナベ'], ['山本', 'ヤマモト'], ['中村', 'ナカムラ'], ['小林', 'コバヤシ'], ['加藤', 'カトウ'],
  ['吉田', 'ヨシダ'], ['山田', 'ヤマダ'], ['佐々木', 'ササキ'], ['山口', 'ヤマグチ'], ['松本', 'マツモト'],
  ['井上', 'イノウエ'], ['木村', 'キムラ'], ['林', 'ハヤシ'], ['清水', 'シミズ'], ['山崎', 'ヤマザキ'],
  ['森', 'モリ'], ['池田', 'イケダ'], ['橋本', 'ハシモト'], ['阿部', 'アベ'], ['石川', 'イシカワ'],
  ['前田', 'マエダ'], ['藤田', 'フジタ'], ['小川', 'オガワ'], ['岡田', 'オカダ'], ['村上', 'ムラカミ'],
];
const FIRST_NAMES: [string, string, 'male' | 'female'][] = [
  ['太郎', 'タロウ', 'male'], ['健太', 'ケンタ', 'male'], ['翔太', 'ショウタ', 'male'], ['大輔', 'ダイスケ', 'male'],
  ['拓也', 'タクヤ', 'male'], ['直樹', 'ナオキ', 'male'], ['悠斗', 'ユウト', 'male'], ['蓮', 'レン', 'male'],
  ['誠', 'マコト', 'male'], ['浩二', 'コウジ', 'male'], ['花子', 'ハナコ', 'female'], ['美咲', 'ミサキ', 'female'],
  ['陽子', 'ヨウコ', 'female'], ['由美', 'ユミ', 'female'], ['さくら', 'サクラ', 'female'], ['葵', 'アオイ', 'female'],
  ['結衣', 'ユイ', 'female'], ['真由美', 'マユミ', 'female'], ['恵', 'メグミ', 'female'], ['彩', 'アヤ', 'female'],
];
const ROMAJI: Record<string, string> = {
  サトウ: 'sato', スズキ: 'suzuki', タカハシ: 'takahashi', タナカ: 'tanaka', イトウ: 'ito', ワタナベ: 'watanabe',
  ヤマモト: 'yamamoto', ナカムラ: 'nakamura', コバヤシ: 'kobayashi', カトウ: 'kato', ヨシダ: 'yoshida', ヤマダ: 'yamada',
  ササキ: 'sasaki', ヤマグチ: 'yamaguchi', マツモト: 'matsumoto', イノウエ: 'inoue', キムラ: 'kimura', ハヤシ: 'hayashi',
  シミズ: 'shimizu', ヤマザキ: 'yamazaki', モリ: 'mori', イケダ: 'ikeda', ハシモト: 'hashimoto', アベ: 'abe',
  イシカワ: 'ishikawa', マエダ: 'maeda', フジタ: 'fujita', オガワ: 'ogawa', オカダ: 'okada', ムラカミ: 'murakami',
  タロウ: 'taro', ケンタ: 'kenta', ショウタ: 'shota', ダイスケ: 'daisuke', タクヤ: 'takuya', ナオキ: 'naoki',
  ユウト: 'yuto', レン: 'ren', マコト: 'makoto', コウジ: 'koji', ハナコ: 'hanako', ミサキ: 'misaki', ヨウコ: 'yoko',
  ユミ: 'yumi', サクラ: 'sakura', アオイ: 'aoi', ユイ: 'yui', マユミ: 'mayumi', メグミ: 'megumi', アヤ: 'aya',
};

export const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県',
  '埼玉県', '千葉県', '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県',
  '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県',
  '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県',
  '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
] as const;

/** 人口の多い都道府県が出やすい重み */
const PREF_WEIGHTS = PREFECTURES.map((p) =>
  ['東京都', '神奈川県', '大阪府', '愛知県', '埼玉県', '千葉県'].includes(p) ? 8 : ['福岡県', '北海道', '兵庫県', '静岡県'].includes(p) ? 4 : 1,
);

export interface PersonName {
  /** 例: 佐藤 太郎 */
  name: string;
  /** 例: サトウ タロウ */
  kana: string;
  /** 例: sato.taro */
  romaji: string;
  gender: 'male' | 'female';
}

/** 架空の氏名（漢字＋カナ） */
export function personName(rnd: Random): PersonName {
  const [ln, lk] = rnd.pick(LAST_NAMES);
  const [fn, fk, gender] = rnd.pick(FIRST_NAMES);
  return { name: `${ln} ${fn}`, kana: `${lk} ${fk}`, romaji: `${ROMAJI[lk]}.${ROMAJI[fk]}`, gender };
}

/** example.com のメールアドレス（実在しないドメイン） */
export function email(rnd: Random, person?: PersonName): string {
  const local = person ? `${person.romaji}${rnd.int(1, 999)}` : `user${rnd.int(10000, 99999)}`;
  return `${local}@example.com`;
}

/** 携帯電話番号（090/080/070-xxxx-xxxx） */
export function phone(rnd: Random): string {
  return `${rnd.pick(['090', '080', '070'])}-${String(rnd.int(0, 9999)).padStart(4, '0')}-${String(rnd.int(0, 9999)).padStart(4, '0')}`;
}

export function prefecture(rnd: Random): string {
  return rnd.weighted(PREFECTURES, PREF_WEIGHTS);
}

/** from〜to の間の日時（ISO 文字列）。分は 0〜59 で丸めない */
export function dateBetween(rnd: Random, from: string, to: string): string {
  const a = dayjs(from).valueOf();
  const b = dayjs(to).valueOf();
  return dayjs(a + Math.floor(rnd.next() * (b - a))).second(0).millisecond(0).toISOString();
}

/** 価格（step 円単位で丸める。既定 10 円） */
export function price(rnd: Random, min: number, max: number, step = 10): number {
  return Math.round(rnd.int(min, max) / step) * step;
}

/** プレフィックス付きの連番コード。例: code('P-', 12, 6) → P-000012 */
export function code(prefix: string, n: number, digits = 6): string {
  return `${prefix}${String(n).padStart(digits, '0')}`;
}

/** 架空の会社名 */
export function companyName(rnd: Random): string {
  const a = rnd.pick(['あおば', 'みなと', 'ひかり', 'さくら', 'つばさ', 'こだま', 'やまびこ', 'かがやき', 'はやて', 'そよかぜ']);
  const b = rnd.pick(['商事', '物産', 'ストア', '工房', 'フーズ', 'テック', 'サービス', 'トレーディング']);
  return `株式会社${a}${b}`;
}
