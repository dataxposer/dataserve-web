import { RouterProvider } from 'react-router-dom';
import { router } from './app/router';
import { ThemeModeProvider } from './theme/ThemeModeContext';
import { SessionProvider } from './auth/SessionContext';
import { ToastProvider } from './components/feedback';

export default function App() {
  return (
    <ThemeModeProvider>
      <SessionProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </SessionProvider>
    </ThemeModeProvider>
  );
}
