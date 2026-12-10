import { Tag } from 'antd';
import type { StatusColor } from '../../components/ListPage';
import type { MemberRank } from '../../mock/members';

/** 会員ステータスの色（仕様書 §6.3） */
export const STATUS_COLORS: Record<string, StatusColor> = {
  本会員: 'green',
  仮会員: 'blue',
  休会: 'orange',
  退会: 'default',
  ブラックリスト: 'red',
};

/** 会員ランクの色。レギュラーは枠なしの灰色 Tag で目立たせない */
const RANK_COLORS: Record<MemberRank, StatusColor> = {
  ダイヤモンド: 'purple',
  プラチナ: 'cyan',
  ゴールド: 'gold',
  シルバー: 'default',
  レギュラー: 'default',
};

export function RankTag({ rank }: { rank: MemberRank }) {
  return (
    <Tag color={RANK_COLORS[rank]} bordered={rank !== 'レギュラー'} style={{ marginInlineEnd: 0 }}>
      {rank}
    </Tag>
  );
}

export const ORDER_STATUS_COLORS: Record<string, StatusColor> = {
  新規受付: 'blue',
  入金待ち: 'orange',
  出荷準備中: 'cyan',
  出荷済み: 'purple',
  配送完了: 'green',
  キャンセル: 'default',
  返品: 'red',
};

export const POINT_KIND_COLORS: Record<string, StatusColor> = { 付与: 'green', 利用: 'blue', 失効: 'default' };
export const INQUIRY_COLORS: Record<string, StatusColor> = { 対応中: 'orange', 完了: 'green' };

/* ---------- 個人情報の伏せ字 ---------- */

/** taro.sato12@example.com → ta***@example.com */
export function maskEmail(v: string): string {
  const at = v.indexOf('@');
  if (at < 0) return '***';
  return `${v.slice(0, Math.min(2, at))}***${v.slice(at)}`;
}

/** 090-0000-1234 → 090-****-1234 */
export function maskPhone(v: string): string {
  const parts = v.split('-');
  if (parts.length !== 3) return '***';
  return `${parts[0]}-****-${parts[2]}`;
}

/** 番地・建物を伏せた住所 */
export function maskAddress(postalCode: string, prefecture: string): string {
  return `〒${postalCode} ${prefecture}***`;
}

export const fullAddress = (postalCode: string, prefecture: string, address1: string, address2: string) =>
  `〒${postalCode} ${prefecture}${address1}${address2 ? ` ${address2}` : ''}`;
