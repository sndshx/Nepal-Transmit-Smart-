export interface AppNotification {
  id: string;
  userId?: string; // undefined = broadcast
  audience: 'all' | 'passenger' | 'driver' | 'operator' | 'admin';
  title: string;
  body: string;
  kind: 'booking' | 'delay' | 'sos' | 'announcement' | 'wallet' | 'system' | 'complaint' | 'verification';
  link?: string;
  createdAt: string;
  read: boolean;
}
export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'all' | 'passenger' | 'driver' | 'operator';
  createdAt: string;
  author: string;
}
