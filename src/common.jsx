import Icon from './icons.jsx';
import { useStore } from './store.jsx';

export const go = (path) => { window.location.hash = '#' + path; };

export function TopBar({ title, back = '/', right, dark }) {
  return (
    <div className="topbar" style={dark ? { color: '#fff' } : undefined}>
      <a href={'#' + back} className="icon-btn" aria-label="Retour"><Icon n="back" w={2.2} /></a>
      <h1>{title}</h1>
      {right || <span style={{ width: 44 }} />}
    </div>
  );
}

export function Nav({ route }) {
  const item = (path, n, label) => (
    <a href={'#' + path} className={route === path ? 'on' : ''} aria-current={route === path ? 'page' : undefined}>
      <Icon n={n} s={22} w={route === path ? 2.3 : 2} />{label}
    </a>
  );
  return (
    <nav className="nav" aria-label="Navigation principale">
      {item('/', 'home', 'Accueil')}
      {item('/reserver', 'cal', 'Réserver')}
      <a href="#/pass" className="qr" aria-label="Mon pass QR"><Icon n="qr" s={26} c="#d9a441" /></a>
      {item('/activite', 'clock', 'Activité')}
      {item('/profil', 'user', 'Profil')}
    </nav>
  );
}

export function Sheet({ onClose, children, label }) {
  return (
    <>
      <div className="sheet-bg" onClick={onClose} />
      <div className="sheet" role="dialog" aria-label={label}>
        <div className="grab" />
        {children}
      </div>
    </>
  );
}

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  return (
    <div className="toast" role="status" key={toast.k}>
      <span style={{ width: 26, height: 26, borderRadius: '50%', background: '#2f8a5b', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
        <Icon n={toast.icon} s={15} c="#fff" w={2.6} />
      </span>
      {toast.text}
    </div>
  );
}

export function Fact({ k, v }) {
  return <div className="fact"><small>{k}</small><b>{v}</b></div>;
}
