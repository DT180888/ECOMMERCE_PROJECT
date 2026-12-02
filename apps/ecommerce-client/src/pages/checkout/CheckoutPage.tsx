import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSmartCart } from "@hooks/useSmartCart";
import { couponClientApi } from "@my-project/api";
import AddressBook from "@components/address/AddressBook";
import AddressPicker from "@components/address/AddressPicker";
import { useCheckoutOrder, useCheckoutPreview } from "@hooks/useOrder";
import { Button, Skeleton } from "@my-project/ui";
import { TextArea } from "@my-project/ui";
import { Checkbox } from "@my-project/ui";
import { useToast } from "@my-project/ui";
import { buildImgSrc } from "@my-project/shared-utils";
import { DEFAULT_PRODUCT_IMAGE_URL } from "@my-project/shared-utils";
import { 
  ArrowLeftIcon, 
  MapPinIcon, 
  CreditCardIcon, 
  ChatBubbleLeftEllipsisIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  TicketIcon
} from "@heroicons/react/24/outline";
import { Input } from "@my-project/ui";

const formatVND = (minor: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format((minor ?? 0));

export default function CheckoutPage() {
  const nav = useNavigate();
  const { cart, isLoading, isLoggedIn } = useSmartCart();
  
  const checkout = useCheckoutOrder();
  const toast = useToast();

  const [shipToId, setShipToId] = useState<number | null>(null);
  const [billSame, setBillSame] = useState(true);
  const [billToId, setBillToId] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");

  const selectedItems = useMemo(
    () => cart?.items.filter((i) => i.isSelected) ?? [],
    [cart]
  );

  const selectedSubtotalMinor = useMemo(
    () =>
      selectedItems.reduce(
        (sum, it) => sum + it.priceMinor * it.quantity,
        0
      ),
    [selectedItems]
  );

  const cartImageBySkuId = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of selectedItems) {
      if (item.primaryImageUrl) {
        map.set(item.skuId, item.primaryImageUrl);
      }
    }
    return map;
  }, [selectedItems]);

  const { data: myVouchers } = useQuery({
    queryKey: ["me", "vouchers"],
    queryFn: couponClientApi.getMyVouchers,
    enabled: isLoggedIn,
    staleTime: 60_000,
  });

  const availableVouchers = useMemo(() => {
    const now = Date.now();
    return (myVouchers ?? []).filter((v) => {
      if (v.isRedeemed) return false;
      if (v.endsAt && new Date(v.endsAt).getTime() < now) return false;
      return true;
    });
  }, [myVouchers]);

  const effectiveBillToId = billSame ? shipToId : billToId ?? shipToId ?? null;

  const {
    data: preview,
    isLoading: previewLoading,
    isFetching: previewFetching,
  } = useCheckoutPreview({
    shipToAddressId: shipToId,
    billToAddressId: effectiveBillToId,
    couponCode: appliedCoupon || undefined,
  });

  const couponRejected =
    Boolean(appliedCoupon) &&
    !previewLoading &&
    !previewFetching &&
    Boolean(preview) &&
    !preview?.appliedCoupon;

  if (!isLoggedIn) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 space-y-8 animate-in fade-in duration-500">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-extrabold font-display text-foreground">Xác thực danh tính</h1>
          <p className="text-muted text-xs font-bold uppercase tracking-wider">Bạn cần đăng nhập để hoàn tất việc thanh toán và bảo mật thông tin.</p>
        </div>
        <Button asChild size="lg" className="px-10 font-bold uppercase tracking-widest text-xs">
          <Link to="/auth/login">Đăng nhập ngay</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="client-page-container py-10 flex flex-col responsive-gap">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0 || selectedItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 space-y-6 text-center">
        <h2 className="text-xl font-bold text-foreground">Không tìm thấy sản phẩm thanh toán</h2>
        <Link className="text-xs font-bold text-muted uppercase tracking-widest hover:text-foreground transition-colors" to="/cart">
          Quay lại giỏ hàng
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (!shipToId) {
      toast.error("Vui lòng chọn địa chỉ nhận hàng."); 
      return;
    }

    const payload = {
      shipToAddressId: shipToId,
      billToAddressId: billSame ? shipToId : billToId ?? shipToId,
      currency: "VND",
      notes: notes.trim() || null,
      couponCode: appliedCoupon || undefined,
    };

    try {
      const { orderId } = await checkout.mutateAsync(payload);
      toast.success("Đơn hàng đã được khởi tạo thành công!");
      nav(`/account/orders/${orderId}`);
    } catch (error) {
      const err = error as any;
      const msg = err?.message || "Có lỗi xảy ra khi xử lý đơn hàng.";
      toast.error(msg);
    }
  };

  return (
    <div className="client-page-container pb-32 lg:pb-20 flex flex-col responsive-gap animate-in fade-in duration-700">
      
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="responsive-h2 text-foreground tracking-tight">Thanh toán</h1>
          <div className="flex items-center gap-2 text-muted text-[10px] font-bold uppercase tracking-widest">
             <ShieldCheckIcon className="w-3 h-3 md:w-4 md:h-4 text-primary" />
             Thanh toán bảo mật SSL
          </div>
        </div>
        <Link to="/cart" className="flex items-center gap-2 text-xs font-bold text-muted uppercase tracking-widest hover:text-foreground transition-all group">
          <ArrowLeftIcon className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Giỏ hàng
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 responsive-gap items-start">
        
        <section className="bg-background rounded-card p-6 shadow-neo-inset transition-all duration-300 space-y-6 lg:col-span-1">
          
          <section className="bg-background rounded-card shadow-neo p-8 space-y-6">
            <div className="flex items-center gap-3 text-foreground mb-2">
               <div className="p-2.5 rounded-inner bg-background shadow-neo-inset-sm">
                  <MapPinIcon className="w-5 h-5" />
               </div>
               <h2 className="text-lg font-bold tracking-tight">Địa chỉ nhận hàng</h2>
            </div>
            <AddressPicker
              title=""
              selectedId={shipToId}
              onChange={(id) => setShipToId(id)}
            />
          </section>

          <section className="bg-background rounded-card shadow-neo p-8 space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-foreground">
                   <div className="p-2.5 rounded-inner bg-background shadow-neo-inset-sm">
                      <CreditCardIcon className="w-5 h-5" />
                   </div>
                   <h2 className="text-lg font-bold tracking-tight">Địa chỉ thanh toán</h2>
                </div>
            </div>
            <div className="flex items-center gap-3 px-1">
                <Checkbox
                  id="billSame"
                  checked={billSame}
                  onChange={(e) => setBillSame(e.target.checked)}
                />
                <label htmlFor="billSame" className="text-xs font-bold text-muted cursor-pointer hover:text-foreground transition-colors">
                  Dùng cùng địa chỉ với nhận hàng
                </label>
            </div>

            {!billSame && (
              <div className="pt-2 animate-in fade-in slide-in-from-top-2">
                <AddressBook
                  mode="select"
                  pageSize={5}
                  selectedId={billToId ?? undefined}
                  onSelect={(id) => setBillToId(id)}
                />
              </div>
            )}
          </section>

          <section className="bg-background rounded-card shadow-neo p-8 space-y-6">
            <div className="flex items-center gap-3 text-foreground">
               <div className="p-2.5 rounded-inner bg-background shadow-neo-inset-sm">
                  <ChatBubbleLeftEllipsisIcon className="w-5 h-5" />
               </div>
               <h2 className="text-lg font-bold tracking-tight">Ghi chú đơn hàng</h2>
            </div>
            <TextArea
              rows={3}
              placeholder="Bạn có yêu cầu đặc biệt nào không?..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </section>

          <section className="bg-background rounded-card shadow-neo p-8 space-y-6">
            <div className="flex items-center gap-3 text-foreground">
               <div className="p-2.5 rounded-inner bg-background shadow-neo-inset-sm">
                  <TicketIcon className="w-5 h-5" />
               </div>
               <h2 className="text-lg font-bold tracking-tight">Mã giảm giá</h2>
            </div>
            <div className="flex items-center gap-3">
              <Input
                placeholder="Nhập mã giảm giá..."
                value={couponCode}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCouponCode(e.target.value)}
                className="flex-1"
              />
              <Button
                type="button"
                onClick={() => setAppliedCoupon(couponCode.trim())}
                disabled={!couponCode.trim() || previewFetching}
              >
                Áp dụng
              </Button>
            </div>

            {appliedCoupon && preview?.appliedCoupon && (
              <div className="flex items-center justify-between gap-2 rounded-inner border border-green-500/30 bg-green-500/10 px-3.5 py-2 text-xs text-green-700 dark:text-green-400">
                <span>
                  Đã áp dụng mã <strong className="font-mono">{preview.appliedCoupon}</strong>
                  {preview.discountMinor > 0 ? ` (-${formatVND(preview.discountMinor)})` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon("");
                    setCouponCode("");
                  }}
                  className="font-bold uppercase tracking-wider underline hover:opacity-80"
                >
                  Bỏ mã
                </button>
              </div>
            )}

            {couponRejected && (
              <div className="flex items-center justify-between gap-2 rounded-inner border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs text-red-600 dark:text-red-400">
                <span>
                  Mã <strong className="font-mono">{appliedCoupon}</strong> không hợp lệ, đã hết hạn hoặc chưa đủ điều kiện áp dụng.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon("");
                    setCouponCode("");
                  }}
                  className="font-bold uppercase tracking-wider underline hover:opacity-80 shrink-0"
                >
                  Xóa
                </button>
              </div>
            )}

            {availableVouchers.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                  Voucher khả dụng của bạn ({availableVouchers.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {availableVouchers.slice(0, 6).map((v) => {
                    const isSelected = appliedCoupon.toLowerCase() === v.code.toLowerCase();
                    return (
                      <button
                        key={v.couponId}
                        type="button"
                        onClick={() => {
                          setCouponCode(v.code);
                          setAppliedCoupon(v.code);
                        }}
                        className={`px-3 py-1.5 rounded-inner border text-xs font-mono transition-colors cursor-pointer ${
                          isSelected
                            ? "border-primary bg-primary/10 text-primary font-bold"
                            : "border-border hover:border-foreground text-foreground"
                        }`}
                      >
                        {v.code} · {v.type === 0 ? `-${v.value}%` : `-${formatVND(v.value)}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </section>

        <aside className="lg:sticky lg:top-24 space-y-10">
          <section className="bg-background rounded-card shadow-neo p-8 space-y-6">
            <h2 className="text-lg font-bold font-display text-foreground tracking-tight mb-4">Tóm tắt đơn hàng</h2>

            <div className="max-h-[300px] overflow-y-auto pr-4 space-y-4 custom-scrollbar">
              {(preview?.items || selectedItems).map((it: {
                skuId?: number;
                cartItemId?: number;
                productName?: string;
                name?: string;
                quantity: number;
                lineTotalMinor?: number;
                priceMinor?: number;
                primaryImageUrl?: string;
              }) => (
                <div key={it.skuId || it.cartItemId} className="flex justify-between items-center gap-4 text-xs py-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 w-12 h-12 rounded-inner bg-background shadow-neo-inset-sm p-1.5 flex items-center justify-center relative overflow-hidden">
                      <img
                        src={
                          (it.primaryImageUrl || (it.skuId ? cartImageBySkuId.get(it.skuId) : undefined))
                            ? buildImgSrc(it.primaryImageUrl || cartImageBySkuId.get(it.skuId!))
                            : DEFAULT_PRODUCT_IMAGE_URL
                        }
                        alt={it.productName || it.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-bold text-foreground line-clamp-1">{it.productName || it.name}</p>
                      <p className="text-xs font-bold text-muted uppercase tracking-widest">x{it.quantity}</p>
                    </div>
                  </div>
                  <p className="font-extrabold text-foreground shrink-0">{formatVND(it.lineTotalMinor || (it.priceMinor ?? 0) * it.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="h-px w-full bg-background shadow-neo-inset-sm my-4" />
            <div className="space-y-4">
              {previewLoading && (
                <div className="text-xs font-bold text-primary uppercase tracking-widest animate-pulse">Đang tính toán...</div>
              )}
              <div className="flex justify-between items-center text-xs font-medium">
                <span className="text-muted">Tạm tính</span>
                <span className="font-bold text-foreground">{formatVND(preview?.subtotalMinor ?? selectedSubtotalMinor)}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-medium">
                <span className="text-muted">Phí vận chuyển</span>
                <span className="font-bold text-foreground">{formatVND(preview?.shippingMinor ?? 0)}</span>
              </div>
              <div className="flex justify-between items-center text-xs font-medium">
                <span className="text-muted">Thuế</span>
                <span className="font-bold text-foreground">{formatVND(preview?.taxMinor ?? 0)}</span>
              </div>
              
              {(preview?.discountMinor || 0) > 0 && (
                <div className="flex justify-between items-center text-xs font-medium text-green-600">
                  <span className="font-bold">Giảm giá</span>
                  <span className="font-bold">- {formatVND(preview!.discountMinor)}</span>
                </div>
              )}
              
              <div className="h-px w-full bg-background shadow-neo-inset-sm my-4" />
              <div className="flex justify-between items-end">
                <p className="text-xs font-bold text-foreground uppercase tracking-widest">Tổng cộng</p>
                <p className="text-2xl font-extrabold text-foreground tracking-tighter">{formatVND(preview?.totalMinor ?? selectedSubtotalMinor)}</p>
              </div>
            </div>

            <Button
              className="w-full h-14 rounded-button font-bold text-xs uppercase tracking-widest"
              disabled={checkout.isPending || previewLoading}
              onClick={handlePlaceOrder}
            >
              {checkout.isPending ? "Đang xử lý..." : "Đặt hàng & Thanh toán"}
            </Button>

            <p className="text-center text-xs font-bold text-muted uppercase tracking-tight">Bằng việc đặt hàng, bạn đồng ý với Điều khoản của chúng tôi</p>
          </section>

          <div className="p-5 rounded-card bg-background shadow-neo-inset-sm flex items-center gap-4">
             <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center shadow-neo text-primary shrink-0">
                <LockClosedIcon className="w-5 h-5" />
             </div>
             <div>
                <p className="text-xs font-bold text-foreground uppercase tracking-tight">Thanh toán an toàn</p>
                <p className="text-xs text-muted leading-relaxed font-medium">Chúng tôi mã hóa dữ liệu thanh toán của bạn để đảm bảo an toàn tuyệt đối.</p>
             </div>
          </div>
        </aside>

      </div>

      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md shadow-neo p-4 flex items-center justify-between gap-4 z-40 border-t border-muted/5 animate-in slide-in-from-bottom duration-300">
        <div className="space-y-0.5">
          <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Tổng cộng</p>
          <p className="text-lg font-extrabold text-foreground tracking-tight">
            {formatVND(preview?.totalMinor ?? selectedSubtotalMinor)}
          </p>
        </div>
        <Button
          className="flex-1 h-12 rounded-button font-bold text-xs uppercase tracking-widest"
          disabled={checkout.isPending || previewLoading}
          onClick={handlePlaceOrder}
        >
          {checkout.isPending ? "..." : "Thanh toán"}
        </Button>
      </div>
    </div>
  );
}
