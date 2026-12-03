export interface AuthUser {
  id: string;
  email: string;
  name: string;
  roles: string[];
  permissions: string[];
}

export interface LoginResponseDto {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface MeResponseDto {
  id: string;
  email?: string | null;
  roles: string[];
  permissions: string[];
}
