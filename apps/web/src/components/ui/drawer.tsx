"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerClose = DialogPrimitive.Close;

export function DrawerContent({
  children,
  title,
  className,
}: {
  children: React.ReactNode;
  title: string;
  className?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-shell/55 transition-opacity" />
      <DialogPrimitive.Content
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-bg shadow-float focus:outline-none",
          className,
        )}
      >
        <div className="flex items-center justify-between bg-shell px-5 py-4 text-shell-fg">
          <DialogPrimitive.Title className="font-display text-base font-bold tracking-[-0.01em]">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close
            aria-label="Đóng"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-shell-muted transition-colors hover:bg-white/10 hover:text-white"
          >
            <X size={18} weight="bold" />
          </DialogPrimitive.Close>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
