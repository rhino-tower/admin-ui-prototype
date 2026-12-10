import type { ProColumns } from '@ant-design/pro-components';
import { formatDate, formatDateTime, formatNumber, formatYen, statusTag } from '../../components/ListPage';
import type { Member } from '../../mock/members';
import { RankTag, STATUS_COLORS, maskEmail, maskPhone } from './shared';

const dash = (v: string) => v || '-';

/** 表の列（仕様書 §6.3 の28列。操作列は ListPage が付ける） */
export const COLUMNS: ProColumns<Member>[] = [
  { title: '会員 ID', dataIndex: 'memberId', width: 120, fixed: 'left', sorter: true, render: (_, r) => <a>{r.memberId}</a> },
  { title: '氏名', dataIndex: 'name', width: 130, fixed: 'left' },
  { title: 'フリガナ', dataIndex: 'kana', width: 150 },
  { title: '会員ステータス', dataIndex: 'status', width: 130, render: (_, r) => statusTag(STATUS_COLORS)(r.status) },
  { title: '会員ランク', dataIndex: 'rank', width: 120, render: (_, r) => <RankTag rank={r.rank} /> },
  { title: 'メールアドレス', dataIndex: 'email', width: 190, render: (_, r) => maskEmail(r.email) },
  { title: '電話番号', dataIndex: 'phone', width: 130, render: (_, r) => maskPhone(r.phone) },
  { title: '性別', dataIndex: 'gender', width: 100 },
  { title: '生年月日', dataIndex: 'birthDate', width: 110, render: (_, r) => formatDate(r.birthDate) },
  { title: '年齢', dataIndex: 'age', width: 80, align: 'right', sorter: true, render: (_, r) => `${r.age} 歳` },
  { title: '都道府県', dataIndex: 'prefecture', width: 100 },
  { title: '登録日', dataIndex: 'registeredAt', width: 120, sorter: true, render: (_, r) => formatDate(r.registeredAt) },
  { title: '最終ログイン', dataIndex: 'lastLoginAt', width: 160, sorter: true, render: (_, r) => formatDateTime(r.lastLoginAt) },
  { title: '最終購入日', dataIndex: 'lastPurchaseAt', width: 130, sorter: true, render: (_, r) => formatDate(r.lastPurchaseAt) },
  {
    title: '購入回数',
    dataIndex: 'purchaseCount',
    width: 110,
    align: 'right',
    sorter: true,
    render: (_, r) => `${formatNumber(r.purchaseCount)} 回`,
  },
  {
    title: '累計購入金額',
    dataIndex: 'totalAmount',
    width: 140,
    align: 'right',
    sorter: true,
    render: (_, r) => formatYen(r.totalAmount),
  },
  {
    title: '平均購入単価',
    dataIndex: 'avgAmount',
    width: 120,
    align: 'right',
    render: (_, r) => (r.purchaseCount > 0 ? formatYen(r.avgAmount) : '-'),
  },
  {
    title: '保有ポイント',
    dataIndex: 'points',
    width: 130,
    align: 'right',
    sorter: true,
    render: (_, r) => `${formatNumber(r.points)} pt`,
  },
  { title: 'メルマガ', dataIndex: 'newsletter', width: 90, render: (_, r) => (r.newsletter ? '受信' : '停止') },
  { title: '登録経路', dataIndex: 'route', width: 100 },
  { title: '紹介者', dataIndex: 'referrer', width: 130, render: (_, r) => dash(r.referrer) },
  { title: 'LINE 連携', dataIndex: 'line', width: 90, render: (_, r) => (r.line ? 'あり' : '-') },
  { title: '定期購入', dataIndex: 'subscription', width: 90, render: (_, r) => (r.subscription ? 'あり' : '-') },
  { title: '会員グループ', dataIndex: 'group', width: 110 },
  { title: 'メモ', dataIndex: 'memo', width: 70, render: (_, r) => (r.memo ? 'あり' : '-') },
  { title: '担当者', dataIndex: 'assignee', width: 110, render: (_, r) => dash(r.assignee) },
  { title: '更新日', dataIndex: 'updatedAt', width: 110, render: (_, r) => formatDate(r.updatedAt) },
  { title: '更新者', dataIndex: 'updatedBy', width: 110 },
];
