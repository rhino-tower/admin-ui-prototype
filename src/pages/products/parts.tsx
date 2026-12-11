/** 商品画面だけで使う小さな部品（画像の代わりの色付きタイルなど） */
import type { CSSProperties } from 'react';
import { Tag } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import { categoryColor } from '../../mock/products';

/** 一覧の「画像」列: 角丸タイル（既定 28px、一覧の行では 20px。カテゴリの色＋頭文字）。画像なしは灰色のアイコン */
export function ProductThumb({ l1, imageCount, size = 28 }: { l1: string; imageCount: number; size?: number }) {
  const base: CSSProperties = {
    width: size,
    height: size,
    borderRadius: 4,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    verticalAlign: 'middle',
    fontSize: Math.round(size * 0.46),
    lineHeight: 1,
  };
  if (imageCount === 0) {
    return (
      <span style={{ ...base, background: '#f5f5f5', color: 'rgba(0,0,0,0.25)', border: '1px dashed #d9d9d9' }} aria-label="画像なし">
        <PictureOutlined />
      </span>
    );
  }
  return (
    <span style={{ ...base, background: categoryColor(l1), color: '#fff', fontWeight: 500 }} aria-label="商品画像">
      {l1.charAt(0)}
    </span>
  );
}

/** ピークの「画像」タブの1枚（正方形・カテゴリ色の濃淡） */
export function ImageTile({ l1, index, label, main }: { l1: string; index: number; label: string; main: boolean }) {
  const color = categoryColor(l1);
  // 1枚ごとに透明度を変えて、別カットの写真に見えるようにする
  const alpha = ['ff', 'd9', 'b3', '8c', '66', '40'][index % 6];
  return (
    <div style={{ position: 'relative' }}>
      <div
        style={{
          aspectRatio: '1 / 1',
          borderRadius: 8,
          background: `${color}${alpha}`,
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 40,
          fontWeight: 500,
          border: main ? '2px solid #1677ff' : '1px solid #f0f0f0',
          boxSizing: 'border-box',
        }}
      >
        {l1.charAt(0)}
      </div>
      {main && (
        <Tag color="blue" style={{ position: 'absolute', top: 8, left: 8, marginInlineEnd: 0 }}>
          メイン
        </Tag>
      )}
      <div style={{ marginTop: 6, fontSize: 12, color: 'rgba(0,0,0,0.45)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {label}
      </div>
    </div>
  );
}
