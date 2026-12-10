import type { Key, ReactNode } from 'react';
import type { MenuProps } from 'antd';
import type { ProColumns } from '@ant-design/pro-components';

/** 絞り込み条件の入力欄の種類 */
export type FilterType =
  | 'text'
  | 'select'
  | 'multiSelect'
  | 'date'
  | 'dateRange'
  | 'numberRange'
  | 'radio'
  | 'checkboxGroup';

export type OptionValue = string | number | boolean;

export interface FilterOption {
  label: string;
  value: OptionValue;
}

/** 絞り込み条件 1件の定義 */
export interface FilterDef {
  /** 一意のキー。`keyword` は全文キーワード検索として扱う（createMockServer の searchFields に当たる） */
  key: string;
  label: string;
  /** 開いた状態での見出し（グループ名）。表示順は最初に出現した順 */
  group: string;
  type: FilterType;
  /** select / multiSelect / radio / checkboxGroup の選択肢 */
  options?: FilterOption[];
  /** numberRange の単位（例: 円、個、%） */
  unit?: string;
  placeholder?: string;
  /** 1行にたたんだ状態にも出す（7件まで）。数値にするとその状態での並び順になる */
  quick?: boolean | number;
  /** 標準の状態で常に表示する（画面ごとに30件前後）。1件も指定がなければ先頭から30件。利用者は画面上で選び直せる */
  pinned?: boolean;
  /** 入力欄の中に出す短いラベル（全角6文字まで）。label が長いときだけ指定する */
  shortLabel?: string;
  /** 標準の状態で2列分の幅を取る（キーワードなど） */
  wide?: boolean;
}

/**
 * 1つの条件の値（すべて JSON にできる形）。
 * - text: string
 * - select / radio: string | number | boolean
 * - multiSelect / checkboxGroup: (string | number | boolean)[]
 * - date: 'YYYY-MM-DD'
 * - dateRange: ['YYYY-MM-DD' | null, 'YYYY-MM-DD' | null]
 * - numberRange: [number | null, number | null]
 */
export type FilterValue =
  | string
  | number
  | boolean
  | OptionValue[]
  | [string | null, string | null]
  | [number | null, number | null];

/** 条件キー → 値。未入力のキーは持たない */
export type FilterValues = Record<string, FilterValue>;

/** 保存した条件（ビュー） */
export interface SavedView {
  key: string;
  label: string;
  filters: FilterValues;
}

export type SortOrder = 'ascend' | 'descend';

export interface QueryParams {
  /** 1 始まり */
  page: number;
  pageSize: number;
  sort?: { field: string; order: SortOrder };
  filters: FilterValues;
}

export interface QueryResult<T> {
  rows: T[];
  total: number;
}

export interface PeekTab {
  key: string;
  label: ReactNode;
  children: ReactNode;
}

export interface PeekStat {
  title: string;
  value: string | number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  /** 小数の桁数（数値のとき） */
  precision?: number;
}

/** サイドピーク（と全画面詳細）の中身の定義 */
export interface PeekConfig<T> {
  /** 名前（Heading/5） */
  title: (record: T) => ReactNode;
  /** キー（商品コードなど。#8C8C8C で名前の前に出す） */
  subtitle?: (record: T) => ReactNode;
  /** ステータスの Tag */
  status?: (record: T) => ReactNode;
  /** 概要の数値 3〜4個 */
  stats?: (record: T) => PeekStat[];
  tabs: (record: T) => PeekTab[];
  /** 「編集」で切り替えるフォーム。未指定なら「編集」ボタンを出さない */
  editForm?: (record: T) => ReactNode;
  /** 「保存」を押したとき。未指定なら成功メッセージだけ出す */
  onSave?: (record: T) => void | Promise<void>;
  /** 「…」メニューの項目。未指定なら 複製 / 履歴を表示 / 削除 */
  moreActions?: (record: T) => MenuProps['items'];
}

export interface BatchActionContext<T> {
  selectedRowKeys: Key[];
  selectedRows: T[];
  /** 選択を解除する */
  clear: () => void;
}

export interface BreadcrumbEntry {
  title: string;
  /** 指定するとリンクになる */
  path?: string;
}

export interface ListPageProps<T extends object> {
  title: string;
  breadcrumb: BreadcrumbEntry[];
  /** ページ右上の操作（主ボタン1つ＋補助ボタン） */
  headerActions?: ReactNode;
  /** 保存した条件（先頭が初期表示）。未指定なら「すべて」だけ */
  savedViews?: SavedView[];
  filters: FilterDef[];
  /** 各列に dataIndex（文字列）と width を必ず付ける。操作列は自動で付く */
  columns: ProColumns<T>[];
  rowKey: keyof T & string;
  query: (params: QueryParams) => Promise<QueryResult<T>>;
  /** 1件取得。?peek= の復元（現在ページにないとき）と全画面詳細に使う */
  getOne?: (key: string) => Promise<T | undefined>;
  /** 行を選んだときにツールバーに出す一括操作 */
  batchActions?: ReactNode | ((ctx: BatchActionContext<T>) => ReactNode);
  peek: PeekConfig<T>;
  /** 列の設定・保存した条件の保存先キー（画面ごとに一意） */
  storageKey: string;
  /** 操作列の「…」メニュー。false で操作列を付けない */
  rowActions?: false | { moreItems?: (record: T) => MenuProps['items'] };
}
