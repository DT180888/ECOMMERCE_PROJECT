import * as React from "react";
import { useSearchParams } from "react-router-dom";
import type { SortingState } from "@tanstack/react-table";

export interface UseTableUrlFiltersOptions {
  defaultPageSize?: number;
  defaultSort?: { sortBy: string; sortDir: "asc" | "desc" };
  searchKey?: string;
  debounceMs?: number;
}

export function useTableUrlFilters(options: UseTableUrlFiltersOptions = {}) {
  const {
    defaultPageSize = 20,
    defaultSort,
    searchKey = "search",
    debounceMs = 300,
  } = options;

  const [searchParams, setSearchParams] = useSearchParams();

  // Read page
  const page = React.useMemo(() => {
    const raw = searchParams.get("page");
    const num = raw ? parseInt(raw, 10) : 1;
    return isNaN(num) || num < 1 ? 1 : num;
  }, [searchParams]);

  // Read pageSize (supports both 'size' and 'pageSize' param in URL)
  const pageSize = React.useMemo(() => {
    const raw = searchParams.get("size") ?? searchParams.get("pageSize");
    const num = raw ? parseInt(raw, 10) : defaultPageSize;
    return isNaN(num) || num < 1 ? defaultPageSize : num;
  }, [searchParams, defaultPageSize]);

  // Read sorting
  const sortBy = searchParams.get("sortBy") ?? defaultSort?.sortBy;
  const sortDir = (searchParams.get("sortDir") ?? defaultSort?.sortDir) as
    | "asc"
    | "desc"
    | undefined;

  const sorting: SortingState = React.useMemo(() => {
    if (!sortBy) return [];
    return [{ id: sortBy, desc: sortDir === "desc" }];
  }, [sortBy, sortDir]);

  // Read urlSearch
  const urlSearch = searchParams.get(searchKey) ?? "";

  // Local draft state for search input
  const [searchValue, setSearchValue] = React.useState(urlSearch);

  // Sync draft if URL changes externally
  React.useEffect(() => {
    setSearchValue(urlSearch);
  }, [urlSearch]);

  // Debounce search update to URL
  React.useEffect(() => {
    if (searchValue === urlSearch) return;

    const timer = setTimeout(() => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const trimmed = searchValue.trim();
          if (trimmed) {
            next.set(searchKey, trimmed);
          } else {
            next.delete(searchKey);
          }
          next.set("page", "1");
          return next;
        },
        { replace: true },
      );
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchValue, urlSearch, searchKey, debounceMs, setSearchParams]);

  // Handlers
  const onPageChange = React.useCallback(
    (nextPage: number) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextPage <= 1) {
            next.delete("page");
          } else {
            next.set("page", String(nextPage));
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const onPageSizeChange = React.useCallback(
    (nextSize: number) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("size", String(nextSize));
          next.delete("pageSize");
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const onSortingChange = React.useCallback(
    (updaterOrValue: SortingState | ((old: SortingState) => SortingState)) => {
      const nextSorting =
        typeof updaterOrValue === "function"
          ? updaterOrValue(sorting)
          : updaterOrValue;

      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextSorting.length > 0) {
            next.set("sortBy", nextSorting[0].id);
            next.set("sortDir", nextSorting[0].desc ? "desc" : "asc");
          } else {
            next.delete("sortBy");
            next.delete("sortDir");
          }
          next.set("page", "1");
          return next;
        },
        { replace: true },
      );
    },
    [sorting, setSearchParams],
  );

  // Apply filters batch update
  const setFilters = React.useCallback(
    (patch: Record<string, string | number | boolean | null | undefined>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(patch).forEach(([key, val]) => {
            if (val === null || val === undefined || val === "") {
              next.delete(key);
            } else {
              next.set(key, String(val));
            }
          });
          next.set("page", "1");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setFilter = React.useCallback(
    (key: string, value: string | number | boolean | null | undefined) => {
      setFilters({ [key]: value });
    },
    [setFilters],
  );

  // Reset specific keys, or reset all table filters except page/size/inspect/create/tab
  const resetFilters = React.useCallback(
    (keys?: string[]) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (keys && keys.length > 0) {
            keys.forEach((k) => next.delete(k));
          } else {
            const preservedKeys = new Set(["tab", "inspect", "create", "tabId"]);
            const allKeys = Array.from(next.keys());
            allKeys.forEach((k) => {
              if (!preservedKeys.has(k)) {
                next.delete(k);
              }
            });
          }
          next.set("page", "1");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  // Read all current searchParams as a dictionary
  const filterValues = React.useMemo(() => {
    const dict: Record<string, string> = {};
    searchParams.forEach((val, key) => {
      dict[key] = val;
    });
    return dict;
  }, [searchParams]);

  // Convenient typed helpers
  const getParam = React.useCallback(
    (key: string): string | undefined => {
      const val = searchParams.get(key);
      return val !== null && val !== "" ? val : undefined;
    },
    [searchParams],
  );

  const getNumberParam = React.useCallback(
    (key: string): number | undefined => {
      const val = searchParams.get(key);
      if (!val) return undefined;
      const num = Number(val);
      return isNaN(num) ? undefined : num;
    },
    [searchParams],
  );

  const getBoolParam = React.useCallback(
    (key: string): boolean | undefined => {
      const val = searchParams.get(key);
      if (val === "true" || val === "1") return true;
      if (val === "false" || val === "0") return false;
      return undefined;
    },
    [searchParams],
  );

  const getArrayParam = React.useCallback(
    (key: string, delimiter = ","): string[] => {
      const val = searchParams.get(key);
      if (!val) return [];
      return val
        .split(delimiter)
        .map((s) => s.trim())
        .filter(Boolean);
    },
    [searchParams],
  );

  // Read viewMode ("table" | "card")
  const viewMode: "table" | "card" =
    searchParams.get("view") === "card" ? "card" : "table";

  const onViewModeChange = React.useCallback(
    (nextView: "table" | "card") => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextView === "table") {
            next.delete("view");
          } else {
            next.set("view", nextView);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return {
    searchParams,
    setSearchParams,
    page,
    pageSize,
    sortBy,
    sortDir,
    sorting,
    viewMode,
    onViewModeChange,
    searchValue,
    setSearchValue,
    urlSearch,
    filterValues,
    setFilter,
    setFilters,
    resetFilters,
    onPageChange,
    onPageSizeChange,
    onSortingChange,
    getParam,
    getNumberParam,
    getBoolParam,
    getArrayParam,
  };
}
