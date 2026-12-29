import type { Announcement, AppNotification } from '@/types/notification';

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();

export const announcements: Announcement[] = [
  { id: 'an-1', title: 'Dashain festival schedule', body: 'Extra buses will run from Kalanki and Gongabu from Ashwin 20. Book early for best seats!', audience: 'all', createdAt: ago(48), author: 'Kamal Adhikari' },
  { id: 'an-2', title: 'Ring Road diversion', body: 'Koteshwor flyover maintenance may add 10 minutes to Kalanki – Koteshwor trips.', audience: 'all', createdAt: ago(10), author: 'Kamal Adhikari' },
];

export const notifications: AppNotification[] = [
  { id: 'n-1', userId: 'u-p1', audience: 'passenger', title: 'Booking confirmed', body: 'Your seat on Kalanki – Koteshwor is confirmed.', kind: 'booking', link: '/app/trips', createdAt: ago(3), read: false },
  { id: 'n-2', userId: 'u-p1', audience: 'passenger', title: 'Delay on Balaju – Bhaktapur', body: 'Traffic at Chabahil: expect +8 minutes.', kind: 'delay', link: '/app/search', createdAt: ago(6), read: false },
  { id: 'n-3', userId: 'u-p1', audience: 'passenger', title: 'रू 20 reward earned', body: 'Weekly commuter bonus added to your wallet.', kind: 'wallet', link: '/app/wallet', createdAt: ago(30), read: true },
  { id: 'n-4', audience: 'all', title: 'Dashain festival schedule', body: 'Extra buses will run from Kalanki and Gongabu.', kind: 'announcement', createdAt: ago(48), read: false },
  { id: 'n-5', userId: 'u-d1', audience: 'driver', title: 'New trip assigned', body: 'Kalanki – Koteshwor at 4:30 PM.', kind: 'system', link: '/driver/trips', createdAt: ago(4), read: false },
  { id: 'n-6', userId: 'u-o1', audience: 'operator', title: 'Insurance expiring', body: 'Ko 1 Kha 5509 insurance expires in 12 days.', kind: 'system', link: '/operator/alerts', createdAt: ago(8), read: false },
  { id: 'n-7', userId: 'u-a1', audience: 'admin', title: 'Verification pending', body: '2 new registrations need review.', kind: 'verification', link: '/admin/verification', createdAt: ago(2), read: false },
];
