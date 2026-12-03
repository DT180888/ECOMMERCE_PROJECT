export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  heroSlides: {
    active: ["hero-slides", "active"] as const,
  },
  categories: {
    all: ["categories"] as const,
    tree: ["categories", "tree"] as const,
    featured: ["categories", "featured"] as const,
    bySlug: (slug: string) => ["categories", "slug", slug] as const,
    breadcrumb: (id: number) => ["categories", "breadcrumb", id] as const,
  },
  brands: {
    all: ["brands"] as const,
    bySlug: (slug: string) => ["brands", "slug", slug] as const,
  },
  collections: {
    all: ["collections"] as const,
    bySlug: (slug: string) => ["collections", "slug", slug] as const,
  },
  products: {
    all: ["products"] as const,
    list: (params?: unknown) => ["products", "list", params] as const,
    infinite: (params?: unknown) => ["products", "infinite", params] as const,
    filters: ["products", "filters"] as const,
    detail: (id: number) => ["products", "detail", id] as const,
    reviews: (productId: number, params?: unknown) =>
      ["products", "reviews", productId, params] as const,
  },
  promotions: {
    active: ["promotions", "active"] as const,
    detail: (id: number) => ["promotions", "detail", id] as const,
    myVouchers: ["me", "vouchers"] as const,
  },
  cart: {
    remote: ["me", "cart"] as const,
  },
  checkout: {
    preview: (params: unknown) => ["checkout", "preview", params] as const,
  },
  orders: {
    all: ["me", "orders"] as const,
    list: (params?: unknown) => ["me", "orders", "list", params] as const,
    detail: (id: number) => ["me", "orders", "detail", id] as const,
  },
  account: {
    profile: ["me", "profile"] as const,
    addresses: (params?: unknown) => ["me", "addresses", params] as const,
    loyalty: ["me", "loyalty"] as const,
    tiersConfig: ["loyalty", "tiers-config"] as const,
    tickets: (params?: unknown) => ["me", "tickets", params] as const,
    ticketDetail: (id: number) => ["me", "tickets", "detail", id] as const,
  },
} as const;
