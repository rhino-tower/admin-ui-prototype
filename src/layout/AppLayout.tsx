import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ProLayout } from '@ant-design/pro-components';
import { Badge, Input, Tooltip, Typography } from 'antd';
import { BellOutlined, QuestionCircleOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons';
import { matchLeaves } from './menu';
import { CommandPalette } from './CommandPalette';
import { SiderCollapseButton, SiderMenuBody, SiderSearch } from './SiderMenu';
import { useFeatureTabName } from '../components/RecordLink';

export const HEADER_HEIGHT = 48;
export const SIDER_WIDTH = 240;

function Logo() {
  return (
    <span className="app-logo">
      <span className="app-logo-mark">A</span>
      <span className="app-logo-title">管理コンソール</span>
    </span>
  );
}

/** 画面の骨組み（仕様書 §3）。ヘッダー 56px・サイド 240px（折りたたみ 64px）・本文背景 #F5F5F5 */
export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  // 別機能へのリンクが「機能ごとの専用タブ」を見つけられるよう、このタブに機能の名前を付ける
  useFeatureTabName();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const goTo = (path: string) => navigate(path);

  return (
    <>
      <ProLayout
        layout="mix"
        fixedHeader
        fixSiderbar
        siderWidth={SIDER_WIDTH}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint={false}
        disableMobile
        location={{ pathname: location.pathname }}
        menu={{ locale: false }}
        route={{ path: '/', routes: [] }}
        pageTitleRender={false}
        footerRender={false}
        ErrorBoundary={false}
        token={{
          bgLayout: '#F5F5F5',
          header: { colorBgHeader: '#FFFFFF', heightLayoutHeader: HEADER_HEIGHT },
          sider: { colorMenuBackground: '#FFFFFF', paddingInlineLayoutMenu: 0, paddingBlockLayoutMenu: 0 },
        }}
        contentStyle={{ padding: '12px 16px 16px' }}
        headerTitleRender={() => (
          <a onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center' }}>
            <Logo />
          </a>
        )}
        headerContentRender={() => (
          <div className="header-search">
            <Input
              readOnly
              prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />}
              placeholder="検索"
              suffix={<Typography.Text keyboard style={{ fontSize: 12 }}>Ctrl K</Typography.Text>}
              onClick={() => setPaletteOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setPaletteOpen(true);
              }}
              style={{ width: 320, cursor: 'pointer' }}
            />
          </div>
        )}
        actionsRender={() => [
          <Tooltip key="bell" title="通知">
            <Badge count={5} size="small" offset={[-2, 2]}>
              <BellOutlined style={{ fontSize: 16 }} />
            </Badge>
          </Tooltip>,
          <Tooltip key="help" title="ヘルプ">
            <QuestionCircleOutlined style={{ fontSize: 16 }} />
          </Tooltip>,
        ]}
        avatarProps={{
          icon: <UserOutlined />,
          size: 'small',
          title: '山田 太郎',
          style: { backgroundColor: '#1677FF' },
        }}
        collapsedButtonRender={false}
        menuExtraRender={() => (
          <SiderSearch
            value={menuSearch}
            onChange={setMenuSearch}
            collapsed={collapsed}
            onOpenPalette={() => setPaletteOpen(true)}
            onEnter={() => {
              const first = matchLeaves(menuSearch)[0];
              if (first) navigate(first.path);
            }}
          />
        )}
        menuContentRender={() => (
          <SiderMenuBody
            pathname={location.pathname}
            collapsed={collapsed}
            search={menuSearch}
            onNavigate={goTo}
          />
        )}
        menuFooterRender={() => (
          <SiderCollapseButton collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
        )}
      >
        <Outlet />
      </ProLayout>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onNavigate={goTo} />
    </>
  );
}
