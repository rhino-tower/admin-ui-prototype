import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App as AntdApp, ConfigProvider } from 'antd';
import jaJP from 'antd/locale/ja_JP';
import { ProConfigProvider } from '@ant-design/pro-components';
import dayjs from 'dayjs';
import 'dayjs/locale/ja';
import App from './App';
import { proIntlJa } from './proIntl';
import { appTheme } from './theme';
import './styles.css';

dayjs.locale('ja');

createRoot(document.getElementById('root')!).render(
  <>
    <ConfigProvider locale={jaJP} theme={appTheme} button={{ autoInsertSpace: false }}>
      <ProConfigProvider intl={proIntlJa}>
        <AntdApp>
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <App />
          </BrowserRouter>
        </AntdApp>
      </ProConfigProvider>
    </ConfigProvider>
  </>,
);
