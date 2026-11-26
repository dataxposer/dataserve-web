import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '../mock/server';
import { useSession } from '../app/contexts';

const useOrgId = () => useSession().org?.id;

function useOrgQuery(key, fn, options = {}) {
  const orgId = useOrgId();
  return useQuery({ queryKey: ['org', orgId, ...key], queryFn: () => fn(orgId), enabled: !!orgId && options.enabled !== false, ...options });
}

/** Mutation scoped to the current org. Refreshes every org query afterwards, and the session when asked. */
function useOrgMutation(fn, { refreshSession = false } = {}) {
  const orgId = useOrgId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars) => fn(orgId, vars),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['org', orgId] });
      if (refreshSession) await qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

// ---------------------------------------------------------------- session

/** Drop everything cached for the previous user, then reload the session. */
function freshSession(qc) {
  qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
  return qc.invalidateQueries({ queryKey: ['me'] });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.login, onSuccess: () => freshSession(qc) });
}

export function useSignup() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.signup, onSuccess: () => freshSession(qc) });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.logout, onSuccess: () => freshSession(qc) });
}

export function useResetDemo() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: api.resetDemo, onSuccess: () => freshSession(qc) });
}

function useSessionMutation(fn) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries() });
}

export const useUpdateProfile = () => useSessionMutation(api.updateProfile);
export const useChangePassword = () => useMutation({ mutationFn: api.changePassword });
export const useCreateOrg = () => useSessionMutation(api.createOrg);
export const useAcceptInvitation = () => useSessionMutation(api.acceptInvitation);
export const useDeclineInvitation = () => useSessionMutation(api.declineInvitation);

// ---------------------------------------------------------------- organization

export const useOverview = () => useOrgQuery(['overview'], api.getOverview);
export const useUpdateOrg = () => useOrgMutation((orgId, v) => api.updateOrg(orgId, v), { refreshSession: true });
/** For actions after which the current org is gone for this user. */
function useExitOrg(fn) {
  const orgId = useOrgId();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => fn(orgId),
    onSuccess: async () => {
      qc.removeQueries({ queryKey: ['org', orgId] });
      await qc.invalidateQueries({ queryKey: ['me'] });
    },
  });
}

export const useDeleteOrg = () => useExitOrg(api.deleteOrg);
export const useLeaveOrg = () => useExitOrg(api.leaveOrg);

export const useMembers = () => useOrgQuery(['members'], api.listMembers);
export const useInvitations = () => useOrgQuery(['invitations'], api.listInvitations);
export const useInviteMember = () => useOrgMutation((orgId, v) => api.inviteMember(orgId, v));
export const useRevokeInvitation = () => useOrgMutation((orgId, id) => api.revokeInvitation(orgId, id));
export const useChangeRole = () => useOrgMutation((orgId, { membershipId, role }) => api.changeMemberRole(orgId, membershipId, role), { refreshSession: true });
export const useRemoveMember = () => useOrgMutation((orgId, id) => api.removeMember(orgId, id));
export const useActivity = (options) => useOrgQuery(['activity'], api.listActivity, options);

// ---------------------------------------------------------------- data sources

export const useDataSources = () => useOrgQuery(['sources'], api.listDataSources);
export const useDataSource = (id) => useOrgQuery(['sources', id], (orgId) => api.getDataSource(orgId, id), { enabled: !!id });
export const useTablePreview = (id, table) => useOrgQuery(['sources', id, 'rows', table], (orgId) => api.previewRows(orgId, id, table), { enabled: !!id && !!table });
export const useTestConnection = () => {
  const orgId = useOrgId();
  return useMutation({ mutationFn: ({ config, existingId }) => api.testConnection(orgId, config, existingId) });
};
export const useCreateDataSource = () => useOrgMutation((orgId, v) => api.createDataSource(orgId, v));
export const useUpdateDataSource = () => useOrgMutation((orgId, { id, config }) => api.updateDataSource(orgId, id, config));
export const useCheckDataSource = () => useOrgMutation((orgId, id) => api.checkDataSource(orgId, id));
export const useSyncSchema = () => useOrgMutation((orgId, id) => api.syncSchema(orgId, id));
export const useDeleteDataSource = () => useOrgMutation((orgId, id) => api.deleteDataSource(orgId, id));
export const useUpdateMetadata = () => useOrgMutation((orgId, { id, ...v }) => api.updateMetadata(orgId, id, v));

// ---------------------------------------------------------------- endpoints

export const useEndpoints = () => useOrgQuery(['endpoints'], api.listEndpoints);
export const useEndpoint = (id) => useOrgQuery(['endpoints', id], (orgId) => api.getEndpoint(orgId, id), { enabled: !!id });
export const useEndpointPreview = (draft) =>
  useOrgQuery(['preview', draft], (orgId) => api.previewEndpoint(orgId, draft), { enabled: !!draft?.table && !!draft?.fields?.length, placeholderData: (prev) => prev, staleTime: 60_000 });
export const useCreateEndpoint = () => useOrgMutation((orgId, v) => api.createEndpoint(orgId, v));
export const useUpdateEndpoint = () => useOrgMutation((orgId, { id, ...v }) => api.updateEndpoint(orgId, id, v));
export const useSetEndpointStatus = () => useOrgMutation((orgId, { id, status }) => api.setEndpointStatus(orgId, id, status));
export const useDeleteEndpoint = () => useOrgMutation((orgId, id) => api.deleteEndpoint(orgId, id));
export const useInvokeEndpoint = () => useOrgMutation((orgId, { id, ...v }) => api.invokeEndpoint(orgId, id, v));

// ---------------------------------------------------------------- API keys

export const useApiKeys = () => useOrgQuery(['keys'], api.listApiKeys);
export const useCreateApiKey = () => useOrgMutation((orgId, v) => api.createApiKey(orgId, v));
export const useRevokeApiKey = () => useOrgMutation((orgId, id) => api.revokeApiKey(orgId, id));
