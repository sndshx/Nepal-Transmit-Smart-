import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { dashboardFor } from '@/store/authStore';
import type { Role } from '@/types/user';

/** Sends a user with the wrong role to their own dashboard. */
export default function RoleRoute({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={dashboardFor(user.role)} replace />;
  return <Outlet />;
}
