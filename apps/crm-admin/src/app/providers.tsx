import { Component, type ErrorInfo, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/toast";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "Đã xảy ra lỗi ngoài dự kiến.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[CrmAdminErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center text-foreground">
          <div className="max-w-md space-y-4 rounded-xl border border-border bg-surface p-8 shadow-card">
            <h1 className="text-lg font-semibold tracking-tight">
              Không thể hiển thị trang này
            </h1>
            <p className="text-sm text-foreground-muted">
              {this.state.message}
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                onClick={() => {
                  this.setState({ hasError: false, message: "" });
                  window.location.assign("/");
                }}
              >
                Tải lại trang chủ
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        {children}
        <Toaster />
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
