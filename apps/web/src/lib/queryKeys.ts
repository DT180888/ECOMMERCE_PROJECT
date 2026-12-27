export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  cart: {
    remote: ["cart", "remote"] as const,
  },
  catalog: {
    home: ["catalog", "home"] as const,
    products: (params?: unknown) => ["catalog", "products", params] as const,
    productDetail: (id: number) => ["catalog", "products", "detail", id] as const,
  },
  orders: {
    list: (params?: unknown) => ["orders", "list", params] as const,
    detail: (id: number) => ["orders", "detail", id] as const,
  },
  account: {
    profile: ["account", "profile"] as const,
    addresses: ["account", "addresses"] as const,
    vouchers: ["account", "vouchers"] as const,
    loyalty: ["account", "loyalty"] as const,
    tickets: (params?: unknown) => ["account", "tickets", params] as const,
  },
} as const;
