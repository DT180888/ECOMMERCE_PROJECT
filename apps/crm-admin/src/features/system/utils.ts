export const LOCKED_CORE_ROLES = new Set(["Admin", "Customer"]);

export function groupPermissionsByModule(permissions: string[]): Array<{
  module: string;
  items: string[];
}> {
  const map = new Map<string, string[]>();
  for (const perm of permissions) {
    const parts = perm.split(".");
    const mod = parts.length >= 2 ? parts[1] : "Other";
    const list = map.get(mod) ?? [];
    list.push(perm);
    map.set(mod, list);
  }
  return Array.from(map.entries()).map(([module, items]) => ({
    module,
    items,
  }));
}

export function setsEqual(a: Set<string>, b: Set<string>): boolean {
  if (a.size !== b.size) return false;
  for (const item of a) {
    if (!b.has(item)) return false;
  }
  return true;
}
