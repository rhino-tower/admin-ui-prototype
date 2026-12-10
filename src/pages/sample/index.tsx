/**
 * 見本画面「本日の作業」。ListPage の使い方の手本（商品・受注・会員の各画面はこれを写して作る）。
 */
import { App, Button, Col, DatePicker, Form, Input, InputNumber, Row, Select, Timeline } from 'antd';
import { DownloadOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-components';
import dayjs from 'dayjs';
import {
  DescList,
  ListPage,
  SectionTitle,
  TRI_STATE_OPTIONS,
  formatDate,
  formatDateTime,
  formatNumber,
  statusTag,
  toOptions,
  type FilterDef,
  type PeekConfig,
  type SavedView,
  type StatusColor,
} from '../../components/ListPage';
import { createMockServer } from '../../mock';
import { ASSIGNEES, TASK_CATEGORIES, TASK_STATUSES, generateTasks, type Task } from '../../mock/sample';
import { PREFECTURES } from '../../mock/random';

const STATUS_COLORS: Record<string, StatusColor> = {
  未着手: 'default',
  進行中: 'blue',
  確認待ち: 'orange',
  完了: 'green',
  保留: 'red',
};
const PRIORITY_COLORS: Record<string, StatusColor> = { 高: 'red', 中: 'gold', 低: 'default' };

/* ---------- 絞り込み条件（3グループ・10件、quick は 3件） ---------- */
const FILTERS: FilterDef[] = [
  { key: 'keyword', label: 'キーワード', wide: true, group: '基本', type: 'text', quick: true, placeholder: 'タスクID・件名・顧客名' },
  { key: 'status', label: 'ステータス', group: '基本', type: 'multiSelect', quick: true, options: toOptions(TASK_STATUSES) },
  { key: 'priority', label: '優先度', group: '基本', type: 'select', options: toOptions(['高', '中', '低']) },
  { key: 'category', label: '区分', group: '基本', type: 'checkboxGroup', options: toOptions(TASK_CATEGORIES) },
  { key: 'assignee', label: '担当者', group: '担当・顧客', type: 'multiSelect', options: toOptions(ASSIGNEES) },
  { key: 'customer', label: '顧客名', group: '担当・顧客', type: 'text' },
  { key: 'prefecture', label: '都道府県', group: '担当・顧客', type: 'multiSelect', options: toOptions(PREFECTURES) },
  { key: 'dueDate', label: '期限', group: '日付・数値', type: 'dateRange', quick: true },
  { key: 'estimateHours', label: '見積工数', group: '日付・数値', type: 'numberRange', unit: '時間' },
  { key: 'hasAttachment', label: '添付ファイル', group: '日付・数値', type: 'radio', options: TRI_STATE_OPTIONS },
];

const SAVED_VIEWS: SavedView[] = [
  { key: 'all', label: 'すべて', filters: {} },
  { key: 'open', label: '未完了', filters: { status: ['未着手', '進行中', '確認待ち'] } },
];

/* ---------- 擬似サーバー（2,000件） ---------- */
const server = createMockServer<Task>(generateTasks(2000), {
  key: 'taskId',
  searchFields: ['taskId', 'subject', 'customer'],
  filterDefs: FILTERS,
});

/* ---------- 列（キー・名前は左固定、数値は右寄せ） ---------- */
const COLUMNS: ProColumns<Task>[] = [
  {
    title: 'タスクID',
    dataIndex: 'taskId',
    width: 120,
    fixed: 'left',
    sorter: true,
    render: (_, r) => <a>{r.taskId}</a>,
  },
  { title: '件名', dataIndex: 'subject', width: 280, fixed: 'left' },
  { title: 'ステータス', dataIndex: 'status', width: 100, render: (_, r) => statusTag(STATUS_COLORS)(r.status) },
  { title: '優先度', dataIndex: 'priority', width: 80, sorter: true, render: (_, r) => statusTag(PRIORITY_COLORS)(r.priority) },
  { title: '区分', dataIndex: 'category', width: 130 },
  { title: '担当者', dataIndex: 'assignee', width: 120 },
  { title: '顧客名', dataIndex: 'customer', width: 220 },
  { title: '都道府県', dataIndex: 'prefecture', width: 100 },
  { title: '期限', dataIndex: 'dueDate', width: 110, sorter: true, render: (_, r) => formatDate(r.dueDate) },
  {
    title: '見積工数',
    dataIndex: 'estimateHours',
    width: 100,
    align: 'right',
    sorter: true,
    render: (_, r) => `${formatNumber(r.estimateHours, 1)} 時間`,
  },
  { title: '添付', dataIndex: 'hasAttachment', width: 70, render: (_, r) => (r.hasAttachment ? 'あり' : '-') },
  { title: '作成日時', dataIndex: 'createdAt', width: 150, sorter: true, render: (_, r) => formatDateTime(r.createdAt) },
  { title: '更新日時', dataIndex: 'updatedAt', width: 150, sorter: true, render: (_, r) => formatDateTime(r.updatedAt) },
];

/* ---------- サイドピーク（2タブ＋編集フォーム） ---------- */
const PEEK: PeekConfig<Task> = {
  subtitle: (r) => r.taskId,
  title: (r) => r.subject,
  status: (r) => statusTag(STATUS_COLORS)(r.status),
  stats: (r) => [
    { title: '見積工数', value: r.estimateHours, precision: 1, suffix: '時間' },
    { title: '期限', value: formatDate(r.dueDate) },
    { title: '期限まで', value: dayjs(r.dueDate).diff(dayjs('2026-12-10'), 'day'), suffix: '日' },
    { title: '優先度', value: r.priority },
  ],
  tabs: (r) => [
    {
      key: 'basic',
      label: '基本情報',
      children: (
        <>
          <SectionTitle>タスク</SectionTitle>
          <DescList
            items={[
              { label: 'タスクID', children: r.taskId },
              { label: 'ステータス', children: statusTag(STATUS_COLORS)(r.status) },
              { label: '件名', children: r.subject, span: 2 },
              { label: '区分', children: r.category },
              { label: '優先度', children: r.priority },
              { label: '担当者', children: r.assignee },
              { label: '期限', children: formatDate(r.dueDate) },
            ]}
          />
          <SectionTitle>顧客</SectionTitle>
          <DescList
            items={[
              { label: '顧客名', children: r.customer },
              { label: '都道府県', children: r.prefecture },
              { label: 'メモ', children: r.memo || '-', span: 2 },
            ]}
          />
        </>
      ),
    },
    {
      key: 'history',
      label: '履歴',
      children: (
        <Timeline
          style={{ paddingTop: 8 }}
          items={[
            { color: 'blue', children: `${formatDateTime(r.updatedAt)}　${r.assignee} がステータスを「${r.status}」に変更` },
            { color: 'gray', children: `${formatDateTime(r.createdAt)}　${r.assignee} に割り当て` },
            { color: 'gray', children: `${formatDateTime(r.createdAt)}　システムがタスクを作成` },
          ]}
        />
      ),
    },
  ],
  editForm: (r) => (
    <Form
      layout="vertical"
      initialValues={{ ...r, dueDate: dayjs(r.dueDate) }}
      key={r.taskId}
    >
      <Row gutter={24}>
        <Col span={24}>
          <Form.Item label="件名" name="subject" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="ステータス" name="status">
            <Select options={toOptions(TASK_STATUSES).map((o) => ({ label: o.label, value: String(o.value) }))} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="優先度" name="priority">
            <Select options={['高', '中', '低'].map((v) => ({ label: v, value: v }))} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="担当者" name="assignee">
            <Select options={ASSIGNEES.map((v) => ({ label: v, value: v }))} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="期限" name="dueDate">
            <DatePicker style={{ width: '100%' }} format="YYYY/MM/DD" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="見積工数" name="estimateHours">
            <InputNumber style={{ width: '100%' }} min={0} step={0.5} suffix="時間" />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="メモ" name="memo">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  ),
};

export default function SamplePage() {
  const { message } = App.useApp();
  return (
    <ListPage<Task>
      title="本日の作業"
      breadcrumb={[{ title: 'ダッシュボード' }, { title: '本日の作業' }]}
      headerActions={
        <>
          <Button icon={<UploadOutlined />}>CSV 取込</Button>
          <Button icon={<DownloadOutlined />}>エクスポート</Button>
          <Button type="primary" icon={<PlusOutlined />}>
            新規登録
          </Button>
        </>
      }
      savedViews={SAVED_VIEWS}
      filters={FILTERS}
      columns={COLUMNS}
      rowKey="taskId"
      query={server.query}
      getOne={server.getOne}
      batchActions={({ selectedRowKeys }) => (
        <>
          <Button size="small" onClick={() => message.info(`${selectedRowKeys.length} 件を一括更新（試作）`)}>
            一括更新
          </Button>
          <Button size="small">CSV 出力</Button>
          <Button size="small" danger>
            削除
          </Button>
        </>
      )}
      peek={PEEK}
      storageKey="sample-tasks"
    />
  );
}
