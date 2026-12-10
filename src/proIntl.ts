import { createIntl } from '@ant-design/pro-components';

/**
 * ProComponents の日本語文言。標準の ja_JP をもとに、仕様書 §4.5 の言い回し
 * （列の表示 / 左に固定 / 右に固定 / 固定しない など）に合わせて一部を差し替えたもの。
 */
export const proIntlJa = createIntl('ja_JP', {
  moneySymbol: '¥',
  form: { lightFilter: { more: 'その他', clear: 'クリア', confirm: '確定', itemUnit: '件' } },
  tableForm: {
    search: '検索',
    reset: 'リセット',
    submit: '送信',
    collapsed: '詳細条件を開く',
    expand: '閉じる',
    inputPlaceholder: '入力してください',
    selectPlaceholder: '選択してください',
  },
  alert: { clear: '選択を解除', selected: '選択中', item: '件' },
  pagination: { total: { range: '件', total: '/ 全', item: '件' } },
  tableToolBar: {
    leftPin: '左に固定',
    rightPin: '右に固定',
    noPin: '固定しない',
    leftFixedTitle: '左に固定',
    rightFixedTitle: '右に固定',
    noFixedTitle: '固定しない',
    reset: 'リセット',
    columnDisplay: '列の表示',
    columnSetting: '列の設定',
    fullScreen: '全画面',
    exitFullScreen: '全画面を終了',
    reload: '再読み込み',
    density: '行の高さ',
    densityDefault: '標準',
    densityLarger: '広い',
    densityMiddle: '中',
    densitySmall: '狭い',
  },
  stepsForm: { next: '次へ', prev: '前へ', submit: '送信' },
  loginForm: { submitText: 'ログイン' },
  editableTable: {
    onlyOneLineEditor: '同時に編集できるのは1行だけです',
    onlyAddOneLine: '同時に追加できるのは1行だけです',
    action: { save: '保存', cancel: 'キャンセル', delete: '削除', add: '1行追加' },
  },
  switch: { open: 'オン', close: 'オフ' },
});
