import { useEffect, useState } from 'react';
import { useStore } from './store.jsx';
import { Nav, Toast } from './common.jsx';
import Home, { Reserver } from './Home.jsx';
import Pass from './Pass.jsx';
import Scan from './Scan.jsx';
import Recharge from './Recharge.jsx';
import Acces from './Acces.jsx';
import Piscine from './Piscine.jsx';
import Resto from './Resto.jsx';
import Profil, { Welcome, Etiquettes } from './Profil.jsx';

const ROUTES = { '/': Home, '/reserver': Reserver, '/pass': Pass, '/scan': Scan, '/recharge': Recharge, '/activite': Acces, '/piscine': Piscine, '/resto': Resto, '/profil': Profil, '/etiquettes': Etiquettes };
const NAV = ['/', '/reserver', '/activite', '/profil'];
const read = () => (window.location.hash.replace(/^#/, '') || '/');

export default function App() {
  const { state } = useStore();
  const [route, setRoute] = useState(read());
  useEffect(() => {
    const f = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  if (!state.user) return <div className="app"><Welcome /><Toast /></div>;
  const Screen = ROUTES[route] || Home;
  return (
    <div className="app">
      <Screen key={route} />
      {NAV.includes(route) && <Nav route={route} />}
      <Toast />
    </div>
  );
}
