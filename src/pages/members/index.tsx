/**
 * 会員一覧（仕様書 §6.3）。一覧（/members）と全画面詳細（/members/:id）の両方でこのコンポーネントが表示される。
 * 列: columns.tsx ／ 絞り込み・保存した条件: filters.ts ／ サイドピーク: peek.tsx ／ 擬似サーバー: server.ts
 */
import { App, Button } from 'antd';
import { DownloadOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { ListPage } from '../../components/ListPage';
import type { Member } from '../../mock/members';
import { COLUMNS } from './columns';
import { FILTERS, SAVED_VIEWS } from './filters';
import { PEEK } from './peek';
import { server } from './server';

const ROW_MORE_ITEMS: MenuProps['items'] = [
  { key: 'points', label: 'ポイントを付与' },
  { key: 'password', label: 'パスワード再設定メールを送信' },
  { key: 'log', label: '操作ログを表示' },
  { type: 'divider' },
  { key: 'blacklist', label: 'ブラックリストに登録', danger: true },
];

export default function MembersPage() {
  const { message } = App.useApp();
  const trial = (label: string, n?: number) =>
    message.info(n != null ? `${n} 件の会員に「${label}」を実行します（試作）` : `「${label}」は試作のため動きません`);
  return (
    <ListPage<Member>
      title="会員一覧"
      breadcrumb={[{ title: '会員' }, { title: '会員一覧' }]}
      headerActions={
        <>
          <Button icon={<UploadOutlined />} onClick={() => trial('CSV 取込')}>
            CSV 取込
          </Button>
          <Button icon={<DownloadOutlined />} onClick={() => trial('エクスポート')}>
            エクスポート
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => trial('会員登録')}>
            会員登録
          </Button>
        </>
      }
      savedViews={SAVED_VIEWS}
      filters={FILTERS}
      columns={COLUMNS}
      rowKey="memberId"
      query={server.query}
      getOne={server.getOne}
      batchActions={({ selectedRowKeys }) => (
        <>
          <Button size="small" onClick={() => trial('ポイントを付与', selectedRowKeys.length)}>
            ポイントを付与
          </Button>
          <Button size="small" onClick={() => trial('グループを変更', selectedRowKeys.length)}>
            グループを変更
          </Button>
          <Button size="small" onClick={() => trial('メルマガ配信リストに追加', selectedRowKeys.length)}>
            メルマガ配信リストに追加
          </Button>
          <Button size="small" onClick={() => trial('CSV 出力', selectedRowKeys.length)}>
            CSV 出力
          </Button>
        </>
      )}
      rowActions={{ moreItems: () => ROW_MORE_ITEMS }}
      peek={PEEK}
      storageKey="members"
    />
  );
}
