"use strict";

// Lee teselas vectoriales (formato MVT) de OpenStreetMap en segundo plano, para no trabar el juego.
function leer(buf) {
  const d = new Uint8Array(buf),
    txt = new TextDecoder(),
    dv = new DataView(buf);
  let p = 0;
  const vi = () => {
    let r = 0,
      s = 1,
      b;
    do {
      b = d[p++];
      r += (b & 127) * s;
      s *= 128;
    } while (b > 127);
    return r;
  };
  const salta = t => {
    if (t === 0) vi();else if (t === 1) p += 8;else if (t === 2) {
      const n = vi();
      p += n;
    } else p += 4;
  };
  const out = {};
  while (p < d.length) {
    const k = vi();
    if (k !== 26) {
      salta(k & 7);
      continue;
    }
    const fin0 = vi(),
      fin = p + fin0,
      L = {
        n: '',
        f: [],
        k: [],
        v: [],
        e: 4096
      },
      fe = [];
    while (p < fin) {
      const q = vi(),
        c = q >> 3;
      if (c === 1) {
        const n = vi();
        L.n = txt.decode(d.subarray(p, p + n));
        p += n;
      } else if (c === 2) {
        const n = vi();
        fe.push([p, p + n]);
        p += n;
      } else if (c === 3) {
        const n = vi();
        L.k.push(txt.decode(d.subarray(p, p + n)));
        p += n;
      } else if (c === 4) {
        const n = vi(),
          e = p + n;
        let v = null;
        while (p < e) {
          const w = vi(),
            f = w >> 3;
          if (f === 1) {
            const m = vi();
            v = txt.decode(d.subarray(p, p + m));
            p += m;
          } else if (f === 2) {
            v = dv.getFloat32(p, true);
            p += 4;
          } else if (f === 3) {
            v = dv.getFloat64(p, true);
            p += 8;
          } else if (f === 6) {
            const z = vi();
            v = z % 2 ? -(z + 1) / 2 : z / 2;
          } else v = vi();
        }
        L.v.push(v);
      } else if (c === 5) L.e = vi();else salta(q & 7);
    }
    if (['building', 'transportation', 'transportation_name', 'water', 'park', 'landcover', 'landuse'].includes(L.n)) for (const [a, b] of fe) {
      p = a;
      const F = {
        t: 0,
        g: [],
        p: {}
      };
      while (p < b) {
        const q = vi(),
          c = q >> 3;
        if (c === 2) {
          const n = vi(),
            e = p + n;
          while (p < e) {
            const kk = vi();
            F.p[L.k[kk]] = L.v[vi()];
          }
        } else if (c === 3) F.t = vi();else if (c === 4) {
          const n = vi(),
            e = p + n;
          let x = 0,
            y = 0,
            r = null;
          const zz = () => {
            const z = vi();
            return z % 2 ? -(z + 1) / 2 : z / 2;
          };
          while (p < e) {
            const w = vi(),
              cm = w & 7,
              m = w >> 3;
            for (let i = 0; i < m; i++) {
              if (cm === 7) continue;
              x += zz();
              y += zz();
              if (cm === 1) {
                r = [];
                F.g.push(r);
              }
              r.push(x / L.e, y / L.e);
            }
          }
        } else salta(q & 7);
      }
      L.f.push({
        t: F.t,
        g: F.g,
        p: F.p
      });
    }
    if (L.f.length) out[L.n] = L.f;
    p = fin;
  }
  return out;
}
onmessage = async e => {
  const {
    id,
    url
  } = e.data;
  try {
    const r = await fetch(url);
    if (r.status === 404 || r.status === 204) return postMessage({
      id,
      c: {}
    });
    if (!r.ok) throw Error(r.status);
    const b = await r.arrayBuffer();
    postMessage({
      id,
      c: b.byteLength ? leer(b) : {}
    });
  } catch (x) {
    postMessage({
      id,
      error: String(x.message || x)
    });
  }
};