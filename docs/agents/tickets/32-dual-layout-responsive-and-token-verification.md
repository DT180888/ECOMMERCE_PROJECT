# 32: Dual Layout Responsive & Solid Token Verification

**What to build:** Kiểm tra toàn diện cả 4 tổ hợp (`topnav` / `sidebar` × `micro-saas` / `linear`) ở Light & Dark mode, đảm bảo không có opacity modifier vi phạm rule design system, không lỗi TypeScript/ESLint và build production sạch sẽ.

**Blocked by:** 31

**Status:** ready-for-agent

- [ ] Quét toàn bộ `apps/crm-admin/src` xác nhận không có class opacity tùy tiện (`border-border/`, `bg-surface/`, `text-foreground/`).
- [ ] Chạy `npm run lint` và `npm run build` tại `apps/crm-admin` thành công với exit code `0`.
- [ ] Cập nhật `walkthrough.md` ghi nhận kết quả kiểm tra và hướng dẫn nghiệm thu thủ công cho người dùng.
