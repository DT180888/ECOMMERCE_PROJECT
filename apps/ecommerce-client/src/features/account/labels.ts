import type { StatusMeta } from "@/lib/format";

const LOYALTY_TIER_LABELS: Record<string, string> = {
  standard: "Tiêu chuẩn",
  silver: "Bạc",
  gold: "Vàng",
  diamond: "Kim cương",
};

export function getLoyaltyTierLabel(tier?: string | null): string {
  const key = (tier ?? "").trim().toLowerCase();
  return LOYALTY_TIER_LABELS[key] ?? (tier?.trim() || "Tiêu chuẩn");
}

const TICKET_CATEGORY_LABELS: Record<string, string> = {
  generalinquiry: "Tư vấn chung",
  orderissue: "Vấn đề đơn hàng",
  defectiveitem: "Sản phẩm lỗi / Hư hỏng",
  returnrefund: "Đổi trả & Hoàn tiền",
  paymentissue: "Thanh toán",
  shippingissue: "Vận chuyển",
};

export function getTicketCategoryLabel(category?: string | null): string {
  const key = (category ?? "").trim().toLowerCase();
  return TICKET_CATEGORY_LABELS[key] ?? (category?.trim() || "Hỗ trợ chung");
}

export function getRmaStatusMeta(status?: string | null): StatusMeta {
  switch ((status ?? "").trim().toLowerCase()) {
    case "pending":
      return { label: "Chờ duyệt", tone: "warning" };
    case "approved":
      return { label: "Đã duyệt", tone: "success" };
    case "processing":
      return { label: "Đang xử lý", tone: "neutral" };
    case "completed":
      return { label: "Hoàn tất", tone: "success" };
    case "rejected":
      return { label: "Từ chối", tone: "danger" };
    case "cancelled":
      return { label: "Đã hủy", tone: "neutral" };
    default:
      return { label: status?.trim() || "Đang xử lý", tone: "neutral" };
  }
}

const PAYMENT_PROVIDER_LABELS: Record<string, string> = {
  vietqr: "Chuyển khoản VietQR",
  cod: "Thanh toán khi nhận hàng (COD)",
  vnpay: "Cổng VNPay",
  momo: "Ví MoMo",
  zalopay: "ZaloPay",
  banktransfer: "Chuyển khoản ngân hàng",
  bank_transfer: "Chuyển khoản ngân hàng",
};

export function getPaymentProviderLabel(provider?: string | null): string {
  const key = (provider ?? "").trim().toLowerCase();
  return PAYMENT_PROVIDER_LABELS[key] ?? (provider?.trim() || "Thanh toán trực tuyến");
}

const SHIPPING_CARRIER_LABELS: Record<string, string> = {
  ghn: "Giao Hàng Nhanh (GHN)",
  ghtk: "Giao Hàng Tiết Kiệm (GHTK)",
  viettelpost: "Viettel Post",
  viettel_post: "Viettel Post",
  vnpost: "Bưu điện Việt Nam (VNPost)",
  jnt: "J&T Express",
  "j&t": "J&T Express",
  standard: "Giao hàng tiêu chuẩn",
  express: "Giao hàng hỏa tốc",
  internal: "Đội ngũ giao hàng Mart24",
};

export function getShippingCarrierLabel(carrier?: string | null): string {
  const key = (carrier ?? "").trim().toLowerCase();
  return SHIPPING_CARRIER_LABELS[key] ?? (carrier?.trim() || "Đơn vị vận chuyển");
}

/**
 * 63 Tỉnh / Thành phố Việt Nam (khớp với ShippingFeeCalculator BE).
 */
export const VIETNAM_PROVINCES: readonly string[] = [
  "Thành phố Hồ Chí Minh",
  "Thành phố Hà Nội",
  "Thành phố Đà Nẵng",
  "Thành phố Hải Phòng",
  "Thành phố Cần Thơ",
  "Tỉnh An Giang",
  "Tỉnh Bà Rịa - Vũng Tàu",
  "Tỉnh Bắc Giang",
  "Tỉnh Bắc Kạn",
  "Tỉnh Bạc Liêu",
  "Tỉnh Bắc Ninh",
  "Tỉnh Bến Tre",
  "Tỉnh Bình Định",
  "Tỉnh Bình Dương",
  "Tỉnh Bình Phước",
  "Tỉnh Bình Thuận",
  "Tỉnh Cà Mau",
  "Tỉnh Cao Bằng",
  "Tỉnh Đắk Lắk",
  "Tỉnh Đắk Nông",
  "Tỉnh Điện Biên",
  "Tỉnh Đồng Nai",
  "Tỉnh Đồng Tháp",
  "Tỉnh Gia Lai",
  "Tỉnh Hà Giang",
  "Tỉnh Hà Nam",
  "Tỉnh Hà Tĩnh",
  "Tỉnh Hải Dương",
  "Tỉnh Hậu Giang",
  "Tỉnh Hòa Bình",
  "Tỉnh Hưng Yên",
  "Tỉnh Khánh Hòa",
  "Tỉnh Kiên Giang",
  "Tỉnh Kon Tum",
  "Tỉnh Lai Châu",
  "Tỉnh Lâm Đồng",
  "Tỉnh Lạng Sơn",
  "Tỉnh Lào Cai",
  "Tỉnh Long An",
  "Tỉnh Nam Định",
  "Tỉnh Nghệ An",
  "Tỉnh Ninh Bình",
  "Tỉnh Ninh Thuận",
  "Tỉnh Phú Thọ",
  "Tỉnh Phú Yên",
  "Tỉnh Quảng Bình",
  "Tỉnh Quảng Nam",
  "Tỉnh Quảng Ngãi",
  "Tỉnh Quảng Ninh",
  "Tỉnh Quảng Trị",
  "Tỉnh Sóc Trăng",
  "Tỉnh Sơn La",
  "Tỉnh Tây Ninh",
  "Tỉnh Thái Bình",
  "Tỉnh Thái Nguyên",
  "Tỉnh Thanh Hóa",
  "Tỉnh Thừa Thiên Huế",
  "Tỉnh Tiền Giang",
  "Tỉnh Trà Vinh",
  "Tỉnh Tuyên Quang",
  "Tỉnh Vĩnh Long",
  "Tỉnh Vĩnh Phúc",
  "Tỉnh Yên Bái",
];
