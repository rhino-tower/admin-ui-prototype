import { Breadcrumb, Card, Result, Typography } from 'antd';
import { useLocation } from 'react-router-dom';
import { findLeafByPath } from './menu';

/** 試作の対象外の画面（全メニュー項目の受け皿） */
export function PlaceholderPage() {
  const { pathname } = useLocation();
  const leaf = findLeafByPath(pathname);
  const title = leaf?.label ?? 'ページが見つかりません';
  return (
    <div>
      <Breadcrumb
        items={leaf ? [{ title: leaf.categoryLabel }, { title: leaf.label }] : [{ title: 'ホーム' }]}
        style={{ marginBottom: 8 }}
      />
      <Typography.Title level={4} style={{ margin: '0 0 16px' }}>
        {title}
      </Typography.Title>
      <Card variant="borderless">
        <Result status="info" title={title} subTitle="この画面は試作の対象外です" />
      </Card>
    </div>
  );
}
