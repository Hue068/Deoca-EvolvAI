import { useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Survey from './pages/Survey';
import Results from './pages/Results';
import About from './pages/About';

export type Route = 'home' | 'survey' | 'results' | 'about';

function routeFromHash(): Route {
  const h = window.location.hash.replace(/^#\/?/, '');
  if (h === 'survey' || h === 'results' || h === 'about') return h;
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<Route>(routeFromHash());

  useEffect(() => {
    const onHash = () => {
      setRoute(routeFromHash());
      window.scrollTo(0, 0);
      document.getElementById('main')?.focus();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Bỏ qua tới nội dung chính
      </a>
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        {route === 'home' && <Home />}
        {route === 'survey' && <Survey />}
        {route === 'results' && <Results />}
        {route === 'about' && <About />}
      </main>
      <Footer />
    </>
  );
}
