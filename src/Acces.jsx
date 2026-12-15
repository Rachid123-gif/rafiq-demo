import { useState } from 'react';
import Icon from './icons.jsx';
import { QR } from './qr.jsx';
import { useStore } from './store.jsx';
import { Sheet } from './common.jsx';

const DAYS = ['Aujourd’hui', 'Demain', 'Cette semaine'];
const guestCode = (g) => `RAFIQ:GUEST:${g.id}:${encodeURIComponent(g.name)}:${encodeURIComponent(g.day)}`;

export default function Acces() {
  const { state, dispatch, notify } = useStore();
  const [name, setName] = useState('');
  const [day, setDay] = useState(0);
  const [show, setShow] = useState(null);
  const last = state.log[0];

  const create = (e) => {
    e.preventDefault();
    const g = { id: Math.random().toString(36).slice(2, 8).toUpperCase(), name: name.trim() || 'Visiteur', day: DAYS[day] };
    dispatch({ type: 'guest:add', ...g });
    setName(''); setShow(g);
    notify(`Pass visiteur créé pour ${g.name}`);
  };
  const share = async (g) => {
    const text = `Bonjour ${g.name}, voici votre pass visiteur Rafiq (${g.day}, 8 h – 18 h). Présentez ce code à l’entrée : ${guestCode(g)}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Pass visiteur Rafiq', text });
      else { await navigator.clipboard.writeText(text); notify('Invitation copiée'); }
    } catch { /* partage annulé */ }
  };

  return (
    <div className="screen has-nav enter">
      <div className="topbar"><h1 style={{ textAlign: 'left', fontSize: 24, fontWeight: 800 }}>Accès et activité</h1>
        <a href="#/pass" className="icon-btn" aria-label="Mon pass QR" style={{ background: '#1b3a5c', borderColor: '#1b3a5c' }}><Icon n="qr" c="#d9a441" /></a></div>
      <div className="pad">
        {last && (
          <div className="row" style={{ marginTop: 16, background: '#1f6b45', color: '#fff', borderRadius: 22, padding: 16, gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(255,255,255,.18)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon n="check" s={26} c="#fff" w={2.8} /></div>
            <div><div style={{ fontWeight: 800, fontSize: 17 }}>Dernier accès autorisé</div><div style={{ fontSize: 13, color: '#d4efe0', marginTop: 2 }}>{last.place} · {last.at.split('· ')[1]}</div></div>
          </div>
        )}

        <h2 className="h2">Mes droits d’accès</h2>
        <div className="grid4">
          {['Site', 'Parking P2', 'Club', 'Piscine'].map((r) => (
            <div key={r} className="card" style={{ padding: '10px 4px', textAlign: 'center', borderRadius: 14 }}>
              <Icon n="check" s={16} c="#1f6b45" w={2.8} /><div style={{ fontSize: 12, fontWeight: 700, marginTop: 3 }}>{r}</div>
            </div>
          ))}
        </div>

        <form className="card" style={{ marginTop: 18, padding: 16, borderRadius: 22 }} onSubmit={create}>
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>Inviter un visiteur</h2>
          <label htmlFor="vname" className="muted" style={{ display: 'block', fontSize: 12.5, marginTop: 10 }}>Nom du visiteur</label>
          <input id="vname" className="field" style={{ marginTop: 6 }} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. : Youssef Bennani" autoComplete="off" />
          <div className="row" style={{ gap: 8, marginTop: 10 }}>
            {DAYS.map((d, i) => <button type="button" key={d} className={'pill' + (i === day ? ' on' : '')} style={{ flex: 1, padding: 0 }} aria-pressed={i === day} onClick={() => setDay(i)}>{d}</button>)}
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: 12, height: 48 }}>Générer le QR invité</button>
        </form>

        {state.guests.length > 0 && (
          <>
            <h2 className="h2">Mes invités</h2>
            <div className="card" style={{ padding: '2px 14px' }}>
              {state.guests.map((g) => (
                <div key={g.id} className="list-row">
                  <span className="ico-box" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon n="invite" s={17} c="#1b3a5c" /></span>
                  <button onClick={() => setShow(g)} style={{ flex: 1, textAlign: 'left', background: 'none', border: 0, padding: 0, color: '#142235' }}>
                    <b style={{ fontSize: 14 }}>{g.name}</b><br /><span className="muted" style={{ fontSize: 12.5 }}>{g.day} · voir le QR</span>
                  </button>
                  <button className="icon-btn" aria-label={`Supprimer l’invitation de ${g.name}`} style={{ width: 36, height: 36 }} onClick={() => dispatch({ type: 'guest:remove', id: g.id })}><Icon n="trash" s={16} c="#5b6878" /></button>
                </div>
              ))}
            </div>
          </>
        )}

        {state.tickets.length > 0 && (
          <>
            <h2 className="h2">Mes signalements</h2>
            <div className="card" style={{ padding: '2px 14px' }}>
              {state.tickets.map((t) => (
                <div key={t.id} className="list-row">
                  <span className="ico-box" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon n="fix" s={17} c="#1b3a5c" /></span>
                  <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{t.what}<br /><span className="muted" style={{ fontWeight: 500, fontSize: 12.5 }}>Ticket n° {t.id} · {t.at}</span></span>
                  <span className="tag tag-warn">En cours</span>
                </div>
              ))}
            </div>
          </>
        )}

        <h2 className="h2">Mes passages</h2>
        <div className="card" style={{ padding: '2px 14px' }}>
          {state.log.map((l, i) => (
            <div key={i} className="list-row">
              <span className="ico-box" style={{ width: 34, height: 34, borderRadius: 10 }}><Icon n={l.icon} s={17} c="#1b3a5c" /></span>
              <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{l.place}</span>
              <span className="muted" style={{ fontSize: 12.5 }}>{l.at}</span>
            </div>
          ))}
        </div>
      </div>

      {show && (
        <Sheet onClose={() => setShow(null)} label="Pass visiteur">
          <div style={{ textAlign: 'center' }}>
            <span className="tag tag-warn">Pass visiteur · usage unique</span>
            <div style={{ fontSize: 21, fontWeight: 800, marginTop: 10 }}>{show.name}</div>
            <div className="muted" style={{ fontSize: 13.5, marginTop: 2 }}>{show.day}, 8 h – 18 h · Entrée principale et parking visiteurs</div>
            <div style={{ display: 'inline-block', marginTop: 14, padding: 10, border: '2px solid #f6efe4', borderRadius: 18 }}>
              <QR value={guestCode(show)} size={200} color="#1b3a5c" label={`QR invité de ${show.name}`} />
            </div>
          </div>
          <div className="row" style={{ gap: 10, marginTop: 16 }}>
            <button className="btn btn-ghost" style={{ width: 'auto', padding: '0 18px' }} onClick={() => setShow(null)}>Fermer</button>
            <button className="btn btn-navy" style={{ flex: 1 }} onClick={() => share(show)}><Icon n="share" s={18} />Partager l’invitation</button>
          </div>
        </Sheet>
      )}
    </div>
  );
}
