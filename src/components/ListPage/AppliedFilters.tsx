import { Button, Tag, Typography } from 'antd';
import { formatFilterTag } from './helpers';
import type { FilterDef, FilterValues } from './types';

/** 適用中の条件（仕様書 §4.3 末尾）。× で外すと再検索、末尾に「すべてクリア」 */
export function AppliedFilters({
  filters,
  applied,
  onRemove,
  onClearAll,
}: {
  filters: FilterDef[];
  applied: FilterValues;
  onRemove: (key: string) => void;
  onClearAll: () => void;
}) {
  const entries = filters.filter((d) => applied[d.key] !== undefined);
  return (
    <div className="lp-applied">
      <Typography.Text type="secondary" style={{ fontSize: 12, marginInlineEnd: 8, whiteSpace: 'nowrap' }}>
        適用中の条件
      </Typography.Text>
      {entries.length === 0 ? (
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          なし
        </Typography.Text>
      ) : (
        <>
          {entries.map((d) => {
            const v = applied[d.key];
            if (v === undefined) return null;
            const text = formatFilterTag(d, v);
            return (
              <Tag
                key={d.key}
                closable
                onClose={(e) => {
                  e.preventDefault();
                  onRemove(d.key);
                }}
                title={text}
                className="lp-applied-tag"
              >
                {text}
              </Tag>
            );
          })}
          <Button type="link" size="small" onClick={onClearAll} style={{ paddingInline: 4 }}>
            すべてクリア
          </Button>
        </>
      )}
    </div>
  );
}
