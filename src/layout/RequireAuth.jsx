import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSession } from '../app/contexts';
import { Loading } from '../components/common';

/** Signed-in users only. Users without an organization are sent to onboarding. */
export default function RequireAuth({ requireOrg = true }) {
  const { isLoading, user, org, hadSession } = useSession();
  const location = useLocation();
  if (isLoading) return <Loading height="100vh" />;
  // After a sign-out, send the next user to the dashboard rather than the previous user's last page.
  if (!user) return <Navigate to="/login" replace state={hadSession ? undefined : { from: location.pathname }} />;
  if (requireOrg && !org) return <Navigate to="/welcome" replace />;
  return <Outlet />;
}

export function RedirectIfAuthed({ children }) {
  const { isLoading, user } = useSession();
  const location = useLocation();
  if (isLoading) return <Loading height="100vh" />;
  if (user) return <Navigate to={location.state?.from ?? '/app'} replace />;
  return children;
}
