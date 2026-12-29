import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const session = useAuthStore((s) => s.session);
  const logout = useAuthStore((s) => s.logout);
  return { session, user: session?.user ?? null, role: session?.user.role ?? null, isAuthed: !!session, logout };
}
/** For pages inside a role area where the user is guaranteed by guards. */
export function useCurrentUser() {
  const user = useAuthStore((s) => s.session?.user);
  if (!user) throw new Error('useCurrentUser outside protected route');
  return user;
}
