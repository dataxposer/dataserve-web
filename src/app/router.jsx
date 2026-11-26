import { createBrowserRouter, Navigate } from 'react-router-dom';
import RequireAuth, { RedirectIfAuthed } from '../layout/RequireAuth';
import AppLayout from '../layout/AppLayout';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import SignupPage from '../pages/auth/SignupPage';
import WelcomePage from '../pages/auth/WelcomePage';
import OverviewPage from '../pages/OverviewPage';
import DataSourcesPage from '../pages/sources/DataSourcesPage';
import DataSourceDetailPage from '../pages/sources/DataSourceDetailPage';
import EndpointsPage from '../pages/endpoints/EndpointsPage';
import EndpointBuilderPage from '../pages/endpoints/EndpointBuilderPage';
import EndpointDetailPage from '../pages/endpoints/EndpointDetailPage';
import ApiKeysPage from '../pages/ApiKeysPage';
import MembersPage from '../pages/MembersPage';
import ActivityPage from '../pages/ActivityPage';
import SettingsPage from '../pages/SettingsPage';
import NotFound from '../pages/NotFoundPage';

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <RedirectIfAuthed><LoginPage /></RedirectIfAuthed> },
  { path: '/signup', element: <RedirectIfAuthed><SignupPage /></RedirectIfAuthed> },
  {
    element: <RequireAuth requireOrg={false} />,
    children: [{ path: '/welcome', element: <WelcomePage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        path: '/app',
        element: <AppLayout />,
        children: [
          { index: true, element: <OverviewPage /> },
          { path: 'sources', element: <DataSourcesPage /> },
          { path: 'sources/:id', element: <DataSourceDetailPage /> },
          { path: 'endpoints', element: <EndpointsPage /> },
          { path: 'endpoints/new', element: <EndpointBuilderPage /> },
          { path: 'endpoints/:id', element: <EndpointDetailPage /> },
          { path: 'endpoints/:id/edit', element: <EndpointBuilderPage /> },
          { path: 'keys', element: <ApiKeysPage /> },
          { path: 'members', element: <MembersPage /> },
          { path: 'activity', element: <ActivityPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
  { path: '/dashboard/*', element: <Navigate to="/app" replace /> },
  { path: '*', element: <NotFound /> },
]);
