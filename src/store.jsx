import { createContext, useContext, useEffect, useReducer, useState, useCallback } from 'react';

const KEY = 'rafiq-demo-v1';
const now = () => Date.now();
const hhmm = (t = now()) => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }).replace(':', ' h ');

const initial = {
  user: null,
  charge: null, // { borne, goal, startedAt, startPct, stopped }
  pool: null, // { slot, people, createdAt }
  orders: [], // { id, dish, qty, pickup, status }
  guests: [], // { id, name, day }
  tickets: [], // { id, what, at }
  log: [
    { place: 'Barrière parking P2', at: 'Aujourd’hui · 08 h 07', icon: 'park' },
    { place: 'Restaurant · caisse rapide', at: 'Hier · 12 h 20', icon: 'food' },
  ],
};

function reducer(s, a) {
  switch (a.type) {
    case 'login': return { ...s, user: a.user };
    case 'logout': return { ...initial };
    case 'log': return { ...s, log: [{ place: a.place, at: 'Aujourd’hui · ' + hhmm(), icon: a.icon }, ...s.log].slice(0, 12) };
    case 'charge:start': return { ...s, charge: { borne: a.borne, goal: a.goal, startedAt: now(), startPct: 34 } };
    case 'charge:end': return { ...s, charge: null };
    case 'pool:book': return { ...s, pool: { slot: a.slot, people: a.people, createdAt: now() } };
    case 'pool:cancel': return { ...s, pool: null };
    case 'order:add': return { ...s, orders: [{ id: a.id, dish: a.dish, qty: a.qty, pickup: a.pickup, status: 'prête' }, ...s.orders] };
    case 'order:collect': return { ...s, orders: s.orders.map((o) => (o.id === a.id ? { ...o, status: 'retirée' } : o)) };
    case 'guest:add': return { ...s, guests: [{ id: a.id, name: a.name, day: a.day }, ...s.guests] };
    case 'guest:remove': return { ...s, guests: s.guests.filter((g) => g.id !== a.id) };
    case 'ticket:add': return { ...s, tickets: [{ id: a.id, what: a.what, at: hhmm() }, ...s.tickets] };
    default: return s;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial, (i) => {
    try { return { ...i, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return i; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  const [toast, setToast] = useState(null);
  const notify = useCallback((text, icon = 'check') => {
    setToast({ text, icon, k: now() });
    if (navigator.vibrate) navigator.vibrate(30);
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);
  return <Ctx.Provider value={{ state, dispatch, toast, notify }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

export function useTick(ms = 1000) {
  const [t, setT] = useState(now());
  useEffect(() => { const i = setInterval(() => setT(now()), ms); return () => clearInterval(i); }, [ms]);
  return t;
}

export const GOALS = [
  { t: '1 heure', d: 'Environ 22 kWh ajoutés', s: '1 h', target: 60 },
  { t: 'Jusqu’à 80 %', d: 'Recommandé pour préserver la batterie', s: '80 %', target: 80 },
  { t: 'Charge complète', d: 'La borne reste réservée jusqu’à la fin', s: '100 %', target: 100 },
];

// La démo accélère le temps : 1 % de batterie toutes les 1,5 s.
export function chargeProgress(charge, t) {
  if (!charge) return null;
  const target = GOALS[charge.goal].target;
  const pct = Math.min(target, Math.floor(charge.startPct + (t - charge.startedAt) / 1500));
  const done = pct >= target;
  return { pct, target, done, kwh: ((pct - charge.startPct) * 0.6).toFixed(1), remainMin: Math.round((target - pct) * 2.2) };
}

export { hhmm };
