import type { User } from '@/types/user';

const iso = (daysAgo: number) => new Date(Date.now() - daysAgo * 864e5).toISOString();

export const users: User[] = [
  { id: 'u-p1', name: 'Sita Gurung', nameNe: 'सीता गुरुङ', phone: '+977 9812345678', email: 'sita@example.np', role: 'passenger', status: 'active', city: 'Kathmandu', createdAt: iso(120), rating: 4.8 },
  { id: 'u-p2', name: 'Prakash Magar', nameNe: 'प्रकाश मगर', phone: '+977 9841000222', role: 'passenger', status: 'active', city: 'Lalitpur', createdAt: iso(90) },
  { id: 'u-p3', name: 'Maya Tamang', nameNe: 'माया तामाङ', phone: '+977 9851011333', role: 'passenger', status: 'active', city: 'Bhaktapur', createdAt: iso(60) },
  { id: 'u-p4', name: 'Suman Karki', nameNe: 'सुमन कार्की', phone: '+977 9803344556', role: 'passenger', status: 'blocked', city: 'Pokhara', createdAt: iso(40) },
  { id: 'u-p5', name: 'Kiran Adhikari', nameNe: 'किरण अधिकारी', phone: '+977 9860111222', role: 'passenger', status: 'active', city: 'Dharan', createdAt: iso(12) },
  { id: 'u-d1', name: 'Ramesh Shrestha', nameNe: 'रमेश श्रेष्ठ', phone: '+977 9841234567', role: 'driver', status: 'active', city: 'Kathmandu', createdAt: iso(300), rating: 4.7, licenseNo: 'BA-03-0045512' },
  { id: 'u-d2', name: 'Binod Rai', nameNe: 'बिनोद राई', phone: '+977 9852233445', role: 'driver', status: 'active', city: 'Lalitpur', createdAt: iso(260), rating: 4.5, licenseNo: 'BA-03-0066781' },
  { id: 'u-d3', name: 'Dipak Thapa', nameNe: 'दीपक थापा', phone: '+977 9845566778', role: 'driver', status: 'active', city: 'Bhaktapur', createdAt: iso(200), rating: 4.2, licenseNo: 'BA-02-0099120' },
  { id: 'u-d4', name: 'Hari Limbu', nameNe: 'हरि लिम्बु', phone: '+977 9842001100', role: 'driver', status: 'active', city: 'Itahari', createdAt: iso(180), rating: 4.6, licenseNo: 'KO-01-0023341' },
  { id: 'u-d5', name: 'Gita Poudel', nameNe: 'गीता पौडेल', phone: '+977 9856677889', role: 'driver', status: 'active', city: 'Pokhara', createdAt: iso(150), rating: 4.9, licenseNo: 'GA-01-0017782' },
  { id: 'u-d6', name: 'Nabin Khadka', nameNe: 'नविन खड्का', phone: '+977 9810998877', role: 'driver', status: 'pending', city: 'Kathmandu', createdAt: iso(2), licenseNo: 'BA-03-0120045' },
  { id: 'u-o1', name: 'Anita Tharu', nameNe: 'अनिता थारु', phone: '+977 9801122334', email: 'anita@sajhayatayat.np', role: 'operator', status: 'active', city: 'Kathmandu', createdAt: iso(400), company: 'Sajha Yatayat Pvt. Ltd.' },
  { id: 'u-o2', name: 'Bishal Basnet', nameNe: 'विशाल बस्नेत', phone: '+977 9811223344', role: 'operator', status: 'active', city: 'Pokhara', createdAt: iso(350), company: 'Himal Travels' },
  { id: 'u-o3', name: 'Rajan Bhandari', nameNe: 'राजन भण्डारी', phone: '+977 9818765432', role: 'operator', status: 'pending', city: 'Butwal', createdAt: iso(1), company: 'Lumbini Express' },
  { id: 'u-a1', name: 'Kamal Adhikari', nameNe: 'कमल अधिकारी', phone: '+977 9800000001', email: 'admin@nepaltransit.np', role: 'admin', status: 'active', city: 'Kathmandu', createdAt: iso(500) },
];

export const demoAccounts = {
  passenger: 'u-p1',
  driver: 'u-d1',
  operator: 'u-o1',
  admin: 'u-a1',
} as const;

export const verifications = [
  { id: 'vf-1', userId: 'u-d6', kind: 'Driver license', submitted: iso(2) },
  { id: 'vf-2', userId: 'u-o3', kind: 'Operator registration (PAN)', submitted: iso(1) },
];
