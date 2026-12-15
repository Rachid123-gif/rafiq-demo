import { useEffect, useRef, useState } from 'react';
import Icon from './icons.jsx';
import { passToken } from './qr.jsx';
import { useStore } from './store.jsx';
import { Sheet, Fact, go } from './common.jsx';

export const DEMO_CODES = [
  { code: 'RAFIQ:BORNE:B-04', chip: 'Borne de recharge', n: 'ev', label: 'Borne B-04 · Parking P2' },
  { code: 'RAFIQ:PORTE:SPORT-C', chip: 'Porte d’accès', n: 'door', label: 'Salle de sport · Bâtiment C' },
  { code: 'RAFIQ:EQUIP:CLIM-214', chip: 'Équipement en panne', n: 'fix', label: 'Climatiseur · Salle 2.14' },
  { code: 'RAFIQ:CAISSE:2', chip: 'Caisse cantine', n: 'food', label: 'Caisse rapide n° 2' },
];

function interpret(text, state) {
  const p = text.split(':');
  if (p[0] !== 'RAFIQ') return { kind: 'QR externe', title: 'Code non reconnu par Rafiq', n: 'info', tag: ['Inconnu', 'off'], facts: [{ k: 'Contenu', v: text.length > 40 ? text.slice(0, 40) + '…' : text }] };
  if (p[1] === 'BORNE') return { kind: 'Borne de recharge', title: `Borne ${p[2]} · Parking P2`, n: 'ev', tag: state.charge ? ['Votre charge', 'warn'] : ['Libre', 'ok'],
    facts: [{ k: 'Puissance', v: '22 kW · Type 2' }, { k: 'Tarif', v: '[À définir]' }], cta: state.charge ? 'Voir ma recharge' : 'Démarrer une recharge', act: 'recharge' };
  if (p[1] === 'PORTE') return { kind: 'Contrôle d’accès', title: 'Salle de sport · Bât. C', n: 'door', tag: ['Autorisé', 'ok'],
    facts: [{ k: 'Horaires', v: '6 h – 22 h' }, { k: 'Votre droit', v: 'Membre du club' }], cta: 'Ouvrir la porte', act: 'porte', done: 'Porte ouverte. Bonne séance !' };
  if (p[1] === 'EQUIP') return { kind: 'Signalement', title: 'Climatiseur · Salle 2.14', n: 'fix', tag: ['Équipement', 'warn'],
    facts: [{ k: 'Dernière maintenance', v: '[Date]' }, { k: 'Service', v: 'Maintenance site' }], cta: 'Signaler une panne', act: 'panne', done: 'Ticket créé. Vous serez notifié du suivi.' };
  if (p[1] === 'CAISSE') {
    const o = state.orders.find((x) => x.status === 'prête');
    return o
      ? { kind: 'Restauration', title: 'Caisse rapide n° 2', n: 'food', tag: ['Commande prête', 'ok'], facts: [{ k: 'Commande', v: `n° ${o.id}` }, { k: 'Plat', v: o.dish }], cta: 'Retirer ma commande', act: 'caisse', order: o.id, done: 'Commande remise. Bon appétit !' }
      : { kind: 'Restauration', title: 'Caisse rapide n° 2', n: 'food', tag: ['Aucune commande', 'off'], facts: [{ k: 'Précommande', v: 'jusqu’à 11 h' }, { k: 'Retrait', v: '12 h – 14 h' }], cta: 'Précommander un repas', act: 'resto' };
  }
  if (p[1] === 'PASS') {
    const [, , scope, name, win] = p;
    const valid = passToken(name, scope, Number(win)) === text;
    const age = Math.floor(Date.now() / 30000) - Number(win);
    const ok = valid && age >= 0 && age <= 1;
    return { kind: 'Vérification d’un pass', title: decodeURIComponent(name), n: 'user', tag: ok ? ['Pass valide', 'ok'] : ['Code expiré', 'warn'],
      facts: [{ k: 'Zone', v: scope.charAt(0) + scope.slice(1).toLowerCase() }, { k: 'Statut', v: ok ? 'Accès autorisé' : 'Capture refusée' }] };
  }
  if (p[1] === 'GUEST') return { kind: 'Pass visiteur', title: decodeURIComponent(p[3] || 'Visiteur'), n: 'invite', tag: ['Invité', 'ok'],
    facts: [{ k: 'Validité', v: decodeURIComponent(p[4] || 'Aujourd’hui') }, { k: 'Zones', v: 'Entrée et parking' }] };
  return { kind: 'Rafiq', title: 'Code Rafiq inconnu', n: 'info', tag: ['Inconnu', 'off'], facts: [{ k: 'Contenu', v: text }] };
}

export default function Scan() {
  const { state, dispatch, notify } = useStore();
  const video = useRef(null);
  const canvas = useRef(null);
  const [cam, setCam] = useState('starting'); // starting | on | off
  const [res, setRes] = useState(null);
  const [done, setDone] = useState(false);
  const paused = useRef(false);
  const sref = useRef(state);
  sref.current = state;
  paused.current = !!res;

  useEffect(() => {
    let stream, raf, last = 0, alive = true;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (!alive) return stream.getTracks().forEach((t) => t.stop());
        video.current.srcObject = stream;
        await video.current.play();
        setCam('on');
        let detect;
        if ('BarcodeDetector' in window) {
          const bd = new window.BarcodeDetector({ formats: ['qr_code'] });
          detect = async (c) => { const r = await bd.detect(c); return r[0] && r[0].rawValue; };
        } else {
          const jsQR = (await import(/* @vite-ignore */ 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/+esm')).default;
          detect = async (c, ctx) => { const r = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); return r && r.data; };
        }
        let busy = false;
        const loop = async (ts) => {
          raf = requestAnimationFrame(loop);
          if (busy || paused.current || ts - last < 200) return;
          last = ts;
          const v = video.current; if (!v || !v.videoWidth) return;
          const w = 480, h = Math.round((v.videoHeight / v.videoWidth) * w);
          const c = canvas.current; c.width = w; c.height = h;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(v, 0, 0, w, h);
          busy = true;
          let data = null;
          try { data = await detect(c, ctx); } catch { /* image illisible */ }
          busy = false;
          if (data && !paused.current) { if (navigator.vibrate) navigator.vibrate(60); setDone(false); setRes({ ...interpret(data, sref.current), raw: data }); }
        };
        raf = requestAnimationFrame(loop);
      } catch { setCam('off'); }
    })();
    return () => { alive = false; cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach((t) => t.stop()); };
  }, []); // eslint-disable-line

  const open = (code) => { setDone(false); setRes({ ...interpret(code, state), raw: code }); };
  const act = () => {
    const a = res.act;
    if (a === 'recharge') return go('/recharge');
    if (a === 'resto') return go('/resto');
    if (a === 'porte') dispatch({ type: 'log', place: 'Salle de sport · Bât. C', icon: 'door' });
    if (a === 'panne') dispatch({ type: 'ticket:add', id: Math.floor(1000 + Math.random() * 9000), what: res.title });
    if (a === 'caisse') { dispatch({ type: 'order:collect', id: res.order }); dispatch({ type: 'log', place: 'Restaurant · caisse rapide', icon: 'food' }); }
    setDone(true); notify(res.done);
  };

  return (
    <div className="screen enter" style={{ background: '#0e1826', color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <video ref={video} playsInline muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: cam === 'on' ? 0.9 : 0 }} />
      <canvas ref={canvas} style={{ display: 'none' }} />
      {cam !== 'on' && <div aria-hidden="true" style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px)', backgroundSize: '26px 26px' }} />}
      <div className="topbar" style={{ position: 'relative' }}>
        <a href="#/" className="icon-btn" aria-label="Fermer" style={{ background: 'rgba(0,0,0,.35)', borderColor: 'rgba(255,255,255,.2)', color: '#fff' }}><Icon n="close" w={2.2} /></a>
        <h1 style={{ textShadow: '0 1px 6px rgba(0,0,0,.5)' }}>Scanner un QR code</h1>
        <span style={{ width: 44 }} />
      </div>
      <p style={{ margin: '10px 20px 0', textAlign: 'center', fontSize: 13.5, position: 'relative', color: '#e3e9f1', textShadow: '0 1px 6px rgba(0,0,0,.6)' }}>
        {cam === 'off' ? 'Caméra indisponible : autorisez-la dans le navigateur, ou essayez un scan ci-dessous.' : 'Visez le QR d’une borne, d’une porte, d’un équipement ou d’un pass.'}
      </p>

      <div style={{ position: 'relative', width: 260, height: 260, margin: '26px auto 0' }}>
        {[[0, 0, '4px 0 0 4px', '18px 0 0 0'], [1, 0, '4px 4px 0 0', '0 18px 0 0'], [0, 1, '0 0 4px 4px', '0 0 0 18px'], [1, 1, '0 4px 4px 0', '0 0 18px 0']].map(([x, y, bw, br], i) => (
          <div key={i} aria-hidden="true" style={{ position: 'absolute', width: 46, height: 46, [x ? 'right' : 'left']: 0, [y ? 'bottom' : 'top']: 0, borderColor: '#d9a441', borderStyle: 'solid', borderWidth: bw, borderRadius: br }} />
        ))}
        {cam !== 'on' && <div aria-hidden="true" style={{ position: 'absolute', inset: 30, borderRadius: 14, background: 'rgba(255,255,255,.04)', display: 'grid', placeItems: 'center' }}><Icon n={cam === 'off' ? 'cam' : 'qr'} s={96} c="rgba(255,255,255,.16)" w={1.2} /></div>}
        {!res && <div aria-hidden="true" style={{ position: 'absolute', left: 18, right: 18, height: 3, borderRadius: 3, background: '#d9a441', boxShadow: '0 0 18px 4px rgba(217,164,65,.55)', animation: 'sweep 2.6s ease-in-out infinite' }} />}
      </div>

      <div className="pad" style={{ marginTop: 28, position: 'relative' }}>
        <h2 style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#c9d4e2' }}>Pas de QR sous la main ? Essayez :</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {DEMO_CODES.map((d) => (
            <button key={d.code} onClick={() => open(d.code)} style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 14px', borderRadius: 99, border: '1px solid rgba(255,255,255,.22)', background: 'rgba(14,24,38,.6)', color: '#fff', fontWeight: 600, fontSize: 13.5, backdropFilter: 'blur(6px)' }}>
              <Icon n={d.n} s={17} c="#d9a441" />{d.chip}
            </button>
          ))}
        </div>
      </div>
      <div className="pad" style={{ marginTop: 'auto', paddingTop: 20, position: 'relative', display: 'grid', gap: 10 }}>
        <a href="#/etiquettes" className="btn btn-ghost" style={{ background: 'rgba(14,24,38,.6)', color: '#fff', borderColor: 'rgba(255,255,255,.3)' }}><Icon n="print" s={18} />QR de démonstration à scanner</a>
      </div>

      {res && (
        <Sheet onClose={() => setRes(null)} label="Résultat du scan">
          <div className="row" style={{ gap: 14 }}>
            <div className="ico-box" style={{ width: 52, height: 52, borderRadius: 16 }}><Icon n={res.n} s={26} c="#1b3a5c" /></div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="muted" style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em' }}>{res.kind}</div>
              <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>{res.title}</div>
            </div>
            <span className={'tag tag-' + res.tag[1]}>{res.tag[0]}</span>
          </div>
          <div className="grid2" style={{ marginTop: 16 }}>
            {res.facts.map((f) => <div key={f.k} style={{ background: '#f6efe4', borderRadius: 14, padding: '10px 12px' }}><div className="muted" style={{ fontSize: 11.5 }}>{f.k}</div><div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>{f.v}</div></div>)}
          </div>
          {done && <div className="notice row" style={{ marginTop: 16, background: '#dff1e6', color: '#1f6b45', fontWeight: 700 }}><Icon n="check" c="#1f6b45" w={2.6} />{res.done}</div>}
          <div className="row" style={{ gap: 10, marginTop: 16 }}>
            <button className="btn btn-ghost" style={{ width: 'auto', padding: '0 18px' }} onClick={() => setRes(null)}>{done || !res.cta ? 'Scanner un autre' : 'Fermer'}</button>
            {res.cta && !done && <button className="btn btn-primary" style={{ flex: 1 }} onClick={act}>{res.cta}</button>}
          </div>
        </Sheet>
      )}
    </div>
  );
}
