import { useState, type ReactNode } from 'react';
import {
  Alert,
  App,
  Button,
  Col,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Timeline,
  Typography,
} from 'antd';
import type { TableColumnsType } from 'antd';
import {
  DescList,
  RecordLink,
  SectionTitle,
  formatDate,
  formatDateTime,
  formatNumber,
  formatYen,
  statusTag,
  type PeekConfig,
} from '../../components/ListPage';
import {
  MEMBER_GROUPS,
  MEMBER_STATUSES,
  STAFF,
  memberHistory,
  memberInquiries,
  memberOrders,
  memberPointHistory,
  type Inquiry,
  type Member,
  type MemberOrder,
  type PointEntry,
} from '../../mock/members';
import { PREFECTURES } from '../../mock/random';
import {
  INQUIRY_COLORS,
  ORDER_STATUS_COLORS,
  POINT_KIND_COLORS,
  RankTag,
  STATUS_COLORS,
  fullAddress,
  maskAddress,
  maskEmail,
  maskPhone,
} from './shared';

const dash = (v: string | null | undefined) => v || '-';
const opts = (list: readonly string[]) => list.map((v) => ({ label: v, value: v }));

/* ---------- 伏せ字の値＋「表示 / 隠す」 ---------- */
function MaskedValue({ full, masked }: { full: string; masked: string }) {
  const { message } = App.useApp();
  const [shown, setShown] = useState(false);
  return (
    <Space size={8}>
      <span>{shown ? full : masked}</span>
      <Button
        type="link"
        size="small"
        style={{ paddingInline: 0, height: 'auto' }}
        onClick={() => {
          if (!shown) message.info('操作ログに記録しました');
          setShown(!shown);
        }}
      >
        {shown ? '隠す' : '表示'}
      </Button>
    </Space>
  );
}

/* ---------- 基本情報 ---------- */
function BasicTab({ r }: { r: Member }) {
  return (
    <>
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 8 }}
        message="個人情報は一部を伏せて表示しています。「表示」を押すと全体を表示し、操作ログに記録されます。"
      />
      <SectionTitle>会員</SectionTitle>
      <DescList
        items={[
          { label: '会員 ID', children: r.memberId },
          { label: '氏名', children: r.name },
          { label: 'フリガナ', children: r.kana },
          { label: 'ステータス', children: statusTag(STATUS_COLORS)(r.status) },
          { label: 'ランク', children: <RankTag rank={r.rank} /> },
          { label: 'グループ', children: r.group },
          { label: '担当者', children: dash(r.assignee) },
          { label: '本人確認', children: r.identityVerified ? '済み' : '未確認' },
        ]}
      />
      <SectionTitle>連絡先</SectionTitle>
      <DescList
        items={[
          { label: 'メールアドレス', children: <MaskedValue full={r.email} masked={maskEmail(r.email)} /> },
          { label: '電話番号', children: <MaskedValue full={r.phone} masked={maskPhone(r.phone)} /> },
          {
            label: '住所',
            span: 2,
            children: (
              <MaskedValue
                full={fullAddress(r.postalCode, r.prefecture, r.address1, r.address2)}
                masked={maskAddress(r.postalCode, r.prefecture)}
              />
            ),
          },
        ]}
      />
      <SectionTitle>属性</SectionTitle>
      <DescList
        items={[
          { label: '性別', children: r.gender },
          { label: '生年月日', children: formatDate(r.birthDate) },
          { label: '年齢', children: `${r.age} 歳` },
          { label: '職業', children: r.occupation },
        ]}
      />
      <SectionTitle>利用状況</SectionTitle>
      <DescList
        items={[
          { label: '登録日', children: formatDate(r.registeredAt) },
          { label: '登録経路', children: r.route },
          {
            label: '紹介者',
            // 同じ機能（会員）なので、このタブのままサイドピークの中身を切り替える
            children: r.referrer && r.referrerId ? (
              <>
                {r.referrer}（<RecordLink feature="members" id={r.referrerId} />）
              </>
            ) : (
              '-'
            ),
          },
          { label: '最終ログイン', children: formatDateTime(r.lastLoginAt) },
          { label: '端末', children: r.appInstalled ? `${r.device}（アプリ利用あり）` : r.device },
          { label: 'LINE 連携', children: r.line ? 'あり' : 'なし' },
          { label: 'メルマガ', children: r.newsletter ? '受信' : '停止' },
          { label: 'DM 送付', children: r.dmAllowed ? '可' : '不可' },
        ]}
      />
      <SectionTitle>メモ</SectionTitle>
      <Typography.Paragraph style={{ marginBottom: 16 }} type={r.memo ? undefined : 'secondary'}>
        {r.memo || 'メモはありません'}
      </Typography.Paragraph>
    </>
  );
}

/* ---------- 購入履歴 ---------- */
const ORDER_COLUMNS: TableColumnsType<MemberOrder> = [
  // 受注は別の機能なので、受注の専用タブで開く（RecordLink）
  { title: '受注番号', dataIndex: 'orderNo', width: 200, render: (v: string) => <RecordLink feature="orders" id={v} /> },
  { title: '受注日時', dataIndex: 'orderedAt', width: 150, render: (v: string) => formatDateTime(v) },
  { title: '商品点数', dataIndex: 'itemCount', width: 90, align: 'right', render: (v: number) => `${v} 点` },
  { title: '合計金額', dataIndex: 'amount', width: 120, align: 'right', render: (v: number) => formatYen(v) },
  { title: '受注ステータス', dataIndex: 'status', width: 120, render: (v: string) => statusTag(ORDER_STATUS_COLORS)(v) },
];

function OrdersTab({ r }: { r: Member }) {
  if (r.purchaseCount === 0) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="購入履歴はありません" style={{ padding: '32px 0' }} />;
  }
  const orders = memberOrders(r, 10);
  return (
    <>
      <SectionTitle
        extra={
          r.purchaseCount > orders.length ? (
            <RecordLink feature="orders">受注一覧を開く</RecordLink>
          ) : undefined
        }
      >
        直近の受注（{orders.length} / {formatNumber(r.purchaseCount)} 件）
      </SectionTitle>
      <Table<MemberOrder> size="small" rowKey="orderNo" pagination={false} columns={ORDER_COLUMNS} dataSource={orders} />
    </>
  );
}

/* ---------- ポイント ---------- */
const POINT_COLUMNS: TableColumnsType<PointEntry> = [
  { title: '日時', dataIndex: 'at', width: 150, render: (v: string) => formatDateTime(v) },
  { title: '区分', dataIndex: 'kind', width: 80, render: (v: string) => statusTag(POINT_KIND_COLORS)(v) },
  {
    title: 'ポイント',
    dataIndex: 'delta',
    width: 100,
    align: 'right',
    render: (v: number) => (
      <Typography.Text type={v < 0 ? 'secondary' : undefined}>{`${v > 0 ? '+' : ''}${formatNumber(v)} pt`}</Typography.Text>
    ),
  },
  { title: '残高', dataIndex: 'balance', width: 100, align: 'right', render: (v: number) => `${formatNumber(v)} pt` },
  { title: '摘要', dataIndex: 'note', ellipsis: true },
];

function PointsTab({ r }: { r: Member }) {
  const history = memberPointHistory(r);
  return (
    <>
      <SectionTitle>ポイント</SectionTitle>
      <DescList
        items={[
          { label: '保有ポイント', children: `${formatNumber(r.points)} pt` },
          {
            label: '失効予定',
            children:
              r.expiringPoints > 0 ? `${formatNumber(r.expiringPoints)} pt（${formatDate(r.pointExpireDate)} 失効）` : 'なし',
          },
        ]}
      />
      <SectionTitle>ポイントの履歴</SectionTitle>
      {history.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="ポイントの履歴はありません" />
      ) : (
        <Table<PointEntry>
          size="small"
          rowKey={(e) => `${e.at}-${e.kind}-${e.delta}`}
          pagination={false}
          columns={POINT_COLUMNS}
          dataSource={history}
        />
      )}
    </>
  );
}

/* ---------- お問い合わせ ---------- */
const INQUIRY_COLUMNS: TableColumnsType<Inquiry> = [
  { title: '受付日時', dataIndex: 'at', width: 150, render: (v: string) => formatDateTime(v) },
  { title: '件名', dataIndex: 'subject', ellipsis: true },
  { title: '状態', dataIndex: 'status', width: 90, render: (v: string) => statusTag(INQUIRY_COLORS)(v) },
  { title: '担当者', dataIndex: 'assignee', width: 110 },
];

function InquiriesTab({ r }: { r: Member }) {
  const list = memberInquiries(r);
  if (list.length === 0) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="お問い合わせはありません" style={{ padding: '32px 0' }} />;
  }
  return (
    <>
      <SectionTitle>お問い合わせ（{list.length} 件）</SectionTitle>
      <Table<Inquiry> size="small" rowKey="at" pagination={false} columns={INQUIRY_COLUMNS} dataSource={list} />
    </>
  );
}

/* ---------- 履歴 ---------- */
function HistoryTab({ r }: { r: Member }) {
  return (
    <Timeline
      style={{ paddingTop: 8 }}
      items={memberHistory(r).map((e) => ({
        color: e.color,
        children: (
          <>
            <div>{e.text}</div>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {formatDateTime(e.at)}　操作者: {e.actor}
            </Typography.Text>
          </>
        ),
      }))}
    />
  );
}

/* ---------- 編集フォーム ---------- */
function EditForm({ r }: { r: Member }) {
  const section = (title: string, extra?: ReactNode) => (
    <Col span={24}>
      <SectionTitle extra={extra}>{title}</SectionTitle>
    </Col>
  );
  return (
    <Form layout="vertical" initialValues={{ ...r, assignee: r.assignee || undefined, address: `${r.address1} ${r.address2}`.trim() }}>
      <Row gutter={24}>
        {section('会員')}
        <Col span={12}>
          <Form.Item label="氏名" name="name" rules={[{ required: true, message: '氏名を入力してください' }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="フリガナ" name="kana" rules={[{ required: true, message: 'フリガナを入力してください' }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="会員ステータス" name="status" rules={[{ required: true }]}>
            <Select options={opts(MEMBER_STATUSES)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="会員グループ" name="group" rules={[{ required: true }]}>
            <Select options={opts(MEMBER_GROUPS)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="担当者" name="assignee">
            <Select allowClear placeholder="未割当" options={opts(STAFF)} />
          </Form.Item>
        </Col>
        {section(
          '連絡先',
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            編集画面を開いた操作は操作ログに記録されます
          </Typography.Text>,
        )}
        <Col span={12}>
          <Form.Item
            label="メールアドレス"
            name="email"
            rules={[{ required: true, message: 'メールアドレスを入力してください' }, { type: 'email', message: '形式が正しくありません' }]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="電話番号" name="phone">
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="郵便番号" name="postalCode">
            <Input prefix="〒" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="都道府県" name="prefecture">
            <Select showSearch options={opts(PREFECTURES)} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="住所（市区町村・番地・建物）" name="address">
            <Input />
          </Form.Item>
        </Col>
        {section('配信設定')}
        <Col span={12}>
          <Form.Item label="メルマガ" name="newsletter" valuePropName="checked">
            <Switch checkedChildren="受信" unCheckedChildren="停止" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="LINE 連携" name="line" valuePropName="checked" extra="連携は会員本人が行います（ここでは解除のみ）">
            <Switch checkedChildren="あり" unCheckedChildren="なし" disabled={!r.line} />
          </Form.Item>
        </Col>
        {section('メモ')}
        <Col span={24}>
          <Form.Item name="memo">
            <Input.TextArea rows={4} placeholder="社内向けのメモ（会員には表示されません）" />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );
}

/* ---------- ピークの設定 ---------- */
export const PEEK: PeekConfig<Member> = {
  subtitle: (r) => r.memberId,
  title: (r) => `${r.name} 様`,
  status: (r) => (
    <>
      {statusTag(STATUS_COLORS)(r.status)}
      <RankTag rank={r.rank} />
    </>
  ),
  stats: (r) => [
    { title: '累計購入金額', value: r.totalAmount, prefix: '¥' },
    { title: '購入回数', value: r.purchaseCount, suffix: '回' },
    { title: '保有ポイント', value: r.points, suffix: 'pt' },
    { title: '最終購入日', value: formatDate(r.lastPurchaseAt) },
  ],
  tabs: (r) => [
    { key: 'basic', label: '基本情報', children: <BasicTab key={r.memberId} r={r} /> },
    { key: 'orders', label: '購入履歴', children: <OrdersTab r={r} /> },
    { key: 'points', label: 'ポイント', children: <PointsTab r={r} /> },
    { key: 'inquiries', label: 'お問い合わせ', children: <InquiriesTab r={r} /> },
    { key: 'history', label: '履歴', children: <HistoryTab r={r} /> },
  ],
  editForm: (r) => <EditForm key={r.memberId} r={r} />,
  moreActions: () => [
    { key: 'points', label: 'ポイントを付与' },
    { key: 'password', label: 'パスワード再設定メールを送信' },
    { key: 'log', label: '操作ログを表示' },
    { type: 'divider' },
    { key: 'blacklist', label: 'ブラックリストに登録', danger: true },
  ],
};
