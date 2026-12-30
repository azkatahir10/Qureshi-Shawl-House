import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let message = 'Something went wrong while loading this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) {
        if (parsed.error.toLowerCase().includes('quota')) {
          message = 'Daily database limit reached. Please try again tomorrow or contact the store administrator.';
        } else if (parsed.error.toLowerCase().includes('permission')) {
          message = 'You do not have permission to perform this action. Please sign in with an authorized account.';
        } else {
          message = parsed.error;
        }
      }
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center px-6 py-20">
          <div className="max-w-md w-full border border-[#D6CFC1] bg-[#EFECE5] p-8 text-center">
            <img
              src="/assets/aistudio/logo_a598f542.jpeg"
              alt="QHS crest"
              className="w-20 h-auto mx-auto mb-6 crest-blend"
            />
            <h1 className="font-display text-3xl text-[#1D1B18] mb-3">
              Unable to complete request
            </h1>
            <p className="text-sm text-[#595248] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-6 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer"
            >
              Reload storefront
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
