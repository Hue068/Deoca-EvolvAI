import type { Route } from '../App';
import Logo from './Logo';

const NAV: { route: Route; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'survey', label: 'Survey' },
  { route: 'results', label: 'Results' },
  { route: 'about', label: 'How we measure' },
];

export default function Header({ route }: { route: Route }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#/" className="brand" aria-label="Deo Ca Group, go to home">
          <Logo className="header-logo" />
          <span className="app-title">Human–AI Transition Indicators Dashboard</span>
        </a>
        <nav aria-label="Main navigation">
          <ul>
            {NAV.map((n) => (
              <li key={n.route}>
                <a href={n.route === 'home' ? '#/' : `#/${n.route}`} aria-current={route === n.route ? 'page' : undefined}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
