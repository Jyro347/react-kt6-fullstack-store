import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { PrivateRoute } from './components/PrivateRoute';
import { FavoritesPage } from './pages/FavoritesPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProfilePage } from './pages/ProfilePage';
import { useAuthStore } from './store/useAuthStore';
import { useProductStore } from './store/useProductStore';

export function App() {
  const restoreSession = useAuthStore((s) => s.restoreSession);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const fetchFavorites = useProductStore((s) => s.fetchFavorites);
  const resetFavorites = useProductStore((s) => s.resetFavorites);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchFavorites();
    } else {
      resetFavorites();
    }
  }, [isAuthenticated, fetchFavorites, resetFavorites]);

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#0D0E12] text-[#F5F7FA] md:flex-row">
        <Navbar />
        <div className="flex-1 bg-[radial-gradient(600px_420px_at_55%_10%,rgba(56,167,240,0.08),transparent_70%)] px-4 py-6 md:px-10 md:py-7">
          <div className="mx-auto mb-6 flex max-w-5xl items-center justify-between">
            <span className="text-[11px] font-semibold tracking-[0.24em] text-[#8B90A0]">
              NEXORA · STORE
            </span>
            <Link
              to="/profile"
              title="Личный кабинет"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#38A7F0]/25 bg-[#38A7F0]/10 text-sm text-[#38A7F0] transition hover:bg-[#38A7F0]/20"
            >
              ✈
            </Link>
          </div>
          <main className="mx-auto max-w-5xl">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/:id" element={<ProductDetailPage />} />
              <Route
                path="/favorites"
                element={
                  <PrivateRoute>
                    <FavoritesPage />
                  </PrivateRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <PrivateRoute>
                    <ProfilePage />
                  </PrivateRoute>
                }
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
