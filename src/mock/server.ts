import dayjs from 'dayjs';
import type { FilterDef, FilterValue, OptionValue, QueryParams, QueryResult } from '../components/ListPage/types';
import { isEmptyFilterValue } from '../components/ListPage/helpers';

/** 1つの条件の判定。true なら残す */
export type FilterPredicate<T> = (row: T, value: FilterValue) => boolean;

export interface MockServerOptions<T> {
  /** 行のキー（getOne で使う） */
  key: keyof T & string;
  /** キーワード検索（条件キー `keyword`）で部分一致を見るフィールド */
  searchFields: (keyof T & string)[];
  /** 条件の定義。type ごとの既定の判定に使う（ListPage に渡すのと同じ配列でよい） */
  filterDefs?: FilterDef[];
  /**
   * 条件キーごとの上書き。
   * - 文字列: 判定に使うフィールド名（既定は条件キーと同名のフィールド）
   * - 関数: 独自の判定
   */
  filterMap?: Record<string, FilterPredicate<T> | (keyof T & string)>;
  /** 擬似的な待ち時間 [最小, 最大] ms。既定 [200, 400] */
  latency?: [number, number];
}

export interface MockServer<T> {
  query: (params: QueryParams) => Promise<QueryResult<T>>;
  getOne: (key: string) => Promise<T | undefined>;
  /** 全件（集計やタブの中の関連データ作りに使う。一覧の表には渡さないこと） */
  all: readonly T[];
}

const field = (row: object, name: string): unknown => (row as Record<string, unknown>)[name];

const truthy = (v: unknown) => (Array.isArray(v) ? v.length > 0 : typeof v === 'number' ? v > 0 : Boolean(v));

const day = (v: unknown) => (v == null || v === '' ? null : dayjs(v as string).format('YYYY-MM-DD'));

/** FilterDef の type に応じた既定の判定 */
function defaultPredicate<T>(def: FilterDef | undefined, fieldName: string): FilterPredicate<T> {
  return (row, value) => {
    const fv = field(row as object, fieldName);
    const type = def?.type ?? (typeof value === 'string' ? 'text' : Array.isArray(value) ? 'multiSelect' : 'select');
    switch (type) {
      case 'text':
        return String(fv ?? '').toLowerCase().includes(String(value).trim().toLowerCase());
      case 'radio':
        if (value === 'yes') return truthy(fv);
        if (value === 'no') return !truthy(fv);
        return String(fv) === String(value);
      case 'select':
        return Array.isArray(fv) ? fv.map(String).includes(String(value)) : String(fv) === String(value);
      case 'multiSelect':
      case 'checkboxGroup': {
        const wanted = (value as OptionValue[]).map(String);
        return Array.isArray(fv) ? fv.some((x) => wanted.includes(String(x))) : wanted.includes(String(fv));
      }
      case 'date':
        return day(fv) === value;
      case 'dateRange': {
        const [a, b] = value as [string | null, string | null];
        const d = day(fv);
        if (d == null) return false;
        return (!a || d >= a) && (!b || d <= b);
      }
      case 'numberRange': {
        const [a, b] = value as [number | null, number | null];
        if (typeof fv !== 'number') return false;
        return (a == null || fv >= a) && (b == null || fv <= b);
      }
      default:
        return true;
    }
  };
}

function compare(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b), 'ja');
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * メモリ上の擬似サーバー。キーワード → 条件 → 並べ替え → ページ切り出し の順に処理し、
 * 200〜400ms 後に返す（一覧に全件を渡さないこと）。
 */
export function createMockServer<T extends object>(rows: T[], options: MockServerOptions<T>): MockServer<T> {
  const { key, searchFields, filterDefs = [], filterMap = {}, latency = [200, 400] } = options;
  const defs = new Map(filterDefs.map((d) => [d.key, d]));
  const delay = () => wait(latency[0] + Math.random() * (latency[1] - latency[0]));

  const predicateFor = (filterKey: string): FilterPredicate<T> => {
    const m = filterMap[filterKey];
    if (typeof m === 'function') return m;
    return defaultPredicate<T>(defs.get(filterKey), typeof m === 'string' ? m : filterKey);
  };

  return {
    all: rows,
    async query({ page, pageSize, sort, filters }) {
      await delay();
      let result = rows;
      Object.entries(filters).forEach(([k, v]) => {
        if (isEmptyFilterValue(v)) return;
        if (k === 'keyword' && !filterMap.keyword) {
          const q = String(v).trim().toLowerCase();
          result = result.filter((r) => searchFields.some((f) => String(field(r, f) ?? '').toLowerCase().includes(q)));
          return;
        }
        const p = predicateFor(k);
        result = result.filter((r) => p(r, v));
      });
      if (sort) {
        const dir = sort.order === 'descend' ? -1 : 1;
        const empty = (v: unknown) => v == null || v === '';
        result = [...result].sort((a, b) => {
          const x = field(a, sort.field);
          const y = field(b, sort.field);
          // 空の値は昇順・降順どちらでも末尾に置く
          if (empty(x) || empty(y)) return empty(x) && empty(y) ? 0 : empty(x) ? 1 : -1;
          return dir * compare(x, y);
        });
      }
      const start = (page - 1) * pageSize;
      return { rows: result.slice(start, start + pageSize), total: result.length };
    },
    async getOne(k) {
      await delay();
      return rows.find((r) => String(field(r, key)) === k);
    },
  };
}
