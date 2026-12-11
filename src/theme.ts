import type { ThemeConfig } from 'antd';

/**
 * 管理画面全体の見た目の設定。
 * ノートPC（画面の高さ 650〜750px 程度）でも、メニュー・一覧が多く見えるよう、antd の既定より高さを詰めている。
 *
 * | 部品           | antd の既定 | この設定 |
 * |----------------|-------------|----------|
 * | メニュー 1項目 | 40px + 余白 4px | 28px（余白なし） |
 * | 一覧 1行（small） | 39px      | 29px     |
 * | タブ（small）  | 38px        | 30px     |
 */
export const appTheme: ThemeConfig = {
  token: { colorPrimary: '#1677FF' },
  components: {
    Menu: {
      itemHeight: 28,
      itemMarginBlock: 0,
      itemMarginInline: 4,
      itemPaddingInline: 12,
      itemBorderRadius: 4,
      subMenuItemBorderRadius: 4,
      iconMarginInlineEnd: 8,
      fontSize: 13,
    },
    Table: {
      cellPaddingBlockSM: 4,
      cellPaddingInlineSM: 8,
      cellFontSizeSM: 13,
    },
    Tabs: {
      horizontalItemPaddingSM: '4px 0',
      horizontalMargin: '0 0 6px 0',
    },
    Breadcrumb: {
      fontSize: 12,
    },
  },
};

/** 絞り込みの各条件の中に置く入力欄の設定（高さ 20px・文字 12px） */
export const denseFilterTheme: ThemeConfig = {
  token: { controlHeightSM: 20, fontSize: 12 },
  components: {
    // 複数選択は既定だと 24px になるので、選んだ値のタグを 16px にして 20px に収める
    Select: { multipleItemHeightSM: 16 },
  },
};
