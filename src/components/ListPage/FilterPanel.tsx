import { useMemo, useState, type CSSProperties } from 'react';
import { Button, Card, Checkbox, ConfigProvider, Popover, Tooltip, Typography } from 'antd';
import { DownOutlined, SaveOutlined, SearchOutlined, SettingOutlined, UpOutlined } from '@ant-design/icons';
import { FilterControl } from './FilterControl';
import { groupFilters, isEmptyFilterValue, readJson, writeJson } from './helpers';
import type { FilterDef, FilterValue, FilterValues } from './types';
import { denseFilterTheme } from '../../theme';

/**
 * 絞り込みカードの状態。
 * - pinned: 標準。「常に表示する条件」（30件前後）を高密度の格子で出す
 * - all:    標準の下に残りの条件も出す
 * - folded: 1行だけ（quick の条件）にたたむ
 */
export type FilterMode = 'folded' | 'pinned' | 'all';

interface Props {
  filters: FilterDef[];
  draft: FilterValues;
  /** 検索に使われている値。標準の状態で、常時表示でない条件に値が入っていれば一時的に出す */
  applied: FilterValues;
  onDraftChange: (key: string, v: FilterValue | undefined) => void;
  mode: FilterMode;
  onModeChange: (m: FilterMode) => void;
  onSearch: () => void;
  onReset: () => void;
  onSaveView: () => void;
  /** 「常に表示する条件」の保存先（画面ごとに一意） */
  storageKey: string;
}

/** pinned の指定が1件もない画面で、先頭から常時表示にする件数 */
const DEFAULT_PIN_COUNT = 30;
/** グループの目印（ラベル左端の色帯）。グループの出現順に割り当てる */
const GROUP_COLORS = ['#69b1ff', '#95de64', '#ffc069', '#b37feb', '#5cdbd3', '#ff85c0', '#ffd666', '#adc6ff'];

export function FilterPanel({
  filters,
  draft,
  applied,
  onDraftChange,
  mode,
  onModeChange,
  onSearch,
  onReset,
  onSaveView,
  storageKey,
}: Props) {
  const groups = useMemo(() => groupFilters(filters), [filters]);
  /** グループ順 → 定義順。常時表示もその他も、この順のまま並べる（位置を覚えられるように） */
  const ordered = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const colorOf = useMemo(() => {
    const m = new Map<string, string>();
    groups.forEach((g, i) => m.set(g.group, GROUP_COLORS[i % GROUP_COLORS.length]));
    return m;
  }, [groups]);

  /* ---------- 常に表示する条件（既定＝定義の pinned、利用者が選び直せる） ---------- */
  const defaultPinned = useMemo(() => {
    const flagged = ordered.filter((f) => f.pinned).map((f) => f.key);
    return flagged.length > 0 ? flagged : ordered.slice(0, DEFAULT_PIN_COUNT).map((f) => f.key);
  }, [ordered]);
  const pinKey = `${storageKey}:pinnedFilters`;
  const [userPinned, setUserPinned] = useState<string[] | null>(() => readJson<string[] | null>(pinKey, null));
  const pinnedSet = useMemo(() => new Set(userPinned ?? defaultPinned), [userPinned, defaultPinned]);
  const savePinned = (keys: string[] | null) => {
    setUserPinned(keys);
    writeJson(pinKey, keys);
  };

  const pinned = ordered.filter((f) => pinnedSet.has(f.key));
  const rest = ordered.filter((f) => !pinnedSet.has(f.key));
  /** 常時表示ではないが、検索に使われている条件（保存した条件を選んだときなど） */
  const tempShown = rest.filter((f) => !isEmptyFilterValue(applied[f.key]));
  // quick が数値ならその順、true なら定義順（数値の後ろ）
  const quick = filters
    .map((f, i) => ({ f, order: typeof f.quick === 'number' ? f.quick : 1000 + i }))
    .filter((x) => x.f.quick)
    .sort((a, b) => a.order - b.order)
    .map((x) => x.f);

  const field = (def: FilterDef, opts: { temp?: boolean; wide?: boolean } = {}) => {
    const active = !isEmptyFilterValue(draft[def.key]);
    const cls = ['lp-fc', active && 'is-active', opts.wide && def.wide && 'is-wide', opts.temp && 'is-temp']
      .filter(Boolean)
      .join(' ');
    return (
      <div key={def.key} className={cls} style={{ '--g': colorOf.get(def.group) } as CSSProperties}>
        <label className="lp-fc-label" htmlFor={`filter-${def.key}`} title={`${def.group}：${def.label}`}>
          {def.shortLabel ?? def.label}
        </label>
        <div className="lp-fc-control">
          <FilterControl
            dense
            def={def}
            value={draft[def.key]}
            onChange={(v) => onDraftChange(def.key, v)}
            onEnter={onSearch}
          />
        </div>
      </div>
    );
  };

  const chooser = (
    <div className="lp-pin-chooser">
      <div className="lp-pin-head">
        <Typography.Text strong>常に表示する条件</Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {pinnedSet.size} / {filters.length} 件
        </Typography.Text>
        <Button type="link" size="small" disabled={!userPinned} onClick={() => savePinned(null)} style={{ marginInlineStart: 'auto' }}>
          既定に戻す
        </Button>
      </div>
      <div className="lp-pin-groups">
        {groups.map((g) => (
          <div key={g.group} className="lp-pin-group">
            <div className="lp-pin-group-title">
              <span className="lp-pin-dot" style={{ background: colorOf.get(g.group) }} />
              {g.group}
            </div>
            {g.items.map((f) => (
              <Checkbox
                key={f.key}
                checked={pinnedSet.has(f.key)}
                onChange={(e) => {
                  const next = new Set(pinnedSet);
                  if (e.target.checked) next.add(f.key);
                  else next.delete(f.key);
                  savePinned(ordered.filter((x) => next.has(x.key)).map((x) => x.key));
                }}
              >
                {f.label}
              </Checkbox>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const folded = mode === 'folded';
  return (
    <Card variant="borderless" className="lp-filter-card" styles={{ body: { padding: '6px 10px' } }}>
      <div className={`lp-dense is-${mode}`}>
        {/* 条件の入力欄だけ高さ 20px・文字 12px にする（theme.ts の denseFilterTheme） */}
        <ConfigProvider theme={denseFilterTheme}>
          <div className="lp-dense-main">
            {folded ? (
              <div className="lp-dense-grid">{quick.map((d) => field(d))}</div>
            ) : (
              <>
                <div className="lp-dense-grid">
                  {pinned.map((d) => field(d, { wide: true }))}
                  {mode === 'pinned' && tempShown.map((d) => field(d, { temp: true }))}
                </div>
                {mode === 'all' && rest.length > 0 && (
                  <>
                    <div className="lp-dense-divider">
                      <span>その他の条件（{rest.length}）</span>
                    </div>
                    <div className="lp-dense-grid">{rest.map((d) => field(d))}</div>
                  </>
                )}
              </>
            )}
          </div>
        </ConfigProvider>

        <div className="lp-dense-rail">
          <Button type="primary" size="small" icon={<SearchOutlined />} onClick={onSearch}>
            検索
          </Button>
          <Button size="small" onClick={onReset}>
            リセット
          </Button>
          {folded ? (
            <Button type="link" size="small" onClick={() => onModeChange('pinned')}>
              条件を開く（{pinned.length}）
              <DownOutlined />
            </Button>
          ) : (
            <>
              {rest.length > 0 && (
                <Button type="link" size="small" onClick={() => onModeChange(mode === 'all' ? 'pinned' : 'all')}>
                  {mode === 'all' ? '標準に戻す' : `すべて（${filters.length}）`}
                  {mode === 'all' ? <UpOutlined /> : <DownOutlined />}
                </Button>
              )}
              <div className="lp-dense-rail-icons">
                <Popover trigger="click" placement="bottomRight" content={chooser}>
                  <Button type="text" size="small" icon={<SettingOutlined />} aria-label="常に表示する条件を選ぶ" title="常に表示する条件を選ぶ" />
                </Popover>
                <Tooltip title="いまの条件を保存">
                  <Button type="text" size="small" icon={<SaveOutlined />} aria-label="いまの条件を保存" onClick={onSaveView} />
                </Tooltip>
                <Tooltip title="1行にたたむ">
                  <Button type="text" size="small" icon={<UpOutlined />} aria-label="1行にたたむ" onClick={() => onModeChange('folded')} />
                </Tooltip>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
