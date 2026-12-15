import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function QR({ value, size = 220, color = '#142235', logo = false, label }) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    let live = true;
    QRCode.toString(value, { type: 'svg', errorCorrectionLevel: logo ? 'H' : 'M', margin: 1, color: { dark: color, light: '#ffffff' } })
      .then((s) => live && setSvg(s));
    return () => { live = false; };
  }, [value, color, logo]);
  return (
    <div role="img" aria-label={label || 'QR code'} style={{ width: size, height: size, position: 'relative' }}>
      <div style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg.replace('<svg', `<svg width="${size}" height="${size}"`) }} />
      {logo && (
        <div aria-hidden="true" style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: size * 0.22, height: size * 0.22, borderRadius: size * 0.055, background: '#1b3a5c', border: `${Math.max(3, size * 0.02)}px solid #fff`, display: 'grid', placeItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: size * 0.1, color: '#d9a441' }}>R</span>
        </div>
      )}
    </div>
  );
}

// Jeton de démonstration : change toutes les 30 s. En production, signé côté serveur.
export function passToken(userId, scope, windowIdx) {
  let h = 2166136261;
  const s = `${userId}|${scope}|${windowIdx}`;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return `RAFIQ:PASS:${scope}:${userId}:${windowIdx}:${h.toString(36).toUpperCase()}`;
}
