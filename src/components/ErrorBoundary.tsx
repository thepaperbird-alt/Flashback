import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('RetroTube error boundary caught:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-full items-center justify-center bg-[#0b0a09] p-6 text-[#efe5cf]">
          <div className="tuner-bay max-w-sm rounded-xl border border-black/85 p-6 text-center">
            <h2 className="font-display text-lg font-bold tracking-[0.14em] uppercase">
              Signal Interrupted
            </h2>
            <p className="mt-2 font-mono text-xs text-[#bfb5a3]">
              Something unexpected happened. Reload to tune back into RetroTube.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mech-btn-lit mt-4 cursor-pointer rounded-md border border-[#ffe3a3]/80 px-4 py-2 font-mono text-xs font-semibold text-[#261603] uppercase"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
