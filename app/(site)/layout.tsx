import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HomeOnly from '@/components/HomeOnly';

/** Header and footer for every public page. The preview route sits outside this group. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <HomeOnly />
    </>
  );
}
