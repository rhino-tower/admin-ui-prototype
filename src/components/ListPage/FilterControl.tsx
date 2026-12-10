import { Checkbox, DatePicker, Input, InputNumber, Radio, Select, Space } from 'antd';
import dayjs from 'dayjs';
import type { FilterDef, FilterValue, OptionValue } from './types';

const DATE_FMT = 'YYYY-MM-DD';
const DISPLAY_FMT = 'YYYY/MM/DD';

interface ControlProps {
  def: FilterDef;
  value: FilterValue | undefined;
  onChange: (v: FilterValue | undefined) => void;
  /** テキスト系で Enter を押したとき（検索を実行） */
  onEnter: () => void;
}

/** FilterDef の type に合わせた入力欄（値は JSON にできる形でやり取りする） */
export function FilterControl({
  def,
  value,
  onChange,
  onEnter,
  dense,
}: ControlProps & {
  /** 高密度表示（ラベル付きの枠の中に置く、枠なし・高さ24px の入力欄） */
  dense?: boolean;
}) {
  const id = `filter-${def.key}`;
  if (dense) return <DenseControl def={def} value={value} onChange={onChange} onEnter={onEnter} />;
  switch (def.type) {
    case 'text':
      return (
        <Input
          id={id}
          allowClear
          placeholder={def.placeholder ?? '入力してください'}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          onPressEnter={onEnter}
        />
      );
    case 'select':
      return (
        <Select<OptionValue>
          id={id}
          allowClear
          style={{ width: '100%' }}
          placeholder={def.placeholder ?? 'すべて'}
          options={def.options?.map((o) => ({ label: o.label, value: o.value as string | number }))}
          value={value as OptionValue | undefined}
          onChange={(v) => onChange(v ?? undefined)}
        />
      );
    case 'multiSelect':
      return (
        <Select<OptionValue[]>
          id={id}
          mode="multiple"
          allowClear
          maxTagCount="responsive"
          style={{ width: '100%' }}
          placeholder={def.placeholder ?? 'すべて'}
          options={def.options?.map((o) => ({ label: o.label, value: o.value as string | number }))}
          value={Array.isArray(value) ? (value as OptionValue[]) : []}
          onChange={(v) => onChange(v)}
        />
      );
    case 'date':
      return (
        <DatePicker
          id={id}
          style={{ width: '100%' }}
          format={DISPLAY_FMT}
          placeholder={def.placeholder ?? '日付を選択'}
          value={typeof value === 'string' && value ? dayjs(value) : null}
          onChange={(d) => onChange(d ? d.format(DATE_FMT) : undefined)}
        />
      );
    case 'dateRange': {
      const [a, b] = Array.isArray(value) ? (value as [string | null, string | null]) : [null, null];
      return (
        <DatePicker.RangePicker
          id={{ start: id }}
          style={{ width: '100%' }}
          format={DISPLAY_FMT}
          placeholder={['開始日', '終了日']}
          allowEmpty={[true, true]}
          value={[a ? dayjs(a) : null, b ? dayjs(b) : null]}
          onChange={(r) => {
            const s = r?.[0]?.format(DATE_FMT) ?? null;
            const e = r?.[1]?.format(DATE_FMT) ?? null;
            onChange(s || e ? [s, e] : undefined);
          }}
        />
      );
    }
    case 'numberRange': {
      const [a, b] = Array.isArray(value) ? (value as [number | null, number | null]) : [null, null];
      const set = (next: [number | null, number | null]) =>
        onChange(next[0] == null && next[1] == null ? undefined : next);
      return (
        <Space.Compact block>
          <InputNumber<number>
            id={id}
            style={{ width: '50%' }}
            placeholder="最小"
            value={a}
            suffix={def.unit}
            onChange={(v) => set([v ?? null, b])}
            onPressEnter={onEnter}
          />
          <Input className="range-sep" placeholder="〜" disabled tabIndex={-1} />
          <InputNumber<number>
            style={{ width: '50%' }}
            placeholder="最大"
            value={b}
            suffix={def.unit}
            onChange={(v) => set([a, v ?? null])}
            onPressEnter={onEnter}
          />
        </Space.Compact>
      );
    }
    case 'radio':
      return (
        <Radio.Group
          id={id}
          optionType="button"
          options={def.options?.map((o) => ({ label: o.label, value: o.value }))}
          value={value ?? def.options?.[0]?.value}
          onChange={(e) => onChange(e.target.value as OptionValue)}
        />
      );
    case 'checkboxGroup':
      return (
        <div className="filter-checkbox-group">
          <Checkbox.Group<OptionValue>
            options={def.options?.map((o) => ({ label: o.label, value: o.value }))}
            value={Array.isArray(value) ? (value as OptionValue[]) : []}
            onChange={(v) => onChange(v)}
          />
        </div>
      );
    default:
      return null;
  }
}

/**
 * 高密度表示の入力欄。枠とラベルは外側（.lp-fc）が持つので、ここは枠なし・small。
 * 幅を揃えるため、ラジオは単一選択、チェックボックス群は複数選択のプルダウンに置き換える。
 */
function DenseControl({ def, value, onChange, onEnter }: ControlProps) {
  const id = `filter-${def.key}`;
  const options = def.options?.map((o) => ({ label: o.label, value: o.value as string | number }));
  switch (def.type) {
    case 'text':
      return (
        <Input
          id={id}
          size="small"
          variant="borderless"
          allowClear
          placeholder={def.placeholder}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          onPressEnter={onEnter}
        />
      );
    case 'select':
    case 'radio':
      // 「すべて」は空欄（プレースホルダー）で表す
      return (
        <Select<OptionValue>
          id={id}
          size="small"
          variant="borderless"
          allowClear
          popupMatchSelectWidth={false}
          placeholder="すべて"
          options={options?.filter((o) => o.value !== 'all')}
          value={value == null || value === 'all' ? undefined : (value as OptionValue)}
          onChange={(v) => onChange(v ?? undefined)}
        />
      );
    case 'multiSelect':
    case 'checkboxGroup':
      return (
        <Select<OptionValue[]>
          id={id}
          size="small"
          variant="borderless"
          mode="multiple"
          allowClear
          maxTagCount="responsive"
          popupMatchSelectWidth={false}
          placeholder="すべて"
          options={options}
          value={Array.isArray(value) ? (value as OptionValue[]) : []}
          onChange={(v) => onChange(v)}
        />
      );
    case 'date':
      return (
        <DatePicker
          id={id}
          size="small"
          variant="borderless"
          format={DISPLAY_FMT}
          placeholder="日付"
          suffixIcon={null}
          value={typeof value === 'string' && value ? dayjs(value) : null}
          onChange={(d) => onChange(d ? d.format(DATE_FMT) : undefined)}
        />
      );
    case 'dateRange': {
      const [a, b] = Array.isArray(value) ? (value as [string | null, string | null]) : [null, null];
      return (
        <DatePicker.RangePicker
          id={{ start: id }}
          size="small"
          variant="borderless"
          format={DISPLAY_FMT}
          placeholder={['開始', '終了']}
          separator="〜"
          suffixIcon={null}
          allowEmpty={[true, true]}
          value={[a ? dayjs(a) : null, b ? dayjs(b) : null]}
          onChange={(r) => {
            const s = r?.[0]?.format(DATE_FMT) ?? null;
            const e = r?.[1]?.format(DATE_FMT) ?? null;
            onChange(s || e ? [s, e] : undefined);
          }}
        />
      );
    }
    case 'numberRange': {
      const [a, b] = Array.isArray(value) ? (value as [number | null, number | null]) : [null, null];
      const set = (next: [number | null, number | null]) =>
        onChange(next[0] == null && next[1] == null ? undefined : next);
      return (
        <div className="lp-fc-range">
          <InputNumber<number>
            id={id}
            size="small"
            variant="borderless"
            controls={false}
            placeholder="最小"
            value={a}
            onChange={(v) => set([v ?? null, b])}
            onPressEnter={onEnter}
          />
          <span className="lp-fc-sep">〜</span>
          <InputNumber<number>
            size="small"
            variant="borderless"
            controls={false}
            placeholder="最大"
            aria-label={`${def.label}（最大）`}
            value={b}
            onChange={(v) => set([a, v ?? null])}
            onPressEnter={onEnter}
          />
          {def.unit && <span className="lp-fc-unit">{def.unit}</span>}
        </div>
      );
    }
    default:
      return null;
  }
}
