export type Role = 'BUYER' | 'SELLER' | 'MEDIATOR' | 'ADMIN';
export const ROLE_HOME: Record<Role, string> = {
  BUYER: '/buyer', SELLER: '/seller', MEDIATOR: '/mediator', ADMIN: '/admin',
};
export interface ApiResponse<T> { success: boolean; data: T; message?: string | null; }
export interface LoginResponse {
  accessToken: string; refreshToken: string; tokenType: string; expiresIn: number; user: AuthUser;
}
export interface AuthUser { id: number; name: string; email: string; role: Role; }