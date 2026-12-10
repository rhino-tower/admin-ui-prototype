# 画面担当エージェント向け 契約書（admin-ui-prototype）

仕様の原典: `../管理画面_画面標準_AntDesign.md`（§4 一覧、§5 サイドピーク、§6 画面ごとの内容）。
手本: **`src/pages/sample/index.tsx`**（本日の作業）。まずこれを読んで写すこと。

---

## 1. 動かし方

```bash
npm install
npm run dev      # http://localhost:5173 （strictPort。ポートが埋まっていたら起動失敗する）
npm run build    # tsc -b（型チェック）+ vite build。エラー 0 件で渡すこと
```

Node 22 / npm 10。antd 5.29 / @ant-design/pro-components 2.8 / React 18.3 / react-router-dom 6。
**依存の追加・更新はしない**（package.json は共有ファイル）。

---

## 2. ファイルの持ち分（厳守）

| 担当 | 触ってよいもの |
|---|---|
| 商品 | `src/pages/products/**`、`src/mock/products.ts` |
| 受注 | `src/pages/orders/**`、`src/mock/orders.ts` |
| 会員 | `src/pages/members/**`、`src/mock/members.ts` |

それ以外（`src/components/**`、`src/layout/**`、`src/App.tsx`、`src/main.tsx`、`src/styles.css`、`src/mock/random.ts`・`server.ts`・`index.ts`・`sample.ts`、package.json など）は**読むだけ**。
共通部品に不足があっても直さず、自分の画面の中で回避し、最後の報告に「共通側への要望」として書く。

ルートは登録済み（`src/App.tsx`）:

- `/products` と `/products/:id` → `src/pages/products/index.tsx` の **default export**（`/orders`・`/members` も同じ）
- `React.lazy` で読み込み、ErrorBoundary で囲んである（自分の画面が落ちても他は動く）
- サイドメニューの「商品一覧」「受注一覧」「会員一覧」はこのパスを指している

`index.tsx` は default export のコンポーネントを1つ出し、中で `<ListPage>` を返すだけでよい。
**一覧と全画面詳細の切り替えは ListPage が URL の `:id` を見て自動で行う**（同じ props を渡すだけ）。

画面固有の CSS が要るときは `src/pages/<画面>/` に置いて import する（なるべく使わない。antd の props で済ませる）。

---

## 3. API

すべて `src/components/ListPage`（`import { ... } from '../../components/ListPage'`）と `src/mock`（`'../../mock'`）から取れる。

### 3.1 ListPage

```ts
function ListPage<T extends object>(props: ListPageProps<T>): JSX.Element

interface ListPageProps<T extends object> {
  title: string;                         // ページタイトル（Heading/4）
  breadcrumb: BreadcrumbEntry[];         // { title: string; path?: string }[] 例: [{title:'商品'},{title:'商品一覧'}]
  headerActions?: ReactNode;             // 右上のボタン。主ボタン(type="primary")は1つ、最後に置く
  savedViews?: SavedView[];              // 保存した条件。先頭が初期表示（通常「すべて」filters:{}）
  filters: FilterDef[];                  // 絞り込み条件（約50件）
  columns: ProColumns<T>[];              // 列（約30件）。操作列は自動で付くので入れない
  rowKey: keyof T & string;              // 一意キーのフィールド名（例 'productCode'）
  query: (p: QueryParams) => Promise<QueryResult<T>>;   // サーバー側ページング。createMockServer の query をそのまま渡す
  getOne?: (key: string) => Promise<T | undefined>;     // ?peek= 復元と全画面詳細に必要。必ず渡す
  batchActions?: ReactNode | ((ctx: BatchActionContext<T>) => ReactNode); // 行選択時のツールバー（Button size="small"）
  peek: PeekConfig<T>;                   // サイドピーク／全画面詳細の中身
  storageKey: string;                    // 'products' / 'orders' / 'members'（列の設定・保存した条件の保存先）
  rowActions?: false | { moreItems?: (record: T) => MenuProps['items'] }; // 操作列の「…」の項目
}

interface SavedView { key: string; label: string; filters: FilterValues }
interface QueryParams { page: number; pageSize: number; sort?: { field: string; order: 'ascend' | 'descend' }; filters: FilterValues }
interface QueryResult<T> { rows: T[]; total: number }
interface BatchActionContext<T> { selectedRowKeys: React.Key[]; selectedRows: T[]; clear: () => void }
```

### 3.2 FilterDef と値

```ts
interface FilterDef {
  key: string;            // 'keyword' はキーワード検索（必ず1件目・quick:true）
  label: string;
  group: string;          // 開いた状態の見出し。出現順に並ぶ（仕様 §6 のグループ名をそのまま使う）
  type: 'text' | 'select' | 'multiSelect' | 'date' | 'dateRange' | 'numberRange' | 'radio' | 'checkboxGroup';
  options?: FilterOption[];   // { label: string; value: string | number | boolean }
  unit?: string;          // numberRange の単位（'円'・'個'・'%'）
  placeholder?: string;
  quick?: boolean | number; // 「1行にたたむ」状態に出す条件（7件まで）。数値にするとその状態での並び順（1〜7）になる
  pinned?: boolean;       // 標準の状態で常に表示する。キーワード＋28件＝30マスを目安にする。1件も付けなければ先頭から30件
  shortLabel?: string;    // 枠の中に出す短いラベル（全角6文字まで）。label が7文字以上のときに付ける
  wide?: boolean;         // 標準の状態で2列分の幅を取る（キーワードに付ける）
}
```

絞り込みカードは高密度表示（仕様 §4.3）。標準＝`pinned` の条件、すべて＝全条件、1行にたたむ＝`quick` の条件。
標準とすべては「グループ順 → 配列の順」に並ぶ。`radio` は単一選択、`checkboxGroup` は複数選択のプルダウンとして描く（値の形は変わらない）。
利用者が選び直した「常に表示する条件」は localStorage の `<storageKey>:pinnedFilters`、たたんだかどうかは `<storageKey>:filterMode`。

値の形（`FilterValues = Record<string, FilterValue>`、JSON にできる形）:

| type | 値 | 適用中タグの表示 |
|---|---|---|
| text | `string` | `商品名: 椅子` |
| select / radio | `string \| number \| boolean` | 選択肢の label |
| multiSelect / checkboxGroup | `(string\|number\|boolean)[]` | label を「、」でつなぐ |
| date | `'YYYY-MM-DD'` | `2026/12/01` |
| dateRange | `['YYYY-MM-DD' \| null, 'YYYY-MM-DD' \| null]` | `A 〜 B` / `A 以降` / `B 以前` |
| numberRange | `[number \| null, number \| null]` | `0 〜 10 個` / `10 個 以上` / `10 個 以下` |

- radio の「すべて」は値 `'all'`（＝条件なし）。`TRI_STATE_OPTIONS`（すべて/あり/なし = 'all'/'yes'/'no'）を使う。
- 空文字・空配列・`[null,null]`・`'all'` は「条件なし」として捨てられる。
- `savedViews[].filters` も同じ形で書く（例: `{ status: ['公開中'] }`）。

### 3.3 PeekConfig（サイドピーク・全画面詳細）

```ts
interface PeekConfig<T> {
  title: (r: T) => ReactNode;           // 名前（16px Medium）
  subtitle?: (r: T) => ReactNode;       // キー（#8C8C8C）
  status?: (r: T) => ReactNode;         // ステータス Tag（statusTag を使う）
  stats?: (r: T) => PeekStat[];         // 概要の数値 3〜4個 { title, value, prefix?, suffix?, precision? }
  tabs: (r: T) => PeekTab[];            // { key, label, children }
  editForm?: (r: T) => ReactNode;       // 「編集」で切り替えるフォーム。未指定なら編集ボタンなし
  onSave?: (r: T) => void | Promise<void>; // 未指定なら「保存しました」を出すだけ
  moreActions?: (r: T) => MenuProps['items']; // 「…」。未指定なら 複製 / 履歴を表示 / 削除
}
```

ヘッダー（∧∨・全画面・キー＋名前＋Tag・編集・…・×）、Esc で閉じる、行の入れ替え、`?peek=` の同期、
編集時の固定フッター（キャンセル／保存）は ListPage 側で処理済み。画面側は中身だけ書く。

タブの中で使う部品:

```ts
<SectionTitle extra?={ReactNode}>区画見出し</SectionTitle>
<DescList items={[{ label: '商品コード', children: r.code }, { label: '説明', children: r.memo, span: 2 }]} column?={2} />
```

関連データは `<Table size="small" pagination={false} />`（antd）、履歴は `<Timeline items=[...] />`、進み具合は `<Steps size="small" />`。
編集フォームは手本どおり `<Form layout="vertical" initialValues={...} key={rowKey}>` ＋ `<Row gutter={24}><Col span={12}>`。

### 3.4 擬似サーバー

```ts
function createMockServer<T extends object>(rows: T[], options: {
  key: keyof T & string;                       // getOne で使うキー
  searchFields: (keyof T & string)[];          // filters.keyword の部分一致対象
  filterDefs?: FilterDef[];                    // ListPage と同じ配列を渡す → type ごとの既定判定
  filterMap?: Record<string, ((row: T, value: FilterValue) => boolean) | (keyof T & string)>;
  latency?: [number, number];                  // 既定 [200, 400] ms
}): { query; getOne; all: readonly T[] }
```

既定の判定（フィールド名＝条件キー。違うときは `filterMap: { price: 'salePrice' }` のように文字列で指す）:
text=部分一致、select=一致（フィールドが配列なら含む）、multiSelect/checkboxGroup=いずれか一致、
date=同じ日、dateRange=日付の範囲（両端含む）、numberRange=数値の範囲、radio='yes'→真（true・1以上・空でない配列）/'no'→偽。
特殊な条件（「発注点割れ」など）は `filterMap` に関数で書く。並べ替えは列の `dataIndex` のフィールドで行う。

### 3.5 データ生成（`src/mock`、すべて架空・seed 固定で毎回同じ）

```ts
const rnd = createRandom(101);         // 画面ごとに seed を変える: 商品 101 / 受注 202 / 会員 303
rnd.next(); rnd.int(min, max); rnd.pick(list); rnd.weighted(list, weights); rnd.pickMany(list, n); rnd.bool(p);
personName(rnd)   // { name: '佐藤 太郎', kana: 'サトウ タロウ', romaji: 'sato.taro', gender }
email(rnd, person?)  // ...@example.com
phone(rnd)        // 090-1234-5678
prefecture(rnd)   // 人口の多い県が出やすい。PREFECTURES（47件）も export
dateBetween(rnd, '2025-01-01', '2026-12-10')  // ISO 文字列
price(rnd, 500, 50000, 10)                    // 10円単位
code('P-', 12, 6)                             // 'P-000012'
companyName(rnd)  // 株式会社◯◯商事（架空）
```

画面間で同じ会員・商品を使いたい場合も、他画面の mock ファイルは import しない（並行作業で壊れるため）。
各自で同じ seed・同じ規則で作れば十分。

### 3.6 書式・Tag ヘルパー

```ts
formatDateTime(v)  // 'YYYY/MM/DD HH:mm'
formatDate(v)      // 'YYYY/MM/DD'
formatNumber(v, fractionDigits?)  // 12,480
formatYen(v)       // ¥12,480
statusTag(colors)(value)  // <Tag color=...>。colors: Record<string, StatusColor>
toOptions(['公開中', '非公開'])   // FilterOption[]
TRI_STATE_OPTIONS
```

仕様の色名 → `StatusColor`: 緑 `green` / 灰 `default` / 青 `blue` / 赤 `red` / 橙 `orange` / 水色 `cyan` / 紫 `purple`。

---

## 4. 最小の例

```tsx
// src/pages/products/index.tsx
import { Button } from 'antd';
import type { ProColumns } from '@ant-design/pro-components';
import { ListPage, DescList, formatYen, statusTag, toOptions,
  type FilterDef, type PeekConfig, type StatusColor } from '../../components/ListPage';
import { createMockServer } from '../../mock';
import { generateProducts, type Product } from '../../mock/products';

const STATUS: Record<string, StatusColor> = { 公開中: 'green', 非公開: 'default', 下書き: 'blue', 販売終了: 'red' };

const FILTERS: FilterDef[] = [
  { key: 'keyword', label: 'キーワード', group: '基本情報', type: 'text', quick: true },
  { key: 'status', label: 'ステータス', group: '販売', type: 'multiSelect', quick: true, options: toOptions(Object.keys(STATUS)) },
  { key: 'salePrice', label: '販売価格', group: '価格', type: 'numberRange', unit: '円', quick: true },
];

const server = createMockServer<Product>(generateProducts(12480), {
  key: 'productCode', searchFields: ['productCode', 'name'], filterDefs: FILTERS,
});

const COLUMNS: ProColumns<Product>[] = [
  { title: '商品コード', dataIndex: 'productCode', width: 130, fixed: 'left', sorter: true, render: (_, r) => <a>{r.productCode}</a> },
  { title: '商品名', dataIndex: 'name', width: 240, fixed: 'left' },
  { title: 'ステータス', dataIndex: 'status', width: 100, render: (_, r) => statusTag(STATUS)(r.status) },
  { title: '販売価格（税込）', dataIndex: 'salePrice', width: 130, align: 'right', sorter: true, render: (_, r) => formatYen(r.salePrice) },
];

const PEEK: PeekConfig<Product> = {
  subtitle: (r) => r.productCode,
  title: (r) => r.name,
  status: (r) => statusTag(STATUS)(r.status),
  stats: (r) => [{ title: '販売価格', value: r.salePrice, prefix: '¥' }],
  tabs: (r) => [{ key: 'basic', label: '基本情報', children: <DescList items={[{ label: '商品名', children: r.name }]} /> }],
};

export default function ProductsPage() {
  return (
    <ListPage<Product>
      title="商品一覧"
      breadcrumb={[{ title: '商品' }, { title: '商品一覧' }]}
      headerActions={<Button type="primary">新規登録</Button>}
      savedViews={[{ key: 'all', label: 'すべて', filters: {} }, { key: 'public', label: '公開中', filters: { status: ['公開中'] } }]}
      filters={FILTERS}
      columns={COLUMNS}
      rowKey="productCode"
      query={server.query}
      getOne={server.getOne}
      peek={PEEK}
      storageKey="products"
    />
  );
}
```

---

## 5. 決まりごと

- **列**: 全列に `dataIndex`（文字列）と `width`（数値）を付ける。`scroll.x` は表示中の列幅の合計から自動計算。
  `ellipsis: true` が既定で入る（行の高さ 39px を保つため、折り返さない）。
  - 幅の目安: チェック 32（自動）/ コード・ID 120〜140 / 名前 200〜260 / Tag 90〜110 / 日付 110 / 日時 150 / 金額 110〜130 / 件数・率 80〜100 / 都道府県 100 / メール 220 / 電話 130 / 真偽 70〜80
- **左固定**: キー列（リンク色 `<a>`）と名前列に `fixed: 'left'`。**右固定**: 操作列（136px、「詳細」「編集」「…」）は自動で付く。
- **数値は右寄せ**（`align: 'right'`）。日付・コードは左寄せ。並べ替えできる列に `sorter: true`（サーバー側で並べ替える。`sorter` に関数は渡さない）。
- **日付の書式**: 日時 `YYYY/MM/DD HH:mm`、日付 `YYYY/MM/DD`（`formatDateTime` / `formatDate`）。
- **ステータスは Tag**（`statusTag`）。色は仕様 §6 のとおり。
- 列の `valueType`・`valueEnum`・`hideInSearch` などの ProTable の検索フォーム機能は使わない（`search={false}` 固定。絞り込みは FilterDef）。
- 行クリックでピークが開く。セルの中に置いたボタン・href 付きリンク・入力は自動で除外される（`a[href], button, input, label` など）。キー列の `<a>`（href なし）をクリックするとピークが開く。
- 個人情報の伏せ字（会員: `ta***@example.com`、`090-****-1234`）は画面側の render で行う。ピークの「表示」ボタンも画面側で `useState` を使って作る。
- 文言はすべて日本語。データは架空（実在の人物・会社・ブランド名は使わない）。
- UI のメッセージは `App.useApp()` の `message` / `modal` を使う（`import { message } from 'antd'` の静的関数は警告が出る）。
- 非推奨の props を使わない（antd 5.29 は console に警告を出す）: `Card bordered`→`variant`、`Modal destroyOnClose`→`destroyOnHidden`、`InputNumber addonAfter`→`suffix`、`Descriptions labelStyle`→`styles.label`、`Dropdown overlay`→`menu`、`Timeline.Item`→`items` など。

---

## 5.5 別のレコードへのリンク（RecordLink）

詳細の中から別のレコードへ飛ぶリンクは、`<a>` や `<Link>` を直接書かず `RecordLink` を使う（仕様 §5「別のレコードへのリンク」）。

```tsx
import { RecordLink } from '../../components/ListPage';

<RecordLink feature="orders" id={orderNo} />              // 別の機能 → 受注の専用タブで開く（表示はキー）
<RecordLink feature="orders">受注一覧を開く</RecordLink>   // id を省くと一覧を開く
<RecordLink feature="members" id={r.referrerId} />         // 同じ機能の中なら、いまのタブでピークを切り替える
```

- 機能は `src/components/RecordLink.tsx` の `FEATURES`（products / orders / members）。一覧画面を増やしたらここに足す。
- 同じ機能か別の機能かは、いまの URL の先頭から自動で判断する。
- 専用タブはウィンドウ名 `admin-ui:<機能>` で見分ける。名前は骨組み（AppLayout の `useFeatureTabName`）が付けるので、画面側では何もしない。
- リンク先のキーは、その機能の `getOne` で取れること。取れないとメッセージが出てピークが閉じる。

---

## 6. 既知の制約（共通部品側）

- 表に見える行数は絞り込みカードの行数による。1920×1080 の標準（30マス＝5行）で約13.7行、1行にたたむと約16.8行。1440×900 の標準（4列×8行）では約6.8行。
- ヘッダー固定は `scroll.y`（表の中だけ縦スクロール）で実現しており、ProTable の `sticky` は使っていない。絞り込みが縦に長いとき（「すべて」の状態など）はページ全体がスクロールし、表の本体は最低 240px。
- URL に同期するのは `?peek=` と `?view=` のみ。絞り込みの値は URL に入らない（保存した条件で代替）。「全画面で開く」→「一覧に戻る」では絞り込みは初期状態に戻る。
- 保存した条件・列の設定・お気に入りは localStorage（`<storageKey>:views` / `<storageKey>:columns` / `admin-ui:favorites`）。列の設定が壊れたら localStorage を消す。
- 行の高さ（密度）はツールバーで変えられる（初期値 small）。
- 一括操作・「…」の項目・保存は見た目だけ（メッセージを出すだけ）。
- console に `findDOMNode is deprecated` が出るが、antd / rc-component 内部（React 18.3 との組み合わせ）由来で、こちらのコードではない。それ以外の警告は出ていない状態で渡している。自分の画面で新しい警告を出さないこと。
- サイドメニューの ItemGroup（12件超の区切り）は、仕様の一覧で12件を超えるカテゴリがないため使っていない。
