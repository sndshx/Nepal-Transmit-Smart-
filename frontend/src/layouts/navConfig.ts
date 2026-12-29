import { Home, Search, Route, Map, MapPin, Wallet, Ticket, Bell, User, Settings, Bot, ShieldAlert, Bookmark, Calculator, GitCompare, Navigation, Armchair, QrCode, History, Share2, WifiOff, Gift, LayoutDashboard, Bus, Users, Calendar, Wrench, Receipt, BarChart3, TriangleAlert, PlayCircle, Sparkles, ClipboardList, UserCheck, Megaphone, Banknote, FileText, ScrollText, FileBarChart, Fingerprint, CreditCard, MessageSquareWarning, Activity, Timer, Star, FileCheck, Clock, Radio, UsersRound, Wheat, type LucideIcon } from 'lucide-react';

export interface NavItem { to: string; en: string; ne: string; icon: LucideIcon; group?: string }

export const passengerTabs: NavItem[] = [
  { to: '/app/home', en: 'Home', ne: 'गृह', icon: Home },
  { to: '/app/trips', en: 'Trips', ne: 'यात्रा', icon: Ticket },
  { to: '/app/wallet', en: 'Wallet', ne: 'वालेट', icon: Wallet },
  { to: '/app/notifications', en: 'Alerts', ne: 'सूचना', icon: Bell },
  { to: '/app/profile', en: 'Profile', ne: 'प्रोफाइल', icon: User },
];
export const passengerMenu: NavItem[] = [
  ...passengerTabs,
  { to: '/app/search', en: 'Search routes', ne: 'रुट खोज्नुहोस्', icon: Search, group: 'Plan' },
  { to: '/app/trip-planner', en: 'Trip planner', ne: 'ट्रिप प्लानर', icon: Route, group: 'Plan' },
  { to: '/app/compare', en: 'Compare routes', ne: 'रुट तुलना', icon: GitCompare, group: 'Plan' },
  { to: '/app/stops', en: 'Nearby stops', ne: 'नजिकका स्टप', icon: MapPin, group: 'Plan' },
  { to: '/app/fares', en: 'Fare estimator', ne: 'भाडा अनुमान', icon: Calculator, group: 'Plan' },
  { to: '/app/saved', en: 'Saved routes', ne: 'सुरक्षित रुट', icon: Bookmark, group: 'Plan' },
  { to: '/app/boarding', en: 'Boarding', ne: 'चढ्ने', icon: QrCode, group: 'Journey' },
  { to: '/app/passes', en: 'Passes & rewards', ne: 'पास र पुरस्कार', icon: Gift, group: 'Journey' },
  { to: '/app/assistant', en: 'AI assistant', ne: 'AI सहायक', icon: Bot, group: 'Journey' },
  { to: '/app/sos', en: 'SOS', ne: 'SOS', icon: ShieldAlert, group: 'Safety' },
  { to: '/app/offline', en: 'Offline mode', ne: 'अफलाइन', icon: WifiOff, group: 'Safety' },
  { to: '/app/settings', en: 'Settings', ne: 'सेटिङ', icon: Settings, group: 'Safety' },
];

export const driverTabs: NavItem[] = [
  { to: '/driver/dashboard', en: 'Home', ne: 'गृह', icon: LayoutDashboard },
  { to: '/driver/trips', en: 'Trips', ne: 'यात्रा', icon: Ticket },
  { to: '/driver/passengers', en: 'Load', ne: 'यात्रु', icon: UsersRound },
  { to: '/driver/earnings', en: 'Earnings', ne: 'आम्दानी', icon: Banknote },
  { to: '/driver/profile', en: 'Profile', ne: 'प्रोफाइल', icon: User },
];
export const driverMenu: NavItem[] = [
  ...driverTabs,
  { to: '/driver/shift', en: 'Shift', ne: 'सिफ्ट', icon: Timer, group: 'Work' },
  { to: '/driver/route', en: 'Route & stops', ne: 'रुट र स्टप', icon: Route, group: 'Work' },
  { to: '/driver/location', en: 'GPS location', ne: 'GPS स्थान', icon: Navigation, group: 'Work' },
  { to: '/driver/seats', en: 'Seat update', ne: 'सिट अपडेट', icon: Armchair, group: 'Work' },
  { to: '/driver/documents', en: 'Documents', ne: 'कागजात', icon: FileCheck, group: 'Account' },
  { to: '/driver/rating', en: 'My rating', ne: 'मेरो रेटिङ', icon: Star, group: 'Account' },
  { to: '/driver/sos', en: 'SOS', ne: 'SOS', icon: ShieldAlert, group: 'Account' },
];

export const operatorNav: NavItem[] = [
  { to: '/operator/dashboard', en: 'Dashboard', ne: 'ड्यासबोर्ड', icon: LayoutDashboard, group: 'Overview' },
  { to: '/operator/live-map', en: 'Live map', ne: 'लाइभ नक्सा', icon: Map, group: 'Overview' },
  { to: '/operator/alerts', en: 'Alerts', ne: 'अलर्ट', icon: TriangleAlert, group: 'Overview' },
  { to: '/operator/vehicles', en: 'Vehicles', ne: 'गाडीहरू', icon: Bus, group: 'Fleet' },
  { to: '/operator/drivers', en: 'Drivers', ne: 'चालकहरू', icon: Users, group: 'Fleet' },
  { to: '/operator/routes', en: 'Routes', ne: 'रुटहरू', icon: Route, group: 'Fleet' },
  { to: '/operator/schedules', en: 'Schedules', ne: 'तालिका', icon: Calendar, group: 'Fleet' },
  { to: '/operator/roster', en: 'Roster', ne: 'रोस्टर', icon: ClipboardList, group: 'Fleet' },
  { to: '/operator/maintenance', en: 'Maintenance', ne: 'मर्मत', icon: Wrench, group: 'Finance & Care' },
  { to: '/operator/expenses', en: 'Expenses', ne: 'खर्च', icon: Receipt, group: 'Finance & Care' },
  { to: '/operator/revenue', en: 'Revenue', ne: 'आम्दानी', icon: BarChart3, group: 'Finance & Care' },
  { to: '/operator/trip-replay', en: 'Trip replay', ne: 'ट्रिप रिप्ले', icon: PlayCircle, group: 'Intelligence' },
  { to: '/operator/ai-insights', en: 'AI insights', ne: 'AI इनसाइट', icon: Sparkles, group: 'Intelligence' },
  { to: '/operator/settings', en: 'Settings', ne: 'सेटिङ', icon: Settings, group: 'Intelligence' },
];

export const adminNav: NavItem[] = [
  { to: '/admin/dashboard', en: 'Dashboard', ne: 'ड्यासबोर्ड', icon: LayoutDashboard, group: 'Overview' },
  { to: '/admin/analytics', en: 'Analytics', ne: 'विश्लेषण', icon: BarChart3, group: 'Overview' },
  { to: '/admin/live-map', en: 'Live map', ne: 'लाइभ नक्सा', icon: Map, group: 'Overview' },
  { to: '/admin/sos', en: 'SOS alerts', ne: 'SOS अलर्ट', icon: ShieldAlert, group: 'Overview' },
  { to: '/admin/users', en: 'Users', ne: 'प्रयोगकर्ता', icon: Users, group: 'People' },
  { to: '/admin/verification', en: 'Verification', ne: 'प्रमाणीकरण', icon: UserCheck, group: 'People' },
  { to: '/admin/roles', en: 'Roles', ne: 'भूमिका', icon: Fingerprint, group: 'People' },
  { to: '/admin/vehicles', en: 'Vehicles', ne: 'गाडीहरू', icon: Bus, group: 'Operations' },
  { to: '/admin/routes', en: 'Routes', ne: 'रुटहरू', icon: Route, group: 'Operations' },
  { to: '/admin/bookings', en: 'Bookings', ne: 'बुकिङ', icon: Ticket, group: 'Operations' },
  { to: '/admin/maintenance', en: 'Maintenance', ne: 'मर्मत', icon: Wrench, group: 'Operations' },
  { to: '/admin/payments', en: 'Payments', ne: 'भुक्तानी', icon: CreditCard, group: 'Money & Trust' },
  { to: '/admin/fare-policy', en: 'Fare policy', ne: 'भाडा नीति', icon: Banknote, group: 'Money & Trust' },
  { to: '/admin/fraud', en: 'Fraud flags', ne: 'ठगी फ्ल्याग', icon: Activity, group: 'Money & Trust' },
  { to: '/admin/complaints', en: 'Complaints', ne: 'गुनासो', icon: MessageSquareWarning, group: 'Support' },
  { to: '/admin/announcements', en: 'Announcements', ne: 'सूचना', icon: Megaphone, group: 'Support' },
  { to: '/admin/audit-logs', en: 'Audit logs', ne: 'अडिट लग', icon: ScrollText, group: 'System' },
  { to: '/admin/reports', en: 'Reports', ne: 'रिपोर्ट', icon: FileBarChart, group: 'System' },
  { to: '/admin/settings', en: 'Settings', ne: 'सेटिङ', icon: Settings, group: 'System' },
];
// keep icon imports referenced for tree-shaking friendliness
void [History, Share2, FileText, Clock, Radio, Wheat];
