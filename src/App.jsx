import { RouterProvider } from 'react-router-dom';
import { router } from './app/router/router';
import { ThemeModeProvider } from './theme/ThemeModeContext';

export default function App() {
  return <ThemeModeProvider>
    <RouterProvider router={router} />
  </ThemeModeProvider>
}
