/**
 * The ground plan: street units → world units. In the middle the canal is straight, at both ends it bends south, towards the viewer.
 * x runs along the quay, z across it (house fronts at −3, north quay edge 3,5, south quay edge 10,5).
 */
import type * as THREE from 'three';
export const OUEST = { x: -4.2, r: 12, t: 0.95 };
export const EST = { x: 16.5, r: 12, t: 0.8 };
export type Lage = { x: number; z: number; cap: number };
export function pli(x: number, z: number): Lage {
  if (x < OUEST.x) {
    const { r: R, t: T } = OUEST;
    const s = OUEST.x - x;
    const t = Math.min(T, s / R);
    const d = Math.max(0, s - T * R);
    const r = R - z;
    return { x: OUEST.x - Math.sin(t) * r - Math.cos(T) * d, z: R - Math.cos(t) * r + Math.sin(T) * d, cap: t };
  }
  if (x > EST.x) {
    const { r: R, t: T } = EST;
    const s = x - EST.x;
    const t = Math.min(T, s / R);
    const d = Math.max(0, s - T * R);
    const r = R - z;
    return { x: EST.x + Math.sin(t) * r + Math.cos(T) * d, z: R - Math.cos(t) * r + Math.sin(T) * d, cap: -t };
  }
  return { x, z, cap: 0 };
}
/** World → street (for camera paths and for tapping). */
export function rue(X: number, Z: number): { s: number; z: number } {
  const aus = (o: typeof OUEST, sg: 1 | -1) => {
    const dx = (X - o.x) * sg;
    const dz = Z - o.r;
    const t = Math.atan2(dx, -dz);
    if (t <= o.t && t >= 0) return { s: o.x + sg * t * o.r, z: o.r - Math.hypot(dx, dz) };
    const cx = Math.sin(o.t) * o.r;
    const cz = o.r - Math.cos(o.t) * o.r;
    const qx = dx - cx;
    const qz = Z - cz;
    const u = qx * Math.cos(o.t) + qz * Math.sin(o.t);
    const v = -qx * Math.sin(o.t) + qz * Math.cos(o.t);
    return { s: o.x + sg * (o.t * o.r + u), z: v };
  };
  if (X < OUEST.x) return aus(OUEST, -1);
  if (X > EST.x) return aus(EST, 1);
  return { s: X, z: Z };
}
export const biegen = (v: THREE.Vector3, n?: THREE.Vector3) => {
  const q = pli(v.x, v.z);
  v.x = q.x;
  v.z = q.z;
  if (n && q.cap) {
    const c = Math.cos(q.cap);
    const s = Math.sin(q.cap);
    const x = n.x;
    n.x = x * c + n.z * s;
    n.z = -x * s + n.z * c;
  }
};
/** Point of the street in the world, with height. */
export const P3 = (x: number, y: number, z: number): [number, number, number] => {
  const q = pli(x, z);
  return [q.x, y, q.z];
};
export type Pt = [number, number];
/** A line in street units, as world points. */
export const ligne = (x0: number, x1: number, z: number, pas = 0.7): Pt[] => {
  const n = Math.max(1, Math.ceil(Math.abs(x1 - x0) / pas));
  return Array.from({ length: n + 1 }, (_, i) => {
    const q = pli(x0 + ((x1 - x0) * i) / n, z);
    return [q.x, q.z] as Pt;
  });
};
/** Angular line with round corners: [x, z, radius]. */
export function arrondi(l: [number, number, number?][], ferme = false): Pt[] {
  const r: Pt[] = [];
  const n = l.length;
  l.forEach((p, i) => {
    const R = p[2] ?? 0;
    if (!R || (!ferme && (!i || i === n - 1))) {
      r.push([p[0], p[1]]);
      return;
    }
    const a = l[(i + n - 1) % n];
    const b = l[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1;
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const q = Math.min(R, la * 0.49, lb * 0.49);
    const A: Pt = [p[0] + ((a[0] - p[0]) / la) * q, p[1] + ((a[1] - p[1]) / la) * q];
    const B: Pt = [p[0] + ((b[0] - p[0]) / lb) * q, p[1] + ((b[1] - p[1]) / lb) * q];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const u = 1 - t;
      r.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]);
    }
  });
  return r;
}
/** The same on the graphics card: for paving and reflection. */
export const PLAN_GLSL = /* glsl */ `
vec3 rueDe(vec2 p){ float sg=p.x<${OUEST.x.toFixed(2)}?-1.:(p.x>${EST.x.toFixed(2)}?1.:0.); if(sg==0.) return vec3(p,0.); vec3 o=sg<0.?vec3(${OUEST.x.toFixed(2)},${OUEST.r.toFixed(2)},${OUEST.t.toFixed(4)}):vec3(${EST.x.toFixed(2)},${EST.r.toFixed(2)},${EST.t.toFixed(4)});
  vec2 d=vec2((p.x-o.x)*sg,p.y-o.y); float t=atan(d.x,-d.y); if(t>=0.&&t<=o.z) return vec3(o.x+sg*t*o.y,o.y-length(d),-sg*t); vec2 q=vec2(d.x-sin(o.z)*o.y,p.y-o.y+cos(o.z)*o.y); return vec3(o.x+sg*(o.z*o.y+q.x*cos(o.z)+q.y*sin(o.z)),-q.x*sin(o.z)+q.y*cos(o.z),-sg*o.z); }`;
