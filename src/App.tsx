import { Suspense, lazy, type ComponentType, type LazyExoticComponent } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Spin } from 'antd';
import { AppLayout } from './layout/AppLayout';
import { PlaceholderPage } from './layout/PlaceholderPage';
import { FLAT_LEAVES, REAL_SCREEN_PATHS } from './layout/menu';
import { ErrorBoundary } from './components/ErrorBoundary';

/*
 * 画面のルート。各画面は lazy で読み込み、ErrorBoundary で囲む（1画面の不具合で全体が落ちないように）。
 * 一覧 /<base> と全画面詳細 /<base>/:id は同じコンポーネント（ListPage が :id を見て切り替える）。
 * 画面担当はこのファイルを編集しない。
 */
const SCREENS: { base: string; name: string; Component: LazyExoticComponent<ComponentType> }[] = [
  // 手本の画面。メニューには出していないが、/sample で開ける
  { base: '/sample', name: '本日の作業', Component: lazy(() => import('./pages/sample')) },
  { base: '/products', name: '商品一覧', Component: lazy(() => import('./pages/products')) },
  { base: '/orders', name: '受注一覧', Component: lazy(() => import('./pages/orders')) },
  { base: '/members', name: '会員一覧', Component: lazy(() => import('./pages/members')) },
];

function Screen({ name, Component }: { name: string; Component: LazyExoticComponent<ComponentType> }) {
  return (
    <ErrorBoundary name={name}>
      <Suspense
        fallback={
          <div style={{ padding: 80, textAlign: 'center' }}>
            <Spin />
          </div>
        }
      >
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/products" replace />} />
        {SCREENS.map(({ base, name, Component }) => [
          <Route key={base} path={base} element={<Screen name={name} Component={Component} />} />,
          <Route key={`${base}/:id`} path={`${base}/:id`} element={<Screen name={name} Component={Component} />} />,
        ])}
        {/* 試作の対象外の画面（静的なパスなので /products/:id より優先される） */}
        {FLAT_LEAVES.filter((l) => !REAL_SCREEN_PATHS.includes(l.path)).map((l) => (
          <Route key={l.path} path={l.path} element={<PlaceholderPage />} />
        ))}
        <Route path="*" element={<PlaceholderPage />} />
      </Route>
    </Routes>
  );
}
