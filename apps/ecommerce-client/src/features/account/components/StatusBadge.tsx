import { Badge } from "@/components/ui/badge";
import type { StatusMeta } from "@/lib/format";

export interface StatusBadgeProps {
  meta: StatusMeta;
  className?: string;
}

export function StatusBadge({ meta, className }: StatusBadgeProps) {
  return (
    <Badge variant={meta.tone} className={className}>
      {meta.label}
    </Badge>
  );
}
