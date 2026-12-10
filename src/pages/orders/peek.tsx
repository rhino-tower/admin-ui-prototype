/**
 * 受注のサイドピーク（全画面詳細と共通）: 受注内容／注文者・配送先／支払・出荷／履歴＋編集フォーム。
 */
import { Col, DatePicker, Divider, Flex, Form, Input, Row, Select, Steps, Table, Timeline, Typography } from 'antd';
import type { StepsProps, TableColumnsType, TimelineProps } from 'antd';
import dayjs from 'dayjs';
import {
  DescList,
  RecordLink,
  SectionTitle,
  formatDate,
  formatDateTime,
  formatNumber,
  formatYen,
  type PeekConfig,
} from '../../components/ListPage';
import { PREFECTURES } from '../../mock/random';
import {
  ASSIGNEES,
  CARRIERS,
  CHANNELS,
  ORDER_STATUSES,
  SHIPPING_METHODS,
  TIME_SLOTS,
  lineItems,
  type LineItem,
  type Order,
} from '../../mock/orders';
import { paymentTagOf, shippingTagOf, statusTagOf } from './columns';

const opts = (list: readonly string[]) => list.map((v) => ({ label: v, value: v }));
const short = (v: string | null) => (v ? dayjs(v).format('MM/DD HH:mm') : undefined);
const DEFERRED = new Set(['代金引換', '後払い']);

/* ---------- 進み具合（受付 → 入金 → 出荷準備 → 出荷 → 配送完了） ---------- */

function progressSteps(r: Order): StepsProps['items'] {
  const deferred = DEFERRED.has(r.paymentMethod);
  const steps: { title: string; at: string | null; skippable?: boolean; note?: string }[] = [
    { title: '受付', at: r.confirmedAt || r.status === 'キャンセル' ? r.orderedAt : null, note: `${short(r.orderedAt)} 確認待ち` },
    {
      title: '入金',
      at: r.paidAt,
      skippable: deferred,
      note: r.paymentMethod === '代金引換' ? '配達時に回収' : r.paymentMethod === '後払い' ? '配達後に請求' : '入金待ち',
    },
    {
      title: '出荷準備',
      at: r.shippedAt ? r.shipInstructedAt : null,
      note: r.shipInstructedAt && !r.shippedAt ? `${short(r.shipInstructedAt)} 指示済み` : undefined,
    },
    { title: '出荷', at: r.shippedAt },
    { title: '配送完了', at: r.deliveredAt },
  ];
  // 進行中の段 = まだ済んでいない最初の段（代引・後払いの入金は後回しなので飛ばす）
  const current = steps.findIndex((s) => !s.at && !s.skippable);
  return steps.map((s, i) => {
    const done = Boolean(s.at);
    if (r.status === 'キャンセル' && i === current) {
      return { title: 'キャンセル', status: 'error', description: short(r.cancelledAt) };
    }
    if (r.status === '返品' && i === steps.length - 1) {
      return { title: '返品', status: 'error', description: short(r.returnedAt) };
    }
    if (done) return { title: s.title, status: 'finish', description: short(s.at) };
    if (i === current) return { title: s.title, status: 'process', description: s.note ?? '対応待ち' };
    return { title: s.title, status: 'wait', description: s.skippable ? s.note : undefined };
  });
}

/* ---------- 明細と金額 ---------- */

const ITEM_COLUMNS: TableColumnsType<LineItem> = [
  { title: '商品コード', dataIndex: 'code', width: 100 },
  { title: '商品名', dataIndex: 'name', ellipsis: true },
  { title: 'SKU', dataIndex: 'sku', width: 110 },
  { title: '単価', dataIndex: 'unitPrice', width: 100, align: 'right', render: (v: number) => formatYen(v) },
  { title: '数量', dataIndex: 'quantity', width: 60, align: 'right', render: (v: number) => formatNumber(v) },
  { title: '小計', dataIndex: 'amount', width: 110, align: 'right', render: (v: number) => formatYen(v) },
];

function AmountRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Flex justify="space-between">
      <Typography.Text type={strong ? undefined : 'secondary'} strong={strong}>
        {label}
      </Typography.Text>
      <Typography.Text strong={strong} style={strong ? { fontSize: 16 } : undefined}>
        {value}
      </Typography.Text>
    </Flex>
  );
}

function Amounts({ r }: { r: Order }) {
  return (
    <Flex justify="flex-end" style={{ marginTop: 16 }}>
      <Flex vertical gap={6} style={{ width: 280 }}>
        <AmountRow label="小計" value={formatYen(r.subtotal)} />
        <AmountRow label="送料" value={formatYen(r.shippingFee)} />
        <AmountRow label="手数料" value={formatYen(r.fee)} />
        <AmountRow label={r.coupon ? `値引（${r.coupon}）` : '値引'} value={r.discount ? `-${formatYen(r.discount)}` : formatYen(0)} />
        <AmountRow label="ポイント利用" value={r.pointsUsed ? `-${formatYen(r.pointsUsed)}` : formatYen(0)} />
        <Divider style={{ margin: '4px 0' }} />
        <AmountRow label="合計" value={formatYen(r.total)} strong />
        {r.refundAmount > 0 && <AmountRow label="返金額" value={`-${formatYen(r.refundAmount)}`} />}
      </Flex>
    </Flex>
  );
}

/* ---------- 履歴 ---------- */

interface OrderEvent {
  at: string;
  label: string;
  by: string;
  color: string;
}

function orderEvents(r: Order): OrderEvent[] {
  const staffChannel = r.channel === '電話受注' || r.channel === '店舗';
  const ev: (OrderEvent | null)[] = [
    { at: r.orderedAt, label: `受注受付（${r.channel}）`, by: staffChannel ? r.assignee : 'システム', color: 'gray' },
    r.confirmedAt ? { at: r.confirmedAt, label: '受注内容を確認', by: r.assignee, color: 'blue' } : null,
    r.paidAt
      ? {
          at: r.paidAt,
          label:
            r.paymentMethod === '銀行振込'
              ? `入金確認（銀行振込 ${formatYen(r.total)}）`
              : r.paymentMethod === 'ポイント全額'
                ? `入金確認（ポイント ${formatNumber(r.pointsUsed)} pt）`
                : `入金確認（${r.paymentMethod} ${formatYen(r.total)}）`,
          by: r.paymentMethod === '銀行振込' ? r.assignee : 'システム',
          color: 'blue',
        }
      : null,
    r.shipInstructedAt ? { at: r.shipInstructedAt, label: `出荷指示（${r.warehouse}）`, by: r.assignee, color: 'blue' } : null,
    r.shippedAt ? { at: r.shippedAt, label: `出荷完了（${r.carrier} ${r.trackingNo ?? ''}）`, by: 'システム', color: 'blue' } : null,
    r.deliveredAt ? { at: r.deliveredAt, label: '配送完了（配送業者から連携）', by: 'システム', color: 'green' } : null,
    r.returnedAt ? { at: r.returnedAt, label: '返品を受け付け', by: r.assignee, color: 'red' } : null,
    r.cancelledAt
      ? {
          at: r.cancelledAt,
          label: `キャンセル（${r.cancelReason ?? 'お客様都合'}）`,
          by: r.cancelReason === '入金期限切れ' ? 'システム' : r.assignee,
          color: 'red',
        }
      : null,
    r.refundedAt ? { at: r.refundedAt, label: `返金処理（${formatYen(r.refundAmount)}）`, by: r.assignee, color: 'gray' } : null,
  ];
  return ev.filter((e): e is OrderEvent => e != null).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}

function historyItems(r: Order): TimelineProps['items'] {
  return orderEvents(r).map((e) => ({
    color: e.color,
    children: (
      <>
        <div>{e.label}</div>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {formatDateTime(e.at)}　{e.by}
        </Typography.Text>
      </>
    ),
  }));
}

/* ---------- 編集フォーム ---------- */

function OrderEditForm({ r }: { r: Order }) {
  return (
    <Form
      layout="vertical"
      key={r.orderNo}
      initialValues={{
        ...r,
        desiredDate: r.desiredDate ? dayjs(r.desiredDate) : null,
        scheduledShipDate: r.scheduledShipDate ? dayjs(r.scheduledShipDate) : null,
      }}
    >
      <SectionTitle>受注</SectionTitle>
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item label="受注ステータス" name="status" rules={[{ required: true }]}>
            <Select options={opts(ORDER_STATUSES)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="担当者" name="assignee" rules={[{ required: true }]}>
            <Select options={opts(ASSIGNEES)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="販売チャネル" name="channel">
            <Select options={opts(CHANNELS)} />
          </Form.Item>
        </Col>
      </Row>
      <SectionTitle>配送先</SectionTitle>
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item label="氏名" name="shipName" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="電話番号" name="shipPhone" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="郵便番号"
            name="shipPostal"
            rules={[{ required: true }, { pattern: /^\d{3}-\d{4}$/, message: '000-0000 の形で入力してください' }]}
          >
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="都道府県" name="prefecture" rules={[{ required: true }]}>
            <Select showSearch options={opts(PREFECTURES)} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="住所" name="shipAddress" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="配達希望日" name="desiredDate">
            <DatePicker style={{ width: '100%' }} format="YYYY/MM/DD" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="時間帯" name="timeSlot">
            <Select options={opts(TIME_SLOTS)} />
          </Form.Item>
        </Col>
      </Row>
      <SectionTitle>出荷</SectionTitle>
      <Row gutter={24}>
        <Col span={12}>
          <Form.Item label="配送方法" name="shippingMethod" rules={[{ required: true }]}>
            <Select options={opts(SHIPPING_METHODS)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="配送業者" name="carrier" rules={[{ required: true }]}>
            <Select options={opts(CARRIERS)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="伝票番号" name="trackingNo" rules={[{ pattern: /^\d{12}$/, message: '12桁の数字で入力してください' }]}>
            <Input placeholder="出荷後に入力" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="出荷予定日" name="scheduledShipDate">
            <DatePicker style={{ width: '100%' }} format="YYYY/MM/DD" />
          </Form.Item>
        </Col>
      </Row>
      <SectionTitle>備考</SectionTitle>
      <Form.Item name="note">
        <Input.TextArea rows={4} placeholder="お客様からの要望・社内連絡など" />
      </Form.Item>
    </Form>
  );
}

/* ---------- PeekConfig ---------- */

const yesNo = (v: boolean) => (v ? 'あり' : 'なし');

export const PEEK: PeekConfig<Order> = {
  subtitle: (r) => r.orderNo,
  title: (r) => `${r.customerName} 様`,
  status: (r) => statusTagOf(r.status),
  stats: (r) => [
    { title: '合計金額', value: r.total, prefix: '¥' },
    { title: '商品点数', value: r.itemCount, suffix: '点' },
    { title: '支払状況', value: r.paymentStatus },
    { title: '出荷予定日', value: formatDate(r.scheduledShipDate) },
  ],
  tabs: (r) => [
    {
      key: 'content',
      label: '受注内容',
      children: (
        <>
          <SectionTitle>進み具合</SectionTitle>
          <Steps size="small" items={progressSteps(r)} style={{ marginBottom: 8 }} />
          <SectionTitle extra={<Typography.Text type="secondary">{`${r.lineCount} 行・${r.itemCount} 点`}</Typography.Text>}>
            明細
          </SectionTitle>
          <Table<LineItem> size="small" rowKey="no" pagination={false} columns={ITEM_COLUMNS} dataSource={lineItems(r)} />
          <Amounts r={r} />
        </>
      ),
    },
    {
      key: 'customer',
      label: '注文者・配送先',
      children: (
        <>
          <SectionTitle>注文者</SectionTitle>
          <DescList
            items={[
              { label: '会員 ID', children: <RecordLink feature="members" id={r.memberId} /> },
              { label: '会員ランク', children: r.memberRank },
              { label: '氏名', children: r.customerName },
              { label: 'フリガナ', children: r.customerKana },
              { label: '電話番号', children: r.customerPhone },
              { label: 'メールアドレス', children: r.customerEmail },
              { label: '購入回数', children: `${formatNumber(r.customerOrderCount)} 回${r.firstPurchase ? '（初回購入）' : ''}` },
              { label: '都道府県', children: r.customerPrefecture },
            ]}
          />
          <SectionTitle>配送先</SectionTitle>
          <DescList
            items={[
              { label: '氏名', children: `${r.shipName}（${r.shipKana}）` },
              { label: '電話番号', children: r.shipPhone },
              { label: '住所', children: `〒${r.shipPostal} ${r.prefecture}${r.shipAddress}`, span: 2 },
              { label: '配達希望日', children: formatDate(r.desiredDate) },
              { label: '時間帯', children: r.timeSlot },
              { label: 'ギフト設定', children: r.gift ? 'あり（ギフト包装・金額表記なし）' : 'なし' },
              { label: '定期・予約', children: r.subscription ? '定期受注' : r.preorder ? '予約受注' : '-' },
              { label: '備考', children: r.note || '-', span: 2 },
            ]}
          />
        </>
      ),
    },
    {
      key: 'payment',
      label: '支払・出荷',
      children: (
        <>
          <SectionTitle>支払</SectionTitle>
          <DescList
            items={[
              { label: '支払方法', children: r.paymentMethod },
              { label: '支払状況', children: paymentTagOf(r.paymentStatus) },
              { label: '入金日時', children: formatDateTime(r.paidAt) },
              { label: '決済 ID', children: r.paymentId ?? '-' },
              { label: 'クーポン', children: r.coupon ? `${r.coupon}（-${formatYen(r.discount)}）` : '-' },
              { label: 'ポイント利用', children: `${formatNumber(r.pointsUsed)} pt` },
              ...(r.refundedAt
                ? [
                    { label: '返金日時', children: formatDateTime(r.refundedAt) },
                    { label: '返金額', children: formatYen(r.refundAmount) },
                  ]
                : []),
            ]}
          />
          <SectionTitle>出荷</SectionTitle>
          <DescList
            items={[
              { label: '出荷状況', children: shippingTagOf(r.shippingStatus) },
              { label: '配送方法', children: r.shippingMethod },
              { label: '配送業者', children: r.carrier },
              { label: '伝票番号', children: r.trackingNo ?? '-' },
              { label: '出荷予定日', children: formatDate(r.scheduledShipDate) },
              { label: '出荷日', children: formatDate(r.shippedDate) },
              { label: '配送完了日', children: formatDate(r.deliveredDate) },
              { label: '出荷倉庫', children: r.warehouse },
              { label: 'ギフト', children: yesNo(r.gift) },
              { label: 'モール注文番号', children: r.mallOrderNo || '-' },
            ]}
          />
        </>
      ),
    },
    {
      key: 'history',
      label: '履歴',
      children: <Timeline style={{ paddingTop: 8 }} items={historyItems(r)} />,
    },
  ],
  editForm: (r) => <OrderEditForm r={r} />,
  moreActions: () => [
    { key: 'delivery-note', label: '納品書を印刷' },
    { key: 'duplicate', label: '受注を複製' },
    { key: 'mail', label: '確認メールを再送' },
    { type: 'divider' },
    { key: 'cancel', label: '受注をキャンセル', danger: true },
  ],
};
