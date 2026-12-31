import type { AddressDto } from "./types";

type RawAddress = Partial<AddressDto> & { addressId?: number };

export function normalizeAddressList(raw: unknown): AddressDto[] {
  let list: RawAddress[] = [];
  if (Array.isArray(raw)) {
    list = raw as RawAddress[];
  } else if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.items)) {
      list = obj.items as RawAddress[];
    } else if (Array.isArray(obj.data)) {
      list = obj.data as RawAddress[];
    } else if (
      obj.data &&
      typeof obj.data === "object" &&
      Array.isArray((obj.data as Record<string, unknown>).items)
    ) {
      list = (obj.data as { items: RawAddress[] }).items;
    }
  }

  return list
    .map((item) => {
      const id = item.id ?? item.addressId;
      if (typeof id !== "number") return null;
      return {
        ...item,
        id,
      } as AddressDto;
    })
    .filter((item): item is AddressDto => item !== null);
}

export function extractAddressId(raw: unknown): number | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.addressId === "number") return obj.addressId;
  if (typeof obj.id === "number") return obj.id;
  if (obj.data && typeof obj.data === "object") {
    const inner = obj.data as Record<string, unknown>;
    if (typeof inner.addressId === "number") return inner.addressId;
    if (typeof inner.id === "number") return inner.id;
  }
  return undefined;
}
