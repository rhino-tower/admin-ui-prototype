import type { ReactNode } from 'react';
import { App, Button, Col, Descriptions, Dropdown, Row, Statistic, Tabs, Typography } from 'antd';
import type { DescriptionsProps, MenuProps } from 'antd';
import { EllipsisOutlined } from '@ant-design/icons';
import type { PeekConfig } from '../ListPage/types';

/** タブの中の区画見出し（Heading/5 相当、16px Medium） */
export function SectionTitle({ children, extra }: { children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="peek-section-title">
      <Typography.Text strong style={{ fontSize: 16 }}>
        {children}
      </Typography.Text>
      {extra && <span>{extra}</span>}
    </div>
  );
}

export interface DescItem {
  label: ReactNode;
  children: ReactNode;
  /** 2列のうち何列分使うか（既定 1） */
  span?: number;
}

/** 詳細の項目表示（仕様書 §5: 2列、ラベル #8C8C8C、値 #1F1F1F、行の間隔 12） */
export function DescList({
  items,
  column = 2,
  title,
  ...rest
}: {
  items: DescItem[];
  column?: number;
  title?: ReactNode;
} & Omit<DescriptionsProps, 'items' | 'column' | 'title'>) {
  return (
    <Descriptions
      size="small"
      column={column}
      title={title}
      colon={false}
      styles={{
        label: { color: 'rgba(0,0,0,0.45)', width: 120, minWidth: 120 },
        content: { color: 'rgba(0,0,0,0.88)' },
      }}
      className="desc-list"
      items={items.map((it, i) => ({ key: i, label: it.label, children: it.children ?? '-', span: it.span }))}
      {...rest}
    />
  );
}

/** キー＋名前＋ステータス（ドロワーと全画面詳細で共通） */
export function PeekTitle<T>({ record, config }: { record: T; config: PeekConfig<T> }) {
  return (
    <div className="peek-title">
      {config.subtitle && (
        <Typography.Text type="secondary" className="peek-title-key">
          {config.subtitle(record)}
        </Typography.Text>
      )}
      <Typography.Text strong className="peek-title-name" ellipsis>
        {config.title(record)}
      </Typography.Text>
      {config.status?.(record)}
    </div>
  );
}

/** 「…」メニュー（既定: 複製 / 履歴を表示 / 削除） */
export function PeekMoreMenu<T>({ record, config }: { record: T; config: PeekConfig<T> }) {
  const { message, modal } = App.useApp();
  const items: MenuProps['items'] = config.moreActions?.(record) ?? [
    { key: 'duplicate', label: '複製' },
    { key: 'history', label: '履歴を表示' },
    { type: 'divider' },
    { key: 'delete', label: '削除', danger: true },
  ];
  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        items,
        onClick: ({ key, domEvent }) => {
          domEvent.stopPropagation();
          if (key === 'delete') {
            modal.confirm({
              title: 'このデータを削除しますか？',
              content: '試作のため、実際には削除されません。',
              okText: '削除',
              okButtonProps: { danger: true },
              cancelText: 'キャンセル',
              onOk: () => {
                message.success('削除しました（試作）');
              },
            });
          } else {
            message.info('試作のため、この操作は動きません');
          }
        },
      }}
    >
      <Button icon={<EllipsisOutlined />} aria-label="その他の操作" onClick={(e) => e.stopPropagation()} />
    </Dropdown>
  );
}

/** 本文: 概要の数値＋タブ、または編集フォーム */
export function PeekBody<T>({ record, config, editing }: { record: T; config: PeekConfig<T>; editing: boolean }) {
  if (editing && config.editForm) {
    return <div className="peek-edit">{config.editForm(record)}</div>;
  }
  const stats = config.stats?.(record) ?? [];
  return (
    <>
      {stats.length > 0 && (
        <Row className="peek-stats" gutter={24}>
          {stats.map((s) => (
            <Col key={s.title} span={24 / stats.length}>
              <Statistic
                title={s.title}
                value={s.value}
                prefix={s.prefix}
                suffix={s.suffix}
                precision={s.precision}
                groupSeparator=","
                valueStyle={{ fontSize: 20 }}
              />
            </Col>
          ))}
        </Row>
      )}
      <Tabs className="peek-tabs" items={config.tabs(record)} />
    </>
  );
}
