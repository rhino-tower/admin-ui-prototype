import { useCallback, useEffect, useMemo, useRef, useState, type Key } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ProTable } from '@ant-design/pro-components';
import type { ActionType, ColumnsState, ProColumns } from '@ant-design/pro-components';
import { App, Breadcrumb, Divider, Dropdown, Input, Modal, Space, Tabs, Typography } from 'antd';
import { CloseOutlined, EllipsisOutlined, PlusOutlined } from '@ant-design/icons';
import { AppliedFilters } from './AppliedFilters';
import { FilterPanel, type FilterMode } from './FilterPanel';
import { compactFilters, formatNumber, readJson, writeJson } from './helpers';
import { useTableScrollY } from './useTableScrollY';
import type { FilterValue, FilterValues, ListPageProps, SavedView, SortOrder } from './types';
import { SidePeek } from '../SidePeek';
import { DetailView } from '../SidePeek/DetailView';

const SELECTION_COL_WIDTH = 32;
const ACTION_COL_WIDTH = 136;
const DEFAULT_VIEW: SavedView = { key: 'all', label: 'すべて', filters: {} };

const columnKey = <T,>(c: ProColumns<T>, i: number): string =>
  String(c.key ?? (Array.isArray(c.dataIndex) ? c.dataIndex.join('.') : c.dataIndex) ?? i);

/**
 * 一覧画面の標準（仕様書 §4）。
 * URL が /<base>/:id のときは同じ設定で全画面の詳細を出す（§5 の「全画面で開く」）。
 */
export function ListPage<T extends object>(props: ListPageProps<T>) {
  const { id } = useParams<{ id?: string }>();
  const { pathname } = useLocation();
  if (id) {
    const basePath = pathname.slice(0, pathname.lastIndexOf('/')) || '/';
    return (
      <DetailView<T>
        id={id}
        basePath={basePath}
        listTitle={props.title}
        breadcrumb={props.breadcrumb.map((b, i, arr) => (i === arr.length - 1 ? { ...b, path: basePath } : b))}
        config={props.peek}
        getOne={props.getOne}
      />
    );
  }
  return <ListView<T> {...props} />;
}

function ListView<T extends object>({
  title,
  breadcrumb,
  headerActions,
  savedViews,
  filters,
  columns,
  rowKey,
  query,
  getOne,
  batchActions,
  peek,
  storageKey,
  rowActions,
}: ListPageProps<T>) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const keyOf = useCallback((r: T) => String(r[rowKey]), [rowKey]);

  /* ---------- 保存した条件（ビュー） ---------- */
  const viewsKey = `${storageKey}:views`;
  const [userViews, setUserViews] = useState<SavedView[]>(() => readJson<SavedView[]>(viewsKey, []));
  const views = useMemo(
    () => [...(savedViews && savedViews.length > 0 ? savedViews : [DEFAULT_VIEW]), ...userViews],
    [savedViews, userViews],
  );
  const viewParam = searchParams.get('view');
  const initialView = views.find((v) => v.key === viewParam) ?? views[0];
  const [activeView, setActiveView] = useState<string>(initialView.key);

  /* ---------- 絞り込み ---------- */
  const [applied, setApplied] = useState<FilterValues>(() => compactFilters(initialView.filters));
  const [draft, setDraft] = useState<FilterValues>(applied);
  const appliedRef = useRef<FilterValues>(applied);
  // 絞り込みカードの状態。たたんだかどうかだけ覚える（「すべて」は開き直すたびに標準へ戻す）
  const filterModeKey = `${storageKey}:filterMode`;
  const [filterMode, setFilterMode] = useState<FilterMode>(() =>
    readJson<string>(filterModeKey, 'pinned') === 'folded' ? 'folded' : 'pinned',
  );
  const changeFilterMode = (m: FilterMode) => {
    setFilterMode(m);
    if (m !== 'all') writeJson(filterModeKey, m);
  };

  /* ---------- 表 ---------- */
  const actionRef = useRef<ActionType>();
  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [selectedRows, setSelectedRows] = useState<T[]>([]);
  const columnsStateKey = `${storageKey}:columns`;
  const [colState, setColState] = useState<Record<string, ColumnsState>>(() =>
    readJson<Record<string, ColumnsState>>(columnsStateKey, {}),
  );

  /* ---------- サイドピーク ---------- */
  const peekKey = searchParams.get('peek');
  const [peekRecord, setPeekRecord] = useState<T | undefined>();
  const [editing, setEditing] = useState(false);

  const updateParams = useCallback(
    (patch: Record<string, string | null>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([k, v]) => (v == null ? next.delete(k) : next.set(k, v)));
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const applyFilters = useCallback((next: FilterValues) => {
    const compact = compactFilters(next);
    appliedRef.current = compact;
    setApplied(compact);
    setDraft(compact);
    setSelectedRowKeys([]);
    setSelectedRows([]);
    void actionRef.current?.reloadAndRest?.();
  }, []);

  const selectView = (key: string) => {
    const v = views.find((x) => x.key === key);
    if (!v) return;
    setActiveView(key);
    updateParams({ view: key === views[0].key ? null : key });
    applyFilters(v.filters);
  };

  // 保存ダイアログ
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const openSaveDialog = () => {
    setSaveName(`自分の条件 ${userViews.length + 1}`);
    setSaveOpen(true);
  };
  const confirmSave = () => {
    const name = saveName.trim();
    if (!name) return;
    const view: SavedView = { key: `user-${Date.now()}`, label: name, filters: compactFilters(draft) };
    const next = [...userViews, view];
    setUserViews(next);
    writeJson(viewsKey, next);
    setSaveOpen(false);
    setActiveView(view.key);
    updateParams({ view: view.key });
    applyFilters(view.filters);
    message.success(`「${name}」を保存しました`);
  };
  const deleteView = (key: string) => {
    const next = userViews.filter((v) => v.key !== key);
    setUserViews(next);
    writeJson(viewsKey, next);
    if (activeView === key) selectView(views[0].key);
  };

  /* ---------- サイドピークの開閉と URL ---------- */
  const openPeek = useCallback(
    (record: T, edit = false) => {
      setPeekRecord(record);
      setEditing(edit);
      updateParams({ peek: keyOf(record) });
    },
    [keyOf, updateParams],
  );
  const closePeek = useCallback(() => {
    setPeekRecord(undefined);
    setEditing(false);
    updateParams({ peek: null });
  }, [updateParams]);

  // ?peek= の復元（再読み込み・戻る/進む）
  useEffect(() => {
    if (!peekKey) {
      setPeekRecord(undefined);
      return;
    }
    if (peekRecord && keyOf(peekRecord) === peekKey) return;
    const found = rows.find((r) => keyOf(r) === peekKey);
    if (found) {
      setPeekRecord(found);
    } else if (getOne) {
      let alive = true;
      void getOne(peekKey).then((r) => {
        if (!alive) return;
        if (r) setPeekRecord(r);
        else {
          message.warning(`「${peekKey}」は見つかりませんでした`);
          updateParams({ peek: null });
        }
      });
      return () => {
        alive = false;
      };
    }
    return undefined;
  }, [peekKey, rows]); // eslint-disable-line react-hooks/exhaustive-deps

  const peekIndex = peekRecord ? rows.findIndex((r) => keyOf(r) === keyOf(peekRecord)) : -1;
  const onPrev = peekIndex > 0 ? () => openPeek(rows[peekIndex - 1]) : undefined;
  const onNext = peekIndex >= 0 && peekIndex < rows.length - 1 ? () => openPeek(rows[peekIndex + 1]) : undefined;

  /* ---------- 列 ---------- */
  const finalColumns = useMemo<ProColumns<T>[]>(() => {
    // `ellipsis: true` だと ProTable が全セルを Typography（省略＋ツールチップ）で包み、
    // セルごとに寸法を測るため 30列×50行で数秒固まる。CSS だけの省略にする。
    const base = columns.map((c) => ({ ellipsis: { showTitle: false }, ...c }));
    if (rowActions === false) return base;
    const action: ProColumns<T> = {
      title: '操作',
      key: '__actions',
      width: ACTION_COL_WIDTH,
      fixed: 'right',
      ellipsis: false,
      render: (_, record) => (
        <Space size={12}>
          <a onClick={(e) => { e.stopPropagation(); openPeek(record); }}>詳細</a>
          {peek.editForm && <a onClick={(e) => { e.stopPropagation(); openPeek(record, true); }}>編集</a>}
          <Dropdown
            trigger={['click']}
            placement="bottomRight"
            menu={{
              items: rowActions?.moreItems?.(record) ?? [
                { key: 'duplicate', label: '複製' },
                { key: 'history', label: '履歴を表示' },
                { type: 'divider' },
                { key: 'delete', label: '削除', danger: true },
              ],
              onClick: ({ domEvent }) => {
                domEvent.stopPropagation();
                message.info('試作のため、この操作は動きません');
              },
            }}
          >
            <a aria-label="その他の操作" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
              <EllipsisOutlined />
            </a>
          </Dropdown>
        </Space>
      ),
    };
    return [...base, action];
  }, [columns, rowActions, peek.editForm, openPeek, message]);

  const scrollX = useMemo(
    () =>
      finalColumns.reduce((sum, c, i) => {
        if (colState[columnKey(c, i)]?.show === false) return sum;
        return sum + (typeof c.width === 'number' ? c.width : 120);
      }, SELECTION_COL_WIDTH),
    [finalColumns, colState],
  );

  /* ---------- 高さ ---------- */
  const topRef = useRef<HTMLDivElement>(null);
  const tableWrapRef = useRef<HTMLDivElement>(null);
  const { y } = useTableScrollY(tableWrapRef, [topRef]);

  /* ---------- 描画 ---------- */
  const tabItems = [
    ...views.map((v) => ({
      key: v.key,
      label: userViews.some((u) => u.key === v.key) ? (
        <span className="lp-user-view">
          {v.label}
          <CloseOutlined
            className="lp-user-view-close"
            aria-label="この条件を削除"
            onClick={(e) => {
              e.stopPropagation();
              deleteView(v.key);
            }}
          />
        </span>
      ) : (
        v.label
      ),
    })),
    {
      key: '__save',
      label: (
        <span className="lp-save-view-tab">
          <PlusOutlined /> 条件を保存
        </span>
      ),
    },
  ];

  const hasSelection = selectedRowKeys.length > 0;
  const clearSelection = () => {
    setSelectedRowKeys([]);
    setSelectedRows([]);
  };
  const batchNode =
    typeof batchActions === 'function'
      ? batchActions({ selectedRowKeys, selectedRows, clear: clearSelection })
      : batchActions;

  return (
    <div className="lp-page">
      <div ref={topRef}>
        <Breadcrumb
          items={breadcrumb.map((b) => ({ title: b.path ? <Link to={b.path}>{b.title}</Link> : b.title }))}
        />
        <div className="lp-title-row">
          <Typography.Title level={5} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
          {headerActions && <Space size={8}>{headerActions}</Space>}
        </div>
        <Tabs
          className="lp-view-tabs"
          size="small"
          activeKey={activeView}
          items={tabItems}
          onTabClick={(key) => {
            if (key === '__save') openSaveDialog();
            else selectView(key);
          }}
        />
        <FilterPanel
          filters={filters}
          draft={draft}
          onDraftChange={(key: string, v: FilterValue | undefined) =>
            setDraft((d) => {
              const next = { ...d };
              if (v === undefined) delete next[key];
              else next[key] = v;
              return next;
            })
          }
          applied={applied}
          mode={filterMode}
          onModeChange={changeFilterMode}
          storageKey={storageKey}
          onSearch={() => applyFilters(draft)}
          onReset={() => applyFilters({})}
          onSaveView={openSaveDialog}
        />
        <AppliedFilters
          filters={filters}
          applied={applied}
          onRemove={(key) => {
            const next = { ...applied };
            delete next[key];
            applyFilters(next);
          }}
          onClearAll={() => applyFilters({})}
        />
      </div>

      <div ref={tableWrapRef}>
        <ProTable<T>
          actionRef={actionRef}
          rowKey={rowKey}
          columns={finalColumns}
          search={false}
          defaultSize="small"
          cardBordered={false}
          columnEmptyText="-"
          scroll={{ x: scrollX, y }}
          request={async (params, sort) => {
            const sortEntry = Object.entries(sort ?? {}).find(([, o]) => o);
            const res = await query({
              page: params.current ?? 1,
              pageSize: params.pageSize ?? 50,
              sort: sortEntry ? { field: sortEntry[0], order: sortEntry[1] as SortOrder } : undefined,
              filters: appliedRef.current,
            });
            setRows(res.rows);
            setTotal(res.total);
            return { data: res.rows, total: res.total, success: true };
          }}
          pagination={{
            size: 'small',
            defaultPageSize: 50,
            pageSizeOptions: [50, 100, 200],
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (t, range) => `${formatNumber(range[0])}-${formatNumber(range[1])} / 全 ${formatNumber(t)} 件`,
          }}
          options={{ reload: true, density: true, setting: { draggable: true, checkable: true, listsHeight: 480 }, fullScreen: true }}
          columnsState={{
            persistenceKey: columnsStateKey,
            persistenceType: 'localStorage',
            onChange: setColState,
          }}
          headerTitle={
            hasSelection ? (
              <Space size={12} className="lp-batch-bar">
                <Typography.Text strong>{selectedRowKeys.length} 件を選択中</Typography.Text>
                <Typography.Link onClick={clearSelection}>選択を解除</Typography.Link>
                {batchNode && <Divider type="vertical" />}
                {batchNode && <Space size={8}>{batchNode}</Space>}
              </Space>
            ) : (
              <Typography.Text strong>全 {formatNumber(total)} 件</Typography.Text>
            )
          }
          tableAlertRender={false}
          tableAlertOptionRender={false}
          rowSelection={{
            fixed: 'left',
            columnWidth: SELECTION_COL_WIDTH,
            selectedRowKeys,
            onChange: (keys, selRows) => {
              setSelectedRowKeys(keys);
              setSelectedRows(selRows);
            },
          }}
          rowClassName={(r) => (peekRecord && keyOf(r) === keyOf(peekRecord) ? 'lp-row-active' : '')}
          onRow={(record) => ({
            onClick: (e) => {
              const target = e.target as HTMLElement;
              if (
                target.closest(
                  'a[href], button, input, label, .ant-checkbox-wrapper, .ant-table-selection-column, .ant-dropdown-trigger, .ant-dropdown',
                )
              )
                return;
              openPeek(record);
            },
          })}
        />
      </div>

      <SidePeek<T>
        record={peekRecord}
        config={peek}
        editing={editing}
        onEditingChange={setEditing}
        onClose={closePeek}
        onPrev={onPrev}
        onNext={onNext}
        onOpenFullPage={() => {
          if (peekRecord) navigate(`${pathname.replace(/\/$/, '')}/${encodeURIComponent(keyOf(peekRecord))}`);
        }}
      />

      <Modal
        title="条件を保存"
        open={saveOpen}
        okText="保存"
        cancelText="キャンセル"
        onOk={confirmSave}
        onCancel={() => setSaveOpen(false)}
        okButtonProps={{ disabled: !saveName.trim() }}
        destroyOnHidden
      >
        <Typography.Paragraph type="secondary" style={{ marginBottom: 8 }}>
          いま入力している条件（{Object.keys(compactFilters(draft)).length}件）を名前を付けて保存します。
        </Typography.Paragraph>
        <Input autoFocus value={saveName} maxLength={30} onChange={(e) => setSaveName(e.target.value)} onPressEnter={confirmSave} />
      </Modal>
    </div>
  );
}

