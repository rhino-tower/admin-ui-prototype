/**
 * 商品一覧（仕様 §6.1）。一覧（/products）と全画面詳細（/products/:id）の両方でこのコンポーネントが表示される。
 * 列 → columns.tsx、絞り込み・保存した条件 → filters.ts、ピーク → peek.tsx、擬似サーバー → data.ts
 */
import { App, Button } from 'antd';
import { DownloadOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { ListPage } from '../../components/ListPage';
import type { Product } from '../../mock/products';
import { COLUMNS } from './columns';
import { productServer } from './data';
import { FILTERS, SAVED_VIEWS } from './filters';
import { PEEK } from './peek';

export default function ProductsPage() {
  const { message, modal } = App.useApp();
  const notYet = (label: string) => () => message.info(`${label}（試作のため動きません）`);
  return (
    <ListPage<Product>
      title="商品一覧"
      breadcrumb={[{ title: '商品' }, { title: '商品一覧' }]}
      headerActions={
        <>
          <Button icon={<UploadOutlined />} onClick={notYet('CSV 取込')}>
            CSV 取込
          </Button>
          <Button icon={<DownloadOutlined />} onClick={notYet('エクスポート')}>
            エクスポート
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={notYet('新規登録')}>
            新規登録
          </Button>
        </>
      }
      savedViews={SAVED_VIEWS}
      filters={FILTERS}
      columns={COLUMNS}
      rowKey="productCode"
      query={productServer.query}
      getOne={productServer.getOne}
      batchActions={({ selectedRowKeys, clear }) => (
        <>
          <Button size="small" onClick={() => message.info(`${selectedRowKeys.length} 件のステータスを一括変更（試作）`)}>
            ステータスを一括変更
          </Button>
          <Button size="small" onClick={() => message.info(`${selectedRowKeys.length} 件の価格を一括変更（試作）`)}>
            価格を一括変更
          </Button>
          <Button size="small" onClick={() => message.success(`${selectedRowKeys.length} 件を CSV に出力しました（試作）`)}>
            CSV 出力
          </Button>
          <Button
            size="small"
            danger
            onClick={() =>
              modal.confirm({
                title: `選択した ${selectedRowKeys.length} 件の商品を削除しますか？`,
                content: '試作のため、実際には削除されません。',
                okText: '削除',
                okButtonProps: { danger: true },
                cancelText: 'キャンセル',
                onOk: () => {
                  message.success('削除しました（試作）');
                  clear();
                },
              })
            }
          >
            削除
          </Button>
        </>
      )}
      peek={PEEK}
      storageKey="products"
    />
  );
}
