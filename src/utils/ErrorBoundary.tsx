import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

/** Catches a crashed page and offers a way back instead of a blank screen. */
class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="grid min-h-screen place-items-center bg-tar p-3 md:p-6">
        <div className="tape w-full max-w-2xl bg-enamel text-chalk">
          <div className="p-8 md:p-12">
            <h1 className="letter text-letter-xl leading-[0.88]">
              Breakdown
              <br />
              <span className="text-marigold">on this stretch</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-chalk/85">
              Something on this page stopped working. Your account and bookings are safe. Try the
              page again, or start from the home page.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="letter border-[3px] border-tar bg-marigold px-5 pb-1.5 pt-2.5 text-letter-sm text-tar hover:bg-marigold-deep"
              >
                Try again
              </button>
              <a
                href="/"
                className="letter border-[3px] border-chalk px-5 pb-1.5 pt-2.5 text-letter-sm hover:bg-chalk hover:text-enamel"
              >
                Go to the home page
              </a>
            </div>
          </div>
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
