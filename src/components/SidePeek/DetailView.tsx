import { useEffect, useState } from 'react';
import { Breadcrumb, Button, Card, Result, Space, Spin } from 'antd';
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import type { BreadcrumbEntry, PeekConfig } from '../ListPage/types';
import { PeekBody, PeekMoreMenu, PeekTitle } from './parts';
import { useSaveHandler } from './index';

/** 全画面の詳細（/<base>/:id）。サイドピークと同じ中身を本文エリアに出す */
export function DetailView<T>({
  id,
  basePath,
  listTitle,
  breadcrumb,
  config,
  getOne,
}: {
  id: string;
  basePath: string;
  listTitle: string;
  breadcrumb: BreadcrumbEntry[];
  config: PeekConfig<T>;
  getOne?: (key: string) => Promise<T | undefined>;
}) {
  const [record, setRecord] = useState<T | undefined>();
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const save = useSaveHandler(config, () => setEditing(false));

  useEffect(() => {
    let alive = true;
    setLoading(true);
    (getOne ? getOne(id) : Promise.resolve(undefined)).then((r) => {
      if (!alive) return;
      setRecord(r);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [id, getOne]);

  const crumbs = [
    ...breadcrumb.map((b) => ({ title: b.path ? <Link to={b.path}>{b.title}</Link> : b.title })),
    { title: id },
  ];

  return (
    <div className="detail-page">
      <Breadcrumb items={crumbs} style={{ marginBottom: 8 }} />
      <Link to={basePath} className="detail-back">
        <ArrowLeftOutlined /> {listTitle}に戻る
      </Link>
      <Card variant="borderless" styles={{ body: { padding: 0 } }} style={{ marginTop: 12 }}>
        {loading ? (
          <div style={{ padding: 80, textAlign: 'center' }}>
            <Spin />
          </div>
        ) : record === undefined ? (
          <Result status="404" title="データが見つかりません" subTitle={`キー「${id}」のデータはありません。`} />
        ) : (
          <>
            <div className="peek-header detail-header">
              <PeekTitle record={record} config={config} />
              <Space size={8}>
                {config.editForm && !editing && (
                  <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>
                    編集
                  </Button>
                )}
                <PeekMoreMenu record={record} config={config} />
              </Space>
            </div>
            <div className="detail-body">
              <PeekBody record={record} config={config} editing={editing} />
            </div>
            {editing && (
              <div className="detail-footer">
                <Button onClick={() => setEditing(false)}>キャンセル</Button>
                <Button type="primary" onClick={() => void save(record)}>
                  保存
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
