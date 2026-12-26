import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/cn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

export type TabsVariant = "segmented" | "underline";

interface TabsContextValue {
  value: string;
  onValueChange: (next: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);
const TabsVariantContext = React.createContext<TabsVariant>("segmented");

export const Tabs = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>
>(({ value, defaultValue, onValueChange, ...props }, ref) => {
  const [internalValue, setInternalValue] = React.useState<string>(
    defaultValue ?? "",
  );
  const currentValue = value !== undefined ? value : internalValue;

  const handleValueChange = React.useCallback(
    (next: string) => {
      if (value === undefined) {
        setInternalValue(next);
      }
      onValueChange?.(next);
    },
    [value, onValueChange],
  );

  const ctxValue = React.useMemo(
    () => ({ value: currentValue, onValueChange: handleValueChange }),
    [currentValue, handleValueChange],
  );

  return (
    <TabsContext.Provider value={ctxValue}>
      <TabsPrimitive.Root
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        {...props}
      />
    </TabsContext.Provider>
  );
});
Tabs.displayName = TabsPrimitive.Root.displayName;

interface ExtractedTabItem {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

function extractTabItems(children: React.ReactNode): ExtractedTabItem[] {
  const items: ExtractedTabItem[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as {
      value?: unknown;
      children?: React.ReactNode;
      disabled?: boolean;
    };
    if (typeof props.value === "string") {
      items.push({
        value: props.value,
        label: props.children,
        disabled: props.disabled,
      });
    }
  });
  return items;
}

export const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
    variant?: TabsVariant;
    mobileSelect?: boolean;
  }
>(
  (
    { className, variant = "segmented", mobileSelect = true, children, ...props },
    ref,
  ) => {
    const ctx = React.useContext(TabsContext);
    const items = React.useMemo(
      () => (mobileSelect ? extractTabItems(children) : []),
      [mobileSelect, children],
    );

    const showMobileSelect = mobileSelect && ctx !== null && items.length > 0;

    return (
      <TabsVariantContext.Provider value={variant}>
        {showMobileSelect && (
          <div className="w-full sm:hidden">
            <Select value={ctx.value} onValueChange={ctx.onValueChange}>
              <SelectTrigger aria-label="Chọn mục hiển thị" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                    disabled={item.disabled}
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <TabsPrimitive.List
          ref={ref}
          className={cn(
            showMobileSelect ? "hidden sm:inline-flex" : "inline-flex",
            variant === "underline"
              ? "w-full items-center gap-1 overflow-x-auto text-foreground-muted"
              : "flex-wrap items-center gap-1 rounded-lg bg-surface-subtle p-1 text-foreground-muted",
            className,
          )}
          {...props}
        >
          {children}
        </TabsPrimitive.List>
      </TabsVariantContext.Provider>
    );
  },
);
TabsList.displayName = TabsPrimitive.List.displayName;

export const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => {
  const variant = React.useContext(TabsVariantContext);

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        "relative inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-xs font-medium transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50",
        variant === "underline"
          ? "px-3.5 py-2.5 text-foreground-muted hover:text-foreground data-[state=active]:font-semibold data-[state=active]:text-primary-ink after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent data-[state=active]:after:bg-primary"
          : "rounded-lg px-3.5 py-1.5 text-foreground-muted hover:bg-surface/60 hover:text-foreground data-[state=active]:bg-surface data-[state=active]:font-semibold data-[state=active]:text-primary-ink data-[state=active]:shadow-sm",
        className,
      )}
      {...props}
    />
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mt-3 focus-visible:outline-none", className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
