// ─────────────────────────────────────────────────────────────
//  ErrorBoundary — catches unhandled render errors and shows a
//  recovery UI instead of a blank screen.
//
//  Usage:
//    <ErrorBoundary>
//      <App />
//    </ErrorBoundary>
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { IoBugOutline, IoRefreshOutline } from 'react-icons/io5';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // In production this could send to a monitoring service
    if (import.meta.env.DEV) {
      console.error('[ErrorBoundary]', error, info.componentStack);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface dark:bg-dark-bg px-4">
        <div className="card p-10 max-w-md w-full text-center space-y-6">
          {/* Icon */}
          <div className="w-20 h-20 mx-auto rounded-3xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <IoBugOutline className="text-red-500" size={40} />
          </div>

          {/* Message */}
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text">
              Something went wrong
            </h1>
            <p className="text-sm text-gray-500 dark:text-dark-subtle">
              An unexpected error occurred. Your data is safe — please reload the app.
            </p>

            {/* Error detail (dev only) */}
            {import.meta.env.DEV && this.state.error && (
              <pre className="mt-3 text-left text-xs bg-gray-100 dark:bg-dark-surface rounded-xl p-3 overflow-auto max-h-32 text-red-600 dark:text-red-400">
                {this.state.error.message}
              </pre>
            )}
          </div>

          {/* CTA */}
          <button
            onClick={this.handleReset}
            className="btn-primary w-full gap-2"
          >
            <IoRefreshOutline size={18} />
            Reload App
          </button>
        </div>
      </div>
    );
  }
}
