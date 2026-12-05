// Photo evidence for the demo. Only placeholder images are ever made: the "camera" and
// "gallery" draw a labelled card on a canvas, so no real photo is taken, read or stored.
// Each photo keeps the time it was added and a SHA-256 hash of its bytes, so a partner
// can check later that the file was not changed.

export interface Evidence {
  id: string; // P1, P2, … within one report
  source: 'camera' | 'gallery';
  takenAt: number;
  sha256: string; // hex, of the image bytes
  src: string; // data: URL (JPEG)
}

export const MAX_PHOTOS = 4;

/** SHA-256 of a data: URL's bytes, as hex. Uses Web Crypto when available, else a small JS version. */
export async function sha256OfDataUrl(dataUrl: string): Promise<string> {
  const bytes = dataUrlBytes(dataUrl);
  if (globalThis.crypto?.subtle) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', bytes);
      return toHex(new Uint8Array(buf));
    } catch {
      // Not a secure context (some file:// setups): fall through.
    }
  }
  return toHex(sha256(bytes));
}

export const shortHash = (h: string) => `${h.slice(0, 8)}…${h.slice(-6)}`;

function dataUrlBytes(dataUrl: string): Uint8Array<ArrayBuffer> {
  const bin = atob(dataUrl.slice(dataUrl.indexOf(',') + 1));
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');

// Plain SHA-256 (FIPS 180-4), used only when Web Crypto is missing.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
  0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
  0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
  0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256(msg: Uint8Array): Uint8Array {
  const len = msg.length;
  const total = ((len + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(total);
  buf.set(msg);
  buf[len] = 0x80;
  const dv = new DataView(buf.buffer);
  dv.setUint32(total - 8, Math.floor((len * 8) / 2 ** 32));
  dv.setUint32(total - 4, (len * 8) >>> 0);
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  const out = new Uint8Array(32);
  const odv = new DataView(out.buffer);
  h.forEach((x, i) => odv.setUint32(i * 4, x));
  return out;
}

const TINTS = ['#5B7C8D', '#8A6E5A', '#6F7F5C', '#7A6488', '#8C5F66', '#5E7A78'];

const stamp = (ts: number) => {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};

/** Draw a clearly fake photo: tinted card, picture icon, "DEMO PHOTO" and the time. */
export function placeholderPhoto(n: number, source: Evidence['source'], at: number, w = 480, h = 360): string {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d')!;
  const tint = TINTS[(n - 1) % TINTS.length];
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, '#2B3A44');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  // Picture icon: frame, sun, hills.
  const cx = w / 2;
  const cy = h / 2 - 30;
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 5;
  g.lineJoin = 'round';
  g.strokeRect(cx - 70, cy - 50, 140, 100);
  g.beginPath();
  g.arc(cx + 32, cy - 18, 12, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(cx - 66, cy + 44);
  g.lineTo(cx - 22, cy - 4);
  g.lineTo(cx + 10, cy + 26);
  g.lineTo(cx + 30, cy + 8);
  g.lineTo(cx + 66, cy + 44);
  g.stroke();
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.font = '700 30px Lexend, sans-serif';
  g.fillText(`DEMO PHOTO ${n}`, cx, cy + 100);
  g.font = '400 17px Lexend, sans-serif';
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.fillText('Placeholder · not a real photo', cx, cy + 128);
  g.font = '400 14px Lexend, sans-serif';
  g.textAlign = 'left';
  g.fillText(`${source === 'camera' ? 'Kova camera' : 'Demo gallery'} · ${stamp(at)}`, 14, h - 14);
  return cv.toDataURL('image/jpeg', 0.82);
}
