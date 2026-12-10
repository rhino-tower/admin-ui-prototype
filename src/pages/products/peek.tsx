/** 商品のサイドピーク／全画面詳細（仕様 §5・§6.1） */
import { Col, DatePicker, Empty, Form, Input, InputNumber, Row, Select, Space, Table, Tag, Timeline, Typography } from 'antd';
import type { TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import {
  DescList,
  SectionTitle,
  formatDate,
  formatDateTime,
  formatNumber,
  formatYen,
  type PeekConfig,
} from '../../components/ListPage';
import {
  BRANDS,
  CATEGORY_DEFS,
  POINT_RATES,
  PRODUCT_STATUSES,
  PRODUCT_TAGS,
  SALES_CHANNELS,
  SHIPPING_CLASSES,
  SUPPLIERS,
  TAX_CLASSES,
  productHistory,
  productSkus,
  type Product,
  type ProductSku,
} from '../../mock/products';
import { formatRating, formatWeight, productStatusTag, stockStatusTag } from './columns';
import { ImageTile } from './parts';

const yesNo = (v: boolean, yes = 'あり', no = 'なし') => (v ? yes : no);
const tagList = (list: string[]) =>
  list.length === 0 ? (
    '-'
  ) : (
    <Space size={[0, 4]} wrap>
      {list.map((t) => (
        <Tag key={t}>{t}</Tag>
      ))}
    </Space>
  );

const SKU_COLUMNS: TableColumnsType<ProductSku> = [
  { title: 'SKU コード', dataIndex: 'skuCode', width: 150 },
  { title: 'カラー', dataIndex: 'color', width: 110, ellipsis: true },
  { title: 'サイズ', dataIndex: 'size', width: 90, ellipsis: true },
  { title: '価格', dataIndex: 'price', width: 100, align: 'right', render: (v: number) => formatYen(v) },
  { title: '在庫数', dataIndex: 'stock', width: 80, align: 'right', render: (v: number) => formatNumber(v) },
  { title: '引当数', dataIndex: 'allocated', width: 80, align: 'right', render: (v: number) => formatNumber(v) },
  { title: '在庫状況', dataIndex: 'stockStatus', width: 100, render: (v: string) => stockStatusTag(v) },
];

const IMAGE_LABELS = ['正面', '斜め', '使用イメージ', '詳細', 'パッケージ', 'サイズ比較'];

const toSelect = (list: readonly string[]) => list.map((v) => ({ label: v, value: v }));
const CATEGORY_SELECT = CATEGORY_DEFS.map((c) => ({
  label: c.l1,
  title: c.l1,
  options: Object.keys(c.l2).map((l2) => ({ label: `${c.l1} / ${l2}`, value: `${c.l1} / ${l2}` })),
}));
const yenFormatter = (v: number | string | undefined) => (v == null || v === '' ? '' : Number(v).toLocaleString('ja-JP'));
const yenParser = (v: string | undefined) => Number((v ?? '').replace(/[^\d]/g, ''));

export const PEEK: PeekConfig<Product> = {
  subtitle: (r) => r.productCode,
  title: (r) => r.name,
  status: (r) => productStatusTag(r.status),
  stats: (r) => [
    { title: '販売価格（税込）', value: r.salePrice, prefix: '¥' },
    { title: '在庫数', value: r.stock, suffix: '個' },
    { title: '売上数（30日）', value: r.sales30d, suffix: '個' },
    r.avgRating == null
      ? { title: '平均評価', value: '-' }
      : { title: '平均評価', value: r.avgRating, precision: 1, prefix: '★', suffix: `（${formatNumber(r.reviewCount)}件）` },
  ],
  tabs: (r) => {
    const skus = productSkus(r);
    const history = productHistory(r);
    return [
      {
        key: 'basic',
        label: '基本情報',
        children: (
          <>
            <SectionTitle>商品</SectionTitle>
            <DescList
              items={[
                { label: '商品名', children: r.name, span: 2 },
                { label: 'ステータス', children: productStatusTag(r.status) },
                { label: 'ブランド', children: r.brand },
                { label: '仕入先', children: r.supplier },
                { label: '画像', children: `${r.imageCount} 枚` },
                { label: '登録日時', children: `${formatDateTime(r.createdAt)}（${r.createdBy}）` },
                { label: '更新日時', children: `${formatDateTime(r.updatedAt)}（${r.updatedBy}）` },
                { label: 'メモ', children: r.memo || '-', span: 2 },
              ]}
            />
            <SectionTitle>分類</SectionTitle>
            <DescList
              items={[
                { label: '大カテゴリ', children: r.categoryL1 },
                { label: '小カテゴリ', children: r.categoryL2 },
                { label: 'タグ', children: tagList(r.tags), span: 2 },
              ]}
            />
            <SectionTitle>コード類</SectionTitle>
            <DescList
              items={[
                { label: '商品コード', children: r.productCode },
                { label: 'JAN コード', children: r.jan },
                { label: '型番', children: r.modelNo },
                { label: 'SKU 数', children: `${r.skuCount} 件` },
              ]}
            />
            <SectionTitle>説明文</SectionTitle>
            <Typography.Paragraph style={{ marginBottom: 0 }}>{r.description}</Typography.Paragraph>
          </>
        ),
      },
      {
        key: 'price',
        label: '価格・在庫',
        children: (
          <>
            <SectionTitle>価格</SectionTitle>
            <DescList
              items={[
                { label: '販売価格', children: `${formatYen(r.salePrice)}（税込）` },
                { label: '定価', children: `${formatYen(r.listPrice)}（税込）` },
                { label: '原価', children: `${formatYen(r.costPrice)}（税抜）` },
                { label: '粗利率', children: `${formatNumber(r.marginRate, 1)}%` },
                { label: '税区分', children: r.taxClass },
                { label: 'ポイント率', children: `${r.pointRate}%` },
                { label: 'セール対象', children: r.onSale ? (r.discountRate > 0 ? `対象（定価から ${r.discountRate}% 引き）` : '対象') : '対象外' },
              ]}
            />
            <SectionTitle>在庫</SectionTitle>
            <DescList
              items={[
                { label: '在庫数', children: `${formatNumber(r.stock)} 個` },
                { label: '在庫状況', children: stockStatusTag(r.stockStatus) },
                { label: '引当数', children: `${formatNumber(r.allocated)} 個` },
                { label: '有効在庫', children: `${formatNumber(r.availableStock)} 個` },
                { label: '予約数', children: `${formatNumber(r.reserved)} 個` },
                { label: '発注点', children: `${formatNumber(r.reorderPoint)} 個` },
                { label: '倉庫', children: r.warehouse },
              ]}
            />
            <SectionTitle extra={<Typography.Text type="secondary">{skus.length} 件</Typography.Text>}>SKU</SectionTitle>
            <Table<ProductSku>
              size="small"
              pagination={false}
              rowKey="skuCode"
              columns={SKU_COLUMNS}
              dataSource={skus}
              scroll={{ x: 710 }}
            />
          </>
        ),
      },
      {
        key: 'images',
        label: `画像（${r.imageCount}）`,
        children:
          r.imageCount === 0 ? (
            <Empty description="画像が登録されていません" style={{ padding: '48px 0' }} />
          ) : (
            <Row gutter={[16, 16]} style={{ paddingTop: 8 }}>
              {Array.from({ length: r.imageCount }, (_, i) => (
                <Col span={8} key={i}>
                  <ImageTile
                    l1={r.categoryL1}
                    index={i}
                    main={i === 0}
                    label={`${r.productCode.toLowerCase()}_${String(i + 1).padStart(2, '0')}.jpg（${IMAGE_LABELS[i]}）`}
                  />
                </Col>
              ))}
            </Row>
          ),
      },
      {
        key: 'sales',
        label: '販売設定',
        children: (
          <>
            <SectionTitle>販売</SectionTitle>
            <DescList
              items={[
                { label: '販売期間', children: `${formatDate(r.saleStart)} 〜 ${r.saleEnd ? formatDate(r.saleEnd) : '無期限'}`, span: 2 },
                { label: '販売チャネル', children: tagList(r.channels), span: 2 },
                { label: '予約販売', children: yesNo(r.reservable, '受け付ける', '受け付けない') },
                { label: '定期購入', children: yesNo(r.subscription, '対象', '対象外') },
                { label: 'ギフト対応', children: yesNo(r.giftWrap, '対応（包装・のし）', '非対応') },
                { label: 'セール対象', children: yesNo(r.onSale, '対象', '対象外') },
              ]}
            />
            <SectionTitle>配送</SectionTitle>
            <DescList
              items={[
                { label: '送料区分', children: r.shippingClass },
                { label: '配送サイズ', children: r.sizeClass },
                { label: '配送方法', children: tagList(r.deliveryMethods), span: 2 },
                { label: '重量', children: formatWeight(r.weight) },
                { label: '発送目安', children: r.leadTime },
                { label: 'メーカー直送', children: yesNo(r.directShip, 'はい', 'いいえ') },
                { label: '出荷倉庫', children: r.warehouse },
              ]}
            />
            <SectionTitle>実績（30日）</SectionTitle>
            <DescList
              items={[
                { label: '売上数', children: `${formatNumber(r.sales30d)} 個` },
                { label: '閲覧数', children: `${formatNumber(r.pageViews30d)} 回` },
                { label: 'お気に入り登録', children: `${formatNumber(r.favoriteCount)} 件` },
                { label: 'レビュー', children: `${formatRating(r.avgRating)}（${formatNumber(r.reviewCount)} 件）` },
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
            style={{ paddingTop: 16 }}
            items={history.map((h) => ({
              color: h.color,
              children: (
                <>
                  <Typography.Text type="secondary">
                    {formatDateTime(h.at)}　{h.by}
                  </Typography.Text>
                  <div>{h.text}</div>
                </>
              ),
            }))}
          />
        ),
      },
    ];
  },
  editForm: (r) => (
    <Form
      layout="vertical"
      key={r.productCode}
      initialValues={{
        ...r,
        saleStart: dayjs(r.saleStart),
        saleEnd: r.saleEnd ? dayjs(r.saleEnd) : null,
      }}
    >
      <Row gutter={24}>
        <Col span={24}>
          <Form.Item label="商品名" name="name" rules={[{ required: true, message: '商品名を入力してください' }]}>
            <Input maxLength={100} showCount />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="商品コード" name="productCode">
            <Input disabled />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="ステータス" name="status" rules={[{ required: true, message: 'ステータスを選んでください' }]}>
            <Select options={toSelect(PRODUCT_STATUSES)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="カテゴリ" name="category">
            <Select options={CATEGORY_SELECT} showSearch />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="ブランド" name="brand">
            <Select options={toSelect(BRANDS)} showSearch />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="JAN コード" name="jan">
            <Input maxLength={13} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="型番" name="modelNo">
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="仕入先" name="supplier">
            <Select options={toSelect(SUPPLIERS)} showSearch />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="タグ" name="tags">
            <Select mode="multiple" options={toSelect(PRODUCT_TAGS)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="販売価格（税込）" name="salePrice" rules={[{ required: true, message: '販売価格を入力してください' }]}>
            <InputNumber<number> style={{ width: '100%' }} min={0} prefix="¥" formatter={yenFormatter} parser={yenParser} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="定価（税込）" name="listPrice">
            <InputNumber<number> style={{ width: '100%' }} min={0} prefix="¥" formatter={yenFormatter} parser={yenParser} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="原価（税抜）" name="costPrice">
            <InputNumber<number> style={{ width: '100%' }} min={0} prefix="¥" formatter={yenFormatter} parser={yenParser} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="税区分" name="taxClass">
            <Select options={toSelect(TAX_CLASSES)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="ポイント率" name="pointRate">
            <Select options={POINT_RATES.map((v) => ({ label: `${v}%`, value: v }))} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="送料区分" name="shippingClass">
            <Select options={toSelect(SHIPPING_CLASSES)} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="販売開始日" name="saleStart">
            <DatePicker style={{ width: '100%' }} format="YYYY/MM/DD" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="販売終了日" name="saleEnd" extra="空欄なら無期限">
            <DatePicker style={{ width: '100%' }} format="YYYY/MM/DD" />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="販売チャネル" name="channels">
            <Select mode="multiple" options={toSelect(SALES_CHANNELS)} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="説明文" name="description">
            <Input.TextArea rows={4} maxLength={1000} showCount />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item label="メモ（社内用）" name="memo">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  ),
};
