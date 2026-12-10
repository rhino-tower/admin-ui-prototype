import { createMockServer } from '../../mock';
import { generateMembers, type Member } from '../../mock/members';
import { FILTERS } from './filters';

const norm = (v: unknown) => String(v ?? '').trim().toLowerCase();
const digits = (v: unknown) => String(v ?? '').replace(/[^0-9]/g, '');

/** 電話番号はハイフンの有無を問わず部分一致 */
const phoneMatches = (phone: string, q: string) => {
  const d = digits(q);
  return d !== '' ? digits(phone).includes(d) : phone.includes(q.trim());
};

/**
 * 会員の擬似サーバー（24,650件）。
 * キーワード・メール・電話は伏せ字ではなく実際の値で照合する（画面は伏せて表示）。
 */
export const server = createMockServer<Member>(generateMembers(24650), {
  key: 'memberId',
  searchFields: ['memberId', 'name', 'kana', 'email', 'phone'],
  filterDefs: FILTERS,
  filterMap: {
    keyword: (r, v) => {
      const q = norm(v);
      const qs = q.replace(/\s+/g, '');
      return (
        r.memberId.toLowerCase().includes(q) ||
        r.name.replace(/\s+/g, '').includes(qs) ||
        r.kana.replace(/\s+/g, '').includes(qs) ||
        r.email.toLowerCase().includes(q) ||
        (digits(q).length >= 3 && phoneMatches(r.phone, q))
      );
    },
    name: (r, v) => r.name.replace(/\s+/g, '').includes(norm(v).replace(/\s+/g, '')),
    kana: (r, v) => r.kana.replace(/\s+/g, '').includes(norm(v).replace(/\s+/g, '')),
    phone: (r, v) => phoneMatches(r.phone, String(v)),
    address: (r, v) => `${r.address1}${r.address2}`.includes(String(v).trim()),
    purchasedProducts: (r, v) => r.purchasedProducts.some((p) => p.includes(String(v).trim())),
    referrer: (r, v) => {
      const q = norm(v);
      return r.referrer !== '' && (r.referrer.replace(/\s+/g, '').includes(q.replace(/\s+/g, '')) || r.referrerId.toLowerCase().includes(q));
    },
    hasMemo: 'memo',
    hasInquiry: 'inquiryCount',
  },
});
