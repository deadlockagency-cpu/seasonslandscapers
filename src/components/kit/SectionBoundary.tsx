import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportRenderStatus } from "./renderStatus";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

export default class SectionBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportRenderStatus({
      ok: false,
      reason: "section_error_boundary",
      error: String(error?.message || error || "unknown"),
      stack: String(error?.stack || "").slice(0, 4000),
      componentStack: String(info?.componentStack || "").slice(0, 4000),
    });
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
