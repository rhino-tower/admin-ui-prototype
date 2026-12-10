/**
 * 受注一覧（仕様 §6.2）。一覧（/orders）と全画面詳細（/orders/:id）の両方でこのコンポーネントが表示される。
 * 列: columns.tsx ／ 絞り込み・保存した条件: filters.ts ／ サイドピーク: peek.tsx ／ データ: src/mock/orders.ts
 */
import { App, Button } from 'antd';
import { DownloadOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { ListPage, type QueryParams } from '../../components/ListPage';
import { createMockServer, type MockServer } from '../../mock';
import { loadOrders, type Order } from '../../mock/orders';
import { findHistoryOrder } from '../../mock/members';
import { COLUMNS } from './columns';
import { FILTERS, FILTER_MAP, SAVED_VIEWS, sortField } from './filters';
import { PEEK } from './peek';

const ORDER_COUNT = 38214;

/*
 * 擬似サーバーは最初の問い合わせのときに作る。38,214件の生成は数千件ずつ区切って行い（loadOrders）、
 * 生成中も画面（読み込み中の表示）が固まらないようにしている。
 */
let serverPromise: Promise<MockServer<Order>> | null = null;
const getServer = () =>
  (serverPromise ??= loadOrders(ORDER_COUNT).then((rows) =>
    createMockServer<Order>(rows, {
      key: 'orderNo',
      searchFields: ['orderNo', 'customerName', 'customerKana', 'memberId', 'customerPhone', 'shipName', 'trackingNo'],
      filterDefs: FILTERS,
      filterMap: FILTER_MAP,
    }),
  ));

/** 並べ替えの列を数値の列に置き換えてから問い合わせる */
const query = async (p: QueryParams) => {
  const server = await getServer();
  return server.query(p.sort ? { ...p, sort: { ...p.sort, field: sortField(p.sort.field, p.sort.order) } } : p);
};
// 一覧のデータにない番号は、会員の購入履歴に出している受注から探す（会員 → 受注のリンク先）
const getOne = async (key: string) => (await (await getServer()).getOne(key)) ?? findHistoryOrder(key);

export default function OrdersPage() {
  const { message } = App.useApp();
  const info = (text: string) => () => message.info(`${text}（試作のため動きません）`);
  return (
    <ListPage<Order>
      title="受注一覧"
      breadcrumb={[{ title: '受注' }, { title: '受注一覧' }]}
      headerActions={
        <>
          <Button icon={<UploadOutlined />} onClick={info('CSV 取込')}>
            CSV 取込
          </Button>
          <Button icon={<DownloadOutlined />} onClick={info('エクスポート')}>
            エクスポート
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={info('受注登録')}>
            受注登録
          </Button>
        </>
      }
      savedViews={SAVED_VIEWS}
      filters={FILTERS}
      columns={COLUMNS}
      rowKey="orderNo"
      query={query}
      getOne={getOne}
      batchActions={({ selectedRowKeys }) => {
        const n = selectedRowKeys.length;
        return (
          <>
            <Button size="small" type="primary" onClick={() => message.info(`${n} 件の出荷指示を作成（試作）`)}>
              出荷指示
            </Button>
            <Button size="small" onClick={() => message.info(`${n} 件のステータスを一括変更（試作）`)}>
              ステータスを一括変更
            </Button>
            <Button size="small" onClick={() => message.info(`${n} 件の納品書を印刷（試作）`)}>
              納品書を印刷
            </Button>
            <Button size="small" onClick={() => message.info(`${n} 件を CSV 出力（試作）`)}>
              CSV 出力
            </Button>
          </>
        );
      }}
      peek={PEEK}
      storageKey="orders"
      rowActions={{
        moreItems: () => [
          { key: 'delivery-note', label: '納品書を印刷' },
          { key: 'duplicate', label: '受注を複製' },
          { key: 'history', label: '履歴を表示' },
          { type: 'divider' },
          { key: 'cancel', label: '受注をキャンセル', danger: true },
        ],
      }}
    />
  );
}
