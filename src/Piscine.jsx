import { useState } from 'react';
import Icon from './icons.jsx';
import { QR, passToken } from './qr.jsx';
import { useStore, useTick } from './store.jsx';
import { Fact } from './common.jsx';

const SLOTS = [{ t: '17 h – 18 h', n: 6 }, { t: '18 h – 19 h', n: 14 }, { t: '19 h – 20 h', n: 3 }, { t: '20 h – 21 h', n: 0 }];
const BARS = [10, 18, 30, 44, 36, 22, 14, 26];
const PEOPLE = [
  { k: 'me', label: 'Moi', hint: 'Membre du club', min: 1, max: 1 },
  { k: 'fam', label: 'Famille', hint: 'Conjoint et enfants inscrits', min: 0, max: 4 },
  { k: 'guest', label: 'Invités', hint: '2 invitations restantes ce mois', min: 0, max: 2 },
];

export default function Piscine() {
  const { state, dispatch, notify } = useStore();
  const [slot, setSlot] = useState(1);
  const [n, setN] = useState({ me: 1, fam: 2, guest: 0 });
  const t = useTick(1000);
  const total = n.me + n.fam + n.guest;
  const b = state.pool;

  return (
    <div className="screen enter">
      <div className="hero" style={{ paddingBottom: 20 }}>
        <svg aria-hidden="true" width="100%" height="60" viewBox="0 0 390 60" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, bottom: 0, opacity: 0.18 }}><path d="M0 30c32 0 32-14 65-14s32 14 65 14 32-14 65-14 32 14 65 14 32-14 65-14 32 14 65 14M0 52c32 0 32-14 65-14s32 14 65 14 32-14 65-14 32 14 65 14 32-14 65-14 32 14 65 14" fill="none" stroke="#d9a441" strokeWidth="3" /></svg>
        <div className="row" style={{ justifyContent: 'space-between', position: 'relative' }}>
          <a href="#/" className="icon-btn" aria-label="Retour"><Icon n="back" w={2.2} /></a>
          <h1 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Piscine du club</h1>
          <a href="#/pass" className="icon-btn" aria-label="Mon pass QR"><Icon n="qr" c="#d9a441" /></a>
        </div>
        <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 18, position: 'relative' }}>
          <div>
            <div style={{ fontSize: 12.5, color: '#c9d4e2' }}>Affluence maintenant</div>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 2 }}>Calme <span style={{ fontSize: 14, fontWeight: 600, color: '#c9d4e2' }}>· 18 nageurs</span></div>
          </div>
          <div aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 48 }}>
            {BARS.map((h, i) => <div key={i} style={{ width: 10, height: h, borderRadius: 3, background: i === 2 ? '#d9a441' : 'rgba(255,255,255,.28)' }} />)}
          </div>
        </div>
      </div>

      {!b ? (
        <div className="pad" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className="row" style={{ justifyContent: 'space-between', margin: '20px 0 10px' }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>Créneaux de ce soir</h2>
            <span className="muted" style={{ fontSize: 12.5 }}>{new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
          </div>
          <div className="grid2" role="radiogroup" aria-label="Créneau">
            {SLOTS.map((s, i) => {
              const full = s.n === 0, on = i === slot;
              return (
                <button key={s.t} role="radio" aria-checked={on} disabled={full} onClick={() => setSlot(i)}
                  style={{ textAlign: 'left', padding: 12, borderRadius: 16, border: `2px solid ${on ? '#b4561f' : '#e3dccf'}`, background: full ? '#efe7da' : '#fff', color: full ? '#5b6878' : '#142235', cursor: full ? 'not-allowed' : 'pointer' }}>
                  <b style={{ display: 'block', fontSize: 15 }}>{s.t}</b>
                  <span style={{ display: 'block', fontSize: 12, marginTop: 3, fontWeight: 600, color: full ? '#5b6878' : s.n < 5 ? '#a9521f' : '#1f6b45' }}>{full ? 'Complet' : `${s.n} places restantes`}</span>
                </button>
              );
            })}
          </div>
          <h2 className="h2">Qui vient ?</h2>
          <div className="card" style={{ padding: '2px 14px' }}>
            {PEOPLE.map((p) => {
              const set = (v) => setN({ ...n, [p.k]: Math.max(p.min, Math.min(p.max, v)) });
              return (
                <div key={p.k} className="list-row" style={{ gap: 10 }}>
                  <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{p.label}</b><div className="muted" style={{ fontSize: 12 }}>{p.hint}</div></div>
                  <button className="stepper" aria-label={`Retirer : ${p.label}`} onClick={() => set(n[p.k] - 1)} disabled={n[p.k] <= p.min}>−</button>
                  <span style={{ width: 22, textAlign: 'center', fontWeight: 800, fontSize: 16 }} aria-live="polite">{n[p.k]}</span>
                  <button className="stepper plus" aria-label={`Ajouter : ${p.label}`} onClick={() => set(n[p.k] + 1)} disabled={n[p.k] >= p.max}>+</button>
                </div>
              );
            })}
          </div>
          <button className="card row" style={{ marginTop: 12, padding: '12px 14px', width: '100%', textAlign: 'left', color: '#142235' }} onClick={() => notify('Cours de natation : inscriptions prévues dans la V2', 'info')}>
            <span className="ico-box" style={{ background: '#f6e3c2', width: 38, height: 38 }}><Icon n="swim" c="#8a4a12" /></span>
            <span style={{ flex: 1, fontSize: 13, lineHeight: 1.35 }}><b>Cours de natation enfants</b><br /><span className="muted">Samedi 10 h · inscriptions ouvertes</span></span>
            <Icon n="chev" c="#5b6878" />
          </button>
          <div style={{ marginTop: 'auto', paddingTop: 18 }}>
            <button className="btn btn-primary" style={{ height: 54 }} onClick={() => { dispatch({ type: 'pool:book', slot: SLOTS[slot].t, people: total }); notify('Créneau réservé. Votre QR est prêt.'); }}>
              Réserver {SLOTS[slot].t} · {total} pers.
            </button>
          </div>
        </div>
      ) : (
        <div className="pad enter" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ marginTop: 20, background: '#fff', borderRadius: 26, padding: 20, boxShadow: '0 10px 30px rgba(20,34,53,.1)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <span className="tag tag-ok">Réservation confirmée</span>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 10 }}>{b.slot}</div>
            <div className="muted" style={{ fontSize: 13.5, marginTop: 2 }}>{b.people} personne(s) · Piscine du club</div>
            <div style={{ marginTop: 16, padding: 10, border: '2px solid #f6efe4', borderRadius: 18 }}>
              <QR value={passToken(encodeURIComponent(state.user.name), 'PISCINE', Math.floor(t / 30000))} size={190} logo label="QR code d’accès à la piscine" />
            </div>
            <div className="muted" style={{ fontSize: 13, marginTop: 12, lineHeight: 1.4 }}>Présentez ce QR au tourniquet. Il ouvre aussi votre casier n° 42.</div>
          </div>
          <div className="grid2" style={{ marginTop: 12 }}>
            <Fact k="Rappel" v="30 min avant" />
            <Fact k="Annulation" v="Gratuite jusqu’à 17 h" />
          </div>
          <div className="row" style={{ marginTop: 'auto', paddingTop: 18, gap: 10 }}>
            <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => { dispatch({ type: 'pool:cancel' }); notify('Réservation annulée'); }}>Annuler</button>
            <a href="#/" className="btn btn-navy" style={{ flex: 1 }}>Terminé</a>
          </div>
        </div>
      )}
    </div>
  );
}
