import { Component, type ReactNode } from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="app-shell error-boundary" role="alert">
        <section className="parchment-panel error-boundary-card">
          <p className="drawer-eyebrow">Red Book Chronicle Interrupted</p>
          <h1 className="drawer-title">
            An Unexpected Shadow Fell Across the Atlas
          </h1>
          <p className="error-boundary-copy">
            A rendering error interrupted this view. You may restore the last
            screen or reload the atlas cleanly.
          </p>
          <div className="error-boundary-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => this.setState({ hasError: false })}
            >
              Try Again
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.location.reload()}
            >
              Reload Atlas
            </button>
          </div>
        </section>
      </div>
    );
  }
}
