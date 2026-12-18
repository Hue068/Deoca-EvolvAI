import type { Route } from '../App';
import Logo from './Logo';

const NAV: { route: Route; label: string }[] = [
  { route: 'home', label: 'Trang chủ' },
  { route: 'survey', label: 'Khảo sát' },
  { route: 'results', label: 'Kết quả' },
  { route: 'about', label: 'Cách đo' },
];

export default function Header({ route }: { route: Route }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#/" className="brand" aria-label="Deo Ca Group, về trang chủ">
          <Logo className="header-logo" />
          <span className="app-title">Human–AI Transition Indicators Dashboard</span>
        </a>
        <nav aria-label="Điều hướng chính">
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
