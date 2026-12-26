import { http } from "@/lib/http";

export const securityApi = {
  listRoles: async (): Promise<string[]> => {
    const res = await http.get<string[]>("/api/v1/admin/security/roles");
    return res.data;
  },

  createRole: async (roleName: string): Promise<void> => {
    await http.post("/api/v1/admin/security/roles", { roleName });
  },

  deleteRole: async (roleName: string): Promise<void> => {
    await http.delete(`/api/v1/admin/security/roles/${encodeURIComponent(roleName)}`);
  },

  listAllPermissions: async (): Promise<string[]> => {
    const res = await http.get<string[]>("/api/v1/admin/security/permissions");
    return res.data;
  },

  getRolePermissions: async (roleName: string): Promise<string[]> => {
    const res = await http.get<string[]>(
      `/api/v1/admin/security/roles/${encodeURIComponent(roleName)}/permissions`,
    );
    return res.data;
  },

  updateRolePermissions: async (roleName: string, permissions: string[]): Promise<void> => {
    await http.put(
      `/api/v1/admin/security/roles/${encodeURIComponent(roleName)}/permissions`,
      { permissions },
    );
  },

  getUserPermissions: async (userId: string): Promise<string[]> => {
    const res = await http.get<string[]>(
      `/api/v1/admin/security/users/${encodeURIComponent(userId)}/permissions`,
    );
    return res.data;
  },

  updateUserPermissions: async (userId: string, permissions: string[]): Promise<void> => {
    await http.put(
      `/api/v1/admin/security/users/${encodeURIComponent(userId)}/permissions`,
      { permissions },
    );
  },

  assignUserRole: async (userId: string, role: string): Promise<void> => {
    await http.post(`/api/v1/admin/users/${encodeURIComponent(userId)}/roles`, { role });
  },
};

export interface StoreSettingsDto {
  storeName: string;
  supportEmail: string;
  supportPhone: string;
  storeAddress: string;
  freeShippingThresholdMinor: number;
  pointValueMinor: number;
  maxRedeemPercent: number;
}

export const settingsApi = {
  get: async (): Promise<StoreSettingsDto> => {
    const res = await http.get<StoreSettingsDto>("/api/v1/admin/settings");
    return res.data;
  },

  update: async (payload: StoreSettingsDto): Promise<StoreSettingsDto> => {
    const res = await http.put<StoreSettingsDto>("/api/v1/admin/settings", payload);
    return res.data;
  },
};
