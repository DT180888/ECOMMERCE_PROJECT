export const PERMISSION_MODULE_LABELS: Record<string, string> = {
  Dashboard: "Bảng điều khiển",
  Products: "Sản phẩm & Kho",
  Orders: "Đơn hàng",
  Users: "Khách hàng & Tài khoản",
  Roles: "Vai trò & Phân quyền",
  Promotions: "Khuyến mãi",
  Reports: "Báo cáo",
  Crm: "CSKH & Tiếp thị (CRM)",
};

export const PERMISSION_LABELS: Record<string, string> = {
  "Permissions.Dashboard.View": "Xem bảng điều khiển",

  "Permissions.Products.View": "Xem sản phẩm & tồn kho",
  "Permissions.Products.Create": "Tạo sản phẩm mới",
  "Permissions.Products.Edit": "Chỉnh sửa sản phẩm",
  "Permissions.Products.Delete": "Xóa sản phẩm",

  "Permissions.Orders.View": "Xem danh sách đơn hàng",
  "Permissions.Orders.Create": "Tạo đơn hàng nháp",
  "Permissions.Orders.Edit": "Cập nhật xử lý đơn hàng",
  "Permissions.Orders.Delete": "Hủy / xóa đơn hàng",

  "Permissions.Users.View": "Xem danh sách tài khoản",
  "Permissions.Users.Edit": "Cập nhật thông tin tài khoản",
  "Permissions.Users.ManageRoles": "Gán vai trò & quyền tài khoản",

  "Permissions.Roles.View": "Xem danh sách vai trò",
  "Permissions.Roles.Create": "Tạo vai trò mới",
  "Permissions.Roles.Edit": "Chỉnh sửa quyền của vai trò",
  "Permissions.Roles.Delete": "Xóa vai trò",

  "Permissions.Promotions.View": "Xem chương trình khuyến mãi",
  "Permissions.Promotions.Create": "Tạo chương trình khuyến mãi",
  "Permissions.Promotions.Edit": "Chỉnh sửa khuyến mãi",
  "Permissions.Promotions.Delete": "Xóa khuyến mãi",

  "Permissions.Reports.View": "Xem báo cáo chuyên sâu",
  "Permissions.Reports.Export": "Xuất dữ liệu báo cáo",

  "Permissions.Settings.View": "Xem cấu hình cửa hàng",
  "Permissions.Settings.Edit": "Chỉnh sửa cấu hình cửa hàng",

  "Permissions.Crm.ViewProfile360": "Xem hồ sơ khách hàng 360°",
  "Permissions.Crm.ManageNotes": "Quản lý ghi chú khách hàng",
  "Permissions.Crm.ManageTags": "Quản lý nhãn phân loại",
  "Permissions.Crm.ViewAbandonedCarts": "Xem giỏ hàng bỏ quên",
  "Permissions.Crm.TriggerCartRecovery": "Gửi nhắc khôi phục giỏ hàng",
  "Permissions.Crm.ModerateReviews": "Kiểm duyệt đánh giá sản phẩm",
  "Permissions.Crm.ViewTickets": "Xem ticket hỗ trợ CSKH",
  "Permissions.Crm.ManageTickets": "Tạo & trả lời ticket CSKH",
  "Permissions.Crm.ApproveRma": "Phê duyệt đổi trả & hoàn tiền RMA",
  "Permissions.Crm.ViewLoyalty": "Xem điểm thưởng thành viên",
  "Permissions.Crm.AdjustPoints": "Điều chỉnh điểm thưởng",
  "Permissions.Crm.ManageTiers": "Quản lý hạng thành viên",
  "Permissions.Crm.ManageSegments": "Quản lý phân khúc RFM",
  "Permissions.Crm.ManageAutomation": "Quản lý kịch bản tự động hóa",
};

export function getPermissionModuleLabel(moduleKey: string): string {
  return PERMISSION_MODULE_LABELS[moduleKey] ?? moduleKey;
}

export function getPermissionLabel(perm: string): string {
  return PERMISSION_LABELS[perm] ?? (perm.split(".").slice(2).join(".") || perm);
}
