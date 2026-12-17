import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/data/auth';
import { Navbar } from '@/components/Navbar';
import { HomePage } from '@/pages/HomePage';
import { SearchPage } from '@/pages/SearchPage';
import { TitlePage } from '@/pages/TitlePage';
import { MoviesPage, TVPage } from '@/pages/CatalogPages';
import { DiscoverPage } from '@/pages/DiscoverPage';
import { FavoritesPage } from '@/pages/FavoritesPage';
import { WatchlistPage, ContinueWatchingPage } from '@/pages/AccountPages';
import { LoginPage } from '@/pages/LoginPage';
import { SignUpPage } from '@/pages/SignUpPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-surface">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/movies" element={<MoviesPage />} />
            <Route path="/tv" element={<TVPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/continue" element={<ContinueWatchingPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/title/:id" element={<TitlePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <footer className="border-t border-white/5 bg-surface-raised/50">
            <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-8 text-center sm:px-6 lg:px-8">
              <p className="font-display text-sm font-semibold text-white">
                Cine<span className="text-accent">Finder</span>
              </p>
              <p className="max-w-md text-xs leading-relaxed text-neutral-500">
                Verified free streaming sources. Favorites, watchlist and continue watching sync
                with your free account.
              </p>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
