import { code, companyName, createRandom, dateBetween, personName, prefecture } from './random';
import dayjs from 'dayjs';

/** 見本画面「本日の作業」の1行 */
export interface Task {
  taskId: string;
  subject: string;
  status: TaskStatus;
  priority: '高' | '中' | '低';
  category: string;
  assignee: string;
  customer: string;
  prefecture: string;
  dueDate: string;
  estimateHours: number;
  hasAttachment: boolean;
  createdAt: string;
  updatedAt: string;
  memo: string;
}

export const TASK_STATUSES = ['未着手', '進行中', '確認待ち', '完了', '保留'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export const TASK_CATEGORIES = ['受注確認', '出荷手配', '入金確認', '問い合わせ対応', '商品登録', '在庫調整', '返品対応'];
export const ASSIGNEES = ['山田 太郎', '佐藤 花子', '鈴木 健太', '高橋 美咲', '田中 翔太', '伊藤 葵'];

const SUBJECT_PARTS: Record<string, string[]> = {
  受注確認: ['新規受注の内容確認', '大口受注の与信確認', '予約受注の確定'],
  出荷手配: ['出荷指示の作成', '配送業者への集荷依頼', '同梱物の確認'],
  入金確認: ['銀行振込の入金照合', '後払いの入金確認', '入金差額の確認'],
  問い合わせ対応: ['配送日時の変更依頼', '商品仕様の問い合わせ', '領収書の再発行依頼'],
  商品登録: ['新商品ページの作成', '商品画像の差し替え', '価格改定の反映'],
  在庫調整: ['棚卸差異の調整', '倉庫間の在庫移動', '不良在庫の確認'],
  返品対応: ['返品受付の登録', '返金処理の確認', '交換品の手配'],
};

export function generateTasks(count = 2000): Task[] {
  const rnd = createRandom(20261210);
  return Array.from({ length: count }, (_, i) => {
    const category = rnd.pick(TASK_CATEGORIES);
    const createdAt = dateBetween(rnd, '2026-09-01', '2026-12-10');
    const customer = rnd.bool(0.4) ? companyName(rnd) : personName(rnd).name;
    return {
      taskId: code('TSK-', i + 1, 6),
      subject: `${rnd.pick(SUBJECT_PARTS[category])}（${customer}）`,
      status: rnd.weighted(TASK_STATUSES, [3, 3, 2, 5, 1]),
      priority: rnd.weighted(['高', '中', '低'] as const, [2, 5, 3]),
      category,
      assignee: rnd.pick(ASSIGNEES),
      customer,
      prefecture: prefecture(rnd),
      dueDate: dayjs(createdAt).add(rnd.int(1, 21), 'day').format('YYYY-MM-DD'),
      estimateHours: rnd.int(1, 32) / 2,
      hasAttachment: rnd.bool(0.35),
      createdAt,
      updatedAt: dayjs(createdAt).add(rnd.int(0, 72), 'hour').toISOString(),
      memo: rnd.bool(0.3) ? '顧客へ電話で確認済み。回答待ち。' : '',
    };
  });
}
