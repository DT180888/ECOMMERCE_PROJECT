import { z } from "zod";

const PHONE_REGEX = /^[0-9+\s()-]{8,20}$/;

const hasValidPhoneDigitCount = (val: string) => {
  const digitCount = val.replace(/\D/g, "").length;
  return digitCount >= 8 && digitCount <= 15;
};

const requiredPhoneSchema = z
  .string()
  .trim()
  .min(8, "Vui lòng nhập số điện thoại hợp lệ (tối thiểu 8 ký tự).")
  .max(20, "Số điện thoại tối đa 20 ký tự.")
  .regex(PHONE_REGEX, "Số điện thoại chỉ được chứa chữ số và ký tự +, -, (, ).")
  .refine(
    hasValidPhoneDigitCount,
    "Số điện thoại phải chứa từ 8 đến 15 chữ số."
  );

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(20, "Số điện thoại tối đa 20 ký tự.")
  .refine(
    (val) =>
      val === "" || (PHONE_REGEX.test(val) && hasValidPhoneDigitCount(val)),
    "Số điện thoại không hợp lệ (8–15 chữ số)."
  )
  .optional()
  .or(z.literal(""));

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập họ và tên.")
    .max(100, "Họ và tên tối đa 100 ký tự."),
  phone: optionalPhoneSchema,
  dateOfBirth: z.string().trim().optional().or(z.literal("")),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

export const addressSchema = z.object({
  label: z
    .string()
    .trim()
    .max(64, "Nhãn địa chỉ tối đa 64 ký tự.")
    .optional()
    .or(z.literal("")),
  recipientName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên người nhận.")
    .max(128, "Tên người nhận tối đa 128 ký tự."),
  phone: requiredPhoneSchema,
  line1: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập địa chỉ chi tiết.")
    .max(256, "Địa chỉ tối đa 256 ký tự."),
  line2: z
    .string()
    .trim()
    .max(256, "Phường/Xã tối đa 256 ký tự.")
    .optional()
    .or(z.literal("")),
  city: z
    .string()
    .trim()
    .min(1, "Vui lòng chọn Tỉnh / Thành phố.")
    .max(128, "Tỉnh / Thành phố tối đa 128 ký tự."),
  state: z
    .string()
    .trim()
    .max(64, "Quận / Huyện tối đa 64 ký tự.")
    .optional()
    .or(z.literal("")),
  postalCode: z
    .string()
    .trim()
    .max(32, "Mã bưu chính tối đa 32 ký tự.")
    .optional()
    .or(z.literal("")),
  country: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập quốc gia.")
    .max(64, "Quốc gia tối đa 64 ký tự."),
  isDefault: z.boolean(),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

export const ticketReplySchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập nội dung phản hồi.")
    .max(2000, "Nội dung tối đa 2000 ký tự."),
});

export type TicketReplyFormValues = z.infer<typeof ticketReplySchema>;
