import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import ProtectedRoute from '@/guards/ProtectedRoute';
import RoleRoute from '@/guards/RoleRoute';
import PublicLayout from '@/layouts/PublicLayout';
import PassengerLayout from '@/layouts/PassengerLayout';
import DriverLayout from '@/layouts/DriverLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import { SkeletonCards } from '@/components/common/Skeleton';

const modules = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx');

/** Lazy-load a page by its path relative to /pages, e.g. page('passenger/Home'). */
function page(path: string): JSX.Element {
  const loader = modules[`./pages/${path}.tsx`];
  if (!loader) throw new Error(`Missing page module: ${path}`);
  const Cmp = lazy(loader);
  return <Suspense fallback={<div className="p-6"><SkeletonCards count={3} /></div>}><Cmp /></Suspense>;
}

const r = (path: string, file: string): RouteObject => ({ path, element: page(file) });

const publicRoutes: RouteObject[] = [
  r('about', 'public/About'), r('login', 'public/Login'), r('register', 'public/Register'), r('verify-otp', 'public/VerifyOtp'),
  r('forgot-password', 'public/ForgotPassword'), r('privacy', 'public/Privacy'), r('terms', 'public/Terms'), r('*', 'public/NotFound'),
];

const passenger = [
  ['home', 'Home'], ['search', 'Search'], ['route/:id', 'RouteDetail'], ['trip-planner', 'TripPlanner'], ['compare', 'Compare'],
  ['track/:vehicleId', 'Track'], ['stops', 'Stops'], ['fares', 'Fares'], ['saved', 'Saved'], ['book/:tripId', 'Book'], ['checkout', 'Checkout'],
  ['ticket/:id', 'Ticket'], ['boarding', 'Boarding'], ['trips', 'Trips'], ['trips/:id', 'TripDetail'], ['wallet', 'Wallet'], ['passes', 'Passes'],
  ['notifications', 'Notifications'], ['assistant', 'Assistant'], ['offline', 'Offline'], ['share/:tripId', 'Share'], ['sos', 'Sos'], ['profile', 'Profile'], ['settings', 'Settings'],
];
const driver = [
  ['dashboard', 'Dashboard'], ['shift', 'Shift'], ['trips', 'Trips'], ['trips/:id', 'TripDetail'], ['route', 'Route'], ['passengers', 'Passengers'],
  ['location', 'Location'], ['seats', 'Seats'], ['earnings', 'Earnings'], ['documents', 'Documents'], ['rating', 'Rating'], ['sos', 'Sos'], ['profile', 'Profile'],
];
const operator = [
  ['dashboard', 'Dashboard'], ['vehicles', 'Vehicles'], ['vehicles/:id', 'VehicleDetail'], ['drivers', 'Drivers'], ['drivers/:id', 'DriverDetail'],
  ['routes', 'Routes'], ['routes/:id', 'RouteDetail'], ['schedules', 'Schedules'], ['live-map', 'LiveMap'], ['maintenance', 'Maintenance'], ['expenses', 'Expenses'],
  ['roster', 'Roster'], ['revenue', 'Revenue'], ['alerts', 'Alerts'], ['trip-replay', 'TripReplay'], ['ai-insights', 'AiInsights'], ['settings', 'Settings'],
];
const admin = [
  ['dashboard', 'Dashboard'], ['analytics', 'Analytics'], ['users', 'Users'], ['users/:id', 'UserDetail'], ['verification', 'Verification'], ['roles', 'Roles'],
  ['vehicles', 'Vehicles'], ['routes', 'Routes'], ['bookings', 'Bookings'], ['payments', 'Payments'], ['complaints', 'Complaints'], ['complaints/:id', 'ComplaintDetail'],
  ['announcements', 'Announcements'], ['fare-policy', 'FarePolicy'], ['live-map', 'LiveMap'], ['sos', 'Sos'], ['maintenance', 'Maintenance'], ['fraud', 'Fraud'],
  ['audit-logs', 'AuditLogs'], ['reports', 'Reports'], ['settings', 'Settings'],
];

const area = (base: string, role: 'passenger' | 'driver' | 'operator' | 'admin', layout: JSX.Element, list: string[][]): RouteObject => ({
  path: base,
  element: <RoleRoute role={role} />,
  children: [{ element: layout, children: [{ index: true, element: <Navigate to={list[0][0]} replace /> }, ...list.map(([p, f]) => r(p, `${role}/${f}`))] }],
});

export const router = createBrowserRouter([
  r('/', 'public/Home'),
  r('/features', 'public/Features'),
  r('/how-it-works', 'public/HowItWorks'),
  r('/operators', 'public/Operators'),
  r('/business', 'public/Business'),
  r('/contact', 'public/Contact'),
  { element: <PublicLayout />, children: publicRoutes },
  {
    element: <ProtectedRoute />,
    children: [
      area('/app', 'passenger', <PassengerLayout />, passenger),
      area('/driver', 'driver', <DriverLayout />, driver),
      area('/operator', 'operator', <DashboardLayout />, operator),
      area('/admin', 'admin', <DashboardLayout />, admin),
    ],
  },
]);
