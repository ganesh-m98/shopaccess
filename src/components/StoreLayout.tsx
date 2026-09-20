import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { CartBar } from './CartBar';
import { CartSheet } from './CartSheet';
import { STORE } from '@/lib/config';

export const StoreLayout = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <Header />
    <main className="flex-1 pb-24">
      <Outlet />
    </main>

    <footer className="border-t bg-muted/30 px-4 py-6 text-center text-xs text-muted-foreground">
      <p className="font-semibold text-foreground">{STORE.tamilName}</p>
      <p className="mt-1">
        {STORE.phonePrimary} · {STORE.phoneAlternate}
      </p>
    </footer>

    <CartBar />
    <CartSheet />
  </div>
);
