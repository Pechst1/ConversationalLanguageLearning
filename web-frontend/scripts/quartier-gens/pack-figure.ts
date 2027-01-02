/**
 * Turns a drawing into the two files of a resident: <who>.bin with the triangles, and <who>.json with the joints, the
 * gestures and the list of what lies where in the .bin. Flat and sharp, like paper that was cut out: every shape is a layer
 * of its own, a hair in front of the one painted before it.
 */
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

import type { Carte, Drawing, Shape } from './types';

/** Distance between two layers, in the drawing's units. */
const LAYER = 0.05;
/** Positions are stored as whole steps, so many to the unit (marionnette.ts divides by it). */
const STEPS = 40;
/** Corners that fall on the same step become one: so many steps to the unit. */
const WELD = 20;
/** What is never seen in the street: these faces, the effects around the head, a hand shape no gesture uses. */
const NEVER_SHOWN = /tv-face--(panique|fache|amour|g-oups)|tv-fx-|tv-hand--[LR]-two/;
/** The gesture nobody makes in the street. */
const NEVER_MADE = 'oups';
/** What shines through where a shape lets something through: nearly always skin. */
const BEHIND = [0xe0, 0xb0, 0x90];

/** Triangles in the plane: corners as x, y, x, y …, three numbers of corners for each triangle. */
type Flat = { xy: number[]; triangles: number[] };
/** Everything that belongs to one joint. */
type Mesh = { positions: number[]; colours: number[]; triangles: number[] };

/** The points of a flat list, without those that repeat the one before. */
function pointsOf(list: number[], apart: number): THREE.Vector2[] {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < list.length; i += 2) {
    const point = new THREE.Vector2(list[i], list[i + 1]);
    if (!points.length || points[points.length - 1].distanceTo(point) > apart) points.push(point);
  }
  return points;
}

function areaOf(outline: number[], holes: number[][]): Flat {
  const ring = (list: number[]): THREE.Vector2[] => {
    const points = pointsOf(list, 0.03);
    if (points.length > 1 && points[0].distanceTo(points[points.length - 1]) < 0.03) points.pop();
    return points;
  };
  // the triangulation wants the outline one way round and the holes the other
  const around = ring(outline);
  if (THREE.ShapeUtils.isClockWise(around)) around.reverse();
  const inside = holes.map(ring);
  for (const hole of inside) if (!THREE.ShapeUtils.isClockWise(hole)) hole.reverse();
  return {
    xy: [around, ...inside].flat().flatMap((point) => [point.x, point.y]),
    triangles: THREE.ShapeUtils.triangulateShape(around, inside).flat(),
  };
}

/** Lines with their width, round at the corners and the ends. */
function strokeOf(lines: number[][], width: number): Flat {
  const style = { strokeColor: '#000', strokeWidth: width, strokeLineJoin: 'round', strokeLineCap: 'round', strokeMiterLimit: 4 };
  const xy: number[] = [];
  for (const points of lines.map((list) => pointsOf(list, 0.02))) {
    const corners = points.length > 1 ? SVGLoader.pointsToStroke(points, style, 8, 0.02)?.attributes.position : null;
    for (let i = 0; corners && i < corners.count; i++) xy.push(corners.getX(i), corners.getY(i));
  }
  return { xy, triangles: Array.from({ length: xy.length / 2 }, (_, i) => i) };
}

/** Corners that (nearly) fall together become one, and triangles that vanish by it go. */
function welded({ xy, triangles }: Flat): Flat {
  const corners = new Map<string, number>();
  const out: Flat = { xy: [], triangles: [] };
  const corner: number[] = [];
  for (let i = 0; i < xy.length; i += 2) {
    const key = `${Math.round(xy[i] * WELD)},${Math.round(xy[i + 1] * WELD)}`;
    if (!corners.has(key)) {
      corners.set(key, out.xy.length / 2);
      out.xy.push(xy[i], xy[i + 1]);
    }
    corner.push(corners.get(key)!);
  }
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = [corner[triangles[i]], corner[triangles[i + 1]], corner[triangles[i + 2]]];
    if (a !== b && b !== c && a !== c) out.triangles.push(a, b, c);
  }
  return out;
}

/** Its colour as it is seen: a shape that lets something through is mixed once and for all. */
function paintOf({ colour, opacity }: Shape): number[] {
  const value = parseInt(colour.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255].map((part, i) => Math.round(part * opacity + BEHIND[i] * (1 - opacity)));
}

/** The shapes of each joint as one mesh, in the order in which they are painted. */
function meshesOf(shapes: Shape[]): Map<number, Mesh> {
  const meshes = new Map<number, Mesh>();
  shapes.forEach((shape, below) => {
    const { xy, triangles } = welded(shape.kind === 'area' ? areaOf(shape.outline, shape.holes) : strokeOf(shape.lines, shape.width));
    const mesh = meshes.get(shape.joint) ?? { positions: [], colours: [], triangles: [] };
    meshes.set(shape.joint, mesh);
    const first = mesh.positions.length / 3;
    const paint = paintOf(shape);
    for (let i = 0; i < xy.length; i += 2) {
      mesh.positions.push(xy[i], xy[i + 1], (below + 1) * LAYER);
      mesh.colours.push(...paint);
    }
    for (const corner of triangles) mesh.triangles.push(first + corner);
  });
  return meshes;
}

/** The joints nothing is kept of: those no face needs, those the quarter never shows, and whatever hangs on them. */
function unused({ noeuds, morts }: Carte): number[] {
  const out = morts.slice();
  noeuds.forEach(({ p, c }, index) => {
    if (!out.includes(index) && (out.includes(p) || NEVER_SHOWN.test(c))) out.push(index);
  });
  return out;
}

export function packFigure({ carte, shapes }: Drawing): { json: string; bin: Buffer } {
  const morts = unused(carte);
  const kept = <T>(byJoint: Record<number, T>): Record<string, T> => Object.fromEntries(Object.entries(byJoint).filter(([joint]) => !morts.includes(Number(joint))));

  const pieces: Buffer[] = [];
  let size = 0;
  /** Puts a list of numbers at the end of the .bin, filled up to four bytes, and says where it starts. */
  const store = (numbers: Int16Array | Uint8Array | Uint16Array | Uint32Array): number => {
    const start = size;
    const bytes = Buffer.from(numbers.buffer);
    const filling = Buffer.alloc((4 - (bytes.length % 4)) % 4);
    pieces.push(bytes, filling);
    size += bytes.length + filling.length;
    return start;
  };
  const plat: number[][] = [];
  meshesOf(shapes.filter(({ joint }) => !morts.includes(joint))).forEach(({ positions, colours, triangles }, joint) => {
    if (!triangles.length) return;
    const corners = positions.length / 3;
    const many = corners > 65535;
    plat.push([
      joint,
      store(Int16Array.from(positions, (value) => Math.round(value * STEPS))),
      store(Uint8Array.from(colours)),
      store(many ? Uint32Array.from(triangles) : Uint16Array.from(triangles)),
      corners,
      triangles.length,
      many ? 1 : 0,
    ]);
  });

  const gestes = Object.fromEntries(
    Object.entries(carte.gestes)
      .filter(([id]) => id !== NEVER_MADE)
      .map(([id, geste]) => [id, { ...geste, p: kept(geste.p), v: kept(geste.v) }]),
  );
  return { json: JSON.stringify({ ...carte, gestes, morts, netze: { plat } }), bin: Buffer.concat(pieces) };
}
