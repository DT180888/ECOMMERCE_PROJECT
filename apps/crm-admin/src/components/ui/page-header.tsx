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
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-0.5 text-xs text-foreground-muted">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

/**
 * Sticky action bar for Detail / Create pages inside AdminLayout's single <main> scroll container
 */
export function StickyPageBar({
  onBack,
  title,
  badges,
  actions,
}: {
  onBack: () => void;
  title: React.ReactNode;
  badges?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="z-20 -mx-4 -mt-5 mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-border-subtle bg-canvas/95 px-4 py-2.5 backdrop-blur-sm sm:sticky sm:top-0 sm:-mx-6 sm:mb-5 sm:gap-3 sm:px-6 sm:py-3">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          aria-label="Quay lại"
          className="shrink-0 px-2 sm:px-2.5"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Quay lại</span>
        </Button>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <h1 className="truncate text-base font-bold tracking-tight text-foreground sm:text-lg">
            {title}
          </h1>
          {badges}
        </div>
      </div>
      {actions && (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          {actions}
        </div>
      )}
    </div>
  );
}
