import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  {children: React.ReactNode},
  State
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false, message: ''};
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Farewell Letters boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="paper-surface flex h-[100dvh] w-full max-w-[430px] flex-col items-center justify-center p-6 text-center">
          <div className="paper-card w-full max-w-[340px] rounded-[22px] p-7">
            <h1 className="font-display text-[26px] font-bold text-[#5A3A1E]">
              A page slipped out
            </h1>
            <p className="mt-2 text-sm font-light text-[#695C52]">
              We couldn’t load this letter right now. Please refresh to return
              to the wall.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-gold-grad mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-full px-6 text-[15px] font-medium text-white active:scale-[0.97]"
            >
              Reload Keepsake
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
