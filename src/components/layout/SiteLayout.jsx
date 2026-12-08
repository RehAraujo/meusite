import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { keepsCareerContext } from '../../routes/careerNavigation';
import { Footer } from './Footer';
import { Header } from './Header';

export function SiteLayout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previousLocation = useRef(null);

  useEffect(() => {
    const previous = previousLocation.current;
    previousLocation.current = location;
    const { pathname, hash } = location;
    if (
      (previous?.pathname === pathname && previous.hash === hash) ||
      keepsCareerContext(previous, location, navigationType)
    ) {
      return undefined;
    }
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }
    // Navegação client-side não rola até âncoras (ex.: /servicos#diagnostico-inicial).
    const frame = window.requestAnimationFrame(() => {
      let target = null;
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        target = null;
      }
      target?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location, navigationType]);

  return (
    <>
      <Header />
      <main id="conteudo">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
