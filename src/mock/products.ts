/**
 * 商品一覧の擬似データ（12,480件、seed 101 で毎回同じ）。
 * ブランド・仕入先・担当者はすべて架空。
 */
import dayjs from 'dayjs';
import { code, createRandom, dateBetween, type Random } from './random';

/* ------------------------------------------------------------------ */
/* 選択肢                                                               */
/* ------------------------------------------------------------------ */

export const PRODUCT_STATUSES = ['公開中', '非公開', '下書き', '販売終了'] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const STOCK_STATUSES = ['在庫あり', '残りわずか', '在庫切れ'] as const;
export type StockStatus = (typeof STOCK_STATUSES)[number];

export const TAX_CLASSES = ['標準税率 10%', '軽減税率 8%'] as const;
export const SHIPPING_CLASSES = ['送料無料', '通常送料', '大型送料', 'クール便送料'] as const;
export const SIZE_CLASSES = ['60サイズ', '80サイズ', '100サイズ', '120サイズ', '140サイズ', '160サイズ'] as const;
export const DELIVERY_METHODS = ['宅配便', 'メール便', 'クール便', '大型配送', '店舗受取'] as const;
export const LEAD_TIMES = ['即日発送', '1〜2営業日', '3〜5営業日', '1〜2週間'] as const;
export const SALES_CHANNELS = ['自社EC', 'ECモール', '実店舗', '卸販売', 'SNSショップ'] as const;
export const WAREHOUSES = ['東日本倉庫', '関東第2倉庫', '西日本倉庫', '九州倉庫'] as const;
export const PRODUCT_TAGS = ['新商品', '人気', '限定', 'ギフト', 'セール', '再入荷', '国産', 'まとめ買い', 'Web限定', 'アウトレット'] as const;
export const POINT_RATES = [1, 2, 3, 5, 10] as const;
export const STAFF = ['山田 太郎', '佐藤 花子', '鈴木 健太', '高橋 美咲', '田中 翔太', '伊藤 葵', '渡辺 直樹', '小林 結衣'] as const;

interface CategoryDef {
  l1: string;
  /** 一覧の画像の代わりに描く色 */
  color: string;
  brands: [name: string, prefix: string][];
  suppliers: string[];
  colors: string[];
  /** サイズの系統（1商品はどれか1系統から選ぶ。各系統 3件以上） */
  sizes: string[][];
  /** 重量の範囲 g */
  weight: [number, number];
  l2: Record<string, { features: string[]; nouns: string[]; price: [number, number] }>;
}

export const CATEGORY_DEFS: CategoryDef[] = [
  {
    l1: '家電',
    color: '#1677ff',
    brands: [['ルミナ', 'LMN'], ['アークテック', 'ARK'], ['ノルディ', 'NRD'], ['ヴォルテ', 'VLT'], ['ソラリス', 'SLR']],
    suppliers: ['株式会社かがやきプロダクツ', 'ひかりトレーディング株式会社', 'はやて貿易株式会社', '株式会社まるいち商事'],
    colors: ['ホワイト', 'ブラック', 'グレー', 'ベージュ', 'ネイビー'],
    sizes: [['標準', 'コンパクト', 'ワイド']],
    weight: [400, 18000],
    l2: {
      生活家電: { features: ['コードレス', '軽量', '静音', 'パワフル', 'スリム'], nouns: ['スティッククリーナー', '布団乾燥機', 'スチーム加湿器', 'セラミックヒーター', 'サーキュレーター', '衣類スチーマー'], price: [3980, 59800] },
      キッチン家電: { features: ['多機能', 'ステンレス', 'コンパクト', '温度調節付き', '大容量'], nouns: ['電気ケトル', 'ホットプレート', 'トースター', 'ハンドブレンダー', '電気圧力鍋', 'コーヒーメーカー'], price: [2980, 39800] },
      理美容家電: { features: ['速乾', 'マイナスイオン', '防水', '充電式', '軽量'], nouns: ['ヘアドライヤー', 'ストレートアイロン', '電動シェーバー', '音波歯ブラシ', 'フェイススチーマー'], price: [1980, 29800] },
      オーディオ: { features: ['ワイヤレス', 'ノイズキャンセリング', '高音質', '防滴', 'ポータブル'], nouns: ['イヤホン', 'ヘッドホン', 'スピーカー', 'サウンドバー', 'ネックスピーカー'], price: [2480, 198000] },
    },
  },
  {
    l1: 'キッチン',
    color: '#fa8c16',
    brands: [['クックリエ', 'CKL'], ['ハナモリ', 'HNM'], ['ステラキッチン', 'STK'], ['ツムギ工房', 'TMG'], ['オーブル', 'OBL']],
    suppliers: ['株式会社あおば物産', '株式会社こだま商会', '株式会社つきみ商事', '株式会社そよかぜ商店'],
    colors: ['ホワイト', 'ブラック', 'シルバー', 'レッド', 'グリーン'],
    sizes: [['S', 'M', 'L'], ['20cm', '24cm', '28cm']],
    weight: [80, 3500],
    l2: {
      調理器具: { features: ['IH対応', '軽量', '焦げつきにくい', '鉄製', 'ステンレス'], nouns: ['フライパン', '両手鍋', '卵焼き器', 'ミルクパン', 'グリルパン'], price: [980, 12800] },
      食器: { features: ['美濃焼', '北欧風', '電子レンジ対応', '木製', '耐熱ガラス'], nouns: ['プレート', 'ボウル', 'マグカップ', '飯碗', 'グラス'], price: [380, 6800] },
      保存容器: { features: ['密閉', '電子レンジ対応', 'スタッキング', 'ガラス製', '真空'], nouns: ['保存容器', 'キャニスター', '弁当箱', 'フードコンテナ'], price: [480, 5980] },
      カトラリー: { features: ['ステンレス', '木製', '食洗機対応', 'ゴールド', 'マット仕上げ'], nouns: ['スプーン', 'フォーク', 'カトラリー5点セット', '箸', 'バターナイフ'], price: [300, 8800] },
    },
  },
  {
    l1: 'インテリア',
    color: '#13c2c2',
    brands: [['モクリ', 'MKR'], ['ルフラン', 'LFR'], ['ヒュッテ', 'HYT'], ['シズク', 'SZK'], ['アトリエノア', 'ATN']],
    suppliers: ['株式会社くすのき家具', '株式会社しらかば商会', 'つばさ通商株式会社', '株式会社ほしぞら物産'],
    colors: ['ナチュラル', 'ウォルナット', 'ホワイト', 'ブラック', 'グレージュ'],
    sizes: [['S', 'M', 'L'], ['幅60cm', '幅90cm', '幅120cm']],
    weight: [200, 32000],
    l2: {
      照明: { features: ['LED', '調光式', 'ガラスシェード', '北欧風', 'リモコン付き'], nouns: ['ペンダントライト', 'フロアランプ', 'テーブルランプ', 'シーリングライト'], price: [2980, 49800] },
      収納家具: { features: ['天然木', '組立簡単', 'スリム', 'キャスター付き', '引き出し付き'], nouns: ['オープンラック', 'チェスト', 'シェルフ', 'テレビボード', 'ワゴン'], price: [4980, 128000] },
      ファブリック: { features: ['綿100%', '洗える', '遮光', 'リネン混', '防炎'], nouns: ['クッションカバー', 'ラグマット', 'カーテン', 'ブランケット', 'ソファカバー'], price: [980, 29800] },
      インテリア雑貨: { features: ['陶器', 'ガラス', 'アンティーク調', 'ミニマル', '真鍮'], nouns: ['フラワーベース', 'ウォールミラー', '壁掛け時計', 'フォトフレーム', 'ルームフレグランス'], price: [780, 19800] },
    },
  },
  {
    l1: '食品',
    color: '#52c41a',
    brands: [['やまさと農園', 'YMS'], ['菓匠みのり', 'MNR'], ['森のめぐみ', 'MRM'], ['潮風フーズ', 'SKF'], ['ことり珈琲', 'KTR']],
    suppliers: ['株式会社みのり食品', '株式会社あさひな産業', '株式会社ふたば流通', 'やまびこ物流株式会社'],
    colors: ['-'],
    sizes: [['100g', '200g', '300g', '500g', '1kg', '2kg'], ['3個入', '6個入', '12個入', '18個入', '24個入', '36個入']],
    weight: [100, 5000],
    l2: {
      お菓子: { features: ['手焼き', '国産小麦の', '素材を活かした', '季節限定', '詰め合わせ'], nouns: ['バタークッキー', 'どら焼き', 'フィナンシェ', 'おかき', '焼きドーナツ'], price: [480, 5400] },
      飲料: { features: ['有機', '水出し', '深煎り', '国産', '無添加'], nouns: ['ドリップコーヒー', '緑茶ティーバッグ', 'ほうじ茶', '果汁100%ジュース', '炭酸水'], price: [380, 6480] },
      調味料: { features: ['天然醸造', '無添加', '国産', '減塩', '料亭の'], nouns: ['醤油', '味噌', 'だしパック', 'ポン酢', 'ごま油'], price: [380, 4800] },
      産地直送: { features: ['朝採れ', '訳あり', '特選', '産地直送', '冷凍'], nouns: ['りんご', '新米', 'みかん', '干物セット', '和牛切り落とし'], price: [1980, 19800] },
    },
  },
  {
    l1: '美容',
    color: '#eb2f96',
    brands: [['エフォール', 'EFL'], ['ミュゼリア', 'MZR'], ['ナチュリエ', 'NTR'], ['ルシェル', 'RSL'], ['ハルノ', 'HRN']],
    suppliers: ['株式会社せせらぎ化粧品', '株式会社はなみずき', 'ひかりトレーディング株式会社', '株式会社かざぐるま'],
    colors: ['-', 'ナチュラル', 'ローズ', 'コーラル'],
    sizes: [['30mL', '50mL', '120mL', '200mL'], ['本体', '詰替用', 'お得用']],
    weight: [50, 900],
    l2: {
      スキンケア: { features: ['高保湿', '敏感肌用', '無香料', 'オールインワン', '薬用'], nouns: ['化粧水', '美容液', '乳液', 'クレンジングジェル', 'フェイスマスク'], price: [880, 14800] },
      ヘアケア: { features: ['ノンシリコン', 'ダメージ補修', 'ボタニカル', 'さらさら', '頭皮ケア'], nouns: ['シャンプー', 'トリートメント', 'ヘアオイル', 'ヘアミスト'], price: [780, 6800] },
      メイク: { features: ['崩れにくい', 'ツヤ感', '敏感肌用', 'ウォータープルーフ', 'マット'], nouns: ['リップスティック', 'アイシャドウ', 'ファンデーション', 'マスカラ', 'チーク'], price: [980, 7800] },
      ボディケア: { features: ['しっとり', '香り付き', '無添加', '保湿', '天然由来'], nouns: ['ボディソープ', 'ハンドクリーム', 'ボディミルク', '入浴剤', 'ボディスクラブ'], price: [480, 5800] },
    },
  },
  {
    l1: 'ファッション',
    color: '#722ed1',
    brands: [['ノアール', 'NOR'], ['アンヴェール', 'ANV'], ['クロスフィールド', 'CRF'], ['ミモザ', 'MMZ'], ['リネンハウス', 'LNH']],
    suppliers: ['株式会社いろは製作所', '有限会社こまち工房', '株式会社ゆうなぎ通商', '株式会社みなと商事'],
    colors: ['ブラック', 'キャメル', 'ネイビー', 'アイボリー', 'カーキ'],
    sizes: [['S', 'M', 'L', 'XL']],
    weight: [60, 1500],
    l2: {
      バッグ: { features: ['本革', '撥水', 'A4対応', '軽量', '2WAY'], nouns: ['トートバッグ', 'リュック', 'ショルダーバッグ', 'ボストンバッグ'], price: [2980, 59800] },
      '財布・小物': { features: ['本革', 'コンパクト', 'スキミング防止', '手縫い', '型押し'], nouns: ['二つ折り財布', '長財布', 'キーケース', 'カードケース', '名刺入れ'], price: [1980, 39800] },
      アクセサリー: { features: ['シルバー925', '金属アレルギー対応', '天然石', 'パール調', 'ゴールド'], nouns: ['ネックレス', 'ピアス', 'ブレスレット', 'リング', 'ヘアクリップ'], price: [980, 29800] },
      ルームウェア: { features: ['綿100%', 'ガーゼ', 'もこもこ', '接触冷感', 'リネン'], nouns: ['パジャマ上下セット', 'ルームパンツ', 'ワンピース', 'カーディガン'], price: [1980, 12800] },
    },
  },
  {
    l1: 'スポーツ',
    color: '#2f54eb',
    brands: [['ブリーズアクティブ', 'BRZ'], ['ピークライン', 'PKL'], ['トレイルワークス', 'TRW'], ['アスリオ', 'ASL'], ['ヨガリス', 'YGL']],
    suppliers: ['株式会社ゆうなぎ通商', 'はやて貿易株式会社', '株式会社あおば物産', '株式会社かざぐるま'],
    colors: ['ブラック', 'ネイビー', 'オリーブ', 'レッド', 'ライトグレー'],
    sizes: [['S', 'M', 'L', 'XL'], ['23cm', '24cm', '25cm', '26cm', '27cm']],
    weight: [100, 12000],
    l2: {
      アウトドア: { features: ['軽量', '撥水', 'コンパクト収納', 'アルミ製', '2〜3人用'], nouns: ['キャンプチェア', 'テント', 'クッカーセット', 'LEDランタン', 'シュラフ'], price: [1980, 79800] },
      フィットネス: { features: ['折りたたみ', '静音', '可変式', '滑り止め付き', '家庭用'], nouns: ['ダンベル', 'トレーニングチューブ', 'フィットネスバイク', '腹筋ローラー', 'バランスボール'], price: [980, 89800] },
      ヨガ: { features: ['厚さ6mm', '天然ゴム', '速乾', '抗菌', '吸汗'], nouns: ['ヨガマット', 'ヨガブロック', 'ヨガウェア', 'ストレッチポール'], price: [980, 14800] },
      ランニング: { features: ['クッション性', '反射材付き', '軽量', '吸汗速乾', '防風'], nouns: ['ランニングシューズ', 'ランニングキャップ', 'ウエストポーチ', 'ランニングタイツ'], price: [1480, 24800] },
    },
  },
  {
    l1: '文具',
    color: '#faad14',
    brands: [['カキモノ', 'KKM'], ['ノートリエ', 'NTL'], ['デスクラボ', 'DSL'], ['ふみの', 'FMN'], ['インクウェル', 'IKW']],
    suppliers: ['株式会社もえぎ文具', '株式会社さくら産業', '株式会社まるいち商事', '株式会社こだま商会', 'つばさ通商株式会社'],
    colors: ['ブラック', 'ネイビー', 'ボルドー', 'ミント', 'クリア'],
    sizes: [['A5', 'B5', 'A4'], ['0.38mm', '0.5mm', '0.7mm']],
    weight: [10, 2500],
    l2: {
      'ノート・手帳': { features: ['方眼', '2027年版', '糸かがり', '無地', 'ドット罫'], nouns: ['ノート', '手帳', 'リングノート', 'ルーズリーフ'], price: [300, 4800] },
      筆記具: { features: ['なめらか', '真鍮製', '3色', 'ゲルインク', '消せる'], nouns: ['ボールペン', '万年筆', 'シャープペンシル', 'マーカー5色セット'], price: [300, 29800] },
      デスク用品: { features: ['アルミ製', '木製', 'マグネット式', '折りたたみ', '卓上'], nouns: ['ブックスタンド', 'ペントレー', 'デスクオーガナイザー', 'ノートPCスタンド', 'デスクマット'], price: [780, 14800] },
      レター用品: { features: ['和紙', '活版印刷', '季節の', '手漉き', '箔押し'], nouns: ['レターセット', '一筆箋', 'ポストカード5枚組', '封筒セット', 'ご祝儀袋'], price: [300, 2980] },
    },
  },
];

export const CATEGORY_L1 = CATEGORY_DEFS.map((c) => c.l1);
/** 「家電」「家電 / 生活家電」… の順 */
export const CATEGORY_OPTIONS = CATEGORY_DEFS.flatMap((c) => [c.l1, ...Object.keys(c.l2).map((l2) => `${c.l1} / ${l2}`)]);
export const BRANDS = CATEGORY_DEFS.flatMap((c) => c.brands.map(([b]) => b));
export const SUPPLIERS = [...new Set(CATEGORY_DEFS.flatMap((c) => c.suppliers))].sort((a, b) => a.localeCompare(b, 'ja'));

export function categoryColor(l1: string): string {
  return CATEGORY_DEFS.find((c) => c.l1 === l1)?.color ?? '#8c8c8c';
}

/* ------------------------------------------------------------------ */
/* 1行の型                                                              */
/* ------------------------------------------------------------------ */

export interface Product {
  productCode: string;
  name: string;
  imageCount: number;
  status: ProductStatus;
  /** 例: 家電 / 生活家電 */
  category: string;
  categoryL1: string;
  categoryL2: string;
  brand: string;
  skuCount: number;
  /** 税込 */
  salePrice: number;
  listPrice: number;
  /** 税抜 */
  costPrice: number;
  /** 税抜の販売価格に対する粗利率 %（小数1桁） */
  marginRate: number;
  /** 定価からの割引率 % */
  discountRate: number;
  stock: number;
  stockStatus: StockStatus;
  allocated: number;
  /** 有効在庫 = 在庫数 − 引当数 */
  availableStock: number;
  reserved: number;
  reorderPoint: number;
  warehouse: string;
  /** YYYY-MM-DD */
  saleStart: string;
  /** YYYY-MM-DD（無期限は null） */
  saleEnd: string | null;
  jan: string;
  modelNo: string;
  supplier: string;
  /** g */
  weight: number;
  sizeClass: string;
  shippingClass: string;
  deliveryMethods: string[];
  leadTime: string;
  directShip: boolean;
  taxClass: string;
  pointRate: number;
  reviewCount: number;
  /** レビューがないときは null */
  avgRating: number | null;
  sales30d: number;
  pageViews30d: number;
  favoriteCount: number;
  channels: string[];
  tags: string[];
  reservable: boolean;
  subscription: boolean;
  giftWrap: boolean;
  onSale: boolean;
  memo: string;
  description: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

/* ------------------------------------------------------------------ */
/* 生成                                                                 */
/* ------------------------------------------------------------------ */

const TODAY = '2026-12-10';

/** 時刻を業務時間（9〜18時台）に寄せる（乱数は使わない） */
function officeHours(d: dayjs.Dayjs): dayjs.Dayjs {
  return d.hour(9 + (d.hour() % 10));
}
/** b が a より前なら a の20分後 */
function later(a: dayjs.Dayjs, b: dayjs.Dayjs): dayjs.Dayjs {
  return b.isAfter(a) ? b : a.add(20, 'minute');
}

/** EAN-13 のチェックディジット付き JAN（49 始まり） */
function jan(rnd: Random): string {
  const body = `49${String(rnd.int(0, 9_999_999_999)).padStart(10, '0')}`;
  const sum = body.split('').reduce((s, d, i) => s + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return body + String((10 - (sum % 10)) % 10);
}

/** 小売らしい値段（1,000円以上は …980 / …800 など） */
function retailPrice(x: number): number {
  if (x < 1000) return Math.max(300, Math.round(x / 10) * 10);
  if (x < 10000) return Math.ceil(x / 100) * 100 - 20;
  return Math.min(198000, Math.ceil(x / 1000) * 1000 - 200);
}

const MEMOS = [
  '次回入荷は1月中旬予定。仕入先に確認済み。',
  '商品画像の差し替え待ち（撮影手配中）。',
  'モール側の商品ページも同時に更新すること。',
  'パッケージ変更あり。旧パッケージ在庫から先に出荷。',
  '価格改定を検討中（原価上昇のため）。',
  '問い合わせが多いのでFAQを追記予定。',
  '初回ロットは検品を全数実施。',
];

const DESC_OPENERS = [
  '毎日の暮らしにすっと馴染む、{brand}の{noun}です。',
  '{feature}仕様で使いやすさにこだわった{noun}。',
  '{brand}が細部まで見直してつくった定番の{noun}です。',
  '贈り物にも選ばれている、{brand}の人気{noun}。',
];
const DESC_MIDDLES = [
  'シンプルなデザインなので、どんな空間やスタイルにも合わせやすく仕上げました。',
  '素材と仕上げを一つずつ見直し、長く使える品質を目指しています。',
  '初めての方でも扱いやすいよう、必要な機能だけを厳選しました。',
  'お手入れが簡単で、忙しい日でも気軽にお使いいただけます。',
];
const DESC_CLOSERS = [
  'ギフト包装にも対応しています。',
  'カラー・サイズ違いもご用意しています。',
  '※画像はイメージです。実際の色味と異なる場合があります。',
  '',
];

export function generateProducts(count = 12480): Product[] {
  const rnd = createRandom(101);
  const out: Product[] = [];
  for (let i = 0; i < count; i++) {
    const cat = rnd.weighted(CATEGORY_DEFS, [16, 14, 12, 14, 13, 12, 10, 9]);
    const l2Name = rnd.pick(Object.keys(cat.l2));
    const l2 = cat.l2[l2Name];
    const [brand, prefix] = rnd.pick(cat.brands);
    const feature = rnd.pick(l2.features);
    const noun = rnd.pick(l2.nouns);
    const variant = rnd.weighted(['', ' 2026年モデル', ' 限定カラー', ' お得な2個セット', ' ギフトボックス入り', ' プロ仕様'], [12, 2, 1, 1, 1, 1]);
    const name = `${brand} ${feature}${noun}${variant}`;
    const isFood = cat.l1 === '食品';

    const status = rnd.weighted(PRODUCT_STATUSES, [72, 10, 7, 11]);
    const createdAt = officeHours(dayjs(dateBetween(rnd, '2022-04-01', '2026-11-30'))).toISOString();
    const updatedAt = dayjs(createdAt).add(Math.max(1, Math.floor(dayjs(TODAY).diff(createdAt, 'day') * rnd.next() ** 0.6)), 'day')
      .hour(rnd.int(9, 17))
      .minute(rnd.int(0, 59))
      .toISOString();

    // 価格
    const [pmin, pmax] = l2.price;
    const listPrice = retailPrice(pmin + (pmax - pmin) * rnd.next() ** 2.2);
    const onSale = status === '公開中' && rnd.bool(0.16);
    const discounted = (listPrice * rnd.int(70, 92)) / 100;
    const salePrice = !onSale
      ? listPrice
      : retailPrice(discounted) < listPrice
        ? retailPrice(discounted)
        : Math.max(300, Math.round(discounted / 10) * 10);
    const taxRate = isFood ? 0.08 : 0.1;
    const exTax = salePrice / (1 + taxRate);
    const costPrice = Math.round(exTax * (rnd.int(35, 72) / 100));
    const marginRate = Math.round(((exTax - costPrice) / exTax) * 1000) / 10;
    const discountRate = listPrice > salePrice ? Math.round(((listPrice - salePrice) / listPrice) * 100) : 0;

    // 在庫
    const reorderPoint = rnd.int(5, 30);
    const stockKind =
      status === '販売終了'
        ? rnd.weighted(STOCK_STATUSES, [1, 2, 7])
        : status === '下書き'
          ? rnd.weighted(STOCK_STATUSES, [3, 1, 6])
          : rnd.weighted(STOCK_STATUSES, [81, 12, 7]);
    const stock =
      stockKind === '在庫切れ'
        ? 0
        : stockKind === '残りわずか'
          ? rnd.int(1, reorderPoint)
          : reorderPoint + 1 + Math.floor(rnd.next() ** 2 * 1200);
    const allocated = stock === 0 ? 0 : Math.min(stock, Math.floor(rnd.next() ** 2 * Math.min(stock, 60)));
    const reservable = !isFood && rnd.bool(0.18);
    const reserved = reservable && status === '公開中' ? rnd.int(0, 80) : 0;

    // 販売期間
    const saleStart = dayjs(createdAt).add(rnd.int(0, 21), 'day').format('YYYY-MM-DD');
    const saleEnd =
      status === '販売終了'
        ? dayjs(Math.min(dayjs(saleStart).add(rnd.int(60, 900), 'day').valueOf(), dayjs(TODAY).subtract(1, 'day').valueOf())).format('YYYY-MM-DD')
        : rnd.bool(0.12)
          ? dayjs(TODAY).add(rnd.int(5, 200), 'day').format('YYYY-MM-DD')
          : null;

    // 配送
    const [wmin, wmax] = cat.weight;
    const weight = Math.round((wmin + (wmax - wmin) * rnd.next() ** 2.5) / 10) * 10;
    const sizeClass = SIZE_CLASSES[Math.min(5, weight < 1000 ? 0 : weight < 2000 ? 1 : weight < 5000 ? 2 : weight < 10000 ? 3 : weight < 15000 ? 4 : 5)];
    const cool = isFood && (l2Name === '産地直送' ? rnd.bool(0.6) : rnd.bool(0.05));
    const large = weight >= 15000;
    const shippingClass = cool ? 'クール便送料' : large ? '大型送料' : salePrice >= 5000 || rnd.bool(0.15) ? '送料無料' : '通常送料';
    const deliveryMethods = [
      ...(large ? ['大型配送'] : ['宅配便']),
      ...(weight < 400 && rnd.bool(0.7) ? ['メール便'] : []),
      ...(cool ? ['クール便'] : []),
      ...(rnd.bool(0.2) ? ['店舗受取'] : []),
    ];
    const directShip = large || rnd.bool(0.08);
    const leadTime = directShip ? rnd.pick(['3〜5営業日', '1〜2週間']) : rnd.weighted(LEAD_TIMES, [5, 8, 2, 0]);

    // 評価・実績
    const selling = status === '公開中' || status === '販売終了';
    const reviewCount = selling ? Math.floor(rnd.next() ** 6 * 1800) : 0;
    const avgRating = reviewCount > 0 ? Math.round((Math.min(5, 2.6 + rnd.next() * 1.6 + rnd.next() * 0.8)) * 10) / 10 : null;
    const sales30d = status === '公開中' ? Math.floor(rnd.next() ** 4 * 1500) : 0;
    const pageViews30d = status === '公開中' ? sales30d * rnd.int(12, 60) + rnd.int(20, 900) : rnd.int(0, 40);
    const favoriteCount = selling ? Math.floor(pageViews30d * (rnd.int(2, 20) / 1000)) : 0;

    const channels = ['自社EC', ...rnd.pickMany(SALES_CHANNELS.slice(1), rnd.int(0, 3))].sort(
      (a, b) => SALES_CHANNELS.indexOf(a as (typeof SALES_CHANNELS)[number]) - SALES_CHANNELS.indexOf(b as (typeof SALES_CHANNELS)[number]),
    );
    const tags = [
      ...(dayjs(TODAY).diff(createdAt, 'day') < 60 ? ['新商品'] : []),
      ...(onSale ? ['セール'] : []),
      ...rnd.pickMany(['人気', '限定', 'ギフト', '再入荷', '国産', 'まとめ買い', 'Web限定', 'アウトレット'], rnd.weighted([0, 1, 2], [4, 4, 2])),
    ];

    const imageCount = status === '下書き' && rnd.bool(0.4) ? 0 : rnd.bool(0.03) ? 0 : rnd.int(4, 6);
    const description = [
      rnd.pick(DESC_OPENERS).replace('{brand}', brand).replace('{noun}', noun).replace('{feature}', feature),
      rnd.pick(DESC_MIDDLES),
      rnd.pick(DESC_CLOSERS),
    ]
      .filter(Boolean)
      .join('');

    out.push({
      productCode: code('PRD-', i + 1, 6),
      name,
      imageCount,
      status,
      category: `${cat.l1} / ${l2Name}`,
      categoryL1: cat.l1,
      categoryL2: l2Name,
      brand,
      skuCount: rnd.int(3, 6),
      salePrice,
      listPrice,
      costPrice,
      marginRate,
      discountRate,
      stock,
      stockStatus: stockKind,
      allocated,
      availableStock: stock - allocated,
      reserved,
      reorderPoint,
      warehouse: rnd.weighted(WAREHOUSES, [5, 3, 3, 1]),
      saleStart,
      saleEnd,
      jan: jan(rnd),
      modelNo: `${prefix}-${rnd.int(1000, 9899)}${rnd.pick(['', '', 'W', 'B', 'S', 'N'])}`,
      supplier: rnd.pick(cat.suppliers),
      weight,
      sizeClass,
      shippingClass,
      deliveryMethods,
      leadTime,
      directShip,
      taxClass: isFood ? '軽減税率 8%' : '標準税率 10%',
      pointRate: rnd.weighted(POINT_RATES, [60, 15, 10, 10, 5]),
      reviewCount,
      avgRating,
      sales30d,
      pageViews30d,
      favoriteCount,
      channels,
      tags,
      reservable,
      subscription: (isFood || cat.l1 === '美容') && rnd.bool(0.35),
      giftWrap: rnd.bool(isFood || cat.l1 === 'ファッション' ? 0.6 : 0.3),
      onSale,
      memo: rnd.bool(0.15) ? rnd.pick(MEMOS) : '',
      description,
      createdAt,
      createdBy: rnd.pick(STAFF),
      updatedAt,
      updatedBy: rnd.pick(STAFF),
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* サイドピーク用の派生データ（商品から毎回同じ結果を作る）               */
/* ------------------------------------------------------------------ */

const seedOf = (p: Product) => 101_000_000 + Number(p.productCode.slice(4));

export interface ProductSku {
  skuCode: string;
  color: string;
  size: string;
  price: number;
  stock: number;
  allocated: number;
  stockStatus: StockStatus;
}

/** 合計 total を n 個に分ける（重み付き） */
function split(rnd: Random, total: number, n: number): number[] {
  const w = Array.from({ length: n }, () => 0.3 + rnd.next());
  const sum = w.reduce((a, b) => a + b, 0);
  const parts = w.map((x) => Math.floor((total * x) / sum));
  parts[0] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

export function productSkus(p: Product): ProductSku[] {
  const rnd = createRandom(seedOf(p));
  const def = CATEGORY_DEFS.find((c) => c.l1 === p.categoryL1) ?? CATEGORY_DEFS[0];
  const colors = rnd.pickMany(def.colors, Math.min(def.colors.length, Math.ceil(p.skuCount / 2)));
  const sizeSet = rnd.pick(def.sizes);
  const sizes = rnd
    .pickMany(sizeSet, Math.min(sizeSet.length, Math.ceil(p.skuCount / colors.length)))
    .sort((a, b) => sizeSet.indexOf(a) - sizeSet.indexOf(b));
  const combos = colors.flatMap((c) => sizes.map((s) => [c, s] as const)).slice(0, p.skuCount);
  // 容量・寸法で値段が変わるカテゴリ（衣類・家電などはサイズ違いでも同じ値段）
  const pricedBySize = ['食品', '美容', 'キッチン', 'インテリア'].includes(p.categoryL1);
  const stocks = split(rnd, p.stock, combos.length);
  // 商品の在庫数・引当数を SKU に配分する
  const allocs = stocks.map((s) => Math.min(s, Math.floor(rnd.next() * (p.allocated / combos.length) * 2)));
  const low = Math.max(1, Math.ceil(p.reorderPoint / combos.length));
  return combos.map(([color, size], i) => {
    const rank = sizes.indexOf(size);
    const price = pricedBySize && rank > 0 ? Math.round((p.salePrice * (1 + 0.25 * rank)) / 10) * 10 : p.salePrice;
    const stock = stocks[i];
    return {
      skuCode: `${p.productCode.replace('PRD-', 'SKU-')}-${String(i + 1).padStart(2, '0')}`,
      color,
      size,
      price,
      stock,
      allocated: allocs[i],
      stockStatus: stock === 0 ? '在庫切れ' : stock <= low ? '残りわずか' : '在庫あり',
    };
  });
}

export interface ProductHistoryItem {
  at: string;
  by: string;
  text: string;
  /** Timeline の色 */
  color: 'blue' | 'green' | 'red' | 'gray' | 'orange';
}

export function productHistory(p: Product): ProductHistoryItem[] {
  const rnd = createRandom(seedOf(p) + 7);
  const start = dayjs(p.createdAt);
  const end = dayjs(p.updatedAt);
  const span = Math.max(1, end.diff(start, 'minute'));
  const n = rnd.int(3, 6); // 作成・最終更新の間に入れる件数
  const middle = [
    () => ({
      text: `販売価格を ¥${(Math.round((p.salePrice * 1.08) / 10) * 10).toLocaleString('ja-JP')} から ¥${p.salePrice.toLocaleString('ja-JP')} に変更`,
      color: 'orange' as const,
    }),
    () => ({ text: `${p.warehouse}に ${rnd.int(2, 20) * 10} 個入荷（在庫数を更新）`, color: 'green' as const }),
    () => ({ text: `商品画像を ${Math.max(1, p.imageCount)} 枚登録`, color: 'blue' as const }),
    () => ({ text: '商品説明文を更新', color: 'blue' as const }),
    () => ({ text: `タグ「${p.tags[0] ?? '人気'}」を追加`, color: 'blue' as const }),
    () => ({ text: `販売チャネルに「${p.channels[p.channels.length - 1]}」を追加`, color: 'blue' as const }),
    () => ({ text: `ポイント率を ${p.pointRate}% に変更`, color: 'orange' as const }),
    () => ({ text: 'JAN コードを登録', color: 'gray' as const }),
    () => ({ text: '送料区分を見直し', color: 'gray' as const }),
  ];
  const picked = rnd.pickMany(middle, n);
  const times = Array.from({ length: n }, () => later(start, officeHours(start.add(Math.floor(rnd.next() * span), 'minute')))).sort((a, b) => a.valueOf() - b.valueOf());
  const items: ProductHistoryItem[] = [
    { at: start.toISOString(), by: p.createdBy, text: '商品を登録（下書き）', color: 'gray' },
    ...(p.status !== '下書き'
      ? [{ at: later(start, officeHours(start.add(rnd.int(30, 600), 'minute'))).toISOString(), by: p.createdBy, text: 'ステータスを「下書き」から「公開中」に変更', color: 'green' as const }]
      : []),
    ...picked.map((f, i) => ({ at: times[i].toISOString(), by: rnd.pick(STAFF), ...f() })),
    {
      at: end.toISOString(),
      by: p.updatedBy,
      text:
        p.status === '販売終了'
          ? 'ステータスを「公開中」から「販売終了」に変更'
          : p.status === '非公開'
            ? 'ステータスを「公開中」から「非公開」に変更'
            : '在庫数・引当数を更新',
      color: p.status === '販売終了' ? 'red' : 'blue',
    },
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at));
}
