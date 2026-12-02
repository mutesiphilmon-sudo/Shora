import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Shora ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F5] text-[#1C241E] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-amber-800">
              <AlertTriangle className="w-6 h-6 shrink-0" aria-hidden="true" />
              <h1 className="font-display text-xl font-bold text-[#14231A]">
                Something paused your adventure
              </h1>
            </div>
            <p className="text-sm text-[#4A5B51] leading-relaxed">
              Your local RWF progress is safe. You can reload Shora to continue right where you
              left off.
            </p>
            <p className="text-xs font-mono text-[#6B7970] bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-3 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Shora</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
