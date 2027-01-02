/**
 * Where the residents are right now. Each has a few places of their own per time of day and changes from day to day; not all are
 * always there, and there are never more than three outside the café. Whoever has not appeared yet is missing (`etat.ts`), and what
 * someone does here gives away nothing of the story.
 */
import type { Moment, Poste, Qui } from '../socle/monde';
import { P3, pli } from '../ville/plan';

type V3 = [number, number, number];
export type Ort = {
  moment: Moment;
  stade: number;
  /** which day it is */ jour: number;
  /** named spots of the town */ p: (n: string) => V3;
  /** chairs at the café */ stuhl: (i: number) => V3;
  /** who lives here and has already appeared */ da: Qui[];
};
type Platz = Omit<Poste, 'who'> | null;
const cap = (x: number) => pli(x, 0).cap;
/** Outside the café, where the app opens. */
const vorn = (p: V3) => p[1] < 1 && Math.abs(p[0]) < 7 && p[2] > -3 && p[2] < 3.5;

function plaetze({ moment, stade, p, stuhl }: Ort): Record<Qui, Platz[]> {
  const buehne: Platz = { p: p('scene'), gestes: ['reflechit', 'signature'], mine: 'fier' };
  const schleuse: Platz = { p: P3(-19.6, 0, 2.3), ry: cap(-19.6), gestes: ['montre', 'salut'], mine: 'joie' };
  const fundbuero: Platz = { p: [-1.5, 0, 18.2], gestes: ['montre', 'reflechit'], mine: 'neutre' };
  const bruecke: Platz = { p: [-5.4, 1.78, 7.2], gestes: ['salut', 'bravo'], mine: 'joie' };
  const druckerei: Platz = { p: P3(-11.6, 0, -1.5), ry: cap(-11.6), gestes: ['montre', 'reflechit'] };
  const bankOst: Platz = { p: [13.2, 0, 1.0], assis: 'banc', gestes: ['reflechit'] };
  const kiosk: Platz = { p: [-5.2, 0, 15.9], gestes: ['montre', 'reflechit'] };
  const west = (x0: number, x1: number, z: number, allure: number): Platz => ({
    p: P3(x0, 0, z),
    va: [P3(x0, 0, z), P3(x1, 0, z)],
    allure,
    gestes: ['salut'],
  });
  if (moment === 'soir')
    return {
      margaux: [{ p: [2.02, 0, -0.95], ry: 0.3, gestes: ['bravo', 'reflechit', 'montre'], mine: 'neutre' }],
      gus: [buehne, { p: stuhl(0), assis: 'table', gestes: ['reflechit', 'montre', 'salut'], mine: 'fier' }],
      marin: [{ p: stuhl(1), assis: 'table', gestes: ['bravo', 'reflechit'], mine: 'joie' }, fundbuero, null],
      lila: [bruecke, { p: [5.3, 0, 1.9], ry: -0.2, gestes: ['bravo', 'montre'], mine: 'joie' }, null],
      marchand: [{ p: p('fMarchand'), clair: 0.5 }],
      camille: [{ p: p('fCamille'), clair: 0.5, gestes: ['reflechit'] }],
      lucien: [bankOst, null],
      romy: [{ p: p('fRomy'), clair: 0.5 }, kiosk],
    };
  if (moment === 'midi')
    return {
      margaux: [
        {
          p: [1.4, 0, 0.3],
          va: [
            [0.6, 0, 0.25],
            [2.6, 0, 0.2],
          ],
          allure: 0.5,
          gestes: ['montre'],
        },
      ],
      gus: [{ p: stuhl(1), assis: 'table', gestes: ['reflechit', 'montre', 'salut'], mine: 'neutre' }, buehne, schleuse],
      marin: [
        fundbuero,
        stade >= 40 ? { p: [4.25, 0, -14.72], assis: 'table', gestes: ['montre', 'reflechit'] } : null,
        { p: stuhl(2), assis: 'table', gestes: ['montre', 'reflechit'] },
      ],
      lila: [bruecke, { p: P3(11.7, 0, -0.9), ry: cap(11.7) - 0.3, gestes: ['montre', 'salut'], mine: 'joie' }, schleuse],
      marchand: [bankOst, druckerei],
      camille: [
        { p: stuhl(0), assis: 'table', gestes: ['reflechit', 'montre'] },
        west(-9.9, -8.7, -1.1, 0.6),
        stade >= 40 ? { p: [5.75, 0, -14.72], assis: 'table', gestes: ['reflechit', 'montre'] } : null,
      ],
      lucien: [
        { p: [4.2, 0, 11.98], ry: Math.PI, assis: 'banc', gestes: ['reflechit'] },
        { p: [8.2, 0, 1.5], gestes: ['montre', 'reflechit'] },
        null,
      ],
      romy: [kiosk, druckerei, null],
    };
  return {
    margaux: [{ p: [2.02, 0, -0.95], ry: 0.3, gestes: ['bravo', 'reflechit', 'montre'], mine: 'neutre' }],
    gus: [{ p: stuhl(0), assis: 'table', gestes: ['reflechit', 'montre', 'salut'], mine: 'neutre' }, buehne, schleuse],
    marin: [
      west(13.6, 10.2, 2.2, 0.75),
      {
        p: [5.2, 0, 2.2],
        va: [
          [5.2, 0, 2.2],
          [2.4, 0, 2.3],
        ],
        allure: 0.75,
        gestes: ['salut'],
        mine: 'joie',
      },
      fundbuero,
    ],
    lila: [{ p: [0.75, 0, 1.45], ry: -0.3, gestes: ['montre', 'salut', 'bravo'], mine: 'joie' }, bruecke, west(-16.4, -14.2, 0.9, 1.1)],
    marchand: [druckerei, bankOst, { p: P3(6.3, 0, -1.3), ry: cap(6.3) + 0.3, gestes: ['reflechit'] }],
    camille: [west(-9.9, -8.7, -1.1, 0.6), { p: stuhl(1), assis: 'table', gestes: ['reflechit', 'montre'] }, null],
    lucien: [
      { p: [4.2, 0, 11.98], ry: Math.PI, assis: 'banc', gestes: ['reflechit'] },
      { p: [8.2, 0, 1.5], gestes: ['montre', 'reflechit'] },
      bankOst,
    ],
    romy: [kiosk, druckerei, null],
  };
}
const REIHE: Qui[] = ['margaux', 'gus', 'lila', 'marin', 'camille', 'marchand', 'lucien', 'romy'];

export function bewohner(o: Ort): Poste[] {
  const alle = plaetze(o);
  const L: Poste[] = [];
  const nah = (a: V3, b: V3) => Math.abs(a[1] - b[1]) < 1.5 && Math.hypot(a[0] - b[0], a[2] - b[2]) < 1.7;
  /* whoever knows only a few so far still meets them */ const wenige = o.da.length < 4;
  for (let k = 0; k < REIHE.length; k++) {
    const who = REIHE[k];
    if (!o.da.includes(who)) continue;
    const P = alle[who];
    for (let i = 0; i < P.length; i++) {
      const q = P[(o.jour + k * 2 + i) % P.length];
      if (!q) {
        if (wenige) continue;
        break;
      }
      if (vorn(q.p) && L.filter((v) => vorn(v.p)).length >= 3) continue;
      if (L.some((v) => nah(v.p, q.p))) continue;
      L.push({ who, ...q });
      break;
    }
  }
  return L;
}
