import { Header } from '@/components/cliente/Header';
import { Footer } from '@/components/cliente/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';

export default function ClienteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col min-h-[calc(100vh-4rem)]">{children}</div>
      <Footer />
      <CartDrawer />
    </>
  );
}
