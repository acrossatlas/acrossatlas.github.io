import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

/* Top-left site bar on every inner page: one ghost text button back to the home page,
   reopening whichever log (Map log or Trip log) was open there last. */
function homeLogPath() {
  try { return sessionStorage.getItem('across:home-log') === 'trip' ? '/?log=trip' : '/'; } catch { return '/'; }
}

export default function SiteBar() {
  return (
    <header className="title-row site-bar">
      <Link className="btn btn--ghost btn--lg site-back" to={homeLogPath()} title="返回首页"><ArrowLeft aria-hidden="true" />across</Link>
    </header>
  );
}
