"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/lib/session";
import { sanitizeRedirectPath } from "@/lib/redirect";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, initialized } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    if (!initialized || user) return;
    const qs = searchParams.toString();
    const target = qs ? `${pathname}?${qs}` : pathname;
    router.replace(`/auth/login?redirect=${encodeURIComponent(target)}`);
  }, [initialized, user, pathname, searchParams, router]);

  if (!initialized || !user) {
    return (
      <div className="store-container py-12">
        <div className="h-64 animate-pulse rounded-lg border border-border bg-surface" />
      </div>
    );
  }

  return <>{children}</>;
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, initialized } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    if (!initialized || !user) return;
    const nextPath = sanitizeRedirectPath(searchParams.get("redirect"));
    router.replace(nextPath);
  }, [initialized, user, searchParams, router]);

  if (initialized && user) {
    return null;
  }

  return <>{children}</>;
}
