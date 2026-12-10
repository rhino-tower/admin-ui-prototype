/** 商品一覧の擬似サーバー（12,480件） */
import type { FilterValue, OptionValue } from '../../components/ListPage';
import { createMockServer } from '../../mock';
import { generateProducts, type Product } from '../../mock/products';
import { FILTERS } from './filters';

type Range = [string | null, string | null];

export const productServer = createMockServer<Product>(generateProducts(12480), {
  key: 'productCode',
  searchFields: ['productCode', 'name', 'jan', 'modelNo', 'brand'],
  filterDefs: FILTERS,
  filterMap: {
    // 「家電」（大分類）と「家電 / 生活家電」（小分類）のどちらでも選べる
    category: (r, v: FilterValue) => (v as OptionValue[]).some((x) => x === r.categoryL1 || x === r.category),
    // 期間内のどこかで販売している（開始日 ≦ 期間の終わり かつ 終了日なし or 終了日 ≧ 期間の始め）
    salePeriod: (r, v: FilterValue) => {
      const [a, b] = v as Range;
      return (!b || r.saleStart <= b) && (!a || r.saleEnd == null || r.saleEnd >= a);
    },
    belowReorder: (r, v: FilterValue) => (v === 'yes' ? r.stock <= r.reorderPoint : r.stock > r.reorderPoint),
    hasImages: 'imageCount',
    hasMemo: 'memo',
  },
});
