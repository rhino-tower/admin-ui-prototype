import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button, Result, Typography } from 'antd';

interface Props {
  /** 画面名（エラー表示に使う） */
  name?: string;
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/** 1画面の不具合でアプリ全体が落ちないようにする境界 */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[ErrorBoundary:${this.props.name ?? 'screen'}]`, error, info.componentStack);
  }

  override render() {
    if (this.state.error) {
      return (
        <Result
          status="error"
          title={`${this.props.name ?? 'この画面'}の表示中にエラーが発生しました`}
          subTitle={<Typography.Text code>{this.state.error.message}</Typography.Text>}
          extra={
            <Button type="primary" onClick={() => this.setState({ error: null })}>
              再表示
            </Button>
          }
        />
      );
    }
    return this.props.children;
  }
}
