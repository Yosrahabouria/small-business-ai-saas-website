import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  title?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error", error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (!this.state.error) return this.props.children;
    const button =
      "inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium transition-colors";
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-float">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-100">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
              <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-navy-950">{this.props.title ?? "Something went wrong"}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            This view hit an unexpected error. Your data is safe — try again, or reload the page.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={this.reset} className={`${button} bg-navy-900 text-white hover:bg-navy-800`}>
              Try again
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${button} border border-slate-200 bg-white text-slate-800 hover:bg-slate-50`}
            >
              Reload
            </button>
          </div>
        </div>
      </div>
    );
  }
}
