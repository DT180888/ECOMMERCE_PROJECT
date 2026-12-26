import * as React from "react";
import { Question } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const SHORTCUTS = [
  { keys: "Ctrl + K", desc: "Tìm trang, thao tác nhanh & tra cứu mã đơn/ticket" },
  { keys: "Ctrl + B", desc: "Thu gọn / mở rộng thanh điều hướng" },
  { keys: "Ctrl + Enter", desc: "Gửi phản hồi nhanh trong chi tiết Ticket" },
  { keys: "?", desc: "Mở bảng hướng dẫn & phím tắt này" },
] as const;

const GLOSSARY = [
  {
    term: "RMA: Đã duyệt vs Đã hoàn tiền",
    detail:
      "Đã duyệt xác nhận đồng ý đổi/trả; Đã hoàn tiền ghi nhận giao dịch hoàn tất và khóa biên nhận.",
  },
  {
    term: "RFM At-Risk (Nguy cơ rời bỏ)",
    detail:
      "Khách hàng từng mua nhiều nhưng đã lâu chưa quay lại đặt đơn mới.",
  },
  {
    term: "Vai trò chính vs Quyền riêng",
    detail:
      "Tài khoản kế thừa quyền từ Vai trò chính; Quyền riêng ghi đè trực tiếp cho ngoại lệ đặc biệt.",
  },
] as const;

export function HelpShortcutsPopover() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "?" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      setOpen((prev) => !prev);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Phím tắt và hướng dẫn nghiệp vụ"
          title="Phím tắt & Hướng dẫn (?)"
        >
          <Question className="h-4 w-4" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 space-y-3.5 p-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
            Phím tắt vận hành
          </h3>
          <div className="mt-2 space-y-1.5">
            {SHORTCUTS.map((s) => (
              <div
                key={s.keys}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-foreground-muted">{s.desc}</span>
                <kbd className="shrink-0 rounded-md bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-foreground">
                  {s.keys}
                </kbd>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border-subtle pt-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
            Thuật ngữ &amp; Lưu ý nhanh
          </h3>
          <div className="mt-2 space-y-2">
            {GLOSSARY.map((item) => (
              <div
                key={item.term}
                className="rounded-lg bg-surface-subtle px-2.5 py-2 text-xs"
              >
                <div className="font-semibold text-foreground">{item.term}</div>
                <p className="mt-0.5 text-[11px] text-foreground-muted">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
