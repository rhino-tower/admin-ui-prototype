/** 商品一覧の列（仕様 §6.1 の30列、この順。操作列は ListPage が自動で付ける） */
import type { ProColumns } from '@ant-design/pro-components';
import { formatDate, formatNumber, formatYen, statusTag, type StatusColor } from '../../components/ListPage';
import type { Product } from '../../mock/products';
import { ProductThumb } from './parts';

export const STATUS_COLORS: Record<string, StatusColor> = {
  公開中: 'green',
  非公開: 'default',
  下書き: 'blue',
  販売終了: 'red',
};
export const STOCK_COLORS: Record<string, StatusColor> = {
  在庫あり: 'green',
  残りわずか: 'orange',
  在庫切れ: 'red',
};

export const productStatusTag = statusTag(STATUS_COLORS);
export const stockStatusTag = statusTag(STOCK_COLORS);

export const formatRating = (v: number | null) => (v == null ? '-' : `★ ${v.toFixed(1)}`);
export const formatWeight = (g: number) => (g >= 1000 ? `${formatNumber(g / 1000, 1)} kg` : `${formatNumber(g)} g`);

export const COLUMNS: ProColumns<Product>[] = [
  { title: '商品コード', dataIndex: 'productCode', width: 130, fixed: 'left', sorter: true, render: (_, r) => <a>{r.productCode}</a> },
  { title: '商品名', dataIndex: 'name', width: 280, fixed: 'left', sorter: true },
  {
    title: '画像',
    dataIndex: 'imageCount',
    width: 64,
    align: 'center',
    ellipsis: false,
    // 28px のタイルを高さ 22px の箱に入れ、はみ出しをセルの余白に収めて行の高さ 39px を保つ
    render: (_, r) => (
      <div style={{ height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <ProductThumb l1={r.categoryL1} imageCount={r.imageCount} />
      </div>
    ),
  },
  { title: 'ステータス', dataIndex: 'status', width: 100, render: (_, r) => productStatusTag(r.status) },
  { title: 'カテゴリ', dataIndex: 'category', width: 210, sorter: true },
  { title: 'ブランド', dataIndex: 'brand', width: 150, sorter: true },
  { title: 'SKU 数', dataIndex: 'skuCount', width: 90, align: 'right', sorter: true },
  { title: '販売価格（税込）', dataIndex: 'salePrice', width: 150, align: 'right', sorter: true, render: (_, r) => formatYen(r.salePrice) },
  { title: '定価', dataIndex: 'listPrice', width: 110, align: 'right', sorter: true, render: (_, r) => formatYen(r.listPrice) },
  { title: '原価', dataIndex: 'costPrice', width: 110, align: 'right', sorter: true, render: (_, r) => formatYen(r.costPrice) },
  { title: '粗利率', dataIndex: 'marginRate', width: 100, align: 'right', sorter: true, render: (_, r) => `${formatNumber(r.marginRate, 1)}%` },
  { title: '在庫数', dataIndex: 'stock', width: 100, align: 'right', sorter: true, render: (_, r) => formatNumber(r.stock) },
  { title: '在庫状況', dataIndex: 'stockStatus', width: 100, render: (_, r) => stockStatusTag(r.stockStatus) },
  { title: '引当数', dataIndex: 'allocated', width: 100, align: 'right', sorter: true, render: (_, r) => formatNumber(r.allocated) },
  { title: '予約数', dataIndex: 'reserved', width: 100, align: 'right', sorter: true, render: (_, r) => formatNumber(r.reserved) },
  { title: '販売開始日', dataIndex: 'saleStart', width: 120, sorter: true, render: (_, r) => formatDate(r.saleStart) },
  { title: '販売終了日', dataIndex: 'saleEnd', width: 120, sorter: true, render: (_, r) => formatDate(r.saleEnd) },
  { title: 'JAN コード', dataIndex: 'jan', width: 140, sorter: true },
  { title: '型番', dataIndex: 'modelNo', width: 120, sorter: true },
  { title: '仕入先', dataIndex: 'supplier', width: 220 },
  { title: '重量', dataIndex: 'weight', width: 100, align: 'right', sorter: true, render: (_, r) => formatWeight(r.weight) },
  { title: '送料区分', dataIndex: 'shippingClass', width: 120 },
  { title: '税区分', dataIndex: 'taxClass', width: 130 },
  { title: 'ポイント率', dataIndex: 'pointRate', width: 110, align: 'right', sorter: true, render: (_, r) => `${r.pointRate}%` },
  { title: 'レビュー数', dataIndex: 'reviewCount', width: 110, align: 'right', sorter: true, render: (_, r) => formatNumber(r.reviewCount) },
  { title: '平均評価', dataIndex: 'avgRating', width: 100, align: 'right', sorter: true, render: (_, r) => formatRating(r.avgRating) },
  { title: '売上数（30日）', dataIndex: 'sales30d', width: 140, align: 'right', sorter: true, render: (_, r) => formatNumber(r.sales30d) },
  { title: '登録日', dataIndex: 'createdAt', width: 110, sorter: true, render: (_, r) => formatDate(r.createdAt) },
  { title: '更新日', dataIndex: 'updatedAt', width: 110, sorter: true, render: (_, r) => formatDate(r.updatedAt) },
  { title: '更新者', dataIndex: 'updatedBy', width: 110 },
];
