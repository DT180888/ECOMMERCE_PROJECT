"use client";

import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/queryClient";
import { useSession } from "@/lib/session";
import { ToastHost } from "@/components/ui/toast";
import { CartSyncProvider } from "@/features/cart";

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  const bootstrap = useSession((s) => s.bootstrap);

  React.useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  return (
    <QueryClientProvider client={queryClient}>
      <CartSyncProvider>
        {children}
        <ToastHost />
      </CartSyncProvider>
    </QueryClientProvider>
  );
}
