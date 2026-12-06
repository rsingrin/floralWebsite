import { createBrowserRouter } from 'react-router';
import { RequireAdmin } from './auth/RequireAdmin';
import { SiteLayout } from './components/SiteLayout';
import { Book } from './pages/Book';
import { BookingThanks } from './pages/BookingThanks';
import { Gallery } from './pages/Gallery';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { Services } from './pages/Services';

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'services', element: <Services /> },
      { path: 'gallery', element: <Gallery /> },
      { path: 'book', element: <Book /> },
      { path: 'book/thanks', element: <BookingThanks /> },
      {
        path: 'admin/login',
        lazy: async () => ({ Component: (await import('./pages/admin/AdminLogin')).AdminLogin }),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: 'admin',
    element: <RequireAdmin />,
    children: [
      {
        // Admin code is lazy-loaded so public visitors never download it.
        lazy: async () => ({ Component: (await import('./components/AdminLayout')).AdminLayout }),
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('./pages/admin/BookingsDashboard')).BookingsDashboard }),
          },
          {
            path: 'gallery',
            lazy: async () => ({ Component: (await import('./pages/admin/GalleryManager')).GalleryManager }),
          },
        ],
      },
    ],
  },
]);
