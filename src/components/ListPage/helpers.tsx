import { Tag } from 'antd';
import dayjs from 'dayjs';
import type { FilterDef, FilterOption, FilterValue, FilterValues, OptionValue } from './types';

/* ------------------------------------------------------------------ */
/* 表示の書式                                                           */
/* ------------------------------------------------------------------ */

/** 日時: YYYY/MM/DD HH:mm（空なら -） */
export function formatDateTime(v: string | number | Date | null | undefined): string {
  return v == null || v === '' ? '-' : dayjs(v).format('YYYY/MM/DD HH:mm');
}

/** 日付: YYYY/MM/DD（空なら -） */
export function formatDate(v: string | number | Date | null | undefined): string {
  return v == null || v === '' ? '-' : dayjs(v).format('YYYY/MM/DD');
}

/** 数値: 3桁区切り（空なら -） */
export function formatNumber(v: number | null | undefined, fractionDigits = 0): string {
  return v == null || Number.isNaN(v)
    ? '-'
    : v.toLocaleString('ja-JP', { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits });
}

/** 金額: ¥1,234（空なら -） */
export function formatYen(v: number | null | undefined): string {
  return v == null ? '-' : `¥${formatNumber(v)}`;
}

/* ------------------------------------------------------------------ */
/* ステータス → Tag                                                     */
/* ------------------------------------------------------------------ */

/** antd Tag の色（プリセット名）。仕様書の色名との対応: 緑=green 灰=default 青=blue 赤=red 橙=orange 水色=cyan 紫=purple 金=gold */
export type StatusColor =
  | 'default'
  | 'green'
  | 'blue'
  | 'red'
  | 'orange'
  | 'cyan'
  | 'purple'
  | 'gold'
  | 'magenta'
  | 'geekblue'
  | 'lime'
  | 'volcano';

/** ステータス値 → 色 の対応から Tag を出す */
export function StatusTag({ value, colors }: { value: string | null | undefined; colors: Record<string, StatusColor> }) {
  if (value == null || value === '') return <>-</>;
  return (
    <Tag color={colors[value] ?? 'default'} style={{ marginInlineEnd: 0 }}>
      {value}
    </Tag>
  );
}

/** 列の render 用: `render: (_, r) => statusTag(STATUS_COLORS)(r.status)` */
export function statusTag(colors: Record<string, StatusColor>) {
  return (value: string | null | undefined) => <StatusTag value={value} colors={colors} />;
}

/** 文字列の配列から FilterOption[] を作る */
export function toOptions(values: readonly OptionValue[]): FilterOption[] {
  return values.map((v) => ({ label: String(v), value: v }));
}

/** Radio 用の「すべて / あり / なし」。'all' は条件なし扱い */
export const TRI_STATE_OPTIONS: FilterOption[] = [
  { label: 'すべて', value: 'all' },
  { label: 'あり', value: 'yes' },
  { label: 'なし', value: 'no' },
];

/* ------------------------------------------------------------------ */
/* 絞り込み条件の値                                                     */
/* ------------------------------------------------------------------ */

/** 値が「条件なし」かどうか */
export function isEmptyFilterValue(v: FilterValue | undefined): boolean {
  if (v == null) return true;
  if (typeof v === 'string') return v.trim() === '' || v === 'all';
  if (Array.isArray(v)) return v.length === 0 || v.every((x) => x == null || x === '');
  return false;
}

/** 空の条件を取り除く */
export function compactFilters(values: FilterValues): FilterValues {
  const out: FilterValues = {};
  Object.entries(values).forEach(([k, v]) => {
    if (!isEmptyFilterValue(v)) out[k] = v;
  });
  return out;
}

const optionLabel = (def: FilterDef, v: OptionValue) =>
  def.options?.find((o) => o.value === v)?.label ?? String(v);

/** 適用中の条件タグの文言（例: `ステータス: 公開中`、`在庫数: 0 〜 10 個`） */
export function formatFilterTag(def: FilterDef, v: FilterValue): string {
  return `${def.label}: ${formatFilterValue(def, v)}`;
}

export function formatFilterValue(def: FilterDef, v: FilterValue): string {
  const unit = def.unit ? ` ${def.unit}` : '';
  switch (def.type) {
    case 'select':
    case 'radio':
      return optionLabel(def, v as OptionValue);
    case 'multiSelect':
    case 'checkboxGroup':
      return (v as OptionValue[]).map((x) => optionLabel(def, x)).join('、');
    case 'date':
      return formatDate(v as string);
    case 'dateRange': {
      const [a, b] = v as [string | null, string | null];
      if (a && b) return `${formatDate(a)} 〜 ${formatDate(b)}`;
      return a ? `${formatDate(a)} 以降` : `${formatDate(b)} 以前`;
    }
    case 'numberRange': {
      const [a, b] = v as [number | null, number | null];
      if (a != null && b != null) return `${formatNumber(a)} 〜 ${formatNumber(b)}${unit}`;
      return a != null ? `${formatNumber(a)}${unit} 以上` : `${formatNumber(b)}${unit} 以下`;
    }
    default:
      return String(v);
  }
}

/** FilterDef[] をグループごとにまとめる（出現順） */
export function groupFilters(defs: FilterDef[]): { group: string; items: FilterDef[] }[] {
  const map = new Map<string, FilterDef[]>();
  defs.forEach((d) => {
    const list = map.get(d.group) ?? [];
    list.push(d);
    map.set(d.group, list);
  });
  return [...map.entries()].map(([group, items]) => ({ group, items }));
}

/* ------------------------------------------------------------------ */
/* localStorage                                                         */
/* ------------------------------------------------------------------ */

export function readJson<V>(key: string, fallback: V): V {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as V) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* noop */
  }
}
