import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import * as api from '../mock/server';
import { can as roleCan } from '../lib/permissions';
import { SessionContext } from '../app/contexts';

const ORG_KEY = 'dataserve:org';

export function SessionProvider({ children }) {
  const me = useQuery({ queryKey: ['me'], queryFn: api.me, staleTime: 30_000 });
  const [orgPref, setOrgPref] = useState(() => {
    try {
      return localStorage.getItem(ORG_KEY);
    } catch {
      return null;
    }
  });

  // True once anyone has been signed in during this page load.
  const [hadSession, setHadSession] = useState(false);
  if (me.data?.user && !hadSession) setHadSession(true);

  const memberships = useMemo(() => me.data?.memberships ?? [], [me.data]);
  const current = memberships.find((m) => m.org.id === orgPref) ?? memberships[0] ?? null;
  const role = current?.role ?? null;

  const switchOrg = useCallback((orgId) => {
    setOrgPref(orgId);
    try {
      localStorage.setItem(ORG_KEY, orgId);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({
      isLoading: me.isPending,
      user: me.data?.user ?? null,
      memberships,
      invitations: me.data?.invitations ?? [],
      org: current?.org ?? null,
      role,
      can: (permission) => roleCan(role, permission),
      switchOrg,
      hadSession,
    }),
    [me.isPending, me.data, memberships, current, role, switchOrg, hadSession],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
