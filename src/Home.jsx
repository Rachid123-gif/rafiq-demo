import Icon from './icons.jsx';
import { QR } from './qr.jsx';
import { useStore, useTick, chargeProgress } from './store.jsx';
import { go } from './common.jsx';

const SERVICES = [
  { label: 'Club', n: 'club', soon: true },
  { label: 'Piscine', n: 'pool', to: '/piscine', qr: true },
  { label: 'Restauration', n: 'food', to: '/resto', qr: true },
  { label: 'Boutique', n: 'shop', soon: true },
  { label: 'Stationnement', n: 'park', to: '/activite', qr: true },
  { label: 'Recharge VE', n: 'ev', to: '/recharge', qr: true },
];

export default function Home() {
  const { state, notify } = useStore();
  const t = useTick(2000);
  const first = (state.user?.name || '').split(' ')[0];
  const cp = chargeProgress(state.charge, t);
  const order = state.orders.find((o) => o.status === 'prête');
  let sub = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  sub = sub.charAt(0).toUpperCase() + sub.slice(1);
  if (cp) sub = cp.done ? 'Votre charge est terminée · Borne B-04' : `Votre véhicule est à ${cp.pct} % · Borne B-04`;
  else if (order) sub = `Votre commande n° ${order.id} est prête · ${order.pickup}`;
  else if (state.pool) sub = `Piscine réservée ce soir · ${state.pool.slot}`;

  return (
    <div className="screen has-nav enter">
      <div className="hero" style={{ paddingBottom: 64 }}>
        <div className="ring" style={{ right: -70, top: -80, width: 220, height: 220 }} />
        <div className="row" style={{ justifyContent: 'space-between', position: 'relative' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.22)', fontWeight: 600, fontSize: 13, padding: '8px 12px', borderRadius: 999 }}>
            <Icon n="pin" s={14} c="#d9a441" w={2.2} />Site de {state.user?.site || 'Benguerir'}
          </span>
          <a href="#/activite" className="icon-btn" aria-label="Activité et notifications" style={{ position: 'relative' }}>
            <Icon n="bell" />
            {(cp || order) && <span style={{ position: 'absolute', top: 9, right: 10, width: 9, height: 9, borderRadius: '50%', background: '#d9a441', border: '2px solid #1b3a5c' }} />}
          </a>
        </div>
        <h1 style={{ margin: '22px 0 0', fontSize: 28, fontWeight: 800, letterSpacing: '-.02em', position: 'relative' }}>Bonjour, {first}</h1>
        <p style={{ margin: '4px 0 0', color: '#c9d4e2', fontSize: 14, position: 'relative' }}>{sub}</p>
      </div>

      <div className="pad" style={{ display: 'flex', gap: 12, marginTop: -44, position: 'relative' }}>
        <a href="#/pass" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 22, padding: 14, boxShadow: '0 10px 30px rgba(20,34,53,.14)' }}>
          <div style={{ width: 64, height: 64, borderRadius: 12, border: '1px solid #e3dccf', display: 'grid', placeItems: 'center', flexShrink: 0, overflow: 'hidden' }}>
            <QR value={'RAFIQ:APERCU'} size={56} label="Aperçu du pass" />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Mon pass QR</div>
            <div className="muted" style={{ fontSize: 12.5, marginTop: 2, lineHeight: 1.35 }}>Accès, parking, piscine et cantine</div>
          </div>
        </a>
        <a href="#/scan" aria-label="Scanner un QR code" style={{ width: 92, flexShrink: 0, background: '#b4561f', color: '#fff', borderRadius: 22, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 10px 30px rgba(180,86,31,.3)' }}>
          <Icon n="scan" s={30} c="#fff" />
          <span style={{ fontWeight: 700, fontSize: 13 }}>Scanner</span>
        </a>
      </div>

      <div className="pad">
        <div className="row" style={{ gap: 8, margin: '22px 0 10px' }}>
          <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: '50%', background: '#2f8a5b', animation: 'pulse 1.6s infinite' }} />
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>En direct sur le site</h2>
        </div>
        <div className="grid3">
          <button className="tile" onClick={() => go('/recharge')}>
            <Icon n="bolt" s={22} c="#1b3a5c" />
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 8 }}>{cp ? 2 : 3}<span style={{ fontSize: 13, color: '#5b6878', fontWeight: 600 }}> / 8</span></div>
            <div className="muted" style={{ fontSize: 12 }}>bornes libres</div>
          </button>
          <button className="tile" onClick={() => go('/piscine')}>
            <Icon n="pool" s={22} c="#1b3a5c" />
            <div style={{ fontSize: 16, fontWeight: 800, marginTop: 10, color: '#1f6b45' }}>Calme</div>
            <div className="muted" style={{ fontSize: 12 }}>piscine</div>
          </button>
          <button className="tile" onClick={() => go('/resto')}>
            <Icon n="food" s={22} c="#1b3a5c" />
            <div style={{ fontSize: 16, fontWeight: 800, marginTop: 10 }}>11 h 00</div>
            <div className="muted" style={{ fontSize: 12 }}>fin précommande</div>
          </button>
        </div>

        <h2 className="h2">Services</h2>
        <div className="grid3">
          {SERVICES.map((s) => (
            <button key={s.label} className="tile" onClick={() => (s.soon ? notify(`${s.label} : module prévu après le pilote`, 'info') : go(s.to))}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 8px 12px', position: 'relative' }}>
              {s.qr && <span style={{ position: 'absolute', top: 7, right: 7, fontSize: 9.5, fontWeight: 800, color: '#8a4a12', background: '#f6e3c2', padding: '2px 6px', borderRadius: 99 }}>QR</span>}
              <span style={{ width: 44, height: 44, borderRadius: 14, background: '#f6efe4', display: 'grid', placeItems: 'center' }}><Icon n={s.n} s={24} c="#1b3a5c" w={1.9} /></span>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Reserver() {
  const rows = [
    { to: '/piscine', n: 'pool', t: 'Piscine', d: 'Créneaux du soir, famille et invités' },
    { to: '/recharge', n: 'ev', t: 'Borne de recharge', d: 'Bornes libres et démarrage par QR' },
    { to: '/resto', n: 'food', t: 'Restauration', d: 'Précommande du déjeuner, retrait par QR' },
    { to: '/activite', n: 'invite', t: 'Pass visiteur', d: 'Inviter quelqu’un sur le site' },
  ];
  return (
    <div className="screen has-nav enter">
      <div className="topbar"><h1 style={{ textAlign: 'left', fontSize: 24, fontWeight: 800 }}>Réserver</h1></div>
      <div className="pad" style={{ marginTop: 16, display: 'grid', gap: 10 }}>
        {rows.map((r) => (
          <a key={r.to + r.t} href={'#' + r.to} className="card row" style={{ padding: 14 }}>
            <span className="ico-box" style={{ width: 48, height: 48, borderRadius: 14 }}><Icon n={r.n} s={24} c="#1b3a5c" /></span>
            <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 15 }}>{r.t}</b><span className="muted" style={{ fontSize: 13 }}>{r.d}</span></span>
            <Icon n="chev" c="#5b6878" />
          </a>
        ))}
      </div>
    </div>
  );
}
