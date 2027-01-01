import { Component, type ErrorInfo, type ReactNode } from 'react';

// County reader facts and the shared root remain outside this boundary.
// Only independently optional, server-backed discovery panels use it.
type Props = { section: 'historic-sites' | 'statewide-context'; fallback: ReactNode; children: ReactNode };
type State = { failed: boolean };

export class CountyOptionalSectionBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    // One bounded diagnostic for this isolated child failure. Reader copy
    // reports unavailable data; it never claims the county has zero records.
    const name = error instanceof Error ? error.name : 'UnknownError';
    const message = error instanceof Error ? error.message : String(error);
    console.error('[county optional section]', this.props.section, name,
      message.slice(0, 400), (info.componentStack ?? '').slice(0, 1200));
  }

  render(): ReactNode {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
