import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-surface px-4">
          <div className="max-w-md w-full rounded-2xl bg-white border border-outline-variant p-6 text-center shadow-sm">
            <h1 className="font-headline text-headline-md text-navy mb-2">
              Something went wrong
            </h1>
            <p className="font-body text-body-md text-on-surface-variant mb-5">
              Please reload the page to continue browsing Burzul Voyajes.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-gold text-navy px-6 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
