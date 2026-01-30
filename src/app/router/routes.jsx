import HomePage from "../../components/HomePage";
import CreateAPIPage from "../../features/api/pages/AddApiPage";
import APIsPage from "../../features/api/pages/ApiPage";
import LoginPage from "../../features/auth/pages/LoginPage";
import SignupPage from "../../features/auth/pages/SignupPage";
import DashboardHome from "../../features/dashboard/pages/DashboardHome";
import DataSourceDetailsPage from "../../features/datasource/pages/DatasourcesDetailsPage";
import DataSourcesPage from "../../features/datasource/pages/DatasourcesPage";
import CreateOrganization from "../../features/organization/pages/CreateOrganization";


export const routes = [
  {
    path: '/',
    element: <HomePage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/signup',
    element: <SignupPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardHome />,
  },
  {
    path: '/dashboard/create-organization',
    element: <CreateOrganization />,
  },
  {
    path: '/dashboard/data-sources',
    element: <DataSourcesPage />,
  },
  {
    path: '/dashboard/data-sources/:id',
    element: <DataSourceDetailsPage />,
  },
  {
    path: '/dashboard/apis/', 
    element: <APIsPage />,
  },
  {
    path: '/dashboard/apis/create', 
    element: <CreateAPIPage />,
  },
];
