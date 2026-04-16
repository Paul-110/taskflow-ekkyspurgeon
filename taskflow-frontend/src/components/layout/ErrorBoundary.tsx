import React, { Component, ErrorInfo, ReactNode } from 'react';
import PageTransition from './PageTransition';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <PageTransition>
          <div className="min-h-screen bg-tf-black flex flex-col items-center justify-center px-6">
            <h1 className="font-display text-[64px] text-tf-white mb-6">Oops!</h1>
            <p className="text-body text-tf-white-muted mb-8 max-w-md text-center">
              Something went wrong in the application. We're sorry for the inconvenience. 
              Please try reloading the page.
            </p>
            {this.state.error && (
              <div className="bg-tf-black-soft p-4 max-w-2xl w-full border border-tf-black-border overflow-auto mb-8">
                <code className="text-tf-danger text-[12px] font-mono">
                  {this.state.error.toString()}
                </code>
              </div>
            )}
            <button
              onClick={this.handleReload}
              className="px-8 py-3 bg-transparent border border-tf-white text-tf-white text-[12px] font-medium tracking-[3px] uppercase hover:border-tf-accent hover:text-tf-accent transition-colors duration-200 cursor-pointer"
            >
              RELOAD PAGE
            </button>
          </div>
        </PageTransition>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
