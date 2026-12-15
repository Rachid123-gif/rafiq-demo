import { useState } from 'react';
import Icon from './icons.jsx';
import { QR, passToken } from './qr.jsx';
import { useStore, useTick } from './store.jsx';

const TABS = [
  { k: 'SITE', label: 'Site', n: 'door', title: 'Portes et tourniquets', hint: 'Présentez le code au lecteur de l’entrée.' },
  { k: 'PARKING', label: 'Parking', n: 'park', title: 'Barrière du parking P2', hint: 'La barrière s’ouvre au passage du code.' },
  { k: 'PISCINE', label: 'Piscine', n: 'pool', title: 'Tourniquet de la piscine', hint: 'Valable avec une réservation de créneau.' },
  { k: 'CANTINE', label: 'Cantine', n: 'food', title: 'Caisse rapide du restaurant', hint: 'Retrait de vos précommandes sans attente.' },
];

export default function Pass() {
  const { state } = useStore();
  const [tab, setTab] = useState(0);
  const t = useTick(1000);
  const win = Math.floor(t / 30000);
  const left = 30 - Math.floor((t % 30000) / 1000);
  const u = state.user;
  const cur = TABS[tab];
  const token = passToken(encodeURIComponent(u.name), cur.k, win);
  const short = token.split(':').pop().slice(-6);
  const pool = tab === 2 && state.pool ? `Créneau ${state.pool.slot} · ${state.pool.people} pers.` : null;
  const order = tab === 3 && state.orders.find((o) => o.status === 'prête');

  return (
    <div className="screen dark enter" style={{ minHeight: '100dvh', position: 'relative', overflow: 'hidden' }}>
      <div className="ring" style={{ left: -90, bottom: -120, width: 300, height: 300, borderWidth: 36, borderColor: 'rgba(217,164,65,.12)' }} />
      <div className="topbar">
        <a href="#/" className="icon-btn" aria-label="Retour"><Icon n="back" w={2.2} /></a>
        <h1>Mon pass QR</h1>
        <a href="#/scan" className="icon-btn" aria-label="Scanner un QR code"><Icon n="scan" /></a>
      </div>
      <div className="pad" style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="seg" role="tablist" aria-label="Usage du pass" style={{ marginTop: 20 }}>
          {TABS.map((x, i) => <button key={x.k} role="tab" aria-selected={i === tab} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{x.label}</button>)}
        </div>

        <div style={{ marginTop: 18, background: '#fff', color: '#142235', borderRadius: 28, padding: '20px 20px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="row" style={{ alignSelf: 'stretch' }}>
            <div aria-hidden="true" style={{ width: 46, height: 46, borderRadius: '50%', background: '#f6efe4', display: 'grid', placeItems: 'center', fontWeight: 800, color: '#1b3a5c' }}>{u.initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: 16 }}>{u.name}</div>
              <div className="muted" style={{ fontSize: 12.5 }}>{u.role} · {u.site}</div>
            </div>
            <span className="tag tag-ok">Valide</span>
          </div>
          <div style={{ marginTop: 16, padding: 10, borderRadius: 20, border: '2px solid #f6efe4', animation: 'glow 2.4s infinite' }}>
            <QR value={token} size={232} logo label={`QR code du pass, ${cur.label}`} />
          </div>
          <div className="row" style={{ alignSelf: 'stretch', marginTop: 14, gap: 10 }}>
            <div style={{ flex: 1, height: 6, borderRadius: 99, background: '#efe7da', overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 99, background: '#b4561f', width: `${(left / 30) * 100}%`, transition: 'width 1s linear' }} />
            </div>
            <span className="muted" style={{ fontSize: 12.5, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>Nouveau code dans {left} s</span>
          </div>
          <div className="muted" style={{ fontFamily: 'ui-monospace,Menlo,monospace', fontSize: 13, marginTop: 8, letterSpacing: '.08em' }}>RFQ · {cur.k} · {short}</div>
        </div>

        <div style={{ marginTop: 14, background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.14)', borderRadius: 20, padding: '14px 16px' }} className="row">
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(217,164,65,.18)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon n={cur.n} c="#d9a441" /></div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{order ? `Commande n° ${order.id} prête · ${order.pickup}` : pool || cur.title}</div>
            <div style={{ fontSize: 12.5, color: '#c9d4e2', marginTop: 2, lineHeight: 1.35 }}>{cur.hint}</div>
          </div>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <a href="#/activite" className="btn btn-gold"><Icon n="invite" s={18} c="#142235" w={2.2} />Inviter un visiteur</a>
          <p style={{ margin: '12px 0 0', fontSize: 12, color: '#c9d4e2', textAlign: 'center', lineHeight: 1.4 }}>
            Le code change toutes les 30 s : une capture d’écran ne sert à rien.<br />Testez : scannez-le avec Rafiq sur un autre téléphone.
          </p>
        </div>
      </div>
    </div>
  );
}
