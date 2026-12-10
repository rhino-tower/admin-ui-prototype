# admin-ui-prototype

Ant Design（antd + ProComponents）で作った管理画面の試作です。商品・受注・会員の3画面で、一覧・絞り込み・サイドピークの標準を確かめるためのものです。データはすべて架空で、ブラウザの中で作っています。

## 動かし方

```
npm install
npm run dev
```

http://localhost:5173 を開きます。

## 中身

- `src/components/ListPage` … 一覧画面の共通部品（絞り込み・保存した表示・サイドピーク）
- `src/components/RecordLink.tsx` … 別のレコードへのリンク（別機能は専用タブで開く）
- `src/pages/{products,orders,members}` … 各画面の設定
- `src/mock` … 架空データ
- `CONTRACT.md` … 画面を追加するときの決まり
