import * as React from "react";
import { ArrowLeft } from "@phosphor-icons/react";
import { Button } from "./button";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-0.5 text-sm text-foreground-muted">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/**
 * Sticky action header bar for Detail / Create pages inside AppShell's scrollable <main>
 */
export function StickyPageBar({
  onBack,
  title,
  badges,
  subtitle,
  actions,
}: {
  onBack: () => void;
  title: React.ReactNode;
  badges?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-20 -mx-4 -mt-5 mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-canvas px-4 py-3 sm:-mx-6 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Quay lại
        </Button>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-lg font-bold tracking-tight text-foreground">
              {title}
            </h1>
            {badges}
          </div>
          {subtitle && (
            <div className="truncate text-xs text-foreground-subtle">
              {subtitle}
            </div>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
