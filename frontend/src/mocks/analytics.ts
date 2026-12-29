export const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const ridershipDaily = weekdays.map((d, i) => ({ day: d, riders: [8200, 9400, 9900, 10300, 10100, 7600, 5400][i], revenue: [212000, 246000, 258000, 271000, 262000, 198000, 139000][i] }));

export const ridershipMonthly = ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir'].map((m, i) => ({
  month: m, riders: 180 + i * 22 + (i % 3) * 9, revenue: 4.1 + i * 0.52,
}));

export const hourlyDemand = Array.from({ length: 18 }, (_, i) => {
  const h = i + 5;
  const peak = Math.exp(-Math.pow(h - 9, 2) / 5) * 90 + Math.exp(-Math.pow(h - 17, 2) / 6) * 100;
  return { hour: `${h}:00`, actual: Math.round(peak + 18), predicted: Math.round(peak * 1.06 + 20) };
});

export const paymentMix = [
  { name: 'Wallet', value: 46, color: '#DC143C' },
  { name: 'eSewa', value: 31, color: '#16A34A' },
  { name: 'Khalti', value: 23, color: '#7C3AED' },
];

export const routeRevenue = [
  { route: 'Kalanki–Koteshwor', revenue: 482000, riders: 24100 },
  { route: 'Ratna Park–Lagankhel', revenue: 356000, riders: 19800 },
  { route: 'Balaju–Bhaktapur', revenue: 411000, riders: 17200 },
  { route: 'Itahari–Dharan', revenue: 268000, riders: 8900 },
  { route: 'Lakeside–Prithvi', revenue: 201000, riders: 9600 },
];

export const expenses = [
  { id: 'ex-1', date: '2026-12-18', category: 'Fuel', vehicle: 'Ba 2 Kha 4521', amount: 6200, note: 'Diesel 62L' },
  { id: 'ex-2', date: '2026-12-17', category: 'Repair', vehicle: 'Ba 2 Kha 3342', amount: 18500, note: 'Brake pads and clutch' },
  { id: 'ex-3', date: '2026-12-15', category: 'Salary', vehicle: '-', amount: 85000, note: 'Driver payroll' },
  { id: 'ex-4', date: '2026-12-14', category: 'Insurance', vehicle: 'Ko 1 Kha 5509', amount: 12000, note: 'Third-party renewal' },
  { id: 'ex-5', date: '2026-12-12', category: 'Fuel', vehicle: 'Ba 1 Kha 7765', amount: 14800, note: 'Diesel 148L' },
];

export const auditLogs = [
  { id: 'al-1', actor: 'Kamal Adhikari', action: 'Approved operator Himal Travels', at: new Date(Date.now() - 36e5 * 70).toISOString() },
  { id: 'al-2', actor: 'Kamal Adhikari', action: 'Updated fare policy: per-km 1.8 → 2.0', at: new Date(Date.now() - 36e5 * 40).toISOString() },
  { id: 'al-3', actor: 'System', action: 'Blocked user Suman Karki (fraud rule R7)', at: new Date(Date.now() - 36e5 * 22).toISOString() },
  { id: 'al-4', actor: 'Kamal Adhikari', action: 'Resolved SOS sos-1', at: new Date(Date.now() - 36e5 * 9).toISOString() },
];

export const faresPolicy = { baseFare: 15, perKm: 1.8, studentDiscount: 25, seniorDiscount: 30, womenDiscount: 0, peakSurcharge: 10, peakHours: '8–10 AM, 4–7 PM' };

export const testimonials = [
  { name: 'Sita Gurung', role: 'Passenger, Kathmandu', text: 'I finally know when the Kalanki micro will arrive. No more waiting in the dust!' },
  { name: 'Ramesh Shrestha', role: 'Driver, Lalitpur', text: 'The load counter and earnings view make my day simple. Fewer disputes on fares.' },
  { name: 'Anita Tharu', role: 'Operator, Sajha Yatayat', text: 'Live fleet map and AI demand insights helped us add trips exactly when people need them.' },
];
