export const queryKeys = {
  overview: {
    dashboard: (params?: unknown) => ["overview", "dashboard", params] as const,
    reports: (tab: string, params?: unknown) =>
      ["overview", "reports", tab, params] as const,
  },
  orders: {
    all: ["orders"] as const,
    list: (params?: unknown) => ["orders", "list", params] as const,
    detail: (id: number) => ["orders", "detail", id] as const,
    abandonedCarts: (params?: unknown) =>
      ["orders", "abandoned-carts", params] as const,
    tickets: (params?: unknown) => ["orders", "tickets", params] as const,
    ticketDetail: (id: number) => ["orders", "tickets", "detail", id] as const,
  },
  catalog: {
    products: (params?: unknown) => ["catalog", "products", params] as const,
    productDetail: (id: number) => ["catalog", "products", "detail", id] as const,
    skus: (params?: unknown) => ["catalog", "skus", params] as const,
    categories: (params?: unknown) => ["catalog", "categories", params] as const,
    categoryTree: ["catalog", "categories", "tree"] as const,
    brands: (params?: unknown) => ["catalog", "brands", params] as const,
    attributes: (params?: unknown) => ["catalog", "attributes", params] as const,
  },
  customers: {
    list: (params?: unknown) => ["customers", "list", params] as const,
    profile360: (id: string) => ["customers", "profile360", id] as const,
    loyaltyTiers: ["customers", "loyalty", "tiers"] as const,
    rfm: (params?: unknown) => ["customers", "rfm", params] as const,
  },
  marketing: {
    promotions: (params?: unknown) => ["marketing", "promotions", params] as const,
    heroSlides: (params?: unknown) => ["marketing", "hero-slides", params] as const,
    automation: ["marketing", "automation"] as const,
    reviews: (params?: unknown) => ["marketing", "reviews", params] as const,
  },
  system: {
    roles: ["system", "roles"] as const,
    permissions: ["system", "permissions"] as const,
  },
} as const;
