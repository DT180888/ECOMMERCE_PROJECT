import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, MagnifyingGlass, X } from "@phosphor-icons/react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

const SUGGESTED_KEYWORDS = [
  "Áo sơ mi",
  "Áo thun",
  "Quần tây",
  "Áo khoác",
  "Len dệt kim",
];

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onOpenChange]);

  const submitSearch = (term: string) => {
    const trimmed = term.trim();
    onOpenChange(false);
    if (!trimmed) {
      navigate("/catalog");
      return;
    }
    navigate(`/catalog?keyword=${encodeURIComponent(trimmed)}`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title="Tìm kiếm sản phẩm"
        hideHeader
        className="top-[20%] translate-y-0 p-0 overflow-hidden max-w-xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(keyword);
          }}
          className="flex items-center gap-3 border-b border-border px-4 py-3.5"
        >
          <MagnifyingGlass
            className="h-5 w-5 shrink-0 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            autoFocus
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo tên sản phẩm, chất liệu hoặc kiểu dáng..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-foreground-subtle focus:outline-none"
          />
          {keyword && (
            <button
              type="button"
              aria-label="Xóa từ khóa"
              onClick={() => setKeyword("")}
              className="rounded-md p-1 text-foreground-subtle hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Thực hiện tìm kiếm"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary-hover cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="px-4 py-3.5">
          <p className="text-xs font-medium text-foreground-muted">
            Gợi ý tìm kiếm
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SUGGESTED_KEYWORDS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setKeyword(item);
                  submitSearch(item);
                }}
                className="rounded-pill border border-border bg-surface-subtle px-3 py-1.5 text-xs text-foreground transition-colors hover:border-border-strong hover:bg-surface-hover cursor-pointer"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
