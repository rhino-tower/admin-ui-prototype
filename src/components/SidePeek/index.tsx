import { useEffect } from 'react';
import { App, Button, Drawer, Space, Tooltip } from 'antd';
import { CloseOutlined, DownOutlined, EditOutlined, ExpandOutlined, UpOutlined } from '@ant-design/icons';
import type { PeekConfig } from '../ListPage/types';
import { PeekBody, PeekMoreMenu, PeekTitle } from './parts';

export { DescList, SectionTitle, PeekBody, PeekTitle, PeekMoreMenu } from './parts';
export type { DescItem } from './parts';

/** ヘッダー（ProLayout）の高さ。ドロワーはこの下から出す */
const HEADER_HEIGHT = 56;

export interface SidePeekProps<T> {
  record: T | undefined;
  config: PeekConfig<T>;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onOpenFullPage: () => void;
}

/** 編集の保存処理（ドロワー・全画面で共通） */
export function useSaveHandler<T>(config: PeekConfig<T>, onDone: () => void) {
  const { message } = App.useApp();
  return async (record: T) => {
    await config.onSave?.(record);
    message.success('保存しました');
    onDone();
  };
}

/**
 * サイドピーク（仕様書 §5）。右からの Drawer、幅 min(880, 60vw)、マスクなし、ヘッダー 56px の下から。
 * 一覧はそのまま操作でき、別の行をクリックすると中身が入れ替わる。
 */
export function SidePeek<T>({
  record,
  config,
  editing,
  onEditingChange,
  onClose,
  onPrev,
  onNext,
  onOpenFullPage,
}: SidePeekProps<T>) {
  const open = record !== undefined;
  const save = useSaveHandler(config, () => onEditingChange(false));

  // マスクなしのドロワーはフォーカスが外にあると Esc が届かないので、文書全体で拾う
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // ポップアップ（Select・Dropdown・Modal）が開いているときはそちらを優先
      if (document.querySelector('.ant-modal-wrap:not([style*="display: none"]), .ant-select-open, .ant-picker-dropdown:not(.ant-picker-dropdown-hidden)')) return;
      onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <Drawer
      open={open}
      placement="right"
      width="min(880px, 60vw)"
      mask={false}
      keyboard={false}
      closable={false}
      rootStyle={{ top: HEADER_HEIGHT }}
      rootClassName="side-peek"
      styles={{
        header: { height: 56, padding: '0 16px', flex: 'none' },
        body: { padding: 0 },
        footer: { padding: '12px 24px' },
      }}
      title={
        record !== undefined && (
          <div className="peek-header">
            <Space size={4}>
              <Tooltip title="前のレコード">
                <Button type="text" icon={<UpOutlined />} disabled={!onPrev} onClick={onPrev} aria-label="前のレコード" />
              </Tooltip>
              <Tooltip title="次のレコード">
                <Button type="text" icon={<DownOutlined />} disabled={!onNext} onClick={onNext} aria-label="次のレコード" />
              </Tooltip>
              <Tooltip title="全画面で開く">
                <Button type="text" icon={<ExpandOutlined />} onClick={onOpenFullPage} aria-label="全画面で開く" />
              </Tooltip>
            </Space>
            <PeekTitle record={record} config={config} />
            <Space size={8}>
              {config.editForm && !editing && (
                <Button icon={<EditOutlined />} onClick={() => onEditingChange(true)}>
                  編集
                </Button>
              )}
              <PeekMoreMenu record={record} config={config} />
              <Tooltip title="閉じる（Esc）">
                <Button type="text" icon={<CloseOutlined />} onClick={onClose} aria-label="閉じる" />
              </Tooltip>
            </Space>
          </div>
        )
      }
      footer={
        editing && record !== undefined ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => onEditingChange(false)}>キャンセル</Button>
            <Button type="primary" onClick={() => void save(record)}>
              保存
            </Button>
          </div>
        ) : null
      }
    >
      {record !== undefined && <PeekBody record={record} config={config} editing={editing} />}
    </Drawer>
  );
}
