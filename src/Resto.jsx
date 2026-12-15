import { useState } from 'react';
import Icon from './icons.jsx';
import { QR } from './qr.jsx';
import { useStore } from './store.jsx';

const MENU = [
  { k: 'jour', cat: 'Plat du jour', name: 'Tajine de poulet aux olives', d: 'Citron confit, pommes de terre, pain', tag: 'Le plus commandé', c: '#f6e3c2' },
  { k: 'veg', cat: 'Végétarien', name: 'Couscous aux sept légumes', d: 'Pois chiches, raisins secs, smen à part', tag: 'Végétarien', c: '#dff1e6' },
  { k: 'leger', cat: 'Léger', name: 'Salade marocaine et poisson grillé', d: 'Tomates, concombre, poisson du jour', tag: 'Moins de 600 kcal', c: '#e3ecf5' },
];
const PICKUP = ['12 h 00', '12 h 15', '12 h 30', '12 h 45', '13 h 00'];

export default function Resto() {
  const { state, dispatch, notify } = useStore();
  const [dish, setDish] = useState(0);
  const [qty, setQty] = useState(1);
  const [pickup, setPickup] = useState(1);
  const ready = state.orders.find((o) => o.status === 'prête');

  const order = () => {
    const id = 20 + Math.floor(Math.random() * 60);
    dispatch({ type: 'order:add', id, dish: MENU[dish].name, qty, pickup: PICKUP[pickup] });
    notify(`Commande n° ${id} enregistrée`);
  };

  return (
    <div className="screen enter">
      <div className="topbar">
        <a href="#/" className="icon-btn" aria-label="Retour"><Icon n="back" w={2.2} /></a>
        <h1>Restauration</h1>
        <a href="#/scan" className="icon-btn" aria-label="Scanner la caisse"><Icon n="scan" /></a>
      </div>

      {ready ? (
        <div className="pad enter" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ marginTop: 20, background: '#fff', borderRadius: 26, padding: 20, boxShadow: '0 10px 30px rgba(20,34,53,.1)', textAlign: 'center' }}>
            <span className="tag tag-ok">Commande prête à {ready.pickup}</span>
            <div style={{ fontSize: 40, fontWeight: 800, marginTop: 8, letterSpacing: '-.02em' }}>n° {ready.id}</div>
            <div className="muted" style={{ fontSize: 14 }}>{ready.qty} × {ready.dish}</div>
            <div style={{ display: 'inline-block', marginTop: 16, padding: 10, border: '2px solid #f6efe4', borderRadius: 18 }}>
              <QR value={`RAFIQ:COMMANDE:${ready.id}`} size={180} label={`QR de la commande ${ready.id}`} />
            </div>
            <div className="muted" style={{ fontSize: 13, marginTop: 12, lineHeight: 1.4 }}>Passez à la caisse rapide n° 2 et scannez le QR de la caisse, ou montrez celui-ci.</div>
          </div>
          <div className="notice row" style={{ marginTop: 12, background: '#dff1e6', color: '#1f6b45' }}>
            <Icon n="leaf" c="#1f6b45" />Grâce aux précommandes, la cuisine prépare la juste quantité.
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 18, display: 'grid', gap: 10 }}>
            <a href="#/scan" className="btn btn-primary"><Icon n="scan" s={18} c="#fff" />Scanner la caisse pour retirer</a>
            <button className="btn btn-ghost" onClick={() => { dispatch({ type: 'order:collect', id: ready.id }); notify('Commande marquée comme retirée'); }}>J’ai déjà retiré ma commande</button>
          </div>
        </div>
      ) : (
        <div className="pad" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className="row" style={{ marginTop: 16, background: '#1b3a5c', color: '#fff', borderRadius: 18, padding: '12px 14px' }}>
            <Icon n="clock" c="#d9a441" />
            <span style={{ flex: 1, fontSize: 13.5 }}><b>Précommande jusqu’à 11 h 00</b><br /><span style={{ color: '#c9d4e2' }}>Retrait sans attente de 12 h à 14 h</span></span>
          </div>
          <h2 className="h2">Menu du jour</h2>
          <div style={{ display: 'grid', gap: 8 }} role="radiogroup" aria-label="Plat">
            {MENU.map((m, i) => (
              <button key={m.k} role="radio" aria-checked={i === dish} className={'choice' + (i === dish ? ' on' : '')} onClick={() => setDish(i)} style={{ alignItems: 'flex-start' }}>
                <span style={{ width: 52, height: 52, borderRadius: 14, background: m.c, display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon n={m.k === 'veg' ? 'leaf' : 'food'} s={24} c="#1b3a5c" /></span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="muted" style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.05em' }}>{m.cat}</span>
                  <b style={{ display: 'block', fontSize: 14.5, marginTop: 1 }}>{m.name}</b>
                  <span className="muted" style={{ fontSize: 12.5 }}>{m.d}</span>
                </span>
                <span className="radio" style={{ marginTop: 2 }} />
              </button>
            ))}
          </div>
          <h2 className="h2">Heure de retrait</h2>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
            {PICKUP.map((p, i) => <button key={p} className={'pill' + (i === pickup ? ' on' : '')} style={{ flexShrink: 0 }} aria-pressed={i === pickup} onClick={() => setPickup(i)}>{p}</button>)}
          </div>
          <div className="card row" style={{ marginTop: 12, padding: '10px 14px' }}>
            <span style={{ flex: 1, fontWeight: 700, fontSize: 14 }}>Quantité</span>
            <button className="stepper" aria-label="Moins" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            <span style={{ width: 24, textAlign: 'center', fontWeight: 800 }} aria-live="polite">{qty}</span>
            <button className="stepper plus" aria-label="Plus" onClick={() => setQty(Math.min(3, qty + 1))}>+</button>
          </div>
          <div style={{ marginTop: 'auto', paddingTop: 18 }}>
            <button className="btn btn-primary" style={{ height: 54 }} onClick={order}>Précommander · retrait {PICKUP[pickup]}</button>
            <p className="muted" style={{ fontSize: 12, textAlign: 'center', margin: '8px 0 0' }}>Paiement par carte de cantine · prix [à définir]</p>
          </div>
        </div>
      )}
    </div>
  );
}
