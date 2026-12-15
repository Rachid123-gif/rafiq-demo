import { useState } from 'react';
import Icon from './icons.jsx';
import { useStore, useTick, chargeProgress, GOALS } from './store.jsx';
import { TopBar, Fact } from './common.jsx';

const BORNES = ['libre', 'occupée', 'libre', 'B-04', 'occupée', 'libre', 'hors service', 'occupée'];

export default function Recharge() {
  const { state, dispatch, notify } = useStore();
  const [goal, setGoal] = useState(1);
  const [alert, setAlert] = useState(true);
  const t = useTick(500);
  const cp = chargeProgress(state.charge, t);
  const charging = !!state.charge;

  const start = () => {
    dispatch({ type: 'charge:start', borne: 'B-04', goal });
    if (alert && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    notify('Charge démarrée sur la borne B-04', 'bolt');
  };
  const stop = () => {
    dispatch({ type: 'charge:end' });
    notify(cp?.done ? 'Borne libérée. Merci !' : 'Charge arrêtée');
  };

  return (
    <div className="screen enter">
      <TopBar title="Recharge véhicule" />
      <div className="pad" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div className="row" style={{ marginTop: 18, background: '#1b3a5c', color: '#fff', borderRadius: 22, padding: 16, gap: 14 }}>
          <div style={{ width: 50, height: 50, borderRadius: 15, background: 'rgba(217,164,65,.2)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon n="ev" s={26} c="#d9a441" /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 17 }}>Borne B-04 · Parking P2</div>
            <div style={{ fontSize: 12.5, color: '#c9d4e2', marginTop: 2 }}>22 kW · Type 2 · identifiée par QR code</div>
          </div>
        </div>

        {!charging && (
          <>
            <h2 className="h2">Bornes du parking P2</h2>
            <div className="grid4">
              {BORNES.map((s, i) => {
                const me = s === 'B-04', free = s === 'libre';
                return (
                  <div key={i} style={{ borderRadius: 12, padding: '8px 6px', textAlign: 'center', background: me ? '#1b3a5c' : free ? '#dff1e6' : '#fff', color: me ? '#fff' : free ? '#1f6b45' : '#5b6878', border: `1px solid ${me ? '#1b3a5c' : free ? '#b9e0c8' : '#e3dccf'}` }}>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>B-0{i + 1}</div>
                    <div style={{ fontSize: 11, fontWeight: 600, marginTop: 1 }}>{me ? 'scannée' : s}</div>
                  </div>
                );
              })}
            </div>
            <h2 className="h2">Objectif de charge</h2>
            <div style={{ display: 'grid', gap: 8 }} role="radiogroup" aria-label="Objectif de charge">
              {GOALS.map((g, i) => (
                <button key={g.t} role="radio" aria-checked={i === goal} className={'choice' + (i === goal ? ' on' : '')} onClick={() => setGoal(i)}>
                  <span className="radio" />
                  <span style={{ flex: 1 }}><b style={{ display: 'block', fontSize: 14.5 }}>{g.t}</b><span className="muted" style={{ fontSize: 12.5 }}>{g.d}</span></span>
                </button>
              ))}
            </div>
            <label className="card row" style={{ marginTop: 12, padding: '12px 14px', cursor: 'pointer' }}>
              <Icon n="bell" c="#1b3a5c" />
              <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>M’alerter en fin de charge</span>
              <input type="checkbox" checked={alert} onChange={(e) => setAlert(e.target.checked)} style={{ width: 22, height: 22, accentColor: '#b4561f' }} />
            </label>
            <div style={{ marginTop: 'auto', paddingTop: 20 }}>
              <button className="btn btn-primary" onClick={start} style={{ height: 54 }}><Icon n="bolt" fill="#fff" />Démarrer la charge</button>
            </div>
          </>
        )}

        {charging && cp && (
          <>
            <div style={{ position: 'relative', width: 240, height: 240, margin: '28px auto 0' }}>
              <svg aria-hidden="true" width="240" height="240" viewBox="0 0 240 240" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="120" cy="120" r="100" fill="none" stroke="#e8dfd0" strokeWidth="16" />
                <circle cx="120" cy="120" r="100" fill="none" stroke={cp.done ? '#1f6b45' : '#b4561f'} strokeWidth="16" strokeLinecap="round" strokeDasharray="628.3" strokeDashoffset={628.3 * (1 - cp.pct / 100)} style={{ transition: 'stroke-dashoffset .5s' }} />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} role="status" aria-label={`Batterie à ${cp.pct} %`}>
                <Icon n={cp.done ? 'check' : 'bolt'} s={26} fill={cp.done ? 'none' : '#d9a441'} c="#1f6b45" w={2.6} style={cp.done ? undefined : { animation: 'pulse 1.4s infinite' }} />
                <div style={{ fontSize: 52, fontWeight: 800, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums', lineHeight: 1.05 }}>{cp.pct}<span style={{ fontSize: 24 }}>%</span></div>
                <div className="muted" style={{ fontSize: 13, fontWeight: 600 }}>{cp.done ? 'Charge terminée' : 'En charge · 22 kW'}</div>
              </div>
            </div>
            <div className="grid3" style={{ marginTop: 24, gap: 8 }}>
              <Fact k="Énergie" v={`${cp.kwh} kWh`} />
              <Fact k="Restant" v={cp.done ? '0 min' : `${cp.remainMin} min`} />
              <Fact k="Objectif" v={GOALS[state.charge.goal].s} />
            </div>
            {cp.done
              ? <div className="notice" style={{ marginTop: 14, background: '#dff1e6', color: '#1f6b45', fontWeight: 600 }}>Charge terminée. Merci de libérer la borne dans les 15 min pour un collègue.</div>
              : <div className="notice card row" style={{ marginTop: 14, color: '#3a4758' }}><Icon n="bell" c="#1b3a5c" />Vous pouvez quitter l’écran : la charge continue et l’accueil affiche sa progression.</div>}
            <p className="muted" style={{ fontSize: 12, textAlign: 'center', margin: '10px 0 0' }}>Démo : le temps de charge est accéléré.</p>
            <div style={{ marginTop: 'auto', paddingTop: 20 }}>
              <button className={'btn ' + (cp.done ? 'btn-navy' : 'btn-ghost')} onClick={stop} style={{ height: 54 }}>{cp.done ? 'Terminer et libérer la borne' : 'Arrêter la charge'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
