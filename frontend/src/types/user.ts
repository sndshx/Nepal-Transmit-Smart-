export type Role = 'passenger' | 'driver' | 'operator' | 'admin';
export type UserStatus = 'active' | 'pending' | 'blocked' | 'rejected';
export interface User {
  id: string;
  name: string;
  nameNe?: string;
  phone: string;
  email?: string;
  role: Role;
  status: UserStatus;
  city: string;
  createdAt: string;
  rating?: number;
  licenseNo?: string;
  company?: string;
}
export interface Session { token: string; user: User }
