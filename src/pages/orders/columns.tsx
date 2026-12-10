import type { ProColumns } from '@ant-design/pro-components';
import { formatDate, formatDateTime, formatNumber, formatYen, statusTag, type StatusColor } from '../../components/ListPage';
import type { Order } from '../../mock/orders';

export const STATUS_COLORS: Record<string, StatusColor> = {
  新規受付: 'blue',
  入金待ち: 'orange',
  出荷準備中: 'cyan',
  出荷済み: 'purple',
  配送完了: 'green',
  キャンセル: 'default',
  返品: 'red',
};
export const PAYMENT_COLORS: Record<string, StatusColor> = { 未入金: 'orange', 入金済: 'green', 返金済: 'default', 一部返金: 'purple' };
export const SHIPPING_COLORS: Record<string, StatusColor> = {
  未出荷: 'default',
  出荷準備中: 'cyan',
  出荷済み: 'purple',
  配送完了: 'green',
  返送: 'red',
};

export const statusTagOf = statusTag(STATUS_COLORS);
export const paymentTagOf = statusTag(PAYMENT_COLORS);
export const shippingTagOf = statusTag(SHIPPING_COLORS);

const yen = (v: number) => formatYen(v);
const minusYen = (v: number) => (v > 0 ? `-${formatYen(v)}` : formatYen(0));

/**
 * 列（30列＋操作列は自動）。
 * 左固定はキー（受注番号）と名前（注文者名）。ProTable は左固定の列を先頭に寄せるので、
 * 注文者名は仕様の7番目ではなく2番目に置いている（それ以外は仕様 §6.2 の順）。
 */
const RAW_COLUMNS: ProColumns<Order>[] = [
  { title: '受注番号', dataIndex: 'orderNo', width: 180, fixed: 'left', sorter: true, render: (_, r) => <a>{r.orderNo}</a> },
  { title: '注文者名', dataIndex: 'customerName', width: 130, fixed: 'left' },
  { title: '受注日時', dataIndex: 'orderedAt', width: 140, sorter: true, render: (_, r) => formatDateTime(r.orderedAt) },
  { title: '受注ステータス', dataIndex: 'status', width: 120, render: (_, r) => statusTagOf(r.status) },
  { title: '支払状況', dataIndex: 'paymentStatus', width: 100, render: (_, r) => paymentTagOf(r.paymentStatus) },
  { title: '出荷状況', dataIndex: 'shippingStatus', width: 110, render: (_, r) => shippingTagOf(r.shippingStatus) },
  { title: '会員 ID', dataIndex: 'memberId', width: 110 },
  { title: '配送先名', dataIndex: 'shipName', width: 130 },
  { title: '都道府県', dataIndex: 'prefecture', width: 100 },
  { title: '商品点数', dataIndex: 'itemCount', width: 110, align: 'right', sorter: true, render: (_, r) => `${formatNumber(r.itemCount)} 点` },
  { title: '小計', dataIndex: 'subtotal', width: 110, align: 'right', render: (_, r) => yen(r.subtotal) },
  { title: '送料', dataIndex: 'shippingFee', width: 90, align: 'right', render: (_, r) => yen(r.shippingFee) },
  { title: '手数料', dataIndex: 'fee', width: 90, align: 'right', render: (_, r) => yen(r.fee) },
  { title: '値引', dataIndex: 'discount', width: 100, align: 'right', render: (_, r) => minusYen(r.discount) },
  { title: 'ポイント利用', dataIndex: 'pointsUsed', width: 110, align: 'right', render: (_, r) => `${formatNumber(r.pointsUsed)} pt` },
  { title: '合計金額', dataIndex: 'total', width: 120, align: 'right', sorter: true, render: (_, r) => yen(r.total) },
  { title: '支払方法', dataIndex: 'paymentMethod', width: 140 },
  { title: '配送方法', dataIndex: 'shippingMethod', width: 100 },
  { title: '配送業者', dataIndex: 'carrier', width: 110 },
  { title: '伝票番号', dataIndex: 'trackingNo', width: 130 },
  { title: '出荷予定日', dataIndex: 'scheduledShipDate', width: 130, sorter: true, render: (_, r) => formatDate(r.scheduledShipDate) },
  { title: '出荷日', dataIndex: 'shippedDate', width: 120, sorter: true, render: (_, r) => formatDate(r.shippedDate) },
  { title: '配達希望日', dataIndex: 'desiredDate', width: 110, render: (_, r) => formatDate(r.desiredDate) },
  { title: '時間帯', dataIndex: 'timeSlot', width: 100 },
  { title: '販売チャネル', dataIndex: 'channel', width: 110 },
  { title: 'クーポン', dataIndex: 'coupon', width: 120, render: (_, r) => r.coupon ?? '-' },
  { title: 'ギフト', dataIndex: 'gift', width: 70, render: (_, r) => (r.gift ? 'あり' : '-') },
  { title: '備考', dataIndex: 'note', width: 70, render: (_, r) => (r.note ? 'あり' : '-') },
  { title: '担当者', dataIndex: 'assignee', width: 110 },
  { title: '更新日時', dataIndex: 'updatedAt', width: 150, sorter: true, render: (_, r) => formatDateTime(r.updatedAt) },
];

/*
 * ListPage は全列に ellipsis: true を付けるが、ProTable はそのとき全セルを Typography.Text（ellipsis＋tooltip）で包み、
 * セルごとに getBoundingClientRect で省略の有無を測る。30列×50行で約6秒、画面が固まるため、
 * { showTitle: false } にして antd Table の CSS の省略（1行・…）だけを使う（Typography の計測が走らない）。
 */
export const COLUMNS: ProColumns<Order>[] = RAW_COLUMNS.map((c) => ({ ellipsis: { showTitle: false }, ...c }));
