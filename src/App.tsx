import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppStateProvider, useAppState } from './app/AppStateProvider';
import { AppOverlays } from './components/AppOverlays';
import { Header } from './components/Header';
import { selectCartView } from './state/reducer';
import type { AppRouteKey } from './types/state';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { HomePage } from './pages/HomePage';
import { ReceiptPage } from './pages/ReceiptPage';
import { RestaurantPage } from './pages/RestaurantPage';
import { SearchPage } from './pages/SearchPage';

function getRouteKey(pathname: string): AppRouteKey {
  if (pathname === '/') return 'HOME';
  if (pathname === '/cari') return 'SEARCH';
  if (pathname.startsWith('/restoran/')) return 'MENU';
  if (pathname === '/keranjang') return 'CART';
  if (pathname === '/checkout') return 'CHECKOUT';
  if (pathname === '/struk') return 'RECEIPT';
  return 'HOME';
}

function getTitleForRoute(pathname: string): string {
  if (pathname === '/') return 'TPBG';
  if (pathname === '/cari') return 'Pencarian — TPBG';
  if (pathname.startsWith('/restoran/')) return 'Menu Restoran — TPBG';
  if (pathname === '/keranjang') return 'Keranjang — TPBG';
  if (pathname === '/checkout') return 'Checkout — TPBG';
  if (pathname === '/struk') return 'Struk Pembayaran — TPBG';
  return 'TPBG';
}

function AppShell(): JSX.Element {
  const { state, dispatch } = useAppState();
  const location = useLocation();
  const prevPathRef = useRef<string>(location.pathname);
  const prevRouteKeyRef = useRef<AppRouteKey>(getRouteKey(location.pathname));

  useEffect(() => {
    const currentPath = location.pathname;
    const currentRouteKey = getRouteKey(currentPath);

    if (prevPathRef.current !== currentPath) {
      const from = prevRouteKeyRef.current;
      const to = currentRouteKey;

      dispatch({ type: 'ROUTE_CHANGED', from, to });

      document.title = getTitleForRoute(currentPath);

      const main = document.getElementById('konten');
      if (main !== null) {
        main.focus();
      }

      prevPathRef.current = currentPath;
      prevRouteKeyRef.current = to;
    }
  }, [location.pathname, dispatch]);

  const cartView = selectCartView(state);
  const cartItemCount = cartView.breakdown !== null ? cartView.breakdown.itemCount : 0;
  const isCheckout = location.pathname === '/checkout';
  const isReceipt = location.pathname === '/struk';

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-orange-700 focus:px-4 focus:py-2 focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-orange-700 focus:ring-offset-2"
      >
        Lewati ke konten utama
      </a>

      <Header
        variant={isCheckout ? 'checkout' : isReceipt ? 'receipt' : 'default'}
        backTo={isCheckout ? '/keranjang' : undefined}
        title={isCheckout ? 'Checkout' : undefined}
        budget={state.budget}
        spentToday={state.spentToday}
        cartItemCount={cartItemCount}
        overflowMenuOpen={state.overflowMenuOpen}
        onOpenBudget={() => {
          dispatch({ type: 'OVERLAY_OPEN', overlay: { kind: 'BUDGET_SETTINGS' } });
        }}
        onToggleOverflow={(open) => {
          dispatch({ type: 'OVERFLOW_SET', open });
        }}
        onResetRequested={() => {
          dispatch({ type: 'RESET_REQUESTED' });
        }}
      />

      <main id="konten" tabIndex={-1} className="mx-auto w-full max-w-screen-xl flex-1 px-4 py-4 focus:outline-none md:px-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cari" element={<SearchPage />} />
          <Route path="/restoran/:id" element={<RestaurantPage />} />
          <Route path="/keranjang" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/struk" element={<ReceiptPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="border-t border-stone-200 bg-white py-4 text-center text-xs leading-4 text-stone-600">
        <div className="mx-auto max-w-screen-xl px-4 md:px-6">
          Prototype akademik. Tidak berafiliasi dengan platform pesan-antar mana pun. Seluruh data bersifat fiktif.
        </div>
      </footer>

      <AppOverlays />
    </div>
  );
}

export function App(): JSX.Element {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppStateProvider>
  );
}
