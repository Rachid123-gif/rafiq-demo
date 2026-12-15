import { useState } from 'react';
import Icon from './icons.jsx';
import { QR } from './qr.jsx';
import { useStore } from './store.jsx';
import { DEMO_CODES } from './Scan.jsx';

const SITES = ['Benguerir', 'Khouribga', 'Jorf Lasfar', 'Safi', 'Laâyoune', 'Casablanca'];
const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'R';

export function Welcome() {
  const { dispatch } = useStore();
  const [name, setName] = useState('');
  const [site, setSite] = useState('Benguerir');
  const submit = (e) => {
    e.preventDefault();
    const n = name.trim() || 'Invité démo';
    dispatch({ type: 'login', user: { name: n, initials: initials(n), site, role: 'Employé' } });
    window.location.hash = '#/';
  };
  return (
    <div className="screen dark enter" style={{ minHeight: '100dvh', position: 'relative', overflow: 'hidden', padding: 'calc(40px + var(--safe-t)) 24px calc(28px + var(--safe-b))' }}>
      <div className="ring" style={{ right: -90, top: -90, width: 280, height: 280, borderWidth: 36 }} />
      <div style={{ width: 72, height: 72, borderRadius: 20, background: '#fff', display: 'grid', placeItems: 'center', position: 'relative' }}>
        <span style={{ fontSize: 40, fontWeight: 800, color: '#1b3a5c', letterSpacing: '-.04em' }}>R</span>
      </div>
      <h1 style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-.02em', margin: '26px 0 0', position: 'relative' }}>Rafiq</h1>
      <p style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.3, margin: '6px 0 0', position: 'relative' }}>Tous les services du site, <span style={{ color: '#d9a441' }}>dans la poche de chaque employé.</span></p>
      <ul style={{ listStyle: 'none', padding: 0, margin: '24px 0 0', display: 'grid', gap: 12, color: '#dbe3ee', fontSize: 14.5 }}>
        {[['qr', 'Un pass QR unique pour les portes, le parking, la piscine et la cantine'], ['ev', 'Bornes de recharge libres en direct, démarrage par QR'], ['food', 'Précommande du déjeuner et retrait sans attente']].map(([n, t]) => (
          <li key={n} className="row"><span style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(217,164,65,.18)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon n={n} s={19} c="#d9a441" /></span>{t}</li>
        ))}
      </ul>
      <form onSubmit={submit} style={{ marginTop: 'auto', paddingTop: 28, display: 'grid', gap: 10, position: 'relative' }}>
        <label htmlFor="n" style={{ fontSize: 13, color: '#c9d4e2' }}>Votre prénom et nom (pour la démo)</label>
        <input id="n" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. : Salma Idrissi" autoComplete="name" style={{ background: '#fff' }} />
        <label htmlFor="s" style={{ fontSize: 13, color: '#c9d4e2', marginTop: 4 }}>Votre site</label>
        <select id="s" className="field" value={site} onChange={(e) => setSite(e.target.value)} style={{ background: '#fff' }}>
          {SITES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="btn btn-gold" style={{ marginTop: 8 }}>Découvrir l’application</button>
        <p style={{ fontSize: 11.5, color: '#9fb0c4', textAlign: 'center', margin: '4px 0 0', lineHeight: 1.4 }}>Prototype de démonstration : données fictives, enregistrées seulement sur ce téléphone.</p>
      </form>
    </div>
  );
}

export default function Profil() {
  const { state, dispatch } = useStore();
  const u = state.user;
  const ios = /iphone|ipad/i.test(navigator.userAgent);
  return (
    <div className="screen has-nav enter">
      <div className="topbar"><h1 style={{ textAlign: 'left', fontSize: 24, fontWeight: 800 }}>Profil</h1></div>
      <div className="pad">
        <div className="card row" style={{ marginTop: 16, padding: 16, borderRadius: 22 }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#1b3a5c', color: '#d9a441', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 20 }}>{u.initials}</div>
          <div><b style={{ fontSize: 17 }}>{u.name}</b><div className="muted" style={{ fontSize: 13 }}>{u.role} · Site de {u.site}</div></div>
        </div>

        <h2 className="h2">Installer l’application</h2>
        <div className="card notice row" style={{ alignItems: 'flex-start' }}>
          <Icon n="phone" c="#1b3a5c" />
          <span style={{ color: '#3a4758' }}>{ios ? 'Dans Safari, touchez Partager puis « Sur l’écran d’accueil ».' : 'Dans le menu du navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».'} Rafiq s’ouvre alors comme une vraie app.</span>
        </div>

        <h2 className="h2">Démo</h2>
        <div className="card" style={{ padding: '2px 14px' }}>
          <a href="#/etiquettes" className="list-row"><span className="ico-box" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon n="print" s={17} c="#1b3a5c" /></span><span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>QR de démonstration à scanner</span><Icon n="chev" c="#5b6878" /></a>
          <div className="list-row"><span className="ico-box" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon n="globe" s={17} c="#1b3a5c" /></span><span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>Langue</span><span className="muted" style={{ fontSize: 13 }}>Français · arabe prévu</span></div>
          <button className="list-row" onClick={() => { localStorage.clear(); dispatch({ type: 'logout' }); }} style={{ width: '100%', background: 'none', border: 0, color: '#a9521f', textAlign: 'left', padding: '11px 0' }}>
            <span className="ico-box" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon n="logout" s={17} c="#a9521f" /></span><span style={{ flex: 1, fontSize: 14, fontWeight: 700 }}>Réinitialiser la démo</span>
          </button>
        </div>
        <p className="muted" style={{ fontSize: 11.5, lineHeight: 1.45, marginTop: 18 }}>Prototype indépendant proposé par Rachid, non produit ni validé par le Groupe OCP. Données fictives. Version 0.1 · décembre 2026.</p>
      </div>
    </div>
  );
}

export function Etiquettes() {
  return (
    <div className="screen enter" style={{ background: '#fff' }}>
      <div className="topbar no-print">
        <a href="#/scan" className="icon-btn" aria-label="Retour"><Icon n="back" w={2.2} /></a>
        <h1>QR de démonstration</h1>
        <button className="icon-btn" aria-label="Imprimer" onClick={() => window.print()}><Icon n="print" /></button>
      </div>
      <p className="muted pad no-print" style={{ fontSize: 13.5, lineHeight: 1.4, marginTop: 12 }}>Affichez cette page sur un ordinateur ou imprimez-la, puis scannez ces codes avec Rafiq depuis un téléphone. Ils remplacent les QR qui seraient collés sur site.</p>
      <div className="pad grid2" style={{ marginTop: 14, gap: 12 }}>
        {DEMO_CODES.map((d) => (
          <div key={d.code} style={{ border: '1px solid #e3dccf', borderRadius: 18, padding: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', breakInside: 'avoid' }}>
            <QR value={d.code} size={140} label={d.label} />
            <b style={{ fontSize: 13, marginTop: 8 }}>{d.chip}</b>
            <span className="muted" style={{ fontSize: 11.5 }}>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
