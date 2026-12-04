/**
 * Le Quartier · a room of the season, written from the canon and built.
 *
 * The streets are surveyed (`site.ts`); a room is written. The forge reads a place in
 * `docs/story/season-1/10-lieux-et-images.md` and writes it down as a room file
 * (`world/rooms/<id>.json`, drafted from `scripts/forge/briefs/<id>.json`): the floors you walk and
 * the flights of stairs between them, the walls with their doors and windows, the lamps and the
 * circuit they are on, the things in the room, and the marks where the stage stands people. This
 * builds it with the pieces Le Mistral's room is built from (the wainscot wall, the façade's
 * lining, the globes, the round tables), so a room of the season and the café are the same print.
 *
 * A room has three zones. The room itself is lit by its own lamps and sheltered from the rain.
 * What you see but do not enter yet is `sealed` (Odile's kitchen through her door: dark, the street
 * light through the slats). What lies outside is `out` (a courtyard under the sky, through the
 * stair window). The coordinates are the quarter's: the stairwell stands inside Le Mistral's
 * building, where the quai's façade has its street door.
 */
import { Matrix4, Vector3 } from 'three';

import { KERB, WALLS, bench, building, chair, frameOf, planeTree, quayLamp } from './kit';
import type { Build, Frame, Shop } from './kit';
import { LACE, PATTERN, Press, nextId, seeded } from './geo';
import type { Paint, PatternId } from './geo';
import type { Words } from './memory';
import { AMBIANCES, INKS, TONES, css, mix, rgb } from './palette';
import type { AmbianceId, Hex } from './palette';
import { PLAN } from './quai';
import { SANS, SERIF } from './signs';

type XZ = [number, number];
type XYZ = [number, number, number];

/** The room itself, what is seen but not entered yet, and what is outside. */
export type Zone = 'room' | 'sealed' | 'out';

export type FloorFinish = 'cabochons' | 'boards' | 'parquet' | 'tomettes' | 'cobbles' | 'stone' | 'zinc';
export type WallFinish = 'wainscot' | 'plaster' | 'stone';

export interface RoomFloor {
  key: string;
  shape: XZ[];
  y: number;
  finish: FloorFinish;
  zone?: Zone;
  /** seen, not walked */
  walk?: boolean;
  /** false: the quarter already lays this ground (a street of the quai): walked, not drawn again */
  drawn?: boolean;
}

export interface RoomFlight {
  key: string;
  /** the middle of the first riser's foot, and the way the flight climbs (along x or z, for the walking grid) */
  from: XZ;
  dir: 'x+' | 'x-' | 'z+' | 'z-';
  width: number;
  y0: number;
  y1: number;
  risers: number;
  tread: number;
  /** the balustrade's side, looking up the flight */
  rail?: 'left' | 'right' | 'both';
}

export interface RoomWall {
  /** from a to b, the room on its right (as Le Mistral's walls) */
  a: XZ;
  b: XZ;
  /** the floor along it, at a and at b: a wall beside a flight climbs with it */
  base: number | [number, number];
  top: number | [number, number];
  finish: WallFinish;
  /** the upper wall's tone, and the wainscot's (`ROOM_TONES`) */
  tone?: string;
  dado?: string;
  zone?: Zone;
  /** no cornice under its top (a partition under a flight, a wall over a lower ceiling) */
  plain?: boolean;
}

export interface RoomDoor {
  key: string;
  /** the wall it stands in, and where along it (u from the wall's a) */
  wall: number;
  u0: number;
  u1: number;
  height: number;
  /** the jamb it hangs from, seen from the room; both for a pair of leaves */
  hinge: 'left' | 'right' | 'both';
  /** into the room, or away from it */
  swing: 'in' | 'out';
  tone: string;
  /** brass figures on the leaf, at eye height («1») */
  numeral?: string;
  /** the story opens it once (Odile's in T1), or it stays shut */
  opens?: 'never' | 'once';
  /** a doormat on the room's side */
  mat?: boolean;
}

export interface RoomWindow {
  key: string;
  wall: number;
  u0: number;
  u1: number;
  y0: number;
  y1: number;
  /** closed: the shutters outside, the street light through their slats in bars; open: folded back against the façade */
  shutters?: 'closed' | 'open';
  /** a French window's iron guard outside it, a metre high, where the glass comes down to the floor */
  guard?: boolean;
  /** a narrow balcony outside it, this deep: its stone slab on two consoles, its ironwork */
  balcony?: number;
  /** the morning sun through it: its panes laid on the floor, the dust in the beam */
  sun?: boolean;
}

export interface RoomLight {
  key: string;
  /** a globe on its cord (Le Mistral's), a glass bowl on a wall bracket, a round lamp flat on the wall,
   * a desk lamp (`at` its shade's mouth, `facing` the way it leans, its foot behind) */
  kind: 'globe' | 'sconce' | 'hublot' | 'desk';
  /** where it hangs; its pool is laid on the floor under it */
  at: XYZ;
  /** lamps on one circuit go on and off together (the minuterie) */
  circuit?: string;
  power: number;
  range: number;
  /** the wall a sconce or a hublot is on faces this way */
  facing?: XZ;
  /** a globe's cord runs up to here */
  ceiling?: number;
}

/** A push-button of a circuit: the orange glow by the door that lights the stairs. */
export interface RoomSwitch {
  key: string;
  circuit: string;
  at: XYZ;
  facing: XZ;
}

/** A balustrade along an open edge: iron bars, a wooden handrail. */
export interface RoomRail {
  a: XYZ;
  b: XYZ;
}

export type ThingKind =
  | 'letterboxes'
  | 'mat'
  | 'radiator'
  | 'coat'
  | 'clock'
  | 'calendar'
  | 'table'
  | 'chair'
  | 'slippers'
  | 'camera'
  | 'cup'
  | 'stove'
  | 'patch'
  | 'doorway'
  | 'bed'
  | 'phone'
  | 'keys'
  | 'suitcase'
  | 'kitchenette'
  | 'longtable'
  | 'armchair'
  | 'pen'
  | 'folder'
  | 'bookcase'
  | 'polaroids'
  | 'armoire'
  | 'drink'
  | 'skylight'
  | 'chimney'
  | 'edge'
  | 'easel'
  | 'crates'
  | 'board'
  | 'plan'
  | 'fridge'
  | 'crate'
  | 'canvas'
  | 'intercom'
  | 'gaze'
  | 'keyboard'
  | 'cabinet'
  | 'desk'
  | 'campbed'
  | 'frame'
  | 'banner'
  | 'mantel'
  | 'candelabra'
  | 'lowtable'
  | 'letter'
  | 'rug'
  | 'poster'
  | 'map'
  | 'projection'
  | 'projector'
  | 'plant'
  | 'fern'
  | 'leek'
  | 'mug'
  | 'roll'
  | 'drape'
  | 'sink'
  | 'soak'
  | 'towel'
  | 'tuque'
  | 'recommande'
  | 'carte'
  | 'pinned'
  | 'drawing'
  | 'snapshot'
  | 'polaroidwall'
  | 'replycard'
  | 'oilsketch'
  | 'notecard'
  | 'paperbag'
  | 'opensuitcase'
  | 'glass'
  | 'indexcard'
  | 'sucrier'
  | 'glassrow'
  | 'wishcard'
  | 'bunting';

export interface RoomThing {
  kind: ThingKind;
  /** where it stands (or hangs: a card's centre) */
  at: XYZ;
  /** its front faces (sin rot, cos rot) */
  rot?: number;
  zone?: Zone;
  /** what it says: the letterboxes' cards, a calendar's months, a stopped clock's hour */
  text?: string[];
  tone?: string;
  /** width and height, for what has a size of its own (a patch of paint, a doorway) */
  size?: [number, number];
  /** a tap on it says this (the phone's return ticket, the cold radiator) */
  look?: Words;
  /** and the end card remembers it so («Tu as regardé ton billet de retour.») */
  did?: Words;
}

/** A courtyard seen through a window: cobbles, the backs of the houses round it, a few lit windows. */
export interface RoomCourt {
  x0: number;
  z0: number;
  x1: number;
  z1: number;
  /** the side the room looks in from (no wall drawn there) */
  open: 'n' | 's' | 'e' | 'w';
  storeys: number;
  /** share of its windows lit */
  lit: number;
  seed: number;
  /** a mansard over each side: the zinc, its dormers, the chimney stacks (seen from a top floor) */
  roofs?: boolean;
}

/**
 * The quai de Valmy under a window on its façade, and the canal: our pavement, the road, the
 * strip of setts with its plane trees and lamps, the quay wall down to the water, and across it
 * the quai de Jemmapes with its houses. The quai's own plan (`quai.ts`), from z0 to z1.
 */
export interface RoomCanal {
  z0: number;
  z1: number;
  /** the houses across the water */
  storeys: number;
  seed: number;
  /** share of the far windows lit (none by day) */
  lit?: number;
}

/**
 * A boulevard seen from a window over it: the pavement under our façade, the roadway, the far
 * pavement, plane trees and lamps along both kerbs, and the stone houses across it with their
 * shops, balconies and mansards (the quai's own `building`).
 */
export interface RoomBoulevard {
  /** our façade's line: along x from x0 to x1, at z */
  x0: number;
  x1: number;
  z: number;
  /** the way the boulevard lies from our façade */
  side: 'n' | 's';
  /** façade to façade */
  width: number;
  storeys: number;
  seed: number;
  /** share of the far windows lit (none by day) */
  lit?: number;
  /** a stretch of our own kerb with no tree in it, so the windows over it see down to the street */
  clear?: [number, number];
}

export interface RoomSpec {
  id: string;
  version: number;
  kind: 'room';
  /** the place it is inside on the map (Le Mistral's building is on the quai de Valmy) */
  in: string;
  ambiance: AmbianceId;
  title: Words;
  can_do: Words;
  /** what the screen says as you come in (a room without a minuterie is lit, and says where you are) */
  arrive?: Words;
  start: { pos: XZ; look: XYZ };
  floors: RoomFloor[];
  flights: RoomFlight[];
  walls: RoomWall[];
  ceilings: Array<{ shape: XZ[]; y: number; zone?: Zone }>;
  doors: RoomDoor[];
  windows: RoomWindow[];
  /** a way through a wall with no door in it: the far face of a doorway, a passage into the next room */
  holes?: Array<{ wall: number; u0: number; u1: number; y0: number; y1: number; framed?: boolean }>;
  rails: RoomRail[];
  lights: RoomLight[];
  switches: RoomSwitch[];
  /** how many seconds a press keeps a circuit lit */
  timers: Record<string, number>;
  things: RoomThing[];
  courts: RoomCourt[];
  boulevards?: RoomBoulevard[];
  canals?: RoomCanal[];
  /**
   * The room stands in the quarter's own build (the quai, the canal, Le Mistral's building and its
   * neighbours): a room on Le Mistral's roof sees the quai as it is, from above.
   */
  quarter?: boolean;
  /** where the stage stands you and the cast */
  marks: Record<string, XYZ>;
  /**
   * The ways through the room the walking grid cannot hold: the climb past a storey (the grid is
   * one sheet, so no landing lies over another), a door into the flat. You stand at one end and
   * tap to be at the other; `door` swings that leaf as you go, and `until: 'story'` keeps it shut
   * until the learner's story has played here (`playedHere` in `world.ts`).
   */
  passages?: RoomPassage[];
  provenance: { canon: string; place: string; scenes: string[]; brief_round?: number };
}

export interface RoomPassage {
  key: string;
  a: XZ;
  b: XZ;
  look_a?: XYZ;
  look_b?: XYZ;
  /** what the button says at `a` (going to `b`), and at `b` */
  to_b: Words;
  to_a: Words;
  door?: string;
  until?: 'story';
  /** said when it is shut */
  shut?: Words;
}

export interface RoomBuilt {
  spec: RoomSpec;
  start: { pos: Vector3; look: Vector3 };
  marks: Record<string, Vector3>;
  /** the leaves, each built about its hinge, for the engine to swing */
  doors: Array<{ key: string; leaf: Press; hinge: Vector3; angle: number; sign: number; dir: number; max: number }>;
  /** each lamp's glass, lit and dark, so a circuit can go out */
  bulbs: Array<{ key: string; circuit: string | null; lit: Press; dark: Press }>;
  /** each door: whether the story opens it, its leaf between the knob and the number (to tap, to look at), and where you stand before it */
  openings: Array<{ key: string; opens: 'never' | 'once'; centre: Vector3; front: Vector3 }>;
  switches: Array<{ key: string; circuit: string; at: Vector3; facing: Vector3 }>;
  /** is (x, z) in the room itself (its lamps light it, it does not rain there)? */
  inside: (x: number, z: number) => boolean;
  /** what the room and everything it shows stand in (the light map, the walking grid) */
  bounds: { x0: number; z0: number; x1: number; z1: number };
  /** where it does not rain: x0, z0, x1, z1 */
  dry: [number, number, number, number];
}

/* ------------------------------------------------------------------------------------------ */
/* the pieces Le Mistral's room is built from                                                 */
/* ------------------------------------------------------------------------------------------ */

/** How high the wainscot runs, up to its rail. */
export const DADO = 1.1;
/** The cornice under a ceiling: [out into the room, up]. */
export const CORNICE: Array<[number, number]> = [[0, 0], [0.06, 0.04], [0.12, 0.16], [0.14, 0.22], [0, 0.22]];
/** The wainscot's rail, straddling the wall's face. */
const RAIL: Array<[number, number]> = [[-0.04, -0.035], [0.04, -0.035], [0.04, 0.035], [-0.04, 0.035]];

export interface WallPaints {
  wainscot: Paint;
  rail: Paint;
  upper: Paint;
  cornice: Paint;
}

/**
 * A wall seen from the room, standing on the right of a → b: the wainscot up to its rail, the
 * upper wall to the ceiling, the cornice under it (Le Mistral's back and north walls).
 */
export function wainscotWall(D: Press, a: XZ, b: XZ, floor: number, ceiling: number, p: WallPaints) {
  const f = frameOf(a, b);
  D.push(f.m);
  D.box(f.len / 2, 0.55 + floor, -0.05, f.len, DADO, 0.1, p.wainscot, { nz: false });
  D.box(f.len / 2, 1.13 + floor, 0.0, f.len, 0.07, 0.08, p.rail, { nz: false });
  D.box(f.len / 2, (floor + DADO + ceiling) / 2, -0.06, f.len, ceiling - floor - DADO, 0.1, p.upper, { nz: false });
  D.sweep(new Vector3(0, ceiling - 0.22, 0), new Vector3(f.len, ceiling - 0.22, 0), CORNICE, p.cornice, { caps: true });
  D.pop();
}

/**
 * The inner face of a wall with one opening in it (a shop front's glass, from the floor to
 * `openTop`): the lining above it, and the piers either side of `u0..u1`.
 */
export function facadeLining(D: Press, a: XZ, b: XZ, u0: number, u1: number, openTop: number, ceiling: number, paint: Paint) {
  const f = frameOf(a, b);
  D.push(f.m);
  D.box(f.len / 2, (openTop + ceiling) / 2, -0.02, f.len, ceiling - openTop, 0.04, paint, { nz: false });
  if (u0 > 0) D.box(u0 / 2, openTop / 2, -0.02, u0, openTop, 0.04, paint, { nz: false });
  if (u1 < f.len) D.box((u1 + f.len) / 2, openTop / 2, -0.02, f.len - u1, openTop, 0.04, paint, { nz: false });
  D.pop();
}

/**
 * A globe on its cord, a brass cap, and the warm pool it lays (Le Mistral's three). The glass goes
 * into `glass` (a room keeps it apart, to put it out with its circuit). The pool is laid on the
 * floor under the lamp: `floor` is its height (the light map knows only how high a lamp hangs).
 */
export function globeLamp(
  B: Build,
  at: Vector3,
  ceiling: number,
  p: { glass: Paint; cord: Paint; brass: Paint },
  lamp: { power: number; range: number; floor?: number },
  glass: Press = B.dry,
  r = 0.22,
) {
  const D = B.dry;
  // Le Mistral's globes are 0.22 across the middle; a smaller one keeps their proportions
  const k = r / 0.22;
  glass.ball(at.x, at.y, at.z, r, r, r, p.glass, 1, { smooth: true });
  D.bar(new Vector3(at.x, at.y + 0.2 * k, at.z), new Vector3(at.x, ceiling, at.z), 0.015, p.cord);
  D.cylinder(at.x, at.y + 0.16 * k, at.z, 0.07 * k, 0.05 * k, 0.08 * k, 6, p.brass, { flat: true });
  B.lamps.push({ pos: new Vector3(at.x, at.y - (lamp.floor ?? 0), at.z), color: rgb(mix(INKS.sunflower, INKS.card, 0.25)), power: lamp.power, range: lamp.range, glint: false, indoor: true });
}

/** A café's round table, marble on iron, and its chairs at the given angles (Le Mistral's). */
export function roundTable(B: Build, x: number, z: number, chairs: number[], floor: number) {
  const D = B.dry;
  const indoor = (p: Paint): Paint => ({ ...p, indoor: true });
  const iron: Paint = indoor({ color: mix(TONES.iron, INKS.ink, 0.3), id: nextId() });
  D.cylinder(x, floor, z, 0.22, 0.05, 0.06, 6, iron, { flat: true });
  D.cylinder(x, floor + 0.06, z, 0.03, 0.03, 0.66, 5, iron, { flat: true });
  D.cylinder(x, floor + 0.72, z, 0.32, 0.32, 0.035, 12, indoor({ color: TONES.marble, wet: 0.4, id: nextId() }));
  chairs.forEach((a) => chair(B, x + Math.sin(a) * 0.62, z + Math.cos(a) * 0.62, a + Math.PI, false, floor));
  B.blocks.push([[x - 0.55, z - 0.55], [x + 0.55, z - 0.55], [x + 0.55, z + 0.55], [x - 0.55, z + 0.55]]);
}

/* ------------------------------------------------------------------------------------------ */
/* inks                                                                                       */
/* ------------------------------------------------------------------------------------------ */

/** The tones a room file names, each a mix of the house inks. */
export const ROOM_TONES: Record<string, Hex> = {
  /** Le Mistral's upper wall, and an old stairwell's */
  ochre: mix(INKS.paper, INKS.ochre, 0.34),
  cream: mix(INKS.paper, INKS.ochre, 0.16),
  /** a stairwell's painted dado, the false marble of the 1900s gone brown */
  faux: mix(mix(TONES.oxblood, INKS.ochre, 0.3), INKS.ink, 0.12),
  wainscot: mix(TONES.wainscot, INKS.ink, 0.12),
  stone: TONES.stone,
  /** the quai's street door, inside as out */
  porch: mix(INKS.green, INKS.ink, 0.12),
  oxblood: TONES.oxblood,
  brown: mix(INKS.ochre, INKS.ink, 0.58),
  wood: TONES.wood,
  grey: mix(INKS.paper, INKS.ink, 0.32),
  /** a kitchen's old paint, a little green */
  celadon: mix(INKS.paper, INKS.green, 0.16),
  white: INKS.card,
  render: mix(INKS.paper, INKS.ochre, 0.26),
  /** a woman's coat, Odile's green (light and warm enough to read as green in the dark) */
  coat: mix(mix(INKS.green, INKS.sunflower, 0.16), INKS.paper, 0.14),
  /** the oilcloth on a kitchen table, its check faded */
  oilcloth: mix(INKS.cobalt, INKS.paper, 0.55),
  /** a grey wool blanket, a little blue */
  blanket: mix(mix(INKS.paper, INKS.ink, 0.45), INKS.cobalt, 0.12),
  /** a hard-shell suitcase, dark blue */
  navy: mix(INKS.cobalt, INKS.ink, 0.45),
  /** a polished table, waxed walnut */
  walnut: mix(mix(TONES.wood, INKS.ink, 0.38), INKS.vermilion, 0.06),
  /** an office chair's leather, oxblood gone brown */
  leather: mix(mix(TONES.oxblood, INKS.ochre, 0.25), INKS.ink, 0.2),
  /** a sealed flat's paper walls, a little dust-cobalt in them */
  dust: mix(mix(INKS.paper, INKS.cobalt, 0.1), INKS.card, 0.25),
  /** a made bed's counterpane, white cotton gone cream */
  counterpane: mix(INKS.card, INKS.ochre, 0.1),
  /** a showman's walls, painted bottle green to look old money */
  bottle: mix(mix(INKS.green, INKS.ink, 0.3), INKS.paper, 0.08),
  /** a club armchair's velvet, a deep red */
  velvet: mix(mix(TONES.oxblood, INKS.vermilion, 0.35), INKS.ink, 0.08),
  /** green marble, polished */
  marble: mix(mix(INKS.green, INKS.ink, 0.42), INKS.paper, 0.12),
  /** a card folder's cover, school blue */
  dossier: mix(INKS.cobalt, INKS.paper, 0.18),
};

const toneOf = (name: string | undefined, fallback: Hex): Hex => (name && ROOM_TONES[name] !== undefined ? ROOM_TONES[name] : fallback);

/** How much darker a sealed room is than the night outside its shutters. */
const SEALED_SHADE = 0.55;

/** A paint for a piece of the zone: the room's lamps light the room, the sky the rest. */
function zoned(color: Hex, zone: Zone | undefined, extra: Partial<Paint> = {}): Paint {
  const z = zone ?? 'room';
  return { color, id: nextId(), indoor: z === 'room', shade: z === 'sealed' ? SEALED_SHADE : undefined, ...extra };
}

const FLOORS: Record<FloorFinish, { color: Hex; pattern: PatternId }> = {
  /** a hall's pale stone with its small black squares */
  cabochons: { color: mix(INKS.card, INKS.ochre, 0.1), pattern: PATTERN.tiles },
  boards: { color: mix(TONES.wood, INKS.ochre, 0.3), pattern: PATTERN.planks },
  /** an old office's parquet, waxed dark and gone cold */
  parquet: { color: mix(mix(TONES.wood, INKS.ink, 0.38), INKS.cobalt, 0.08), pattern: PATTERN.planks },
  /** a kitchen's red tiles */
  tomettes: { color: mix(mix(INKS.vermilion, INKS.ochre, 0.5), INKS.paper, 0.3), pattern: PATTERN.tiles },
  cobbles: { color: mix(TONES.stoneGround, INKS.cobalt, 0.08), pattern: PATTERN.cobbles },
  stone: { color: TONES.stone, pattern: PATTERN.flags },
  /** a roof's zinc, its standing seams */
  zinc: { color: mix(TONES.zinc, INKS.ink, 0.12), pattern: PATTERN.seams },
};

const pair = (v: number | [number, number]): [number, number] => (typeof v === 'number' ? [v, v] : v);

/* ------------------------------------------------------------------------------------------ */
/* walls, doors, windows                                                                      */
/* ------------------------------------------------------------------------------------------ */

/** A hole in a wall, in the wall's own frame: along it, and up. */
interface Hole {
  u0: number;
  u1: number;
  y0: number;
  y1: number;
}

/** What is left of the span a..b once the holes' spans are taken out. */
function minus(span: [number, number], holes: Array<[number, number]>): Array<[number, number]> {
  let out: Array<[number, number]> = [span];
  for (const [h0, h1] of holes) {
    out = out.flatMap(([a, b]): Array<[number, number]> => {
      if (h1 <= a || h0 >= b) return [[a, b]];
      const keep: Array<[number, number]> = [];
      if (h0 > a) keep.push([a, h0]);
      if (h1 < b) keep.push([h1, b]);
      return keep;
    });
  }
  return out;
}

/**
 * A wall of a level floor with its openings cut out, band by band: the wainscot, the upper wall,
 * the rail where nothing crosses it. Without openings it is Le Mistral's wall.
 */
function levelWall(P: Press, f: Frame, y0: number, y1: number, holes: Hole[], wainscot: boolean, p: WallPaints, cornice: boolean) {
  const L = f.len;
  const cuts = Array.from(new Set([0, L, ...holes.flatMap((h) => [h.u0, h.u1])]))
    .filter((u) => u >= 0 && u <= L)
    .sort((a, b) => a - b);
  const bands = wainscot
    ? [
        { from: y0, to: y0 + DADO, paint: p.wainscot, w: -0.05 },
        { from: y0 + DADO, to: y1, paint: p.upper, w: -0.06 },
      ]
    : [{ from: y0, to: y1, paint: p.upper, w: -0.06 }];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const s0 = cuts[i];
    const s1 = cuts[i + 1];
    if (s1 - s0 < 0.005) continue;
    const mid = (s0 + s1) / 2;
    const over = holes.filter((h) => h.u0 <= mid && mid <= h.u1);
    for (const band of bands) {
      for (const [a, b] of minus([band.from, band.to], over.map((h): [number, number] => [h.y0, h.y1]))) {
        if (b - a > 0.005) P.box(mid, (a + b) / 2, band.w, s1 - s0, b - a, 0.1, band.paint, { nz: false });
      }
    }
    if (wainscot && !over.some((h) => h.y0 <= y0 + 1.16 && y0 + 1.1 <= h.y1)) P.box(mid, 1.13 + y0, 0, s1 - s0, 0.07, 0.08, p.rail, { nz: false });
  }
  if (cornice) P.sweep(new Vector3(0, y1 - 0.22, 0), new Vector3(L, y1 - 0.22, 0), CORNICE, p.cornice, { caps: true });
}

/**
 * A wall whose foot or head slopes (beside a flight, a partition under one): the wainscot climbs
 * with the steps, and keeps its height until a sloping head comes down to it.
 */
function slopedWall(P: Press, f: Frame, base: [number, number], top: [number, number], wainscot: boolean, p: WallPaints, cornice: boolean) {
  const L = f.len;
  const [b0, b1] = base;
  const [t0, t1] = top;
  const b = (u: number) => b0 + ((b1 - b0) * u) / L;
  const t = (u: number) => t0 + ((t1 - t0) * u) / L;
  const d = (u: number) => Math.min(b(u) + DADO, t(u));
  // where the head crosses a line this far above the foot, if it does
  const crossing = (above: number) => {
    const g0 = t0 - b0 - above;
    const g1 = t1 - b1 - above;
    return g0 * g1 < 0 ? (g0 / (g0 - g1)) * L : null;
  };
  const dado = crossing(DADO);
  const cuts = dado === null ? [0, L] : [0, dado, L];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const u0 = cuts[i];
    const u1 = cuts[i + 1];
    if (!wainscot) {
      P.quadXYZ([u0, b(u0), -0.01, u1, b(u1), -0.01, u1, t(u1), -0.01, u0, t(u0), -0.01], p.upper);
      continue;
    }
    P.quadXYZ([u0, b(u0), 0, u1, b(u1), 0, u1, d(u1), 0, u0, d(u0), 0], p.wainscot);
    if (t(u0) > d(u0) + 0.01 || t(u1) > d(u1) + 0.01) P.quadXYZ([u0, d(u0), -0.01, u1, d(u1), -0.01, u1, t(u1), -0.01, u0, t(u0), -0.01], p.upper);
  }
  if (wainscot) {
    // the rail, where the wall stands clear above it
    const r = crossing(1.2);
    const [ra, rb] = r === null ? (t0 - b0 > 1.2 ? [0, L] : [0, 0]) : t0 - b0 > 1.2 ? [0, r] : [r, L];
    if (rb - ra > 0.05) P.sweep(new Vector3(ra, b(ra) + 1.13, 0), new Vector3(rb, b(rb) + 1.13, 0), RAIL, p.rail, { closed: true });
  }
  if (cornice && t0 === t1) P.sweep(new Vector3(0, t0 - 0.22, 0), new Vector3(L, t0 - 0.22, 0), CORNICE, p.cornice, { caps: true });
}

/** The wall's depth round an opening: the jambs, the head, and a window's sill. */
function reveal(P: Press, h: Hole, paint: Paint, depth: number, sill: boolean) {
  const mid = (h.y0 + h.y1) / 2;
  P.box(h.u0 - 0.02, mid, -depth / 2, 0.04, h.y1 - h.y0, depth, paint);
  P.box(h.u1 + 0.02, mid, -depth / 2, 0.04, h.y1 - h.y0, depth, paint);
  P.box((h.u0 + h.u1) / 2, h.y1 + 0.02, -depth / 2, h.u1 - h.u0 + 0.08, 0.04, depth, paint);
  if (sill) P.box((h.u0 + h.u1) / 2, h.y0 - 0.02, -depth / 2 + 0.03, h.u1 - h.u0 + 0.08, 0.04, depth + 0.06, paint);
}

/** How thick the walls are, for the reveals and for where a leaf hangs. */
const WALL = 0.25;

/** A wall: the room's walls in their finish, a courtyard's in render; a plain hole has no reveal of its own. */
function buildWall(P: Press, w: RoomWall, holes: Hole[], windows: Set<Hole>, plain: Set<Hole>) {
  const f = frameOf(w.a, w.b);
  const [b0, b1] = pair(w.base);
  const [t0, t1] = pair(w.top);
  const z = w.zone;
  const upperTone = toneOf(w.tone, w.finish === 'stone' ? TONES.stone : ROOM_TONES.ochre);
  const p: WallPaints = {
    upper: zoned(upperTone, z, w.finish === 'stone' ? { pattern: PATTERN.courses } : {}),
    wainscot: zoned(toneOf(w.dado, ROOM_TONES.wainscot), z),
    rail: zoned(TONES.wood, z),
    cornice: zoned(mix(upperTone, INKS.paper, 0.3), z),
  };
  const wainscot = w.finish === 'wainscot';
  if (b0 === b1 && t0 === t1) {
    // a level wall without an opening is Le Mistral's own
    if (!holes.length && wainscot && !w.plain) wainscotWall(P, w.a, w.b, b0, t0, p);
    else {
      P.push(f.m);
      levelWall(P, f, b0, t0, holes, wainscot, p, !w.plain);
      P.pop();
    }
  } else {
    P.push(f.m);
    slopedWall(P, f, [b0, b1], [t0, t1], wainscot, p, !w.plain);
    P.pop();
  }
  const revealed = holes.filter((h) => !plain.has(h));
  if (revealed.length) {
    P.push(f.m);
    revealed.forEach((h) => reveal(P, h, p.upper, WALL, windows.has(h)));
    P.pop();
  }
}

/** Brass figures as strokes in a unit box (x across, y up), for a door's number. */
const FIGURES: Record<string, Array<[number, number, number, number]>> = {
  '0': [[0.15, 0.1, 0.15, 0.9], [0.85, 0.1, 0.85, 0.9], [0.15, 0.9, 0.85, 0.9], [0.15, 0.1, 0.85, 0.1]],
  '1': [[0.55, 0, 0.55, 1], [0.55, 1, 0.2, 0.74], [0.25, 0, 0.85, 0]],
  '2': [[0.15, 0.85, 0.5, 1], [0.5, 1, 0.85, 0.8], [0.85, 0.8, 0.15, 0], [0.15, 0, 0.85, 0]],
  '3': [[0.15, 1, 0.85, 1], [0.85, 1, 0.45, 0.58], [0.45, 0.58, 0.85, 0.32], [0.85, 0.32, 0.5, 0], [0.5, 0, 0.15, 0.12]],
  '4': [[0.65, 0, 0.65, 1], [0.65, 1, 0.1, 0.3], [0.1, 0.3, 0.9, 0.3]],
  '5': [[0.85, 1, 0.2, 1], [0.2, 1, 0.15, 0.55], [0.15, 0.55, 0.85, 0.45], [0.85, 0.45, 0.6, 0], [0.6, 0, 0.15, 0.08]],
  '6': [[0.75, 1, 0.2, 0.5], [0.2, 0.5, 0.2, 0.05], [0.2, 0.05, 0.85, 0.05], [0.85, 0.05, 0.85, 0.5], [0.85, 0.5, 0.2, 0.5]],
  '7': [[0.1, 1, 0.9, 1], [0.9, 1, 0.4, 0]],
  '8': [[0.2, 0.55, 0.8, 0.55], [0.15, 0, 0.85, 0], [0.2, 1, 0.8, 1], [0.15, 0, 0.15, 0.55], [0.85, 0, 0.85, 0.55], [0.2, 0.55, 0.2, 1], [0.8, 0.55, 0.8, 1]],
  '9': [[0.25, 0, 0.8, 0.5], [0.8, 0.5, 0.8, 0.95], [0.8, 0.95, 0.15, 0.95], [0.15, 0.95, 0.15, 0.5], [0.15, 0.5, 0.8, 0.5]],
};

/** A number in brass rod on a face at z, its middle at (x, y), `h` high. */
function figures(P: Press, text: string, x: number, y: number, z: number, h: number, paint: Paint) {
  const chars = text.split('').filter((c) => FIGURES[c]);
  const w = h * 0.62;
  const gap = h * 0.22;
  const total = chars.length * w + (chars.length - 1) * gap;
  chars.forEach((c, i) => {
    const x0 = x - total / 2 + i * (w + gap);
    for (const [ax, ay, bx, by] of FIGURES[c]) {
      P.bar(new Vector3(x0 + ax * w, y - h / 2 + ay * h, z), new Vector3(x0 + bx * w, y - h / 2 + by * h, z), h * 0.14, paint);
    }
  });
}

/**
 * A door's leaf built about its hinge (x along the leaf from the hinge, `sign` the way it runs; z
 * out to the room): two raised panels a face, the knob and the keyhole on the free side, and its
 * brass number toward the room.
 */
export function doorLeaf(w: number, h: number, sign: number, wood: Paint, brass: Paint, numeral?: string): Press {
  const P = new Press();
  const t = 0.05;
  const x = (u: number) => sign * u;
  // the panels and their mouldings print their own outlines, so a door reads as a door in the dark
  const panel: Paint = { ...wood, color: mix(wood.color, INKS.ink, 0.22), id: nextId() };
  const moulding: Paint = { ...wood, color: mix(wood.color, INKS.paper, 0.12), id: nextId() };
  P.box(x(w / 2), h / 2, 0, w, h, t, wood);
  for (const face of [1, -1]) {
    const z = face * (t / 2 + 0.006);
    for (const [cy, ph] of [[h * 0.27, h * 0.34], [h * 0.69, h * 0.42]] as Array<[number, number]>) {
      const pw = w - 0.26;
      P.box(x(w / 2), cy, z, pw, ph, 0.012, panel);
      P.box(x(w / 2), cy + ph / 2 + 0.012, z, pw + 0.048, 0.024, 0.018, moulding);
      P.box(x(w / 2), cy - ph / 2 - 0.012, z, pw + 0.048, 0.024, 0.018, moulding);
      P.box(x(w / 2 - pw / 2 - 0.012), cy, z, 0.024, ph, 0.018, moulding);
      P.box(x(w / 2 + pw / 2 + 0.012), cy, z, 0.024, ph, 0.018, moulding);
    }
  }
  // the knob and the keyhole's escutcheon, on the side away from the hinge
  for (const face of [1, -1]) {
    P.ball(x(w - 0.09), 1.02, face * (t / 2 + 0.04), 0.035, 0.035, 0.035, brass, 0);
    P.box(x(w - 0.09), 0.88, face * (t / 2 + 0.004), 0.04, 0.09, 0.008, brass);
  }
  // its number in brass, big enough to read from the top of the stairs
  if (numeral) figures(P, numeral, x(w / 2), 1.6, t / 2 + 0.03, 0.17, brass);
  return P;
}

/** The moulded frame round a doorway, on the room's side. */
function architrave(P: Press, u0: number, u1: number, y0: number, y1: number, paint: Paint) {
  P.box(u0 - 0.05, (y0 + y1 + 0.1) / 2, 0.015, 0.1, y1 - y0 + 0.1, 0.03, paint);
  P.box(u1 + 0.05, (y0 + y1 + 0.1) / 2, 0.015, 0.1, y1 - y0 + 0.1, 0.03, paint);
  P.box((u0 + u1) / 2, y1 + 0.05, 0.015, u1 - u0 + 0.2, 0.1, 0.03, paint);
}

/** A tall window: its casement in two leaves with glazing bars, the panes, and the shutters outside if closed. */
function windowIn(B: Build, P: Press, f: Frame, win: RoomWindow, zone: Zone | undefined) {
  const frame = zoned(mix(INKS.card, INKS.ochre, 0.12), zone);
  const { u0, u1, y0, y1 } = win;
  const w = -WALL * 0.55;
  P.push(f.m);
  // the casement: the outer frame, the meeting stiles, the bars
  P.box((u0 + u1) / 2, y1 - 0.03, w, u1 - u0, 0.06, 0.06, frame);
  P.box((u0 + u1) / 2, y0 + 0.04, w, u1 - u0, 0.08, 0.06, frame);
  P.box(u0 + 0.03, (y0 + y1) / 2, w, 0.06, y1 - y0, 0.06, frame);
  P.box(u1 - 0.03, (y0 + y1) / 2, w, 0.06, y1 - y0, 0.06, frame);
  P.box((u0 + u1) / 2, (y0 + y1) / 2, w, 0.07, y1 - y0, 0.06, frame);
  const rows = Math.max(2, Math.round((y1 - y0) / 0.62));
  for (let k = 1; k < rows; k++) P.box((u0 + u1) / 2, y0 + ((y1 - y0) * k) / rows, w, u1 - u0, 0.035, 0.04, frame);
  P.pop();
  // the panes
  const corner = (u: number, y: number) => {
    const p = new Vector3(u, y, w - 0.01).applyMatrix4(f.m);
    return [p.x, p.y, p.z];
  };
  B.glass.quadXYZ([...corner(u0 + 0.06, y0 + 0.08), ...corner(u1 - 0.06, y0 + 0.08), ...corner(u1 - 0.06, y1 - 0.06), ...corner(u0 + 0.06, y1 - 0.06)], { color: TONES.glass, id: 61 }, 61);
  if (win.shutters === 'closed') {
    // the persiennes outside, shut: dark slats with the street light showing between them
    P.push(f.m);
    const slat = zoned(mix(TONES.shutter, INKS.ink, 0.55), zone, { pattern: PATTERN.ribs });
    const gapLit: Paint = { color: mix(INKS.sunflower, INKS.card, 0.35), glow: 0.85, id: nextId() };
    P.box((u0 + u1) / 2, (y0 + y1) / 2, -WALL - 0.02, u1 - u0 + 0.04, y1 - y0, 0.03, slat, { pz: true });
    for (let y = y0 + 0.16; y < y1 - 0.08; y += 0.14) P.box((u0 + u1) / 2, y, -WALL + 0.0, u1 - u0 - 0.14, 0.012, 0.004, gapLit);
    P.pop();
  }
  if (win.guard) {
    // the garde-corps: a top rail and a bottom rail across the opening outside, square bars
    // between them and a band of rings a hand's width under the top
    P.push(f.m);
    const iron = zoned(TONES.iron, 'out');
    const out = -WALL - 0.05;
    const top = y0 + 1.0;
    P.box((u0 + u1) / 2, top, out, u1 - u0, 0.04, 0.04, iron);
    P.box((u0 + u1) / 2, y0 + 0.08, out, u1 - u0, 0.03, 0.03, iron);
    P.box((u0 + u1) / 2, top - 0.2, out, u1 - u0, 0.015, 0.015, iron);
    const bars = Math.max(3, Math.round((u1 - u0) / 0.11));
    for (let k = 1; k < bars; k++) P.box(u0 + ((u1 - u0) * k) / bars, (y0 + top) / 2, out, 0.014, top - y0, 0.014, iron);
    for (let k = 0; k < bars; k++) P.ball(u0 + ((u1 - u0) * (k + 0.5)) / bars, top - 0.1, out, 0.035, 0.035, 0.008, iron, 0);
    P.pop();
  }
  if (win.shutters === 'open') {
    // the persiennes folded back flat against the façade, a leaf each side of the opening
    P.push(f.m);
    const slat = zoned(TONES.shutter, 'out', { pattern: PATTERN.ribs });
    const edge = zoned(mix(TONES.shutter, INKS.ink, 0.25), 'out');
    const leaf = (u1 - u0) / 2;
    for (const [a, b] of [[u0 - leaf - 0.04, u0 - 0.04], [u1 + 0.04, u1 + leaf + 0.04]]) {
      P.box((a + b) / 2, (y0 + y1) / 2, -WALL - 0.03, b - a, y1 - y0, 0.03, slat);
      P.box((a + b) / 2, y0 + (y1 - y0) * 0.45, -WALL - 0.05, b - a, 0.05, 0.012, edge);
    }
    P.pop();
  }
}

/**
 * A narrow balcony outside a French window (`win.balcony` deep): the stone slab at the floor's
 * level on two consoles, and the quai's own ironwork round its three sides.
 */
function balconyOut(B: Build, f: Frame, win: RoomWindow, floor: number) {
  const out = win.balcony ?? 0;
  if (out <= 0) return;
  const u0 = win.u0 - 0.3;
  const u1 = win.u1 + 0.3;
  const slab = zoned(mix(TONES.stone, INKS.paper, 0.2), 'out');
  const con = zoned(mix(TONES.stone, INKS.ink, 0.06), 'out');
  B.dry.push(f.m);
  B.dry.box((u0 + u1) / 2, floor - 0.06, -WALL - out / 2, u1 - u0, 0.14, out, slab);
  for (const cu of [u0 + 0.18, u1 - 0.18]) B.dry.box(cu, floor - 0.32, -WALL - 0.2, 0.14, 0.34, 0.4, con, { pz: false });
  B.dry.pop();
  const id = nextId();
  B.lace.push(f.m);
  const w = -WALL - out + 0.03;
  B.lace.panel(new Vector3(u1, floor, w), new Vector3(u0, floor, w), 1.0, LACE.balcony, id);
  B.lace.panel(new Vector3(u0 + 0.02, floor, w), new Vector3(u0 + 0.02, floor, -WALL), 1.0, LACE.balcony, id);
  B.lace.panel(new Vector3(u1 - 0.02, floor, -WALL), new Vector3(u1 - 0.02, floor, w), 1.0, LACE.balcony, id);
  B.lace.pop();
}

/**
 * The sun through a window, laid on the floor: each pane's light where the ray from the sky
 * meets the boards (the floor's own finish, lit), the bars between them in shadow.
 */
function sunThrough(B: Build, f: Frame, win: RoomWindow, floor: number, finish: FloorFinish, from: [number, number, number]) {
  const d = new Vector3(-from[0], -from[1], -from[2]).normalize();
  // the room is on +w of the wall's frame: the sun must come in through the glass, and down
  const inward = new Vector3(0, 0, 1).transformDirection(f.m);
  if (d.dot(inward) <= 0.05 || d.y >= -0.05) return;
  // the floor's own boards or tiles, in the sun: their pattern goes on under the light
  const light: Paint = { color: mix(mix(FLOORS[finish].color, INKS.sunflower, 0.35), INKS.card, 0.3), pattern: FLOORS[finish].pattern, glow: 0.45, id: nextId() };
  const onFloor = (u: number, y: number) => {
    const p = new Vector3(u, y, 0).applyMatrix4(f.m);
    return p.addScaledVector(d, (p.y - floor) / -d.y).setY(floor + 0.007);
  };
  const { u0, u1, y0, y1 } = win;
  const rows = Math.max(2, Math.round((y1 - y0) / 0.62));
  const mid = (u0 + u1) / 2;
  for (const [a, b] of [[u0 + 0.07, mid - 0.04], [mid + 0.04, u1 - 0.07]]) {
    for (let k = 0; k < rows; k++) {
      const ya = y0 + 0.09 + ((y1 - y0 - 0.15) * k) / rows + 0.02;
      const yb = y0 + 0.09 + ((y1 - y0 - 0.15) * (k + 1)) / rows - 0.02;
      B.dry.quad(onFloor(a, ya), onFloor(b, ya), onFloor(b, yb), onFloor(a, yb), light);
    }
  }
}

/**
 * The street light through a shut window's slats, laid as bars on the floor of the room behind
 * it: the light comes in a little downward and aslant, one bar a gap.
 */
function slatLight(B: Build, f: Frame, win: RoomWindow, floor: number, reach: number) {
  const bar: Paint = { color: mix(INKS.sunflower, INKS.card, 0.45), glow: 0.5, id: nextId() };
  const down = 0.42;
  const slant = 0.32;
  for (let y = win.y0 + 0.16; y < win.y1 - 0.08; y += 0.14 * 2) {
    const d = (y - floor) / down;
    if (d > reach || d < 0.3) continue;
    const th = 0.05 + d * 0.012;
    const pt = (u: number, dd: number) => new Vector3(u + dd * slant, floor + 0.006, dd).applyMatrix4(f.m);
    const a = pt(win.u0 + 0.08, d);
    const b = pt(win.u1 - 0.08, d);
    const c = pt(win.u1 - 0.08, d + th);
    const e = pt(win.u0 + 0.08, d + th);
    B.dry.quad(a, e, c, b, bar);
  }
}

/* ------------------------------------------------------------------------------------------ */
/* stairs and balustrades                                                                     */
/* ------------------------------------------------------------------------------------------ */

const DIRS: Record<RoomFlight['dir'], XZ> = { 'x+': [1, 0], 'x-': [-1, 0], 'z+': [0, 1], 'z-': [0, -1] };

/** The flight's footprint, from its first riser to its last, and the walking ramp along it. */
export function flightPlan(F: RoomFlight) {
  const [dx, dz] = DIRS[F.dir];
  const run = (F.risers - 1) * F.tread;
  const right: XZ = [-dz, dx];
  const at = (s: number, w: number): XZ => [F.from[0] + dx * s + right[0] * w, F.from[1] + dz * s + right[1] * w];
  const h = F.width / 2;
  return {
    run,
    rise: (F.y1 - F.y0) / F.risers,
    right,
    at,
    shape: [at(0, -h), at(run, -h), at(run, h), at(0, h)] as XZ[],
    // the walking ramp runs half a tread past each end, so it meets the floors level and no cell of
    // the walking grid steps more than a riser and a bit (the forge checks it: `room.py`)
    walk: [at(-F.tread / 2, -h), at(run + F.tread / 2, -h), at(run + F.tread / 2, h), at(-F.tread / 2, h)] as XZ[],
    ramp: { from: at(-F.tread / 2, 0), to: at(run + F.tread / 2, 0), y0: F.y0, y1: F.y1 },
  };
}

/** An iron balustrade along a straight run from a to b (both at the walking surface), with its handrail. */
function balustrade(B: Build, a: Vector3, b: Vector3, zone: Zone | undefined, every = 0.135) {
  const iron = zoned(mix(TONES.iron, INKS.ink, 0.35), zone);
  const rail = zoned(mix(TONES.wood, INKS.ink, 0.2), zone, { wet: 0.25 });
  const len = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.max(1, Math.round(len / every));
  for (let i = 0; i <= n; i++) {
    const p = a.clone().lerp(b, i / n);
    B.dry.bar(p.clone().setY(p.y + 0.04), p.clone().setY(p.y + 0.9), 0.016, iron);
  }
  B.dry.sweep(a.clone().setY(a.y + 0.12), b.clone().setY(b.y + 0.12), [[-0.012, -0.012], [0.012, -0.012], [0.012, 0.012], [-0.012, 0.012]], iron, { closed: true });
  B.dry.sweep(a.clone().setY(a.y + 0.93), b.clone().setY(b.y + 0.93), [[-0.032, -0.03], [0.032, -0.03], [0.036, 0.0], [0.03, 0.03], [-0.03, 0.03], [-0.036, 0.0]], rail, { closed: true });
}

/**
 * A flight of worn wooden steps: the treads and risers, a paler track up the middle where three
 * centuries of feet went, the stringer on the open side with its balustrade and a turned newel at
 * the foot, and the soffit under it.
 */
function buildFlight(B: Build, F: RoomFlight) {
  const plan = flightPlan(F);
  const { run, rise, at } = plan;
  const [dx, dz] = DIRS[F.dir];
  const h = F.width / 2;
  const tread = zoned(mix(TONES.wood, INKS.ochre, 0.22), 'room', { pattern: PATTERN.planks });
  const worn = zoned(mix(mix(TONES.wood, INKS.ochre, 0.22), INKS.paper, 0.28), 'room', { pattern: PATTERN.planks });
  const riser = zoned(mix(TONES.wood, INKS.ink, 0.25), 'room');
  const string = zoned(mix(TONES.wood, INKS.ink, 0.3), 'room');
  const soffit = zoned(mix(ROOM_TONES.ochre, INKS.ink, 0.08), 'room');
  const P = B.dry;
  const pt = (s: number, w: number, y: number) => {
    const [x, z] = at(s, w);
    return new Vector3(x, y, z);
  };
  // each step a block from its nosing back to the next riser
  for (let i = 0; i < F.risers - 1; i++) {
    const s0 = i * F.tread - 0.03;
    const s1 = (i + 1) * F.tread;
    const y1 = F.y0 + (i + 1) * rise;
    const [cx, cz] = at((s0 + s1) / 2, 0);
    const sx = Math.abs(dx) * (s1 - s0) + Math.abs(dz) * F.width;
    const sz = Math.abs(dz) * (s1 - s0) + Math.abs(dx) * F.width;
    P.box(cx, y1 - 0.025, cz, sx, 0.05, sz, tread, { ny: false });
    // the riser under the nosing
    const [rx, rz] = at(i * F.tread + 0.01, 0);
    P.box(rx, y1 - rise / 2 - 0.025, rz, Math.abs(dx) * 0.02 + Math.abs(dz) * F.width, rise - 0.05, Math.abs(dz) * 0.02 + Math.abs(dx) * F.width, riser, { py: false, ny: false });
    // the worn track, a little nearer the wall than the rail (across, then up the flight: it faces up)
    const off = (F.rail === 'left' ? 1 : F.rail === 'right' ? -1 : 0) * h * 0.1;
    P.quad(pt(s0 + 0.05, off - h * 0.32, y1 + 0.003), pt(s0 + 0.05, off + h * 0.32, y1 + 0.003), pt(s1 - 0.04, off + h * 0.32, y1 + 0.003), pt(s1 - 0.04, off - h * 0.32, y1 + 0.003), worn);
  }
  // the last riser, up to the landing
  {
    const [rx, rz] = at((F.risers - 1) * F.tread + 0.01, 0);
    P.box(rx, F.y1 - rise / 2 - 0.025, rz, Math.abs(dx) * 0.02 + Math.abs(dz) * F.width, rise - 0.05, Math.abs(dz) * 0.02 + Math.abs(dx) * F.width, riser, { py: false, ny: false });
  }
  // the soffit: a sloped ceiling under the steps, seen from below
  P.quad(pt(0, -h, F.y0 - 0.12), pt(run, -h, F.y1 - 0.3), pt(run, h, F.y1 - 0.3), pt(0, h, F.y0 - 0.12), soffit);
  // the stringers and the balustrade on the open side(s)
  const sides = F.rail === 'both' ? [-1, 1] : F.rail === 'right' ? [1] : F.rail === 'left' ? [-1] : [];
  for (const side of sides) {
    const w = side * (h + 0.04);
    P.sweep(pt(-0.05, w, F.y0 - 0.1), pt(run + 0.02, w, F.y1 - 0.1), [[-0.04, -0.2], [0.04, -0.2], [0.04, 0.16], [-0.04, 0.16]], string, { closed: true, caps: true });
    // the newel at the foot, turned, a brass knob
    const [nx, nz] = at(0.1, w);
    P.lathe(nx, F.y0, nz, [[0.07, 0], [0.07, 0.12], [0.05, 0.16], [0.045, 0.8], [0.06, 0.86], [0.06, 0.96], [0, 0.98]], 8, string);
    P.ball(nx, F.y0 + 1.02, nz, 0.045, 0.045, 0.045, zoned(TONES.brass, 'room', { wet: 0.7 }), 0);
    balustrade(B, pt(0.25, w, F.y0 + rise * 1.4 + 0.02), pt(run, w, F.y1 + 0.02), 'room', F.tread / 2);
    // the walker keeps off the balustrade
    const b0 = at(0, w - side * 0.08);
    const b1 = at(run + F.tread / 2, w - side * 0.08);
    const b2 = at(run + F.tread / 2, w + side * 0.08);
    const b3 = at(0, w + side * 0.08);
    B.blocks.push([b0, b1, b2, b3]);
  }
}

/* ------------------------------------------------------------------------------------------ */
/* lamps and switches                                                                         */
/* ------------------------------------------------------------------------------------------ */

function lampOf(B: Build, L: RoomLight, floor: number): { lit: Press; dark: Press } {
  const lit = new Press();
  const dark = new Press();
  const at = new Vector3(L.at[0], L.at[1], L.at[2]);
  // Le Mistral's globe glass, and the same glass gone out
  const glassLit: Paint = { color: mix(INKS.card, INKS.sunflower, 0.35), glow: 1, id: nextId(), indoor: true };
  const glassDark: Paint = { color: mix(INKS.card, INKS.cobalt, 0.25), id: glassLit.id, indoor: true };
  const brass = zoned(TONES.brass, 'room', { wet: 0.6 });
  const cord = zoned(INKS.ink, 'room');
  if (L.kind === 'globe') {
    // Le Mistral's globe, smaller for a hall
    globeLamp(B, at, L.ceiling ?? at.y + 0.6, { glass: glassLit, cord, brass }, { power: L.power, range: L.range, floor }, lit, 0.17);
    dark.ball(at.x, at.y, at.z, 0.17, 0.17, 0.17, glassDark, 1, { smooth: true });
    return { lit, dark };
  }
  const [fx, fz] = L.facing ?? [0, 1];
  const rot = Math.atan2(fx, fz);
  if (L.kind === 'desk') {
    // a desk lamp: its round foot on the desk behind, the arm up and over, a green shade tipped
    // down at the papers, the bulb's glow in its mouth
    const shade = zoned(mix(INKS.green, INKS.ink, 0.3), 'room', { wet: 0.5 });
    B.dry.at(at.x, at.y, at.z, rot, () => {
      B.dry.cylinder(0, -0.42, -0.24, 0.085, 0.095, 0.025, 14, brass, { flat: true, caps: true });
      B.dry.bar(new Vector3(0, -0.4, -0.24), new Vector3(0, 0.06, -0.18), 0.012, brass);
      B.dry.bar(new Vector3(0, 0.06, -0.18), new Vector3(0, 0.07, -0.03), 0.012, brass);
      B.dry.lathe(0, -0.02, 0, [[0.12, 0], [0.1, 0.05], [0.05, 0.11], [0.015, 0.13], [0, 0.13]], 14, shade);
    });
    for (const [P, g] of [[lit, glassLit], [dark, glassDark]] as Array<[Press, Paint]>) {
      P.at(at.x, at.y, at.z, rot, () => P.ball(0, 0.0, 0, 0.045, 0.03, 0.045, g, 1, { smooth: true }));
    }
    B.lamps.push({ pos: new Vector3(at.x, at.y - floor, at.z), color: rgb(mix(INKS.sunflower, INKS.card, 0.15)), power: L.power, range: L.range, glint: false, indoor: true });
    return { lit, dark };
  }
  if (L.kind === 'sconce') {
    // a brass arm off the wall, a tulip of glass on it
    B.dry.at(at.x, at.y, at.z, rot, () => {
      B.dry.box(0, -0.22, -0.26, 0.09, 0.14, 0.02, brass);
      B.dry.bar(new Vector3(0, -0.2, -0.26), new Vector3(0, -0.12, -0.02), 0.016, brass);
    });
    for (const [P, g] of [[lit, glassLit], [dark, glassDark]] as Array<[Press, Paint]>) {
      P.at(at.x, at.y, at.z, rot, () => P.lathe(0, -0.12, 0, [[0.03, 0], [0.09, 0.07], [0.11, 0.14], [0.1, 0.16], [0, 0.11]], 10, g));
    }
  } else {
    // a round lamp flat on the wall, its glass a dome in a brass ring
    B.dry.at(at.x, at.y, at.z, rot, () => {
      B.dry.cylinder(0, -0.13, -0.235, 0.15, 0.15, 0.03, 12, brass, { flat: true });
    });
    for (const [P, g] of [[lit, glassLit], [dark, glassDark]] as Array<[Press, Paint]>) {
      P.at(at.x, at.y, at.z, rot, () => P.ball(0, 0, -0.2, 0.12, 0.12, 0.07, g, 1, { smooth: true }));
    }
  }
  B.lamps.push({ pos: new Vector3(at.x, at.y - floor, at.z), color: rgb(mix(INKS.sunflower, INKS.card, 0.25)), power: L.power, range: L.range, glint: false, indoor: true });
  return { lit, dark };
}

/** The minuterie's push-button: a round plate and its orange glow, lit day and night. */
function switchAt(B: Build, s: RoomSwitch) {
  const rot = Math.atan2(s.facing[0], s.facing[1]);
  const plate = zoned(mix(INKS.card, INKS.ochre, 0.18), 'room');
  const glow: Paint = { color: mix(INKS.vermilion, INKS.sunflower, 0.55), glow: 1, id: nextId(), indoor: true };
  B.dry.at(s.at[0], s.at[1], s.at[2], rot, () => {
    B.dry.box(0, 0, 0.006, 0.085, 0.12, 0.012, plate);
    B.dry.cylinder(0, 0, 0.0, 0.022, 0.022, 0.03, 10, glow);
  });
}

/* ------------------------------------------------------------------------------------------ */
/* things                                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** A wall card printed into the sign atlas, facing (sin rot, cos rot). */
function card(B: Build, key: string, at: XYZ, rot: number, w: number, h: number, zone: Zone | undefined, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, density = 420) {
  const n = new Vector3(Math.sin(rot), 0, Math.cos(rot));
  B.signs.push({ key, center: new Vector3(at[0], at[1], at[2]).addScaledVector(n, 0.012), normal: n, width: w, height: h, density, draw, indoor: (zone ?? 'room') === 'room' });
}

/** Lay one thing into the build (a room's, or a detail's in Le Mistral: `details.ts`). */
export function buildThing(B: Build, t: RoomThing, i: number) {
  thing(B, t, i);
}

/** What a cup holds, by the order in `text` («un café crème», «un noisette», «un thé», «un chocolat chaud»). */
function drinkOf(order: string) {
  const o = order.toLowerCase();
  if (/chocolat/.test(o)) return { cup: 'large' as const, top: mix(mix(INKS.ochre, INKS.ink, 0.62), INKS.vermilion, 0.08), tag: false };
  if (/th[ée]|infusion|tisane/.test(o)) return { cup: 'tea' as const, top: mix(mix(INKS.ochre, INKS.vermilion, 0.4), INKS.ink, 0.42), tag: true };
  if (/noisette|express|espresso|^(un )?(petit )?café( serré)?$/.test(o.trim())) return { cup: 'small' as const, top: /noisette/.test(o) ? mix(mix(INKS.ochre, INKS.ink, 0.45), INKS.card, 0.2) : mix(INKS.ochre, INKS.ink, 0.6), tag: false };
  return { cup: 'wide' as const, top: mix(mix(INKS.ochre, INKS.ink, 0.3), INKS.card, 0.42), tag: false };
}

/** A sheet or card on a wall, a red drawing pin through its top, `from` below its edge (`at` the wall's face at its centre). */
function pinUp(B: Build, x: number, y: number, zz: number, rot: number, w: number, h: number, z: Zone | undefined, stock: Hex, from = 0.014) {
  const D = B.dry;
  const paper = zoned(stock, z);
  const pin = zoned(INKS.vermilion, z, { wet: 0.7 });
  const steel = zoned(mix(INKS.ink, INKS.paper, 0.45), z, { wet: 0.8 });
  D.at(x, y, zz, rot, () => {
    D.box(0, 0, 0.005, w, h, 0.002, paper);
    D.cylinder(0, h / 2 - from, 0.006, 0.0015, 0.0015, 0.008, 4, steel, { flat: true });
    D.ball(0, h / 2 - from, 0.02, 0.011, 0.011, 0.008, pin, 1);
  });
}

/**
 * The layout of Odile's wall of Polaroids (`polaroidwall`, `size` [width, height]): a photo every
 * 0.2 m across and 0.24 m down, an odd number each way, centred on the wall's `at`; the gap three
 * photos wide, from the row over the centre down to the bottom row. `photos` are the photos round
 * the gap, each at its centre's offset [u across, v up] from `at` (before the hands' small shifts).
 */
export function polaroidWall(size: [number, number]) {
  const [W, H] = size;
  const cols = Math.max(1, Math.floor(W / 0.2)) | 1;
  const rows = Math.max(1, Math.floor(H / 0.24)) | 1;
  const c0 = (cols - 1) / 2;
  const r0 = (rows - 1) / 2;
  const inGap = (c: number, r: number) => Math.abs(c - c0) <= 1 && r >= r0 - 1;
  const photos: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!inGap(c, r)) photos.push([(c - c0) * 0.2, (r0 - r) * 0.24 + 0.03]);
  return { cols, rows, inGap, photos, centre: [0, 0.03] as [number, number] };
}

function thing(B: Build, t: RoomThing, i: number) {
  const D = B.dry;
  const z = t.zone;
  const rot = t.rot ?? 0;
  const [x, y, zz] = t.at;
  const key = `room:${t.kind}:${i}`;
  switch (t.kind) {
    case 'letterboxes': {
      // a cabinet of small wooden boxes, a card in each slot's frame
      const labels = t.text ?? [];
      const cols = 3;
      const rows = Math.ceil(Math.max(1, labels.length) / cols);
      const bw = 0.32;
      const bh = 0.24;
      const wood = zoned(toneOf(t.tone, ROOM_TONES.brown), z);
      const slot = zoned(mix(toneOf(t.tone, ROOM_TONES.brown), INKS.ink, 0.45), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0, 0.1, cols * bw + 0.06, rows * bh + 0.06, 0.2, wood, { nz: false });
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const cx = (c - (cols - 1) / 2) * bw;
            const cy = ((rows - 1) / 2 - r) * bh;
            D.box(cx, cy + 0.06, 0.205, bw - 0.08, 0.016, 0.01, slot);
            D.box(cx, cy - 0.01, 0.204, bw - 0.03, 0.006, 0.008, slot);
          }
        }
      });
      labels.forEach((text, k) => {
        if (!text) return;
        const c = k % cols;
        const r = Math.floor(k / cols);
        const n = new Vector3(Math.sin(rot), 0, Math.cos(rot));
        const side = new Vector3(Math.cos(rot), 0, -Math.sin(rot));
        const p = new Vector3(x, y + ((rows - 1) / 2 - r) * bh - 0.05, zz).addScaledVector(side, (c - (cols - 1) / 2) * bw).addScaledVector(n, 0.21);
        card(B, `${key}:${k}`, [p.x, p.y, p.z], rot, bw - 0.06, 0.06, z, labelArt(text), 900);
      });
      B.blocks.push(footprint(x, zz, rot, cols * bw + 0.1, 0.3));
      return;
    }
    case 'mat': {
      const mat = zoned(mix(INKS.ochre, INKS.ink, 0.42), z, { pattern: PATTERN.ribs });
      D.at(x, y, zz, rot, () => D.box(0, 0.01, 0, 0.78, 0.02, 0.48, mat, { ny: false }));
      return;
    }
    case 'radiator': {
      // cast iron in columns, painted with the walls, on its feet
      const iron = zoned(mix(toneOf(t.tone, ROOM_TONES.ochre), INKS.ink, 0.18), z);
      D.at(x, y, zz, rot, () => {
        for (let k = 0; k < 9; k++) D.box(-0.36 + k * 0.09, 0.47, 0.1, 0.06, 0.62, 0.16, iron);
        D.box(0, 0.16, 0.1, 0.8, 0.04, 0.12, iron);
        D.box(0, 0.79, 0.1, 0.8, 0.04, 0.12, iron);
      });
      B.blocks.push(footprint(x, zz, rot, 0.9, 0.3));
      return;
    }
    case 'coat': {
      // a hook, and a woman's coat hanging from it by its loop, flat against the wall: the collar,
      // the shoulders falling away from the hook, the sleeves at its sides, buttoned (a coat, never
      // a figure: it hangs from a point, wider at the hem than at the shoulders)
      const tone = toneOf(t.tone, ROOM_TONES.coat);
      const coat = zoned(tone, z);
      const fold = zoned(mix(tone, INKS.ink, 0.3), z);
      const lining = zoned(mix(tone, INKS.ink, 0.6), z);
      const brass = zoned(TONES.brass, z, { wet: 0.6 });
      const body: XZ[] = [[0.04, -0.03], [0.1, -0.06], [0.21, -0.14], [0.25, -0.2], [0.3, -1.0], [-0.3, -1.0], [-0.25, -0.2], [-0.21, -0.14], [-0.1, -0.06], [-0.04, -0.03]];
      const sleeve: XZ[] = [[0.2, -0.17], [0.255, -0.21], [0.285, -0.74], [0.215, -0.76]];
      // drawn from the front: u across, v up (the prism's depth is out from the wall)
      const flat = (pts: XZ[], mirror = 1): XZ[] => pts.map(([u, v]) => [u * mirror, -v]);
      D.at(x, y, zz, rot, () => {
        D.bar(new Vector3(0, 0.02, 0.0), new Vector3(0, 0.0, 0.08), 0.018, brass);
        D.push(new Matrix4().makeRotationX(Math.PI / 2));
        D.prism(flat(body), 0.03, 0.15, coat);
        D.prism(flat(sleeve), 0.15, 0.175, fold);
        D.prism(flat(sleeve, -1), 0.15, 0.175, fold);
        D.pop();
        // the lapels' V, the opening down to the hem, the buttons, the pockets
        D.bar(new Vector3(-0.08, -0.07, 0.155), new Vector3(0.02, -0.32, 0.155), 0.022, lining);
        D.bar(new Vector3(0.09, -0.07, 0.155), new Vector3(0.02, -0.32, 0.155), 0.022, lining);
        D.box(0.025, -0.66, 0.152, 0.01, 0.68, 0.006, lining);
        for (const v of [-0.38, -0.52, -0.66]) D.ball(0.0, v, 0.158, 0.017, 0.017, 0.012, brass, 0);
        for (const u of [-0.15, 0.17]) D.box(u, -0.64, 0.153, 0.12, 0.014, 0.006, lining);
        for (const u of [-0.25, 0.25]) D.box(u, -0.745, 0.163, 0.07, 0.03, 0.03, lining);
      });
      return;
    }
    case 'clock': {
      const rim = zoned(mix(INKS.card, INKS.ink, 0.12), z);
      // the rim lies out from the wall, the dial printed on its face
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeRotationX(Math.PI / 2));
        D.cylinder(0, 0, 0, 0.16, 0.16, 0.045, 16, rim, { flat: true, caps: true });
        D.pop();
      });
      const r0 = new Vector3(Math.sin(rot), 0, Math.cos(rot));
      card(B, key, [x + r0.x * 0.04, y, zz + r0.z * 0.04], rot, 0.28, 0.28, z, clockFaceArt(t.text?.[0] ?? '3:40'), 900);
      return;
    }
    case 'calendar': {
      card(B, key, [x, y, zz], rot, 0.34, 0.5, z, calendarArt(t.text ?? ['AVRIL 2023']), 700);
      const nail = zoned(INKS.ink, z);
      D.at(x, y, zz, rot, () => D.box(0, 0.27, 0.015, 0.012, 0.012, 0.03, nail));
      return;
    }
    case 'table': {
      // a kitchen table under its oilcloth, the check faded
      const wood = zoned(mix(TONES.wood, INKS.paper, 0.15), z);
      const cloth = zoned(toneOf(t.tone, ROOM_TONES.oilcloth), z, { pattern: PATTERN.tiles });
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.745, 0, 0.92, 0.03, 0.66, cloth);
        D.box(0, 0.7, 0, 0.84, 0.07, 0.58, wood, { py: false });
        for (const [lx, lz] of [[-0.38, -0.25], [0.38, -0.25], [-0.38, 0.25], [0.38, 0.25]] as Array<[number, number]>) D.box(lx, 0.33, lz, 0.05, 0.67, 0.05, wood, { ny: false });
      });
      return;
    }
    case 'chair': {
      // a kitchen chair, straight and plain, pulled out a little
      const wood = zoned(toneOf(t.tone, mix(TONES.wood, INKS.paper, 0.1)), z);
      D.at(x, y, zz, rot, () => {
        for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]] as Array<[number, number]>) D.box(lx, 0.22, lz, 0.035, 0.44, 0.035, wood, { ny: false });
        D.box(0, 0.455, 0, 0.42, 0.03, 0.4, wood);
        for (const lx of [-0.18, 0.18]) D.box(lx, 0.7, -0.185, 0.035, 0.5, 0.035, wood, { ny: false });
        D.box(0, 0.88, -0.185, 0.42, 0.09, 0.025, wood);
        D.box(0, 0.68, -0.185, 0.36, 0.04, 0.02, wood);
      });
      return;
    }
    case 'slippers': {
      // felt slippers side by side, toes out
      const felt = zoned(toneOf(t.tone, mix(TONES.oxblood, INKS.paper, 0.2)), z);
      D.at(x, y, zz, rot, () => {
        for (const sx of [-0.07, 0.07]) {
          D.box(sx, 0.025, 0, 0.09, 0.05, 0.25, felt, { ny: false });
          D.box(sx, 0.06, 0.06, 0.08, 0.04, 0.11, felt, { ny: false });
        }
      });
      return;
    }
    case 'camera': {
      // an old instant camera: the cream body, the black bellows box, the lens
      const body = zoned(mix(INKS.card, INKS.ochre, 0.1), z);
      const black = zoned(mix(INKS.ink, INKS.cobalt, 0.1), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.05, 0, 0.15, 0.1, 0.11, body, { ny: false });
        D.box(0, 0.11, -0.01, 0.15, 0.03, 0.09, black, { ny: false });
        D.cylinder(0.03, 0.05, 0.055, 0.025, 0.025, 0.02, 10, black, { flat: true });
      });
      return;
    }
    case 'cup': {
      // a café crème cup on its saucer, a dried brown ring inside
      const porcelain = zoned(INKS.card, z, { wet: 0.4 });
      const ring = zoned(mix(INKS.ochre, INKS.ink, 0.35), z);
      D.lathe(x, y, zz, [[0.075, 0], [0.08, 0.008], [0.06, 0.011], [0, 0.012]], 14, porcelain);
      D.lathe(x, y + 0.012, zz, [[0.026, 0], [0.04, 0.012], [0.047, 0.05], [0.049, 0.068], [0.044, 0.068], [0, 0.064]], 14, porcelain);
      D.lathe(x, y + 0.03, zz, [[0.042, 0], [0.04, 0.004], [0, 0.004]], 14, ring);
      return;
    }
    case 'stove': {
      // an enamelled gas cooker: the hob, its burners, the oven door, the knobs
      const enamel = zoned(mix(INKS.card, INKS.cobalt, 0.06), z, { wet: 0.3 });
      const black = zoned(mix(INKS.ink, INKS.cobalt, 0.12), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.43, 0, 0.6, 0.86, 0.58, enamel, { ny: false });
        for (const [bx, bz] of [[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.13], [0.14, 0.13]] as Array<[number, number]>) D.cylinder(bx, 0.86, bz, 0.07, 0.07, 0.02, 8, black, { flat: true });
        D.box(0, 0.42, 0.295, 0.46, 0.4, 0.012, black);
        for (let k = 0; k < 4; k++) D.cylinder(-0.18 + k * 0.12, 0.74, 0.3, 0.018, 0.018, 0.03, 6, black, { flat: true });
      });
      B.blocks.push(footprint(x, zz, rot, 0.65, 0.62));
      return;
    }
    case 'patch': {
      // a patch of paint a whiter white than the wall round it
      const [w, h] = t.size ?? [0.9, 0.7];
      const white = zoned(mix(INKS.card, 0xffffff, 0.35), z);
      D.at(x, y, zz, rot, () => D.quadXYZ([-w / 2, -h / 2, 0.004, w / 2, -h / 2, 0.004, w / 2, h / 2, 0.004, -w / 2, h / 2, 0.004], white));
      return;
    }
    case 'doorway': {
      // the open way into the next room, dark: its frame, and the dark beyond it
      const [w, h] = t.size ?? [0.86, 2.1];
      const frame = zoned(mix(INKS.card, INKS.ochre, 0.14), z);
      const dark = zoned(mix(INKS.ink, INKS.cobalt, 0.25), z);
      D.at(x, y, zz, rot, () => {
        D.quadXYZ([-w / 2, 0, -0.2, w / 2, 0, -0.2, w / 2, h, -0.2, -w / 2, h, -0.2], dark);
        architrave(D, -w / 2, w / 2, 0, h, frame);
      });
      return;
    }
    case 'bed': {
      // a single divan against the wall: the frame on short legs, the mattress, the pillow at the
      // head (the back), a grey wool blanket over the rest and hanging over the sides and the foot
      const [w, d] = t.size ?? [0.9, 1.95];
      const frame = zoned(mix(TONES.wood, INKS.ink, 0.25), z);
      const sheet = zoned(mix(INKS.card, INKS.paper, 0.5), z);
      const wool = zoned(toneOf(t.tone, ROOM_TONES.blanket), z, { pattern: PATTERN.ribs });
      D.at(x, y, zz, rot, () => {
        for (const [lx, lz] of [[-w / 2 + 0.05, -d / 2 + 0.05], [w / 2 - 0.05, -d / 2 + 0.05], [-w / 2 + 0.05, d / 2 - 0.05], [w / 2 - 0.05, d / 2 - 0.05]] as Array<[number, number]>) D.box(lx, 0.07, lz, 0.05, 0.14, 0.05, frame, { ny: false });
        D.box(0, 0.2, 0, w, 0.12, d, frame);
        D.box(0, 0.33, 0, w - 0.04, 0.14, d - 0.04, sheet);
        D.box(0, 0.445, -d / 2 + 0.24, w - 0.22, 0.09, 0.36, sheet);
        D.box(0, 0.415, 0.2, w + 0.04, 0.03, d - 0.62, wool);
        for (const sx of [-1, 1]) D.box(sx * (w / 2 + 0.01), 0.32, 0.2, 0.02, 0.2, d - 0.62, wool);
        D.box(0, 0.32, d / 2 + 0.01, w + 0.04, 0.2, 0.02, wool);
        // the sheet turned down over the blanket's edge, and a plain headboard
        D.box(0, 0.437, -d / 2 + 0.53, w + 0.03, 0.025, 0.14, sheet);
        D.box(0, 0.46, -d / 2 - 0.015, w, 0.64, 0.03, frame);
      });
      B.blocks.push(centred(x, zz, rot, w + 0.06, d + 0.04));
      return;
    }
    case 'phone': {
      // a phone lying on a fold of the blanket, its screen lit and turned a little toward you, and
      // on it what it says (the return ticket): body and screen tilt together
      const lean = 0.3;
      const black = zoned(mix(INKS.ink, INKS.cobalt, 0.1), z, { wet: 0.5 });
      const glow: Paint = { color: mix(INKS.card, INKS.cobalt, 0.1), glow: 1, id: nextId() };
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeRotationX(lean));
        D.box(0, 0.0, 0, 0.078, 0.009, 0.16, black);
        D.quadXYZ([-0.034, 0.0052, 0.072, 0.034, 0.0052, 0.072, 0.034, 0.0052, -0.072, -0.034, 0.0052, -0.072], glow);
        D.pop();
      });
      const n = new Vector3(Math.sin(rot) * Math.sin(lean), Math.cos(lean), Math.cos(rot) * Math.sin(lean));
      const c = new Vector3(x, y, zz).addScaledVector(n, 0.0055);
      B.signs.push({ key, center: c, normal: n, width: 0.064, height: 0.138, density: 2400, draw: phoneArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'keys': {
      // Odile's key ring lying flat: the old brass key, its ring, and the small enamel cicada,
      // green and gold, face up (a little larger than life, so a phone shows it)
      const brass = zoned(TONES.brass, z, { wet: 0.6 });
      const enamel = zoned(mix(INKS.green, INKS.sunflower, 0.14), z, { wet: 0.5 });
      const gold = zoned(mix(INKS.sunflower, INKS.ochre, 0.4), z, { wet: 0.6 });
      const k = 1.35;
      D.at(x, y, zz, rot, () => {
        for (let i = 0; i < 12; i++) {
          const a0 = (i / 12) * Math.PI * 2;
          const a1 = ((i + 1) / 12) * Math.PI * 2;
          D.bar(new Vector3(Math.cos(a0) * 0.022 * k, 0.004, Math.sin(a0) * 0.022 * k), new Vector3(Math.cos(a1) * 0.022 * k, 0.004, Math.sin(a1) * 0.022 * k), 0.0035 * k, brass);
        }
        D.cylinder(0.042 * k, 0.001, 0, 0.013 * k, 0.013 * k, 0.005, 10, brass, { flat: true, caps: true });
        D.box(0.09 * k, 0.003, 0, 0.075 * k, 0.005, 0.008 * k, brass);
        D.box(0.122 * k, 0.003, 0.009 * k, 0.014 * k, 0.005, 0.016 * k, brass);
        D.ball(-0.042 * k, 0.007, 0, 0.012 * k, 0.007 * k, 0.021 * k, enamel, 0);
        D.ball(-0.042 * k, 0.01, -0.013 * k, 0.009 * k, 0.006 * k, 0.007 * k, gold, 0);
      });
      return;
    }
    case 'suitcase': {
      // a hard-shell cabin suitcase standing on its wheels, its handle down, two ribs down the shell
      const tone = toneOf(t.tone, ROOM_TONES.navy);
      const shell = zoned(tone, z, { wet: 0.35 });
      const rib = zoned(mix(tone, INKS.ink, 0.3), z);
      const black = zoned(mix(INKS.ink, INKS.cobalt, 0.1), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.33, 0, 0.4, 0.56, 0.24, shell);
        for (const lx of [-0.11, 0.11]) D.box(lx, 0.33, 0.123, 0.06, 0.5, 0.01, rib);
        D.box(0, 0.62, -0.085, 0.17, 0.025, 0.035, black);
        for (const lx of [-0.16, 0.16]) D.box(lx, 0.025, -0.09, 0.03, 0.05, 0.05, black, { ny: false });
      });
      B.blocks.push(centred(x, zz, rot, 0.44, 0.28));
      return;
    }
    case 'kitchenette': {
      // a studio's kitchen against a wall: a cupboard under its worktop, the sink and its tap, two
      // hot plates, a shelf above (its back on the wall, its front to the room)
      const w = t.size?.[0] ?? 1.2;
      const d = 0.58;
      const front = zoned(mix(INKS.card, INKS.paper, 0.4), z);
      const seam = zoned(mix(INKS.card, INKS.ink, 0.35), z);
      const top = zoned(mix(TONES.wood, INKS.paper, 0.2), z);
      const steel = zoned(mix(INKS.paper, INKS.ink, 0.3), z, { wet: 0.8 });
      const basin = zoned(mix(INKS.paper, INKS.ink, 0.55), z, { wet: 0.8 });
      const black = zoned(mix(INKS.ink, INKS.cobalt, 0.12), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.43, d / 2, w, 0.86, d, front, { ny: false });
        D.box(0, 0.88, d / 2 + 0.01, w + 0.02, 0.04, d + 0.03, top);
        D.box(0, 0.43, d + 0.003, 0.008, 0.78, 0.004, seam);
        for (const u of [-0.06, 0.06]) D.box(u, 0.72, d + 0.012, 0.016, 0.07, 0.016, black);
        // the sink, a little left; its tap from the wall
        D.box(-w / 4, 0.902, d / 2, 0.42, 0.006, 0.36, steel);
        D.box(-w / 4, 0.906, d / 2, 0.34, 0.004, 0.28, basin);
        D.bar(new Vector3(-w / 4, 0.9, 0.07), new Vector3(-w / 4, 1.12, 0.07), 0.012, steel);
        D.bar(new Vector3(-w / 4, 1.12, 0.07), new Vector3(-w / 4, 1.1, 0.22), 0.011, steel);
        // two hot plates, a little right
        for (const u of [w / 4 - 0.11, w / 4 + 0.12]) D.cylinder(u, 0.9, d / 2, 0.085, 0.085, 0.012, 12, black, { flat: true, caps: true });
        // the shelf
        D.box(0, 1.55, 0.12, w, 0.025, 0.24, top);
      });
      B.blocks.push(footprint(x, zz, rot, w + 0.04, d + 0.04));
      return;
    }
    case 'longtable': {
      // a notary's table, long and waxed: the top with its sheen, the apron under it, four turned
      // legs (`at` is its middle; `size` its length and its width)
      const [w, d] = t.size ?? [2.2, 1.05];
      const tone = toneOf(t.tone, ROOM_TONES.walnut);
      const top = zoned(tone, z, { wet: 0.55 });
      const wood = zoned(mix(tone, INKS.ink, 0.12), z, { wet: 0.25 });
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.74, 0, w, 0.04, d, top);
        D.box(0, 0.67, 0, w - 0.16, 0.1, d - 0.16, wood, { py: false });
        for (const [lx, lz] of [[-w / 2 + 0.11, -d / 2 + 0.11], [w / 2 - 0.11, -d / 2 + 0.11], [-w / 2 + 0.11, d / 2 - 0.11], [w / 2 - 0.11, d / 2 - 0.11]] as Array<[number, number]>) {
          D.lathe(lx, 0, lz, [[0.032, 0], [0.026, 0.08], [0.042, 0.16], [0.028, 0.3], [0.026, 0.56], [0.04, 0.6], [0.04, 0.62], [0, 0.62]], 8, wood);
        }
      });
      B.blocks.push(centred(x, zz, rot, w + 0.08, d + 0.08));
      return;
    }
    case 'armchair': {
      // an office armchair: a wooden frame, the seat and the back in buttoned leather, open arms
      const wood = zoned(toneOf(undefined, ROOM_TONES.walnut), z, { wet: 0.25 });
      const hide = zoned(toneOf(t.tone, ROOM_TONES.leather), z, { wet: 0.2 });
      const seam = zoned(mix(toneOf(t.tone, ROOM_TONES.leather), INKS.ink, 0.35), z);
      D.at(x, y, zz, rot, () => {
        for (const [lx, lz] of [[-0.23, -0.2], [0.23, -0.2], [-0.23, 0.2], [0.23, 0.2]] as Array<[number, number]>) D.box(lx, 0.2, lz, 0.045, 0.4, 0.045, wood, { ny: false });
        D.box(0, 0.42, 0, 0.52, 0.06, 0.48, wood);
        D.box(0, 0.48, 0.01, 0.48, 0.07, 0.44, hide);
        // the back, leaning a little, with its row of buttons
        D.push(new Matrix4().makeTranslation(0, 0.5, -0.22).multiply(new Matrix4().makeRotationX(-0.12)));
        D.box(0, 0.27, 0, 0.5, 0.52, 0.05, wood);
        D.box(0, 0.27, 0.035, 0.44, 0.44, 0.04, hide);
        for (const bx of [-0.12, 0, 0.12]) D.ball(bx, 0.3, 0.057, 0.012, 0.012, 0.006, seam, 0);
        D.pop();
        // the arms, on their posts
        for (const sx of [-0.27, 0.27]) {
          D.box(sx, 0.68, -0.02, 0.05, 0.035, 0.42, wood);
          D.box(sx, 0.56, 0.16, 0.035, 0.22, 0.035, wood, { ny: false });
        }
      });
      B.blocks.push(centred(x, zz, rot, 0.6, 0.6));
      return;
    }
    case 'pen': {
      // a fountain pen lying on the table, capped: the black barrel, the cap with its gold band and
      // clip, the end of the nib showing (a little larger than life, so a phone shows it)
      const k = 1.3;
      const lacquer = zoned(mix(INKS.ink, INKS.cobalt, 0.08), z, { wet: 0.8 });
      const gold = zoned(TONES.brass, z, { wet: 0.8 });
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeScale(k, k, k));
        D.bar(new Vector3(-0.072, 0.006, 0), new Vector3(0.0, 0.006, 0), 0.011, lacquer);
        D.bar(new Vector3(0.0, 0.0065, 0), new Vector3(0.064, 0.0065, 0), 0.013, lacquer);
        D.bar(new Vector3(-0.0005, 0.0065, 0), new Vector3(0.0035, 0.0065, 0), 0.0135, gold);
        D.bar(new Vector3(0.012, 0.0135, 0), new Vector3(0.056, 0.0135, 0), 0.003, gold);
        D.bar(new Vector3(-0.072, 0.006, 0), new Vector3(-0.08, 0.005, 0), 0.006, gold);
        D.pop();
      });
      return;
    }
    case 'folder': {
      // a closed dossier, buff card (or `tone`) with its strap, and on its cover the label: what
      // it is about (no `text`, no label: a folder nobody has named)
      const buff = zoned(toneOf(t.tone, mix(INKS.ochre, INKS.paper, 0.55)), z);
      const strap = zoned(mix(INKS.ink, INKS.cobalt, 0.2), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.007, 0, 0.33, 0.014, 0.245, buff, { ny: false });
        D.box(0.1, 0.0145, 0, 0.012, 0.002, 0.25, strap);
        if (t.tone) {
          // a school folder: its papers' edge showing at the open side, an elastic round two corners
          D.box(0.002, 0.007, 0.1235, 0.318, 0.009, 0.002, zoned(INKS.card, z));
          for (const s of [-1, 1]) D.bar(new Vector3(s * 0.128, 0.0148, s * -0.124), new Vector3(s * 0.166, 0.0148, s * -0.086), 0.004, strap);
        }
      });
      if (!t.text?.[0]) return;
      const lean = 0.06;
      const n = new Vector3(Math.sin(rot) * Math.sin(lean), Math.cos(lean), Math.cos(rot) * Math.sin(lean));
      const side = new Vector3(Math.cos(rot), 0, -Math.sin(rot));
      const c = new Vector3(x, y + 0.0152, zz).addScaledVector(side, -0.04);
      B.signs.push({ key, center: c, normal: n, width: 0.19, height: 0.06, density: 1800, draw: labelArt(t.text?.[0] ?? ''), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'bookcase': {
      // shelves from a cupboard to the cornice, against the wall: law in bound volumes, the
      // spines in their reds, greens and blacks, no titles (`size` its width and its height)
      const [w, h] = t.size ?? [1.8, 2.7];
      const dd = 0.38;
      const wood = zoned(toneOf(t.tone, ROOM_TONES.walnut), z, { wet: 0.2 });
      const back = zoned(mix(toneOf(t.tone, ROOM_TONES.walnut), INKS.ink, 0.35), z);
      const spines = [TONES.oxblood, mix(INKS.green, INKS.ink, 0.35), mix(INKS.cobalt, INKS.ink, 0.4), mix(INKS.ink, INKS.ochre, 0.15), mix(INKS.ochre, INKS.paper, 0.35), mix(INKS.vermilion, INKS.ink, 0.25)].map((c) => zoned(c, z));
      const R = { v: 7919 + i * 131 };
      const rand = () => {
        R.v = (R.v * 16807) % 2147483647;
        return R.v / 2147483647;
      };
      const base = 0.86;
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2, 0.01, w, h, 0.02, back);
        for (const sx of [-w / 2 + 0.015, w / 2 - 0.015]) D.box(sx, h / 2, dd / 2, 0.03, h, dd, wood);
        D.box(0, h + 0.04, dd / 2 + 0.02, w + 0.08, 0.08, dd + 0.04, wood);
        // the cupboard under the shelves, its doors panelled
        D.box(0, base / 2, dd / 2 + 0.02, w, base, dd, wood, { ny: false });
        const doors = Math.max(2, Math.round(w / 0.6));
        for (let k = 0; k < doors; k++) {
          const cu = -w / 2 + ((k + 0.5) * w) / doors;
          D.box(cu, base / 2, dd + 0.025, w / doors - 0.08, base - 0.16, 0.012, back);
        }
        const rows = Math.max(1, Math.floor((h - base - 0.05) / 0.37));
        const pitch = (h - base) / rows;
        for (let r = 0; r < rows; r++) {
          const sy = base + r * pitch;
          D.box(0, sy + 0.012, dd / 2, w - 0.06, 0.025, dd - 0.02, wood);
          let u = -w / 2 + 0.04;
          while (u < w / 2 - 0.08) {
            const bw = 0.028 + rand() * 0.035;
            if (rand() < 0.06) {
              u += bw * 2;
              continue;
            }
            const bh = Math.min(pitch - 0.06, 0.24 + rand() * 0.08);
            D.box(u + bw / 2, sy + 0.025 + bh / 2, dd / 2 + 0.04, bw - 0.003, bh, 0.24, spines[Math.floor(rand() * spines.length)], { ny: false });
            u += bw;
          }
        }
      });
      B.blocks.push(footprint(x, zz, rot, w + 0.04, dd + 0.06));
      return;
    }
    case 'polaroids': {
      // a shoebox pulled out from under the bed, its lid off beside it, and the instant photos
      // spilled out of it across the boards: white frames, the picture a little dark in each
      // (`at` the box; the photos fall in front of it, `size` the spill's width and depth)
      const [sw, sd] = t.size ?? [1.1, 0.8];
      const box = zoned(mix(INKS.card, INKS.ochre, 0.3), z);
      const inner = zoned(mix(INKS.ochre, INKS.ink, 0.35), z);
      const frame = zoned(mix(INKS.card, INKS.paper, 0.2), z);
      const pictures = [mix(INKS.ochre, INKS.ink, 0.4), mix(INKS.green, INKS.ink, 0.45), mix(INKS.cobalt, INKS.ink, 0.45), mix(INKS.vermilion, INKS.ink, 0.5), mix(INKS.sunflower, INKS.ink, 0.45)].map((c) => zoned(c, z));
      const R = { v: 4421 + i * 37 };
      const rand = () => {
        R.v = (R.v * 16807) % 2147483647;
        return R.v / 2147483647;
      };
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.06, 0, 0.34, 0.12, 0.2, box, { ny: false });
        D.box(0, 0.121, 0, 0.31, 0.003, 0.17, inner);
        // a few still standing in the box, their tops showing
        for (let k = 0; k < 5; k++) D.box(-0.12 + k * 0.06, 0.13, -0.01 + (rand() - 0.5) * 0.04, 0.012, 0.05, 0.1, frame);
        // the lid, upside down on the floor beside it
        D.push(new Matrix4().makeTranslation(-0.32, 0, 0.08).multiply(new Matrix4().makeRotationY(0.35)));
        D.box(0, 0.02, 0, 0.35, 0.04, 0.21, box, { ny: false });
        D.pop();
        for (let k = 0; k < 16; k++) {
          const px = (rand() - 0.5) * sw;
          const pz = 0.16 + rand() * sd;
          const a = rand() * Math.PI * 2;
          const lift = 0.002 + k * 0.0006;
          D.push(new Matrix4().makeTranslation(px, lift, pz).multiply(new Matrix4().makeRotationY(a)));
          D.box(0, 0.001, 0, 0.088, 0.002, 0.107, frame, { ny: false });
          D.box(0, 0.0025, -0.009, 0.078, 0.001, 0.078, pictures[Math.floor(rand() * pictures.length)]);
          D.pop();
        }
      });
      B.blocks.push(centred(x, zz, rot, 0.38, 0.24));
      return;
    }
    case 'drink': {
      // the learner's usual on its saucer, a spoon beside the cup and a wrapped sugar: the cup by
      // what it holds (a wide café crème, a small noisette, tea with its tag over the rim, a big
      // chocolat), its handle to your right (`text` the order, `rot` the side it is served to)
      const d = drinkOf(t.text?.[0] ?? '');
      const porcelain = zoned(INKS.card, z, { wet: 0.6 });
      const top = zoned(d.top, z, { wet: 0.4 });
      const steel = zoned(mix(INKS.paper, INKS.ink, 0.3), z, { wet: 0.8 });
      const paper = zoned(mix(INKS.card, INKS.vermilion, 0.12), z);
      const [r, h] = d.cup === 'small' ? [0.032, 0.05] : d.cup === 'large' ? [0.055, 0.08] : d.cup === 'tea' ? [0.045, 0.06] : [0.049, 0.068];
      const sr = d.cup === 'small' ? 0.06 : 0.08;
      D.at(x, y, zz, rot, () => {
        D.lathe(0, 0, 0, [[sr - 0.005, 0], [sr, 0.008], [sr * 0.8, 0.011], [0, 0.012]], 16, porcelain);
        D.lathe(0, 0.012, 0, [[r * 0.55, 0], [r * 0.82, 0.012], [r * 0.96, h * 0.72], [r, h], [r * 0.9, h], [r * 0.8, h * 0.35], [0, h * 0.3]], 16, porcelain);
        D.lathe(0, 0.012 + h - 0.009, 0, [[r * 0.89, 0], [0, 0.001]], 16, top);
        // the handle, on the right as it is served
        const hx = r + 0.002;
        D.sweep(new Vector3(hx, 0.012 + h * 0.8, 0), new Vector3(hx + 0.022, 0.012 + h * 0.6, 0), [[-0.005, -0.005], [0.005, -0.005], [0.005, 0.005], [-0.005, 0.005]], porcelain, { closed: true });
        D.sweep(new Vector3(hx + 0.022, 0.012 + h * 0.6, 0), new Vector3(hx, 0.012 + h * 0.3, 0), [[-0.005, -0.005], [0.005, -0.005], [0.005, 0.005], [-0.005, 0.005]], porcelain, { closed: true });
        // the spoon on the saucer, in front of the cup, and the sugar in its paper
        D.box(0.005, 0.014, sr - 0.022, 0.07, 0.003, 0.008, steel);
        D.ball(-0.036, 0.015, sr - 0.022, 0.012, 0.003, 0.009, steel, 0);
        D.box(-sr - 0.03, 0.006, 0.01, 0.028, 0.012, 0.02, paper, { ny: false });
        if (d.tag) {
          // the tea bag's string over the rim, its paper tag hanging on the outside
          D.bar(new Vector3(-r * 0.5, 0.012 + h - 0.004, 0), new Vector3(-r - 0.002, 0.012 + h + 0.004, 0), 0.0012, paper);
          D.bar(new Vector3(-r - 0.002, 0.012 + h + 0.004, 0), new Vector3(-r - 0.004, 0.012 + h * 0.55, 0), 0.0012, paper);
          D.box(-r - 0.006, 0.012 + h * 0.45, 0, 0.004, 0.026, 0.02, paper);
        }
      });
      return;
    }
    case 'skylight': {
      // a tabatière in the zinc over the stairs: its curb, the glazed lid propped open and laid
      // back, the top of the iron ladder coming up through it, and the stairwell's light below
      const [w, l] = t.size ?? [0.7, 0.9];
      const curb = zoned(mix(TONES.zinc, INKS.ink, 0.25), z);
      const frame = zoned(mix(TONES.zincDark, INKS.ink, 0.2), z, { wet: 0.5 });
      const pane = zoned(TONES.pane, z, { wet: 0.8 });
      const iron = zoned(TONES.iron, z);
      const below: Paint = { color: mix(INKS.sunflower, INKS.card, 0.35), glow: 0.85, id: nextId() };
      const ch = 0.14;
      const lean = 1.3; // the lid's angle from the zinc, laid back past upright
      D.at(x, y, zz, rot, () => {
        // the curb round the opening; the zinc runs under it, so the opening is the stairwell's
        // light coming up, a hand's breadth down inside the curb
        D.box(0, ch / 2, -l / 2 - 0.03, w + 0.12, ch, 0.06, curb);
        D.box(0, ch / 2, l / 2 + 0.03, w + 0.12, ch, 0.06, curb);
        D.box(-w / 2 - 0.03, ch / 2, 0, 0.06, ch, l, curb);
        D.box(w / 2 + 0.03, ch / 2, 0, 0.06, ch, l, curb);
        D.quadXYZ([-w / 2, 0.03, -l / 2, w / 2, 0.03, -l / 2, w / 2, 0.03, l / 2, -w / 2, 0.03, l / 2], below);
        // the lid on its hinge at the back, glass in an iron frame, and the stay that holds it
        const hy = ch;
        const hz = -l / 2 - 0.03;
        const fy = hy + Math.sin(lean) * l;
        const fz = hz + Math.cos(lean) * l;
        const corners = [new Vector3(-w / 2 - 0.04, hy, hz), new Vector3(w / 2 + 0.04, hy, hz), new Vector3(w / 2 + 0.04, fy, fz), new Vector3(-w / 2 - 0.04, fy, fz)];
        const flat = (ps: Vector3[]) => ps.flatMap((p) => [p.x, p.y, p.z]);
        D.quadXYZ(flat(corners), pane);
        D.quadXYZ(flat([corners[1], corners[0], corners[3], corners[2]]), pane);
        for (let k = 0; k < 4; k++) D.bar(corners[k], corners[(k + 1) % 4], 0.035, frame);
        D.bar(new Vector3(0, hy, hz), new Vector3(0, fy, fz), 0.02, frame);
        D.bar(new Vector3(w / 2 + 0.06, ch, l / 4), new Vector3(w / 2 + 0.06, (hy + fy) / 2, (hz + fz) / 2), 0.012, iron);
        // the ladder's stiles and its top rungs, up out of the opening
        for (const s of [-1, 1]) D.bar(new Vector3(s * 0.2, 0.03, l / 2 - 0.14), new Vector3(s * 0.2, 0.6, l / 2 - 0.2), 0.03, iron);
        for (const ry of [0.22, 0.5]) D.bar(new Vector3(-0.2, ry, l / 2 - 0.14 - ry * 0.1), new Vector3(0.2, ry, l / 2 - 0.14 - ry * 0.1), 0.02, iron);
      });
      B.blocks.push(centred(x, zz, rot, w + 0.24, l + 0.5));
      return;
    }
    case 'chimney': {
      // a stack of rendered brick on the zinc, its coping, a row of clay pots (as the quai's own)
      const [long, h] = t.size ?? [1.8, 1.5];
      const deep = 0.75;
      const stack = zoned(TONES.chimney, z);
      const cap = zoned(mix(TONES.chimney, INKS.paper, 0.3), z);
      const flash = zoned(mix(TONES.zinc, INKS.ink, 0.2), z);
      const pot = zoned(TONES.pot, z);
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2 - 0.05, 0, long, h + 0.1, deep, stack, { ny: false });
        D.box(0, h + 0.06, 0, long + 0.1, 0.12, deep + 0.1, cap);
        // the zinc flashing where it meets the roof
        D.box(0, 0.04, 0, long + 0.08, 0.08, deep + 0.08, flash, { ny: false });
        const pots = Math.max(2, Math.round(long / 0.38));
        for (let p = 0; p < pots; p++) {
          const px = -long / 2 + 0.22 + (p * (long - 0.44)) / Math.max(1, pots - 1);
          D.cylinder(px, h + 0.12, 0, 0.11, 0.085, 0.4 + 0.18 * ((p * 7) % 3) * 0.5, 6, pot, { flat: true });
        }
      });
      B.blocks.push(centred(x, zz, rot, long + 0.2, deep + 0.2));
      return;
    }
    case 'edge': {
      // where the flat of the roof ends and the mansard falls away: the zinc's rolled edge
      const [len] = t.size ?? [3, 0];
      const roll = zoned(mix(TONES.zinc, INKS.paper, 0.15), z, { wet: 0.5 });
      D.at(x, y, zz, rot, () => {
        D.bar(new Vector3(-len / 2, 0.03, 0), new Vector3(len / 2, 0.03, 0), 0.06, roll);
      });
      return;
    }
    case 'easel': {
      // a painter's easel, its canvas under a white sheet: the sheet thrown over the top and
      // falling in folds to the ledge and below it, the easel's mast up out of it (`size` the
      // canvas's width and height)
      const [cw, ch] = t.size ?? [1.0, 0.8];
      const wood = zoned(mix(TONES.wood, INKS.ochre, 0.25), z);
      if (cw <= 0) {
        // `size` [0, 0]: the easel with nothing on it, its canvas packed (paint on the ledge)
        const daub = [INKS.ochre, INKS.cobalt, INKS.vermilion].map((c) => zoned(c, z));
        const ledgeY = 0.72;
        const topY = 1.62;
        D.at(x, y, zz, rot, () => {
          D.bar(new Vector3(0, 0, -0.62), new Vector3(0, topY - 0.1, -0.06), 0.022, wood);
          D.push(new Matrix4().makeTranslation(0, 0, 0.1).multiply(new Matrix4().makeRotationX(-0.1)));
          for (const s of [-1, 1]) D.bar(new Vector3(s * 0.34, 0, 0), new Vector3(s * 0.07, topY + 0.32, 0), 0.024, wood);
          D.box(0, topY + 0.14, -0.015, 0.045, 0.5, 0.03, wood);
          D.box(0, ledgeY, 0.05, 0.9, 0.035, 0.1, wood);
          // the clamp at the top, wound down to nothing, and the paint dried on the ledge
          D.box(0, topY - 0.05, 0.03, 0.16, 0.05, 0.06, wood);
          daub.forEach((m, k) => D.box(-0.3 + k * 0.22, ledgeY + 0.02, 0.07, 0.06 + k * 0.02, 0.006, 0.05, m));
          D.pop();
        });
        B.blocks.push(centred(x, zz - 0.12 * Math.cos(rot), rot, 0.85, 0.9));
        return;
      }
      const sheet = zoned(mix(INKS.card, INKS.paper, 0.25), z);
      const shade = zoned(mix(mix(INKS.card, INKS.paper, 0.25), INKS.cobalt, 0.07), z);
      const fold = zoned(mix(mix(INKS.card, INKS.paper, 0.25), INKS.cobalt, 0.035), z);
      const ledge = 0.72;
      const top = ledge + 0.04 + ch;
      D.at(x, y, zz, rot, () => {
        // the back leg, standing out behind
        D.bar(new Vector3(0, 0, -0.62), new Vector3(0, top - 0.1, -0.06), 0.022, wood);
        // the easel leans back a little: front legs, mast, ledge, the canvas and its sheet
        D.push(new Matrix4().makeTranslation(0, 0, 0.1).multiply(new Matrix4().makeRotationX(-0.1)));
        for (const s of [-1, 1]) D.bar(new Vector3(s * 0.34, 0, 0), new Vector3(s * 0.07, top + 0.32, 0), 0.024, wood);
        D.box(0, top + 0.14, -0.015, 0.045, 0.5, 0.03, wood);
        D.box(0, ledge, 0.05, cw + 0.14, 0.035, 0.1, wood);
        D.box(0, ledge + 0.04 + ch / 2, 0.035, cw, ch, 0.025, shade);
        // the sheet over the top and down the front in folds, a little wider at its hem
        D.box(0, top + 0.012, 0.035, cw + 0.08, 0.025, 0.1, sheet);
        const folds = 9;
        const hem = 0.28;
        for (let k = 0; k < folds; k++) {
          const u0 = -0.5 + k / folds;
          const u1 = -0.5 + (k + 1) / folds;
          const out = k % 2 ? 0.1 : 0.075;
          const back = k % 2 ? 0.06 : 0.08;
          const xa = u0 * (cw + 0.08);
          const xb = u1 * (cw + 0.08);
          const ya = hem + (k * 37) % 5 * 0.025;
          const flare = 1.12;
          D.quadXYZ([xa * flare, ya, out + 0.04, xb * flare, ya, out + 0.04, xb, top + 0.02, back, xa, top + 0.02, back], k % 2 ? sheet : fold);
        }
        // and down the back, plain
        D.quadXYZ([(cw + 0.12) / 2, hem + 0.1, -0.03, -(cw + 0.12) / 2, hem + 0.1, -0.03, -(cw + 0.08) / 2, top + 0.02, 0.0, (cw + 0.08) / 2, top + 0.02, 0.0], shade);
        // its edges, falling at the sides
        for (const s of [-1, 1]) D.quadXYZ([s * (cw + 0.12) / 2 * 1.08, hem + 0.06, 0.12, s * (cw + 0.12) / 2, hem + 0.1, -0.03, s * (cw + 0.08) / 2, top + 0.02, 0.0, s * (cw + 0.08) / 2, top + 0.02, 0.1], sheet);
        D.pop();
      });
      B.blocks.push(centred(x, zz - 0.12 * Math.cos(rot), rot, cw + 0.45, 0.9));
      return;
    }
    case 'crates': {
      // wooden crates stacked against the wall, the bottles' necks showing in the top row
      // (`size` crates across and crates high)
      const [cols, rows] = t.size ?? [3, 3];
      const cw = 0.46;
      const chh = 0.3;
      const cd = 0.34;
      const tones = [mix(TONES.wood, INKS.paper, 0.2), mix(TONES.wood, INKS.ochre, 0.3), mix(TONES.wood, INKS.ink, 0.12)];
      const slat = zoned(mix(TONES.wood, INKS.ink, 0.45), z);
      const glass = zoned(mix(INKS.green, INKS.ink, 0.35), z, { wet: 0.5 });
      const R = { v: 977 + i * 53 };
      const rand = () => {
        R.v = (R.v * 16807) % 2147483647;
        return R.v / 2147483647;
      };
      D.at(x, y, zz, rot, () => {
        for (let c = 0; c < cols; c++) {
          const h = Math.max(1, rows - (c === cols - 1 ? 1 : 0));
          for (let r = 0; r < h; r++) {
            const wood = zoned(tones[Math.floor(rand() * tones.length)], z);
            const cx = (c - (cols - 1) / 2) * (cw + 0.02) + (rand() - 0.5) * 0.04;
            const cz = cd / 2 + (rand() - 0.5) * 0.04;
            const cy = r * chh;
            D.box(cx, cy + chh / 2, cz, cw, chh, cd, wood, { ny: r === 0 ? false : true });
            // the gap between the slats, and the hand-hole in the front board
            D.box(cx, cy + chh * 0.55, cz + cd / 2 + 0.002, cw - 0.04, 0.012, 0.004, slat);
            D.box(cx, cy + chh * 0.78, cz + cd / 2 + 0.002, 0.12, 0.035, 0.004, slat);
            if (r === h - 1) {
              for (let b = 0; b < 6; b++) D.cylinder(cx - 0.15 + (b % 3) * 0.15, cy + chh, cz - 0.08 + Math.floor(b / 3) * 0.16, 0.014, 0.014, 0.07, 6, glass, { flat: true });
            }
          }
        }
      });
      B.blocks.push(footprint(x, zz, rot, cols * (cw + 0.02) + 0.06, cd + 0.06));
      return;
    }
    case 'board': {
      // the electrical board on the wall: a pale metal cabinet with a smoked window over the rows
      // of breakers, the meter beside it, the cables' trunking up to the ceiling (`size` the
      // cabinet's width and height; the trunking runs up `text`-less to the given height)
      const [w, h] = t.size ?? [0.6, 0.9];
      const metal = zoned(mix(INKS.card, INKS.paper, 0.35), z, { wet: 0.2 });
      const smoke = zoned(mix(INKS.ink, INKS.cobalt, 0.2), z, { wet: 0.7 });
      const breaker = zoned(mix(INKS.card, INKS.ink, 0.12), z);
      const lever = zoned(INKS.ink, z);
      const meter = zoned(mix(INKS.card, INKS.green, 0.22), z);
      const trunk = zoned(INKS.card, z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0, 0.06, w, h, 0.12, metal);
        // the window in the door, and the breakers behind it in three rows
        D.box(0, 0.04, 0.121, w - 0.12, h * 0.62, 0.004, smoke);
        for (let r = 0; r < 3; r++) {
          const ry = 0.04 + h * 0.2 - r * h * 0.2;
          for (let k = 0; k < 8; k++) {
            const bx = -(w - 0.16) / 2 + 0.02 + k * ((w - 0.2) / 7);
            D.box(bx, ry, 0.124, 0.03, 0.07, 0.006, breaker);
            D.box(bx, ry + 0.012, 0.128, 0.012, 0.02, 0.006, lever);
          }
        }
        D.box(w / 2 - 0.06, -h / 2 + 0.07, 0.124, 0.03, 0.05, 0.01, lever);
        // the meter, to the side
        D.box(w / 2 + 0.16, h / 2 - 0.16, 0.05, 0.18, 0.26, 0.1, meter);
        D.box(w / 2 + 0.16, h / 2 - 0.12, 0.101, 0.1, 0.04, 0.003, smoke);
        // the trunking, up out of the top to the ceiling
        D.box(0, h / 2 + 0.6, 0.04, 0.12, 1.2, 0.06, trunk);
      });
      return;
    }
    case 'plan': {
      // a plan drawn by hand, pinned to the wall: the café's room and its back room, what each is
      // for, in felt-tip capitals (`text`: its title, the back room's square, then the room's)
      const [w, h] = t.size ?? [0.5, 0.36];
      card(B, key, [x, y, zz], rot, w, h, z, planArt(t.text ?? []), 1400);
      const pin = zoned(INKS.vermilion, z);
      D.at(x, y, zz, rot, () => {
        for (const [px, py] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as Array<[number, number]>) D.ball((px * (w - 0.04)) / 2, (py * (h - 0.04)) / 2, 0.02, 0.009, 0.009, 0.009, pin, 0);
      });
      return;
    }
    case 'fridge': {
      // a tall fridge against the wall, its white gone to cream, the freezer's drawer below and
      // the handle up its side. On its door, under magnets: a folder (`text[0]` its label, '' for
      // none), a card in a quick hand held by a sardine (the rest of `text`, a line a paragraph)
      // and a felt-tip drawing (`size` its width and height)
      const [w, h] = t.size ?? [0.6, 1.72];
      const d = 0.62;
      const body = zoned(mix(mix(INKS.paper, INKS.card, 0.15), INKS.cobalt, 0.05), z, { wet: 0.35 });
      const seam = zoned(mix(INKS.card, INKS.ink, 0.35), z);
      const grip = zoned(mix(INKS.paper, INKS.ink, 0.3), z, { wet: 0.6 });
      const split = h * 0.34;
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2, d / 2, w, h, d, body, { ny: false });
        D.box(0, split, d + 0.002, w - 0.01, 0.012, 0.004, seam);
        D.box(0, h - 0.01, d / 2, w + 0.004, 0.02, d - 0.04, seam);
        D.box(w / 2 - 0.05, split + 0.42, d + 0.022, 0.024, 0.36, 0.03, grip);
        D.box(0, split - 0.08, d + 0.02, w * 0.5, 0.024, 0.03, grip);
      });
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const on = (lx: number, ly: number, lz = d): XYZ => [x + lx * c + lz * s, y + ly, zz - lx * s + lz * c];
      const [label = '', ...note] = t.text ?? [];
      if (label) {
        card(B, `${key}:folder`, on(-0.1, split + 0.86), rot, 0.24, 0.32, z, folderFaceArt(label), 1600);
        D.ball(...on(-0.1, split + 1.0, d + 0.02), 0.016, 0.016, 0.01, zoned(INKS.vermilion, z), 0);
      }
      if (note.length) {
        // the card, and its sardine on top: a little blue fish with its tail
        card(B, `${key}:card`, on(0.12, split + 0.55, d + 0.004), rot, 0.17, 0.12, z, noteArt(note), 2600);
        const fish = zoned(mix(INKS.cobalt, INKS.paper, 0.35), z, { wet: 0.5 });
        D.at(...on(0.12, split + 0.6, d + 0.02), rot, () => {
          D.box(0, 0, 0, 0.07, 0.02, 0.012, fish);
          D.box(0.045, 0, 0, 0.014, 0.03, 0.01, fish);
        });
      }
      card(B, `${key}:drawing`, on(-0.08, split + 0.32, d + 0.006), rot, 0.21, 0.15, z, drawingArt(), 1600);
      D.ball(...on(-0.08, split + 0.39, d + 0.02), 0.014, 0.014, 0.01, zoned(INKS.ochre, z), 0);
      B.blocks.push(footprint(x, zz, rot, w + 0.04, d + 0.06));
      return;
    }
    case 'crate': {
      // a painting's shipping crate standing on its edge against the wall: plywood framed in
      // battens, screwed shut on three sides, its stencil on the face (`text`: the lines, the
      // first in red), `size` its width and height
      const [w, h] = t.size ?? [1.3, 1.05];
      const d = 0.3;
      const ply = zoned(mix(TONES.wood, INKS.paper, 0.35), z);
      const batten = zoned(mix(TONES.wood, INKS.ochre, 0.2), z);
      const screw = zoned(mix(INKS.paper, INKS.ink, 0.35), z, { wet: 0.6 });
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2 + 0.03, d / 2, w, h, d, ply, { ny: false });
        // the battens round the face, a little proud of it
        D.box(0, h + 0.005, d + 0.012, w, 0.07, 0.024, batten);
        D.box(0, 0.065, d + 0.012, w, 0.07, 0.024, batten);
        for (const sx of [-1, 1]) D.box(sx * (w / 2 - 0.035), h / 2 + 0.03, d + 0.012, 0.07, h - 0.07, 0.024, batten);
        // two skids under it, so it stands off the floor
        for (const sx of [-1, 1]) D.box(sx * (w / 2 - 0.15), 0.015, d / 2, 0.08, 0.03, d + 0.04, batten);
        for (const [sx, sy] of [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 1], [0, -1]] as Array<[number, number]>) {
          D.box(sx * (w / 2 - 0.035), h / 2 + 0.03 + sy * (h / 2 - 0.035), d + 0.026, 0.012, 0.012, 0.004, screw);
        }
      });
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      card(B, key, [x + (d + 0.003) * s, y + h / 2 + 0.03, zz + (d + 0.003) * c], rot, w - 0.2, h - 0.2, z, stencilArt(t.text ?? []), 900);
      B.blocks.push(footprint(x, zz, rot, w + 0.04, d + 0.06));
      return;
    }
    case 'canvas': {
      // a canvas leaning on the wall with its face to it: the stretcher's back, the linen
      // nailed round it, and bubble wrap taped over its lower half (`size` its width and height).
      // With `text`, a small oil in its gilt frame turned to the wall, no wrap: what is written
      // on its back, a line each (the first in ink, the rest in pencil)
      if (t.text?.length) {
        framedBack(B, t, i, key);
        return;
      }
      const [w, h] = t.size ?? [1.1, 0.85];
      const linen = zoned(mix(INKS.card, INKS.ochre, 0.18), z);
      const wood = zoned(mix(TONES.wood, INKS.paper, 0.25), z);
      const wrap = zoned(mix(mix(INKS.paper, INKS.card, 0.3), INKS.cobalt, 0.06), z, { wet: 0.9 });
      const bubble = zoned(mix(mix(INKS.paper, INKS.card, 0.2), INKS.cobalt, 0.04), z, { wet: 1 });
      const tape = zoned(mix(INKS.ochre, INKS.paper, 0.45), z, { wet: 0.4 });
      const tilt = 0.24 / h;
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeTranslation(0, 0, 0.26).multiply(new Matrix4().makeRotationX(-tilt)));
        D.box(0, h / 2, 0.004, w, h, 0.008, linen);
        // the stretcher bars, and the brace across the middle
        D.box(0, 0.025, 0.03, w, 0.05, 0.045, wood);
        D.box(0, h - 0.025, 0.03, w, 0.05, 0.045, wood);
        for (const sx of [-1, 1]) D.box(sx * (w / 2 - 0.025), h / 2, 0.03, 0.05, h - 0.1, 0.045, wood);
        D.box(0, h / 2, 0.025, 0.04, h - 0.1, 0.035, wood);
        D.pop();
        // the bubble wrap round its lower half, a fat sheet taped across it, its loose end hanging
        const wh = h * 0.52;
        D.box(0, wh / 2, 0.225, w + 0.06, wh, 0.21, wrap);
        D.box(0, wh - 0.07, 0.358, w + 0.07, 0.045, 0.006, tape);
        D.quadXYZ([w / 2 + 0.03, 0.02, 0.33, w / 2 + 0.2, 0.0, 0.42, w / 2 + 0.16, wh, 0.38, w / 2 + 0.03, wh, 0.33], bubble);
      });
      card(B, `${key}:wrap`, [x + 0.331 * Math.sin(rot), y + (h * 0.52) / 2, zz + 0.331 * Math.cos(rot)], rot, w + 0.06, h * 0.52, z, bubbleArt(), 700);
      // and the roll of tape, left on the floor beside it
      D.at(x, y, zz, rot, () => D.cylinder(w / 2 + 0.32, 0.0, 0.32, 0.06, 0.06, 0.05, 12, tape, { flat: true, caps: true }));
      B.blocks.push(footprint(x, zz, rot, w + 0.4, 0.5));
      return;
    }
    case 'keyboard': {
      // a key board on the wall: a plank with rows of brass hooks, on most a key and its paper tag,
      // here and there a hook empty (`size` the board's width and height; `at` its centre)
      const [w, h] = t.size ?? [1.2, 0.9];
      const plank = zoned(mix(TONES.wood, INKS.ink, 0.2), z);
      const brass = zoned(TONES.brass, z, { wet: 0.6 });
      const steel = zoned(mix(INKS.paper, INKS.ink, 0.4), z, { wet: 0.6 });
      const tag = zoned(mix(INKS.card, INKS.ochre, 0.12), z);
      const ink = zoned(mix(INKS.ink, INKS.paper, 0.2), z);
      const R = { v: 4271 + i * 31 };
      const rand = () => {
        R.v = (R.v * 16807) % 2147483647;
        return R.v / 2147483647;
      };
      const rows = Math.max(1, Math.floor((h - 0.08) / 0.115));
      const cols = Math.max(1, Math.floor((w - 0.06) / 0.07));
      D.at(x, y, zz, rot, () => {
        D.box(0, 0, 0.012, w, h, 0.024, plank);
        // the rows' painted numbers, a strip of card along the top of each row
        for (let r = 0; r < rows; r++) {
          const ry = h / 2 - 0.06 - r * ((h - 0.08) / rows);
          D.box(0, ry + 0.025, 0.026, w - 0.05, 0.016, 0.003, tag);
          for (let k = 0; k < cols; k++) {
            const kx = -w / 2 + 0.05 + k * ((w - 0.08) / cols);
            D.box(kx, ry + 0.025, 0.028, 0.012, 0.006, 0.002, ink);
            D.box(kx, ry, 0.035, 0.008, 0.008, 0.024, brass);
            if (rand() < 0.16) continue;
            const tilt = (rand() - 0.5) * 0.06;
            D.box(kx + tilt, ry - 0.035, 0.044, 0.014, 0.05, 0.004, rand() < 0.3 ? brass : steel);
            D.box(kx + tilt * 1.6, ry - 0.08, 0.046, 0.028, 0.034, 0.002, tag);
          }
        }
      });
      return;
    }
    case 'cabinet': {
      // a grey metal filing cabinet against the wall: four drawers, their pulls and label holders
      // (`size` its width and height)
      const [w, h] = t.size ?? [0.47, 1.32];
      const d = 0.62;
      const grey = zoned(mix(mix(INKS.paper, INKS.ink, 0.38), INKS.cobalt, 0.06), z, { wet: 0.3 });
      const seam = zoned(mix(INKS.ink, INKS.cobalt, 0.15), z);
      const chrome = zoned(mix(INKS.paper, INKS.ink, 0.15), z, { wet: 0.8 });
      const label = zoned(INKS.card, z);
      const drawers = 4;
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2, d / 2, w, h, d, grey, { ny: false });
        for (let k = 0; k < drawers; k++) {
          const dy = 0.04 + (k + 0.5) * ((h - 0.08) / drawers);
          D.box(0, dy - (h - 0.08) / drawers / 2, d + 0.002, w - 0.02, 0.008, 0.004, seam);
          D.box(0, dy + 0.06, d + 0.006, 0.09, 0.045, 0.006, chrome);
          D.box(0, dy + 0.06, d + 0.01, 0.07, 0.03, 0.002, label);
          D.box(0, dy - 0.02, d + 0.02, 0.12, 0.022, 0.03, chrome);
        }
      });
      B.blocks.push(footprint(x, zz, rot, w + 0.04, d + 0.06));
      return;
    }
    case 'desk': {
      // an old office desk: its top with a green blotter, a pedestal of drawers on the sitter's
      // side (behind, -z), files stacked at one end (`size` its width and its depth)
      const [w, dd] = t.size ?? [1.4, 0.75];
      const wood = zoned(mix(TONES.wood, INKS.ink, 0.25), z, { wet: 0.2 });
      const dark = zoned(mix(TONES.wood, INKS.ink, 0.5), z);
      const blotter = zoned(mix(INKS.green, INKS.ink, 0.35), z);
      const buff = [mix(INKS.ochre, INKS.paper, 0.55), mix(INKS.cobalt, INKS.paper, 0.6), mix(INKS.vermilion, INKS.paper, 0.6), mix(INKS.paper, INKS.ink, 0.25)].map((c) => zoned(c, z));
      const brass = zoned(TONES.brass, z, { wet: 0.6 });
      const top = 0.76;
      D.at(x, y, zz, rot, () => {
        D.box(0, top - 0.02, 0, w, 0.04, dd, wood);
        // the modesty panel at the front, the pedestal of drawers at the right, a leg at the left
        D.box(0, top - 0.3, dd / 2 - 0.03, w - 0.1, 0.5, 0.025, wood);
        D.box(w / 2 - 0.22, (top - 0.04) / 2, 0, 0.4, top - 0.04, dd - 0.06, wood, { ny: false });
        for (let k = 0; k < 3; k++) {
          const ky = 0.12 + k * 0.22;
          D.box(w / 2 - 0.22, ky + 0.1, -dd / 2 + 0.02, 0.36, 0.19, 0.012, dark);
          D.box(w / 2 - 0.22, ky + 0.12, -dd / 2 + 0.002, 0.08, 0.014, 0.02, brass);
        }
        D.box(-w / 2 + 0.05, (top - 0.04) / 2, 0, 0.05, top - 0.04, dd - 0.06, wood, { ny: false });
        // the blotter, and the files at the left end in a slanting stack
        D.box(0.05, top + 0.003, -0.02, 0.62, 0.006, 0.42, blotter);
        for (let k = 0; k < 7; k++) D.box(-w / 2 + 0.24 + (k % 3) * 0.006, top + 0.012 + k * 0.022, 0.02 - (k % 2) * 0.015, 0.33, 0.02, 0.24, buff[k % buff.length]);
      });
      B.blocks.push(centred(x, zz, rot, w + 0.04, dd + 0.04));
      return;
    }
    case 'campbed': {
      // a camp bed made with hospital corners: its folding frame low on the floor, the grey
      // blanket pulled tight and tucked square, the sheet turned down over it at the head, a
      // pillow (`size` its length and width, along local x)
      const [len, wid] = t.size ?? [1.9, 0.7];
      const frame = zoned(mix(INKS.paper, INKS.ink, 0.45), z, { wet: 0.5 });
      const blanket = zoned(ROOM_TONES.blanket, z);
      const sheet = zoned(INKS.card, z);
      const crease = zoned(mix(ROOM_TONES.blanket, INKS.ink, 0.3), z);
      const ht = 0.4;
      D.at(x, y, zz, rot, () => {
        // the X legs at each end and the middle, the side rails
        for (const lx of [-len / 2 + 0.06, 0, len / 2 - 0.06]) {
          for (const s of [-1, 1]) D.bar(new Vector3(lx, 0, s * (wid / 2 - 0.04)), new Vector3(lx, ht - 0.06, -s * (wid / 2 - 0.04)), 0.012, frame);
        }
        for (const s of [-1, 1]) D.bar(new Vector3(-len / 2, ht - 0.05, s * (wid / 2)), new Vector3(len / 2, ht - 0.05, s * (wid / 2)), 0.015, frame);
        // the blanket, square at its corners, tucked down the sides
        D.box(0, ht - 0.01, 0, len - 0.02, 0.05, wid + 0.02, blanket);
        for (const s of [-1, 1]) D.box(0, ht - 0.09, s * (wid / 2 + 0.012), len - 0.02, 0.12, 0.006, blanket);
        for (const s of [-1, 1]) D.box(s * (len / 2 - 0.01), ht - 0.09, 0, 0.006, 0.12, wid + 0.03, blanket);
        // the hospital corners' fold, a diagonal crease at each corner
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) D.bar(new Vector3(sx * (len / 2 - 0.0), ht - 0.15, sz * (wid / 2 + 0.016)), new Vector3(sx * (len / 2 - 0.12), ht - 0.03, sz * (wid / 2 + 0.016)), 0.004, crease);
        // the sheet turned down at the head, and the pillow squared on it
        D.box(-len / 2 + 0.42, ht + 0.018, 0, 0.16, 0.012, wid + 0.022, sheet);
        D.box(-len / 2 + 0.2, ht + 0.06, 0, 0.3, 0.08, wid - 0.12, sheet);
      });
      B.blocks.push(centred(x, zz, rot, len + 0.06, wid + 0.08));
      return;
    }
    case 'frame': {
      // a small photo frame standing on a desk, on its strut: with `text`, a Polaroid of two old
      // people laughing on a bench by a lake, its caption on the white border in a hand; without,
      // an old portrait gone sepia (`size` the frame's width and height)
      const [w, h] = t.size ?? [0.13, 0.16];
      const wood = zoned(mix(TONES.wood, INKS.ink, 0.35), z, { wet: 0.3 });
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2, 0, w, h, 0.012, wood);
        D.bar(new Vector3(0, h * 0.7, -0.006), new Vector3(0, 0, -0.07), 0.004, wood);
      });
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      card(B, key, [x + 0.004 * s, y + h / 2, zz + 0.004 * c], rot, w - 0.02, h - 0.02, z, t.text?.length ? polaroidArt(t.text[0]) : portraitArt(), 3200);
      return;
    }
    case 'intercom': {
      // an old building's intercom beside its door: a brushed plate on the wall, the grille of the
      // speaker at the top, then a row a flat (a name on a card, its push-button), `text` the names
      // from the top floor down (`at` the plate's centre on the wall)
      const names = t.text ?? [];
      const rows = Math.max(1, Math.ceil(names.length / 2));
      const w = 0.2;
      const h = 0.12 + rows * 0.045;
      const steel = zoned(mix(mix(INKS.paper, INKS.ink, 0.3), INKS.ochre, 0.08), z, { wet: 0.6 });
      D.at(x, y, zz, rot, () => D.box(0, 0, 0.008, w + 0.02, h + 0.02, 0.016, steel));
      const c = Math.cos(rot);
      const sn = Math.sin(rot);
      card(B, key, [x + 0.005 * sn, y, zz + 0.005 * c], rot, w, h, z, intercomArt(names, rows), 2400);
      return;
    }
    case 'banner': {
      // a banner on the wall, hung from a gilt pole by its cord: cloth to a point at the foot,
      // its border and its arms painted on (a crown over a chevron between three stars), a
      // tassel at the point (`at` the cloth's centre, `size` its width and height)
      const [w, h] = t.size ?? [0.9, 1.5];
      const gilt = zoned(TONES.brass, z, { wet: 0.7 });
      D.at(x, y, zz, rot, () => {
        D.bar(new Vector3(-w / 2 - 0.1, h / 2 + 0.03, 0.035), new Vector3(w / 2 + 0.1, h / 2 + 0.03, 0.035), 0.018, gilt);
        for (const sx of [-1, 1]) D.ball(sx * (w / 2 + 0.12), h / 2 + 0.03, 0.035, 0.03, 0.03, 0.03, gilt, 0);
        // the cord, up to its hook
        D.bar(new Vector3(-w / 2 - 0.05, h / 2 + 0.03, 0.03), new Vector3(0, h / 2 + 0.32, 0.008), 0.005, gilt);
        D.bar(new Vector3(w / 2 + 0.05, h / 2 + 0.03, 0.03), new Vector3(0, h / 2 + 0.32, 0.008), 0.005, gilt);
        D.ball(0, h / 2 + 0.32, 0.008, 0.014, 0.014, 0.01, gilt, 0);
        // the tassel under the point
        D.cylinder(0, -h / 2 - 0.1, 0.035, 0.03, 0.012, 0.1, 8, gilt, { caps: true });
      });
      card(B, key, [x + 0.025 * Math.sin(rot), y, zz + 0.025 * Math.cos(rot)], rot, w, h, z, bannerArt(), 700);
      return;
    }
    case 'mantel': {
      // a marble chimneypiece against the wall: the jambs, the frieze, the shelf, the hearth slab,
      // the black firebox and its logs (no fire), and over it a tall mirror in a gilt frame (`size`
      // [width, the mirror's height]; `tone` the marble)
      const [w, mh] = t.size ?? [1.5, 1.3];
      const hgt = 1.12;
      const dep = 0.36;
      const marble = zoned(toneOf(t.tone, ROOM_TONES.marble), z, { wet: 0.75 });
      const vein = zoned(mix(toneOf(t.tone, ROOM_TONES.marble), INKS.paper, 0.35), z, { wet: 0.75 });
      const black = zoned(mix(INKS.ink, INKS.paper, 0.06), z);
      const log = zoned(mix(mix(TONES.wood, INKS.ochre, 0.25), INKS.paper, 0.1), z);
      const gilt = zoned(TONES.brass, z, { wet: 0.8 });
      const glass = zoned(mix(mix(INKS.paper, INKS.cobalt, 0.2), INKS.ink, 0.42), z, { wet: 1 });
      D.at(x, y, zz, rot, () => {
        for (const sx of [-1, 1]) D.box(sx * (w / 2 - 0.11), (hgt - 0.06) / 2, dep / 2, 0.22, hgt - 0.06, dep - 0.04, marble, { ny: false });
        D.box(0, hgt - 0.17, dep / 2, w - 0.22, 0.2, dep - 0.06, marble);
        D.box(0, hgt - 0.17, dep - 0.025, w * 0.3, 0.06, 0.012, vein);
        D.box(0, hgt - 0.03, dep / 2 + 0.02, w + 0.1, 0.06, dep + 0.06, marble);
        D.box(0, (hgt - 0.27) / 2, 0.08, w - 0.44, hgt - 0.27, 0.16, black, { ny: false });
        D.box(0, 0.02, dep / 2 + 0.14, w + 0.12, 0.04, dep + 0.28, marble);
        // the logs laid in the grate, cold
        D.bar(new Vector3(-0.24, 0.1, 0.2), new Vector3(0.24, 0.1, 0.22), 0.05, log);
        D.bar(new Vector3(-0.22, 0.1, 0.32), new Vector3(0.23, 0.1, 0.3), 0.048, log);
        D.bar(new Vector3(-0.18, 0.19, 0.26), new Vector3(0.2, 0.19, 0.25), 0.045, log);
        // the mirror: its gilt frame, the glass, a crest of scrolls on top
        const my = hgt + 0.06 + mh / 2;
        D.box(0, my, 0.025, w - 0.12, mh, 0.05, gilt);
        D.box(0, my, 0.052, w - 0.3, mh - 0.18, 0.006, glass);
        D.ball(0, my + mh / 2 + 0.05, 0.03, 0.16, 0.09, 0.03, gilt, 0);
        for (const sx of [-1, 1]) D.ball(sx * 0.17, my + mh / 2 + 0.01, 0.03, 0.08, 0.05, 0.025, gilt, 0);
      });
      B.blocks.push(footprint(x, zz, rot, w + 0.12, dep + 0.3));
      return;
    }
    case 'candelabra': {
      // a gilt candelabrum: its foot, the stem, two arms curving up from a knot, three candles,
      // and the flames, lit (`at` its foot on the shelf or the table)
      const gilt = zoned(TONES.brass, z, { wet: 0.8 });
      const wax = zoned(mix(INKS.card, INKS.ochre, 0.12), z);
      const flame: Paint = { color: mix(INKS.sunflower, INKS.card, 0.35), glow: 1, id: nextId(), indoor: true };
      D.at(x, y, zz, rot, () => {
        D.cylinder(0, 0, 0, 0.07, 0.05, 0.025, 12, gilt, { caps: true });
        D.cylinder(0, 0.025, 0, 0.018, 0.014, 0.3, 8, gilt);
        D.ball(0, 0.2, 0, 0.03, 0.03, 0.03, gilt, 0);
        for (const sx of [-1, 1]) {
          D.bar(new Vector3(0, 0.2, 0), new Vector3(sx * 0.11, 0.24, 0), 0.008, gilt);
          D.bar(new Vector3(sx * 0.11, 0.24, 0), new Vector3(sx * 0.13, 0.3, 0), 0.008, gilt);
        }
        for (const cx of [-0.13, 0, 0.13]) {
          const cy = cx === 0 ? 0.325 : 0.3;
          D.cylinder(cx, cy, 0, 0.03, 0.022, 0.02, 10, gilt, { caps: true });
          D.cylinder(cx, cy + 0.02, 0, 0.012, 0.012, 0.14, 8, wax, { caps: true });
          D.ball(cx, cy + 0.185, 0, 0.008, 0.02, 0.008, flame, 0);
        }
      });
      return;
    }
    case 'lowtable': {
      // a low table: a glass top on a brass frame, a cut-glass decanter of something amber and two
      // tumblers on it (`size` [width, depth])
      const [w, d] = t.size ?? [1.1, 0.6];
      const th = 0.42;
      const brass = zoned(TONES.brass, z, { wet: 0.7 });
      const crystal = zoned(mix(mix(INKS.card, INKS.cobalt, 0.08), INKS.paper, 0.2), z, { wet: 1 });
      const whisky = zoned(mix(mix(INKS.ochre, INKS.sunflower, 0.3), INKS.vermilion, 0.12), z, { wet: 1 });
      D.at(x, y, zz, rot, () => {
        for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as Array<[number, number]>) D.box(lx * (w / 2 - 0.03), th / 2, lz * (d / 2 - 0.03), 0.025, th, 0.025, brass, { ny: false });
        for (const lz of [-1, 1]) D.box(0, th - 0.012, lz * (d / 2 - 0.03), w - 0.04, 0.02, 0.02, brass);
        for (const lx of [-1, 1]) D.box(lx * (w / 2 - 0.03), th - 0.012, 0, 0.02, 0.02, d - 0.04, brass);
        // the decanter: its body, the shoulder, the neck, the stopper
        D.cylinder(w * 0.18, th + 0.006, -0.04, 0.055, 0.055, 0.1, 10, whisky, { caps: true });
        D.cylinder(w * 0.18, th + 0.106, -0.04, 0.058, 0.03, 0.06, 10, crystal, { caps: true });
        D.cylinder(w * 0.18, th + 0.166, -0.04, 0.016, 0.016, 0.05, 8, crystal, { caps: true });
        D.ball(w * 0.18, th + 0.235, -0.04, 0.028, 0.028, 0.028, crystal, 0);
        for (const [gx, gz] of [[w * 0.3, 0.08], [w * 0.05, 0.1]] as Array<[number, number]>) {
          D.cylinder(gx, th + 0.006, gz, 0.032, 0.035, 0.03, 10, whisky, { caps: true });
          D.cylinder(gx, th + 0.036, gz, 0.035, 0.036, 0.05, 10, crystal, { caps: true });
        }
      });
      // the glass top, see-through
      const c = Math.cos(rot);
      const sn = Math.sin(rot);
      const corner = (px: number, pz: number): number[] => [x + px * c + pz * sn, y + th + 0.004, zz - px * sn + pz * c];
      B.glass.quadXYZ([...corner(-w / 2, d / 2), ...corner(w / 2, d / 2), ...corner(w / 2, -d / 2), ...corner(-w / 2, -d / 2)], { color: TONES.glass, id: 61 }, 61);
      B.blocks.push(centred(x, zz, rot, w + 0.04, d + 0.04));
      return;
    }
    case 'letter': {
      // an envelope lying on a table, face up: `text[0]` the name in a round hand, `text[1]` the
      // town on the postmark, the stamp in its corner (`at` the table's top under it)
      const paper = zoned(mix(INKS.card, INKS.ochre, 0.08), z);
      D.at(x, y, zz, rot, () => D.box(0, 0.002, 0, 0.2, 0.004, 0.11, paper, { ny: false }));
      const lean = 0.03;
      const n = new Vector3(Math.sin(rot) * Math.sin(lean), Math.cos(lean), Math.cos(rot) * Math.sin(lean));
      B.signs.push({ key, center: new Vector3(x, y + 0.0045, zz), normal: n, width: 0.19, height: 0.1, density: 3000, draw: envelopeArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'recommande': {
      // a recorded letter, opened and laid flat: the sheet unfolded (its two creases), and under
      // it, sticking out, its envelope with the green-and-white «recommandé» slip (`text[0]` the
      // sender's letterhead, `text[1]` the greeting, then the body's lines, the last one the
      // signature; `at` the counter's top under it; the sheet's head toward local -z)
      const paper = zoned(mix(INKS.card, 0xffffff, 0.3), z);
      const env = zoned(mix(INKS.card, INKS.ochre, 0.05), z);
      const up = (r: number) => new Vector3(Math.sin(r) * Math.sin(0.03), Math.cos(0.03), Math.cos(r) * Math.sin(0.03));
      const local = (lx: number, ly: number, lz: number) => new Vector3(x + lx * Math.cos(rot) + lz * Math.sin(rot), y + ly, zz - lx * Math.sin(rot) + lz * Math.cos(rot));
      const indoorSign = (z ?? 'room') === 'room';
      D.at(x, y, zz, rot, () => {
        D.at(-0.04, 0, -0.19, 0.3, () => D.box(0, 0.002, 0, 0.22, 0.004, 0.11, env, { ny: false }));
        D.box(0, 0.0055, 0, 0.21, 0.003, 0.297, paper, { ny: false });
      });
      const er = rot + 0.3;
      const ec = local(-0.04, 0, -0.19);
      B.signs.push({ key: `${key}:env`, center: new Vector3(ec.x, y + 0.0045, ec.z), normal: up(er), width: 0.21, height: 0.1, density: 2600, draw: slipArt(), indoor: indoorSign });
      B.signs.push({ key, center: local(0, 0.0075, 0), normal: up(rot), width: 0.2, height: 0.287, density: 2400, draw: recordedArt(t.text ?? []), indoor: indoorSign });
      return;
    }
    case 'carte': {
      // a bank card left lying on a counter: plain blue, its gold chip, the name in raised
      // capitals, no bank's name on it (`text[0]` the name; `at` the counter's top under it)
      const blue = zoned(mix(INKS.cobalt, INKS.paper, 0.1), z, { wet: 0.4 });
      D.at(x, y, zz, rot, () => D.box(0, 0.0005, 0, 0.0856, 0.001, 0.054, blue, { ny: false }));
      const lean = 0.03;
      const n = new Vector3(Math.sin(rot) * Math.sin(lean), Math.cos(lean), Math.cos(rot) * Math.sin(lean));
      B.signs.push({ key, center: new Vector3(x, y + 0.0013, zz), normal: n, width: 0.0846, height: 0.053, density: 6000, draw: bankCardArt(t.text?.[0] ?? ''), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'pinned': {
      // a small card pinned to a wall by a drawing pin through its top: on it a name written
      // large in a painter's hand, in ochre ink with a stroke under it (`text[0]` the words, `size`
      // [width, height], `at` the wall's face at the card's centre, facing local +z)
      const [w, h] = t.size ?? [0.11, 0.075];
      pinUp(B, x, y, zz, rot, w, h, z, mix(INKS.card, INKS.ochre, 0.1));
      card(B, key, [x, y, zz], rot, w - 0.002, h - 0.002, z, handCardArt(t.text?.[0] ?? ''), 2600);
      return;
    }
    case 'drawing': {
      // a child's crayon drawing pinned to a wall, the sheet landscape: the teacher with her
      // black curls and yellow dress waving from a blue train going off to the right, a sun, a
      // heart, and across the top in wobbly crayon capitals `text[0]`, the date `text[1]` in a
      // corner (`size` [width, height], `at` the wall's face at its centre, facing local +z)
      const [w, h] = t.size ?? [0.297, 0.21];
      pinUp(B, x, y, zz, rot, w, h, z, mix(INKS.card, 0xffffff, 0.4));
      card(B, key, [x, y, zz], rot, w - 0.002, h - 0.002, z, crayonArt(t.text ?? []), 1800);
      return;
    }
    case 'polaroidwall': {
      // Odile's wall for the party: rows of her Polaroids pinned up, each with Lila's small card
      // under it (the back's words copied out), a little crooked as hands pin them; in the middle
      // a gap where the others were moved aside, down to the bottom row (a lamp may hang there), and
      // alone in it the one photo the room looks at:
      // with `text`, the burnt one (her kitchen at night, the caption `text[0]` on its foot in a
      // shaky hand). `at` the wall's face at the wall's centre, facing local +z; `size` [width,
      // height]; a photo every 0.2 m across and 0.24 m down, an odd number each way.
      const { cols, rows, inGap } = polaroidWall(t.size ?? [2.6, 1.2]);
      const frame = zoned(mix(INKS.card, INKS.paper, 0.2), z);
      const slip = zoned(mix(INKS.card, INKS.ochre, 0.1), z);
      const hand = zoned(mix(mix(INKS.ochre, INKS.vermilion, 0.2), INKS.ink, 0.42), z);
      const pin = zoned(INKS.vermilion, z, { wet: 0.7 });
      // the pictures: a ground and what is in it, darker or lighter (faces, the zinc, a dog, a street)
      const grounds = [mix(INKS.ochre, INKS.ink, 0.25), mix(INKS.green, INKS.ink, 0.35), mix(INKS.cobalt, INKS.ink, 0.3), mix(INKS.vermilion, INKS.ink, 0.4), mix(INKS.sunflower, INKS.ochre, 0.4), mix(INKS.card, INKS.cobalt, 0.3)].map((c) => zoned(c, z));
      const subjects = [mix(INKS.card, INKS.vermilion, 0.2), mix(INKS.card, INKS.ochre, 0.3), mix(INKS.ink, INKS.ochre, 0.3), mix(INKS.card, 0xffffff, 0.4)].map((c) => zoned(c, z));
      const R = { v: 9157 + i * 53 };
      const rand = () => {
        R.v = (R.v * 16807) % 2147483647;
        return R.v / 2147483647;
      };
      const c0 = (cols - 1) / 2;
      const r0 = (rows - 1) / 2;
      D.at(x, y, zz, rot, () => {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const gap = inGap(c, r);
            const tilt = (rand() - 0.5) * 0.1;
            const ground = grounds[Math.floor(rand() * grounds.length)];
            const subject = subjects[Math.floor(rand() * subjects.length)];
            const su = (rand() - 0.5) * 0.024;
            const sw = 0.03 + rand() * 0.016;
            const scene = Math.floor(rand() * 5);
            const lines = 1 + Math.floor(rand() * 2);
            if (gap) continue;
            const u = (c - c0) * 0.2 + (rand() - 0.5) * 0.02;
            const v = (r0 - r) * 0.24 + 0.03;
            D.push(new Matrix4().makeTranslation(u, v, 0).multiply(new Matrix4().makeRotationZ(tilt)));
            // the photo: its white frame wider at the foot, the picture, what is in it
            D.box(0, 0, 0.005, 0.088, 0.107, 0.002, frame);
            D.box(0, 0.0085, 0.0062, 0.078, 0.078, 0.001, ground);
            // who or what: one face and shoulders, two side by side, a street (a pale sky over it),
            // a dog asleep on a chair
            const person = (pu: number, k: number) => {
              D.ball(pu, -0.03, 0.0068, sw * 0.62 * k, 0.022 * k, 0.001, subject, 0);
              D.ball(pu, 0.006 + 0.004 * (1 - k), 0.0072, 0.013 * k, 0.016 * k, 0.001, subject, 0);
            };
            if (scene <= 1) person(su, 1);
            else if (scene === 2) {
              person(-0.018, 0.85);
              person(0.019, 0.9);
            } else if (scene === 3) {
              D.box(0, 0.032, 0.0068, 0.078, 0.034, 0.001, subjects[3]);
              D.box(su, -0.004, 0.0072, 0.03, 0.05, 0.001, subject);
            } else {
              D.ball(su, -0.012, 0.0068, 0.026, 0.011, 0.001, subject, 0);
              D.ball(su + 0.022, -0.004, 0.0072, 0.009, 0.008, 0.001, subject, 0);
            }
            D.ball(0, 0.049, 0.02, 0.009, 0.009, 0.007, pin, 1);
            D.pop();
            // Lila's card under it, pinned straight, the words in her ochre hand
            D.push(new Matrix4().makeTranslation(u + (rand() - 0.5) * 0.01, v - 0.09, 0));
            D.box(0, 0, 0.005, 0.078, 0.036, 0.002, slip);
            for (let k = 0; k < lines; k++) D.box(-0.004 + (k ? -0.008 : 0), 0.007 - k * 0.012, 0.0062, k ? 0.046 : 0.058, 0.0035, 0.001, hand);
            D.pop();
          }
        }
      });
      if (t.text?.length) {
        // the burnt one, alone in the gap: its frame browned, pinned straight
        pinUp(B, x, y + 0.03, zz, rot, 0.088, 0.107, z, mix(mix(INKS.card, INKS.ochre, 0.35), INKS.ink, 0.12), 0.004);
        card(B, key, [x, y + 0.03, zz], rot, 0.086, 0.105, z, burntArt(t.text[0]), 3600);
      }
      return;
    }
    case 'oilsketch': {
      // a small canvas on its stretcher, no frame, stood on a shelf and leaned back against what
      // stands behind it (the bottles), its face to the room: Lila's quick oil of the burnt
      // omelette in its black pan, the smoke going up from it in a big grey curl
      // (`at` its foot on the shelf, facing (sin rot, cos rot); `size` [w, h], 40 by 32 cm)
      const [w, h] = t.size ?? [0.4, 0.32];
      const lean = 0.14;
      const deep = 0.018;
      const wood = zoned(mix(TONES.wood, INKS.paper, 0.25), z);
      const linen = zoned(mix(INKS.card, INKS.ochre, 0.18), z);
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeRotationX(-lean));
        // the linen round the edge, tacked to the stretcher behind it
        D.box(0, h / 2, -deep / 2, w, h, deep, linen);
        D.box(0, h / 2, -deep - 0.003, w - 0.03, h - 0.03, 0.006, wood);
        D.pop();
      });
      const up = new Vector3(-Math.sin(rot) * Math.sin(lean), Math.cos(lean), -Math.cos(rot) * Math.sin(lean));
      const n = new Vector3(Math.sin(rot) * Math.cos(lean), Math.sin(lean), Math.cos(rot) * Math.cos(lean));
      const center = new Vector3(x, y, zz).addScaledVector(up, h / 2).addScaledVector(n, 0.0015);
      B.signs.push({ key, center, normal: n, width: w - 0.002, height: h - 0.002, density: 1500, draw: omeletteArt(), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'glass': {
      // a plain old tumbler, empty, standing on a counter: its thick base, the glass a little
      // narrower at the foot, and a thin chip out of its rim on the side toward the room, where
      // the broken edge catches the light (`at` its foot, the chip toward (sin rot, cos rot))
      const r = 0.036;
      const h = 0.1;
      const gap = 0.3;
      const dip = 0.011;
      const clear = { color: TONES.glass, id: 61 } as Paint;
      const rim = zoned(mix(INKS.card, INKS.cobalt, 0.1), z, { wet: 1 });
      const base = zoned(mix(mix(INKS.card, INKS.green, 0.15), INKS.cobalt, 0.08), z, { wet: 1 });
      const chip = zoned(0xffffff, z, { wet: 1 });
      B.glass.at(x, y, zz, rot, () => {
        B.glass.lathe(0, 0, 0, [[r * 0.82, 0], [r * 0.86, 0.012], [r, h], [0, h]], 16, clear, {}, 61);
      });
      D.at(x, y, zz, rot, () => {
        // the heavy base, greenish where the glass is thick
        D.lathe(0, 0, 0, [[r * 0.82, 0], [r * 0.84, 0.012], [0, 0.013]], 16, base, { flat: true });
        // the rim: a thin bright ring, broken by the chip toward the room
        const seg = 24;
        for (let k = 0; k < seg; k++) {
          const a0 = (k / seg) * Math.PI * 2;
          const a1 = ((k + 1) / seg) * Math.PI * 2;
          const mid = (a0 + a1) / 2;
          if (Math.abs(Math.atan2(Math.sin(mid), Math.cos(mid))) < gap) continue;
          D.bar(new Vector3(Math.sin(a0) * r, h, Math.cos(a0) * r), new Vector3(Math.sin(a1) * r, h, Math.cos(a1) * r), 0.0016, rim);
        }
        // the chip: a small notch out of the rim, its broken faces bright, a crack running down
        const L = new Vector3(Math.sin(-gap) * r, h, Math.cos(-gap) * r);
        const R = new Vector3(Math.sin(gap) * r, h, Math.cos(gap) * r);
        const V = new Vector3(0, h - dip, r);
        D.bar(L, V, 0.0018, chip);
        D.bar(V, R, 0.0018, chip);
        D.bar(V, new Vector3(0.003, h - dip - 0.016, r + 0.0005), 0.0007, chip);
      });
      return;
    }
    case 'indexcard': {
      // a white index card lying flat on a counter, ruled in pale blue under one red line at its
      // top, its words printed across it in pressed capitals, as an engraver's card is (`text`
      // the lines; `at` the counter's top under its centre, read from (sin rot, cos rot); 12.5 by
      // 7.5 cm unless `size`)
      const [w, h] = t.size ?? [0.125, 0.075];
      const paper = zoned(mix(INKS.card, 0xffffff, 0.45), z);
      D.at(x, y, zz, rot, () => D.box(0, 0.0004, 0, w, 0.0008, h, paper, { ny: false }));
      const lean = 0.03;
      const n = new Vector3(Math.sin(rot) * Math.sin(lean), Math.cos(lean), Math.cos(rot) * Math.sin(lean));
      B.signs.push({ key, center: new Vector3(x, y + 0.0011, zz), normal: n, width: w - 0.001, height: h - 0.001, density: 4200, draw: indexCardArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'sucrier': {
      // a café's sugar bowl in thick white porcelain: a squat round pot on a short foot, a blue
      // band round its belly, its lid with a knob and a notch for the spoon's handle, a small
      // spoon standing in it (`at` its foot, the notch toward (sin rot, cos rot))
      const porcelain = zoned(mix(INKS.card, 0xffffff, 0.55), z, { wet: 0.6 });
      const band = zoned(mix(INKS.cobalt, INKS.ink, 0.1), z, { wet: 0.5 });
      const steel = zoned(mix(INKS.paper, INKS.ink, 0.3), z, { wet: 0.8 });
      D.at(x, y, zz, rot, () => {
        D.lathe(0, 0, 0, [[0.026, 0], [0.028, 0.006], [0.024, 0.008], [0.04, 0.02], [0.044, 0.036], [0.04, 0.054], [0.036, 0.058], [0, 0.058]], 18, porcelain);
        D.lathe(0, 0.027, 0, [[0.0436, 0], [0.0446, 0.009], [0, 0.009]], 18, band, { flat: true });
        // the lid, a low dome on the rim, and its knob
        D.lathe(0, 0.058, 0, [[0.038, 0], [0.034, 0.008], [0.02, 0.016], [0.009, 0.018], [0.008, 0.024], [0.011, 0.027], [0, 0.03]], 18, porcelain);
        // the notch toward the room, and the spoon's handle coming up through it
        D.box(0, 0.06, 0.035, 0.012, 0.006, 0.008, zoned(mix(INKS.card, INKS.ink, 0.35), z));
        D.bar(new Vector3(0, 0.045, 0.026), new Vector3(0.002, 0.082, 0.05), 0.0022, steel);
        D.ball(0.002, 0.083, 0.051, 0.005, 0.0025, 0.007, steel, 0);
      });
      return;
    }
    case 'glassrow': {
      // a short row of the café's glasses stood apart on a shelf, upright, empty and bare, not
      // yet wrapped: a wine ballon on its stem, a plain tumbler and a small pastis glass, a
      // finger's width between them (`at` the shelf's top under the row's middle, the row
      // running across (sin rot, cos rot), which faces the room)
      const clear = { color: TONES.glass, id: 61 } as Paint;
      const rim = zoned(mix(INKS.card, 0xffffff, 0.6), z, { wet: 1 });
      const shine = zoned(0xffffff, z, { wet: 1 });
      const thick = zoned(mix(mix(INKS.card, INKS.green, 0.15), INKS.cobalt, 0.08), z, { wet: 1 });
      const glasses: Array<{ dx: number; r: number; h: number; body: Array<[number, number]>; foot?: number }> = [
        // the ballon: a round foot, a stem, the bowl swelling then closing a little at the rim
        { dx: -0.065, r: 0.03, h: 0.15, foot: 0.07, body: [[0.028, 0], [0.006, 0.004], [0.004, 0.065], [0.024, 0.08], [0.034, 0.11], [0.03, 0.15], [0, 0.15]] },
        // the tumbler, straight and a little wider at the top
        { dx: 0, r: 0.032, h: 0.095, body: [[0.027, 0], [0.028, 0.012], [0.032, 0.095], [0, 0.095]] },
        // the pastis glass: small, thick-bottomed, flared
        { dx: 0.062, r: 0.028, h: 0.08, body: [[0.02, 0], [0.021, 0.018], [0.028, 0.08], [0, 0.08]] },
      ];
      B.glass.at(x, y, zz, rot, () => {
        for (const g of glasses) B.glass.lathe(g.dx, 0, 0, g.body, 14, clear, {}, 61);
      });
      D.at(x, y, zz, rot, () => {
        for (const g of glasses) {
          // the glass where it is thick, a little greener: the foot, or the heavy bottom
          if (g.foot) D.lathe(g.dx, 0, 0, [[0.028, 0], [0.026, 0.004], [0, 0.005]], 14, thick, { flat: true });
          else D.lathe(g.dx, 0, 0, [[g.body[0][0], 0], [g.body[1][0], g.body[1][1]], [0, g.body[1][1] + 0.001]], 14, thick, { flat: true });
          if (g.foot) D.bar(new Vector3(g.dx, 0.004, 0), new Vector3(g.dx, g.foot, 0), 0.0035, thick);
          // the rim, a thin bright band, and a stroke of light down the side toward the room
          D.lathe(g.dx, g.h - 0.0035, 0, [[g.r + 0.0008, 0], [g.r + 0.0008, 0.0035]], 18, rim);
          const top = g.foot ? 0.11 : g.h - 0.012;
          const bot = g.foot ? 0.082 : 0.02;
          const rt = g.foot ? 0.034 : g.r;
          const rb = g.foot ? 0.026 : g.body[1][0];
          D.bar(new Vector3(g.dx - rb * 0.45, bot, rb * 0.9), new Vector3(g.dx - rt * 0.45, top, rt * 0.9), 0.0016, shine);
        }
      });
      return;
    }
    case 'wishcard': {
      // a clean tumbler on a counter with a small white card stood in front of it and leaned
      // back against it: on the card «Mon vœu» and a few lines in a quick ballpoint hand, too
      // small and too quick to read from a stool, the wish being the learner's own (`text` its
      // first words; `at` the glass's foot, the card's face toward (sin rot, cos rot))
      const r = 0.035;
      const gh = 0.1;
      const [w, h] = t.size ?? [0.1, 0.07];
      const lean = 0.36;
      const clear = { color: TONES.glass, id: 61 } as Paint;
      const rim = zoned(mix(INKS.card, 0xffffff, 0.6), z, { wet: 1 });
      const shine = zoned(0xffffff, z, { wet: 1 });
      const thick = zoned(mix(mix(INKS.card, INKS.green, 0.12), INKS.cobalt, 0.06), z, { wet: 1 });
      const paper = zoned(mix(INKS.card, 0xffffff, 0.6), z);
      const off = r + h * Math.sin(lean) + 0.002;
      B.glass.at(x, y, zz, rot, () => {
        B.glass.lathe(0, 0, 0, [[r * 0.84, 0], [r * 0.86, 0.012], [r, gh], [0, gh]], 16, clear, {}, 61);
      });
      D.at(x, y, zz, rot, () => {
        D.lathe(0, 0, 0, [[r * 0.84, 0], [r * 0.86, 0.012], [0, 0.013]], 16, thick, { flat: true });
        D.lathe(0, gh - 0.0035, 0, [[r + 0.0008, 0], [r + 0.0008, 0.0035]], 18, rim);
        D.bar(new Vector3(r * 0.6, 0.02, r * 0.78), new Vector3(r * 0.66, gh - 0.012, r * 0.72), 0.0016, shine);
        // the card, its foot in front of the glass, its top resting on the glass's side
        D.push(new Matrix4().makeTranslation(0, 0, off).multiply(new Matrix4().makeRotationX(-lean)));
        D.box(0, h / 2, -0.0008, w, h, 0.0016, paper);
        D.pop();
      });
      const f = new Vector3(x + Math.sin(rot) * off, y, zz + Math.cos(rot) * off);
      const up = new Vector3(-Math.sin(rot) * Math.sin(lean), Math.cos(lean), -Math.cos(rot) * Math.sin(lean));
      const n = new Vector3(Math.sin(rot) * Math.cos(lean), Math.sin(lean), Math.cos(rot) * Math.cos(lean));
      const center = f.clone().addScaledVector(up, h / 2).addScaledVector(n, 0.0012);
      B.signs.push({ key, center, normal: n, width: w - 0.002, height: h - 0.002, density: 3200, draw: wishCardArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'bunting': {
      // a party garland left up: a string of small paper pennants, cut by hand and not quite
      // alike, in the painter's colours, tied at both ends and sagging a little between them
      // (`at` the tied end it starts from, running along (sin rot, cos rot); `size` [its length,
      // its sag]; the pennants face across the run, both sides painted)
      const [len, sag] = t.size ?? [2, 0.08];
      const ux = Math.sin(rot);
      const uz = Math.cos(rot);
      const nx = uz;
      const nz = -ux;
      const string = zoned(mix(INKS.ink, INKS.paper, 0.25), z);
      const tones = [INKS.sunflower, INKS.vermilion, INKS.cobalt, INKS.green, INKS.ochre, mix(INKS.card, 0xffffff, 0.4)];
      const point = (u: number) => new Vector3(x + ux * u * len, y - 4 * sag * u * (1 - u), zz + uz * u * len);
      const seg = Math.max(6, Math.round(len / 0.12));
      for (let k = 0; k < seg; k++) D.bar(point(k / seg), point((k + 1) / seg), 0.0022, string);
      // the knots at either end
      for (const u of [0, 1]) {
        const p0 = point(u);
        D.ball(p0.x, p0.y, p0.z, 0.012, 0.01, 0.012, string, 0);
      }
      const pw = 0.13;
      const ph = 0.15;
      const n = Math.floor((len - 0.1) / 0.19);
      const start = (len - (n - 1) * 0.19) / 2;
      for (let i = 0; i < n; i++) {
        const u0 = (start + i * 0.19 - pw / 2) / len;
        const u1 = (start + i * 0.19 + pw / 2) / len;
        const a = point(u0);
        const b = point(u1);
        // hand cut: each tip a little off the middle, a little longer or shorter
        const jit = ((i * 37) % 7) / 7 - 0.5;
        const mid = point((u0 + u1) / 2 + (jit * 0.02) / len);
        const tip = new Vector3(mid.x, mid.y - ph * (0.9 + 0.15 * (((i * 53) % 5) / 4)), mid.z);
        // a breath of tilt across the run, as paper hangs
        tip.x += nx * 0.012 * jit;
        tip.z += nz * 0.012 * jit;
        const paint = zoned(tones[(i * 5) % tones.length], z);
        D.quadXYZ([a.x, a.y, a.z, b.x, b.y, b.z, tip.x, tip.y, tip.z, tip.x, tip.y, tip.z], paint);
        D.quadXYZ([b.x, b.y, b.z, a.x, a.y, a.z, tip.x, tip.y, tip.z, tip.x, tip.y, tip.z], paint);
      }
      return;
    }
    case 'opensuitcase': {
      // a soft suitcase lying open on the floor, its lid up and leaned back past upright on its
      // hinge, a few clothes folded in the tray (the ochre scarf on top, its end hanging over the front), an elastic band across
      // the lid's lining; with `text`, a folded café card tucked flat under that band, `text[0]`
      // the name in a painter's hand, `text[1]` the café's name printed small over it (`at` the
      // tray's centre on the floor, the lid's lining facing (sin rot, cos rot); `size` [w, d])
      const [w, d] = t.size ?? [0.62, 0.42];
      const tray = 0.2;
      const shellT = 0.06;
      const open = (105 * Math.PI) / 180;
      const tone = toneOf(t.tone, mix(INKS.green, INKS.ink, 0.35));
      const shell = zoned(tone, z, { wet: 0.2 });
      const edge = zoned(mix(tone, INKS.ink, 0.35), z);
      const lining = zoned(mix(INKS.card, INKS.cobalt, 0.12), z);
      const band = zoned(mix(INKS.ink, INKS.cobalt, 0.25), z);
      const clothes = [mix(INKS.paper, INKS.ink, 0.3), mix(INKS.cobalt, INKS.ink, 0.35), mix(INKS.card, INKS.paper, 0.2)].map((c) => zoned(c, z));
      const scarf = zoned(mix(INKS.ochre, INKS.sunflower, 0.25), z);
      const wall = 0.015;
      const lid = new Matrix4().makeTranslation(0, tray, -d / 2).multiply(new Matrix4().makeRotationX(-open));
      D.at(x, y, zz, rot, () => {
        // the tray: its floor and four walls, the zip's dark line round its rim
        D.box(0, 0.01, 0, w, 0.02, d, shell, { ny: false });
        for (const s of [-1, 1]) {
          D.box(s * (w / 2 - wall / 2), tray / 2, 0, wall, tray, d, shell);
          D.box(0, tray / 2, s * (d / 2 - wall / 2), w - 2 * wall, tray, wall, shell);
        }
        for (const s of [-1, 1]) {
          D.box(s * (w / 2), tray - 0.004, 0, 0.022, 0.008, d + 0.004, edge);
          D.box(0, tray - 0.004, s * (d / 2), w + 0.004, 0.008, 0.022, edge);
        }
        D.box(0, 0.025, 0, w - 2 * wall - 0.002, 0.01, d - 2 * wall - 0.002, lining, { ny: false });
        // the clothes, folded in three piles, the ochre scarf laid over them
        D.box(-w * 0.24, 0.07, 0.01, w * 0.42, 0.08, d * 0.78, clothes[0]);
        D.box(w * 0.2, 0.06, -0.02, w * 0.46, 0.06, d * 0.7, clothes[1]);
        D.box(w * 0.22, 0.105, -0.01, w * 0.36, 0.03, d * 0.5, clothes[2]);
        D.box(-w * 0.05, 0.122, 0.0, w * 0.2, 0.014, d * 0.9, scarf);
        // its end slipped over the front wall and hanging down outside
        D.box(-w * 0.05, tray + 0.006, d / 2 - 0.01, w * 0.2, 0.012, 0.05, scarf);
        D.box(-w * 0.05, tray - 0.07, d / 2 + 0.012, w * 0.2, 0.15, 0.01, scarf);
        // the lid, up on its hinge at the back: its shell, the lining, the band across it
        D.push(lid);
        D.box(0, shellT / 2, d / 2, w, shellT, d, shell);
        for (const s of [-1, 1]) {
          D.box(s * (w / 2), 0.004, d / 2, 0.022, 0.008, d + 0.004, edge);
          D.box(0, 0.004, d / 2 + s * (d / 2), w + 0.004, 0.008, 0.022, edge);
        }
        D.box(0, -0.005, d / 2, w - 2 * wall, 0.002, d - 2 * wall, lining, { ny: false });
        D.box(0, -0.009, d * 0.55, w - 2 * wall, 0.004, d * 0.12, band, { ny: false });
        D.pop();
      });
      if (t.text?.length) {
        // the card tucked under the band, its lower edge out of sight
        const [cw, ch] = [0.13, 0.09];
        const M = new Matrix4().makeTranslation(x, y, zz).multiply(new Matrix4().makeRotationY(rot)).multiply(lid);
        const center = new Vector3(0.06, -0.0075, d * 0.61 + ch / 2 - 0.012).applyMatrix4(M);
        const n = new Vector3(0, -1, 0).transformDirection(M);
        B.signs.push({ key, center, normal: n, width: cw, height: ch, density: 2800, draw: cafeCardArt(t.text), indoor: (z ?? 'room') === 'room' });
      }
      B.blocks.push(centred(x, zz, rot, w + 0.06, d + 0.12));
      return;
    }
    case 'notecard': {
      // a small Christmas card stood up and leaned well back against what is behind it (a desk
      // lamp's stem), a sprig of holly at its top, `text` its lines in a quick ballpoint hand, no
      // signature (`at` its foot on the desk, facing (sin rot, cos rot); `size` [w, h], 9 by 14 cm)
      const [w, h] = t.size ?? [0.09, 0.14];
      const lean = 0.6;
      const paper = zoned(mix(INKS.card, 0xffffff, 0.3), z);
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeRotationX(-lean));
        D.box(0, h / 2, -0.001, w, h, 0.002, paper);
        D.pop();
      });
      const up = new Vector3(-Math.sin(rot) * Math.sin(lean), Math.cos(lean), -Math.cos(rot) * Math.sin(lean));
      const n = new Vector3(Math.sin(rot) * Math.cos(lean), Math.sin(lean), Math.cos(rot) * Math.cos(lean));
      const center = new Vector3(x, y, zz).addScaledVector(up, h / 2).addScaledVector(n, 0.0015);
      B.signs.push({ key, center, normal: n, width: w - 0.002, height: h - 0.002, density: 3000, draw: noteCardArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'paperbag': {
      // a brown paper bag from the baker's, stood up on its square bottom, its top folded over
      // twice and creased flat (`at` its foot, its front facing (sin rot, cos rot); `size`
      // [w, h], its depth half its width)
      const [w, h] = t.size ?? [0.14, 0.2];
      const d = w * 0.6;
      const kraft = zoned(mix(INKS.ochre, INKS.card, 0.5), z);
      const fold = zoned(mix(mix(INKS.ochre, INKS.card, 0.35), INKS.ink, 0.15), z);
      const crease = zoned(mix(mix(INKS.ochre, INKS.card, 0.35), INKS.ink, 0.3), z);
      D.at(x, y, zz, rot, () => {
        // the body, a touch narrower at its shoulders where the paper was pinched shut
        D.box(0, (h - 0.03) / 2, 0, w, h - 0.03, d, kraft);
        D.box(0, h - 0.03 + 0.008, 0, w - 0.006, 0.016, d * 0.4, kraft);
        // the top folded over twice toward the front, its flap lying on the front face
        D.box(0, h - 0.012, d * 0.08, w - 0.004, 0.024, d * 0.38, fold);
        D.box(0, h - 0.045, d / 2 + 0.003, w - 0.004, 0.045, 0.004, fold);
        D.box(0, h - 0.068, d / 2 + 0.0055, w - 0.004, 0.003, 0.002, crease);
        // the side gussets' crease, a dark line down each side
        for (const sx of [-1, 1]) D.box(sx * (w / 2 + 0.001), (h - 0.08) / 2 + 0.02, 0, 0.002, h - 0.1, 0.004, crease);
      });
      return;
    }
    case 'replycard': {
      // a small correspondence card stood on its long edge and leaned back against something (a
      // till's front), its words to the room: `text` the lines in a neat ink hand, the last one the
      // signature (`at` the card's foot on the counter, facing (sin rot, cos rot); 14 by 9 cm)
      const [w, h] = t.size ?? [0.14, 0.09];
      const lean = 0.22;
      const paper = zoned(mix(INKS.card, 0xffffff, 0.35), z);
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeRotationX(-lean));
        D.box(0, h / 2, -0.001, w, h, 0.002, paper);
        D.pop();
      });
      const up = new Vector3(-Math.sin(rot) * Math.sin(lean), Math.cos(lean), -Math.cos(rot) * Math.sin(lean));
      const n = new Vector3(Math.sin(rot) * Math.cos(lean), Math.sin(lean), Math.cos(rot) * Math.cos(lean));
      const center = new Vector3(x, y, zz).addScaledVector(up, h / 2).addScaledVector(n, 0.0015);
      B.signs.push({ key, center, normal: n, width: w - 0.002, height: h - 0.002, density: 3200, draw: replyCardArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'snapshot': {
      // an instant photo pinned to a wall, its white frame wider at the foot: Odile at the zinc,
      // her short white hair and moss-green cardigan, laughing at something out of the frame; with
      // `text`, another photo of her by day, its caption on the foot in a hand
      // (`at` the wall's face at its centre, facing local +z; 8.8 by 10.7 cm)
      const [w, h] = [0.088, 0.107];
      pinUp(B, x, y, zz, rot, w, h, z, mix(INKS.card, INKS.paper, 0.2), 0.004);
      card(B, key, [x, y, zz], rot, w - 0.002, h - 0.002, z, snapshotArt(t.text?.[0] ?? ''), 3600);
      return;
    }
    case 'rug': {
      // a rug on the floor: a red field, a dark border with its stripes, a medallion in the
      // middle, the fringe at both ends (`size` [width, depth])
      const [w, d] = t.size ?? [2.4, 1.7];
      const pile = zoned(mix(TONES.oxblood, INKS.ink, 0.2), z);
      const fringe = zoned(mix(INKS.card, INKS.ochre, 0.2), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.004, 0, w, 0.008, d, pile, { ny: false });
        for (const sx of [-1, 1]) D.box(sx * (w / 2 + 0.03), 0.002, 0, 0.06, 0.004, d - 0.04, fringe, { ny: false });
      });
      const lean = 0.02;
      const n = new Vector3(Math.sin(rot) * Math.sin(lean), Math.cos(lean), Math.cos(rot) * Math.sin(lean));
      B.signs.push({ key, center: new Vector3(x, y + 0.0095, zz), normal: n, width: w, height: d, density: 260, draw: rugArt(), indoor: (z ?? 'room') === 'room' });
      return;
    }
    case 'poster': {
      // a poster taped to the wall, its slogan in big capitals, a line a `text` entry; each one
      // its own colour, sea green, poster red or paper by turn (`size` its width and height)
      const [w, h] = t.size ?? [0.6, 0.85];
      card(B, key, [x, y, zz], rot, w, h, z, posterArt(t.text ?? [], i % 3), 520);
      const tape = zoned(mix(INKS.card, INKS.ochre, 0.12), z);
      D.at(x, y, zz, rot, () => {
        for (const [px, py] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as Array<[number, number]>) D.box((px * (w - 0.03)) / 2, (py * (h - 0.03)) / 2, 0.016, 0.07, 0.025, 0.002, tape);
      });
      return;
    }
    case 'map': {
      // a map of the city's waterways pinned up: the Seine across the foot, the canal Saint-Martin
      // up from it to the basin, the canals de l'Ourcq and Saint-Denis out of the basin, red pins
      // along them (`text`: its title, then the names, Seine, canal, basin, Ourcq, Saint-Denis)
      const [w, h] = t.size ?? [0.9, 0.65];
      card(B, key, [x, y, zz], rot, w, h, z, waterwaysArt(t.text ?? []), 640);
      const pin = zoned(INKS.vermilion, z);
      D.at(x, y, zz, rot, () => {
        for (const [px, py] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as Array<[number, number]>) D.ball((px * (w - 0.04)) / 2, (py * (h - 0.04)) / 2, 0.02, 0.009, 0.009, 0.009, pin, 0);
      });
      return;
    }
    case 'projection': {
      // a spreadsheet thrown on a white wall by a projector: the light's square a little bright
      // on the paint, the title in capitals, then a row a `text` entry («label | value»)
      const [w, h] = t.size ?? [1.9, 1.2];
      card(B, key, [x, y, zz], rot, w, h, z, sheetArt(t.text ?? []), 480);
      return;
    }
    case 'projector': {
      // a small projector on a desk, its lens on local +z and lit, its cable off the back
      const body = zoned(mix(INKS.paper, INKS.ink, 0.2), z, { wet: 0.3 });
      const dark = zoned(mix(INKS.ink, INKS.cobalt, 0.2), z);
      const lens: Paint = { color: mix(INKS.card, INKS.sunflower, 0.25), glow: 1, id: nextId(), indoor: true };
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.045, 0, 0.26, 0.08, 0.2, body, { ny: false });
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) D.box(sx * 0.1, 0.003, sz * 0.07, 0.025, 0.006, 0.025, dark);
        D.cylinder(0.06, 0.012, 0.1, 0.034, 0.034, 0.02, 12, dark, { caps: true });
        D.box(-0.06, 0.087, -0.03, 0.08, 0.004, 0.06, dark);
        D.bar(new Vector3(0, 0.04, -0.1), new Vector3(0.05, 0.003, -0.4), 0.012, dark);
      });
      // the lens, a disc of light facing the wall
      const c = Math.cos(rot);
      const sn = Math.sin(rot);
      B.dry.at(x + 0.06 * c + 0.112 * sn, y + 0.045, zz - 0.06 * sn + 0.112 * c, rot, () => B.dry.ball(0, 0, 0, 0.028, 0.028, 0.006, lens, 1, { smooth: true }));
      return;
    }
    case 'plant': {
      // a pot plant in need of water: a clay pot, a few long leaves still green and the
      // outer ones gone yellow and brown, all drooping over the rim (`size` [the pot's height,
      // the leaves' reach])
      const [ph, reach] = t.size ?? [0.22, 0.35];
      const clay = zoned(mix(TONES.pot, INKS.paper, 0.15), z);
      const earth = zoned(mix(INKS.ochre, INKS.ink, 0.65), z);
      const greens = [mix(INKS.green, INKS.sunflower, 0.25), mix(INKS.green, INKS.ochre, 0.45), mix(INKS.ochre, INKS.paper, 0.2), mix(INKS.ochre, INKS.ink, 0.4)].map((cc) => zoned(cc, z));
      const r = ph * 0.55;
      D.at(x, y, zz, rot, () => {
        D.cylinder(0, 0, 0, r * 0.75, r, ph, 12, clay, { caps: true });
        D.cylinder(0, ph - 0.01, 0, r * 0.95, r * 0.95, 0.012, 12, earth, { caps: true });
      });
      const leaves = 7;
      for (let k = 0; k < leaves; k++) {
        const a = rot + (k / leaves) * Math.PI * 2 + (k % 2) * 0.3;
        const tired = k % 3 === 0 ? 3 : k % 2 === 0 ? 2 : k < 3 ? 0 : 1;
        const out = reach * (0.55 + 0.45 * ((k * 37) % 10) / 10);
        const droop = tired >= 2 ? 0.75 : 0.35;
        D.at(x, y + ph, zz, a, () => {
          const mid = new Vector3(0, 0.08 + out * 0.25, out * 0.45);
          const tip = new Vector3(0, 0.08 + out * 0.25 - out * droop, out * 0.85);
          D.bar(new Vector3(0, 0, 0.01), mid, 0.008, greens[Math.min(1, tired)]);
          D.ball(0, (mid.y + tip.y) / 2 + 0.01, (mid.z + tip.z) / 2, 0.035, 0.014, out * 0.28, greens[tired], 1);
        });
      }
      return;
    }
    case 'fern': {
      // a fern in a pot on a stand, alive and green, its fronds arching out; a spray bottle of
      // water beside it on the stand (`size` [the stand's height, the fronds' reach])
      const [sh, reach] = t.size ?? [0.7, 0.45];
      const wood = zoned(mix(TONES.wood, INKS.ink, 0.2), z);
      const clay = zoned(mix(TONES.pot, INKS.paper, 0.1), z);
      const frond = zoned(mix(INKS.green, INKS.sunflower, 0.32), z);
      const deep = zoned(mix(INKS.green, INKS.ink, 0.12), z);
      const bottle = zoned(mix(INKS.cobalt, INKS.card, 0.55), z, { wet: 0.5 });
      const nozzle = zoned(mix(INKS.ink, INKS.paper, 0.2), z);
      D.at(x, y, zz, rot, () => {
        D.cylinder(0, sh - 0.03, 0, 0.24, 0.24, 0.03, 16, wood, { caps: true });
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          D.bar(new Vector3(Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17), new Vector3(Math.sin(a) * 0.13, sh - 0.03, Math.cos(a) * 0.13), 0.025, wood);
        }
        D.cylinder(0, sh, 0, 0.1, 0.13, 0.17, 12, clay, { caps: true });
        // the spray bottle at the stand's edge
        D.cylinder(0.17, sh, 0.05, 0.03, 0.03, 0.15, 10, bottle, { caps: true });
        D.box(0.17, sh + 0.17, 0.05, 0.03, 0.04, 0.05, nozzle);
        D.box(0.17, sh + 0.14, 0.072, 0.012, 0.04, 0.012, nozzle);
      });
      const fronds = 11;
      for (let k = 0; k < fronds; k++) {
        const a = rot + (k / fronds) * Math.PI * 2 + (k % 2) * 0.2;
        const out = reach * (0.75 + 0.25 * (((k * 53) % 10) / 10));
        const paint = k % 3 === 0 ? deep : frond;
        D.at(x, y + sh + 0.16, zz, a, () => {
          const p0 = new Vector3(0, 0, 0.02);
          const p1 = new Vector3(0, 0.16, out * 0.45);
          const p2 = new Vector3(0, 0.1, out * 0.85);
          const p3 = new Vector3(0, -0.06, out);
          D.bar(p0, p1, 0.006, paint);
          D.bar(p1, p2, 0.006, paint);
          D.bar(p2, p3, 0.005, paint);
          // the leaflets, a flat blade along each stretch
          D.ball(0, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2, 0.028, 0.006, out * 0.24, paint, 1);
          D.ball(0, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2, 0.024, 0.006, out * 0.22, paint, 1);
          D.ball(0, (p2.y + p3.y) / 2, (p2.z + p3.z) / 2, 0.016, 0.006, out * 0.1, paint, 1);
        });
      }
      return;
    }
    case 'leek': {
      // a leek from the market lying on a desk, along local x: the white shaft, the roots, the
      // dark green leaves fanned at its end
      const white = zoned(mix(INKS.card, INKS.green, 0.06), z);
      const pale = zoned(mix(INKS.green, INKS.card, 0.55), z);
      const leaf = zoned(mix(INKS.green, INKS.ink, 0.08), z);
      const root = zoned(mix(INKS.ochre, INKS.paper, 0.45), z);
      D.at(x, y, zz, rot, () => {
        D.bar(new Vector3(-0.2, 0.018, 0), new Vector3(0.04, 0.018, 0), 0.034, white);
        D.bar(new Vector3(0.04, 0.019, 0), new Vector3(0.12, 0.02, 0), 0.032, pale);
        for (let k = 0; k < 4; k++) D.bar(new Vector3(-0.2, 0.016, (k - 1.5) * 0.008), new Vector3(-0.24, 0.006 + (k % 2) * 0.01, (k - 1.5) * 0.02), 0.004, root);
        for (const [dz, dy, len] of [[-0.05, 0.01, 0.3], [0.0, 0.03, 0.34], [0.05, 0.012, 0.28], [0.02, 0.022, 0.25]] as Array<[number, number, number]>) {
          D.bar(new Vector3(0.12, 0.02, 0), new Vector3(0.12 + len, dy, dz), 0.028, leaf);
        }
      });
      return;
    }
    case 'mug': {
      // a mug, none of them matching: its colour by its place in the room's list, its handle on
      // local +x, a brown line of coffee inside
      const colours = [mix(INKS.vermilion, INKS.paper, 0.2), mix(INKS.cobalt, INKS.paper, 0.35), mix(INKS.sunflower, INKS.paper, 0.15), mix(INKS.green, INKS.paper, 0.3), INKS.card];
      const glaze = zoned(colours[i % colours.length], z, { wet: 0.4 });
      const coffee = zoned(mix(INKS.ochre, INKS.ink, 0.62), z);
      D.at(x, y, zz, rot, () => {
        D.cylinder(0, 0, 0, 0.042, 0.045, 0.095, 14, glaze, { caps: true });
        D.cylinder(0, 0.07, 0, 0.039, 0.039, 0.02, 14, coffee, { caps: true });
        D.bar(new Vector3(0.042, 0.075, 0), new Vector3(0.07, 0.065, 0), 0.012, glaze);
        D.bar(new Vector3(0.07, 0.065, 0), new Vector3(0.07, 0.03, 0), 0.012, glaze);
        D.bar(new Vector3(0.07, 0.03, 0), new Vector3(0.042, 0.022, 0), 0.012, glaze);
      });
      return;
    }
    case 'roll': {
      // a long paper banner rolled up and tied with string, standing on its end and leaning on
      // whatever is at local +z: the paper's cream, the paint showing at the roll's ends and along
      // the edge of its last turn, two ties of twine with their knots (`size` [length, radius])
      const [len, r] = t.size ?? [1.3, 0.055];
      // about 19° off the vertical, the top resting on what it leans on
      const lean = 0.33;
      const paper = zoned(mix(INKS.card, INKS.ochre, 0.1), z);
      const inner = zoned(mix(INKS.card, INKS.ochre, 0.22), z);
      const core = zoned(mix(INKS.ochre, INKS.ink, 0.55), z);
      const paints = [mix(INKS.vermilion, INKS.paper, 0.1), mix(INKS.cobalt, INKS.paper, 0.15), mix(INKS.sunflower, INKS.ochre, 0.2)].map((c) => zoned(c, z));
      const twine = zoned(mix(INKS.ochre, INKS.paper, 0.4), z);
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeRotationX(lean));
        D.cylinder(0, 0, 0, r, r, len, 16, paper, { caps: true });
        // the ends: the turns of paper round the core, a ring of paint in them
        for (const ey of [-0.002, len - 0.002]) {
          D.cylinder(0, ey, 0, r * 0.82, r * 0.82, 0.006, 16, inner, { caps: true });
          D.cylinder(0, ey - 0.001, 0, r * 0.62, r * 0.62, 0.009, 16, paints[0], { caps: true });
          D.cylinder(0, ey - 0.002, 0, r * 0.48, r * 0.48, 0.012, 16, inner, { caps: true });
          D.cylinder(0, ey - 0.003, 0, r * 0.22, r * 0.22, 0.015, 10, core, { caps: true });
        }
        // the last turn's edge down the roll, the paint just showing under it
        D.box(r * 0.72, len / 2, r * 0.72, 0.006, len - 0.02, 0.022, paper);
        for (let k = 0; k < 7; k++) D.box(r * 0.76, 0.12 + k * ((len - 0.24) / 6), r * 0.62, 0.004, 0.07 + (k % 3) * 0.03, 0.012, paints[k % paints.length]);
        // two ties of twine, a knot and its ends
        for (const ty of [len * 0.27, len * 0.73]) {
          D.cylinder(0, ty, 0, r + 0.004, r + 0.004, 0.008, 16, twine);
          D.ball(0, ty + 0.004, r + 0.008, 0.011, 0.009, 0.009, twine, 0);
          D.bar(new Vector3(0, ty, r + 0.012), new Vector3(0.012, ty - 0.06, r + 0.02), 0.004, twine);
          D.bar(new Vector3(0, ty, r + 0.012), new Vector3(-0.01, ty - 0.05, r + 0.024), 0.004, twine);
        }
        D.pop();
      });
      return;
    }
    case 'drape': {
      // a cloth banner pegged to dry over the backs of two chairs pulled out side by side: its
      // painted face hangs on local +z, a hem's width folded over the top rails to the back and
      // pegged there; the end on local -x hemmed, the one on +x freshly cut (frayed), the offcut
      // and the scissors on the floor beside it (`at` the middle of the span on the floor, under
      // the rails; `size` [length, drop]; `text` the words painted on)
      const [len, drop] = t.size ?? [1.76, 0.56];
      const half = len / 2;
      // just over the chairs' top rails (`chair`: 0.925 m), each 0.42 m long, at ±(half - 0.21)
      const top = 0.937;
      const back = zoned(mix(INKS.card, INKS.ochre, 0.14), z);
      const fold = zoned(mix(INKS.card, INKS.ochre, 0.1), z);
      const offcut = zoned(mix(INKS.card, INKS.ochre, 0.08), z);
      const red = zoned(mix(INKS.vermilion, INKS.paper, 0.08), z);
      const steel = zoned(mix(INKS.paper, INKS.ink, 0.35), z, { wet: 0.7 });
      const grip = zoned(mix(INKS.vermilion, INKS.ink, 0.2), z);
      const peg = zoned(mix(TONES.wood, INKS.paper, 0.35), z);
      D.at(x, y, zz, rot, () => {
        // the cloth's back behind the painted face (the card), the hem over the rails, the flap behind
        D.box(0, top - drop / 2, 0.019, len, drop, 0.004, back, { pz: false });
        D.box(0, top + 0.001, 0, len, 0.008, 0.046, fold);
        D.box(0, top - 0.05, -0.022, len, 0.1, 0.005, fold);
        // two wooden pegs on each chair's back
        for (const cx of [-(half - 0.21), half - 0.21]) {
          for (const dx of [-0.12, 0.12]) {
            D.box(cx + dx, top - 0.035, -0.03, 0.016, 0.09, 0.012, peg);
            D.box(cx + dx, top - 0.035, -0.043, 0.016, 0.09, 0.012, peg);
          }
        }
        // the cut end's threads, loose
        for (let k = 0; k < 9; k++) {
          const v = top - 0.04 - k * ((drop - 0.08) / 8);
          D.bar(new Vector3(half, v, 0.022), new Vector3(half + 0.016 + (k % 3) * 0.007, v - 0.02 - (k % 2) * 0.012, 0.024), 0.0025, fold);
        }
        // the offcut on the floor, crumpled in three folds, a stroke of paint across it
        D.push(new Matrix4().makeTranslation(half + 0.2, 0, 0.32).multiply(new Matrix4().makeRotationY(0.35)));
        D.box(0, 0.003, -0.12, 0.26, 0.004, 0.2, offcut, { ny: false });
        D.push(new Matrix4().makeTranslation(0, 0.012, 0.02).multiply(new Matrix4().makeRotationX(0.14)));
        D.box(0, 0, 0, 0.25, 0.004, 0.14, offcut, { ny: false });
        D.pop();
        D.box(0.01, 0.006, 0.15, 0.24, 0.004, 0.14, offcut, { ny: false });
        D.box(-0.04, 0.0095, -0.1, 0.04, 0.0015, 0.16, red, { ny: false });
        D.pop();
        // the scissors, open
        D.push(new Matrix4().makeTranslation(half + 0.06, 0.008, 0.62).multiply(new Matrix4().makeRotationY(-0.7)));
        D.bar(new Vector3(0, 0, 0), new Vector3(0.16, 0, 0.012), 0.01, steel);
        D.bar(new Vector3(0, 0.002, 0.012), new Vector3(0.16, 0.002, -0.004), 0.01, steel);
        for (const sz of [-0.032, 0.044]) D.cylinder(-0.045, 0, sz, 0.026, 0.026, 0.01, 10, grip, { caps: true });
        D.pop();
      });
      // the painted face: the card is the cloth itself, its folds, hem and cut drawn on
      const fz = 0.009;
      card(B, key, [x + fz * Math.sin(rot), y + top - drop / 2, zz + fz * Math.cos(rot)], rot, len, drop, z, clothArt(t.text ?? ['']), 420);
      // the chairs under the cloth are not walked through (the offcut and the scissors, flat on the floor, are)
      B.blocks.push(centred(x - 0.185 * Math.sin(rot), zz - 0.185 * Math.cos(rot), rot, len + 0.04, 0.48));
      return;
    }
    case 'sink': {
      // an old kitchen sink against the wall: a white glazed stoneware basin on a painted
      // cupboard (two doors), a wooden draining board on local +x, the plug on its chain, a
      // brass tap out of the wall over the basin with its cross handle (`size` [width]; the
      // basin's inside: floor 0.86 m, centre at local x -w/2 + 0.3, z 0.26, 0.46 by 0.36; the
      // tap's arm runs from the wall to z 0.2 at 1.18 m, over the basin's centre)
      const w = t.size?.[0] ?? 0.9;
      const d = 0.52;
      const bx = -w / 2 + 0.3;
      const paint = zoned(toneOf(t.tone, mix(mix(INKS.green, INKS.paper, 0.72), INKS.card, 0.2)), z, { wet: 0.2 });
      const seam = zoned(mix(toneOf(t.tone, mix(INKS.green, INKS.paper, 0.72)), INKS.ink, 0.3), z);
      const glaze = zoned(mix(INKS.card, 0xffffff, 0.3), z, { wet: 0.7 });
      const inside = zoned(mix(INKS.card, INKS.paper, 0.6), z, { wet: 0.8 });
      const wood = zoned(mix(TONES.wood, INKS.paper, 0.3), z, { wet: 0.3 });
      const groove = zoned(mix(TONES.wood, INKS.ink, 0.2), z);
      const brass = zoned(TONES.brass, z, { wet: 0.7 });
      const dark = zoned(mix(INKS.ink, INKS.paper, 0.2), z);
      D.at(x, y, zz, rot, () => {
        // the cupboard, its doors and their knobs
        D.box(0, 0.39, d / 2, w, 0.78, d - 0.02, paint, { ny: false });
        D.box(0, 0.05, d - 0.01, w - 0.04, 0.1, 0.01, seam);
        D.box(0, 0.44, d - 0.005, 0.008, 0.66, 0.006, seam);
        for (const u of [-0.06, 0.06]) D.ball(u, 0.62, d + 0.005, 0.016, 0.016, 0.016, brass, 0);
        // the basin: its floor, four walls, the thick rim
        D.box(bx, 0.8, d / 2, 0.58, 0.06, d - 0.04, glaze);
        D.box(bx, 0.862, d / 2, 0.46, 0.004, 0.36, inside);
        D.box(bx, 0.915, 0.04, 0.58, 0.11, 0.06, glaze);
        D.box(bx, 0.915, d - 0.04, 0.58, 0.11, 0.06, glaze);
        for (const sx of [-1, 1]) D.box(bx + sx * 0.26, 0.915, d / 2, 0.06, 0.11, d - 0.04, glaze);
        // the plug hole and the plug on its chain, hooked on the rim
        D.cylinder(bx, 0.864, d / 2, 0.022, 0.022, 0.003, 10, dark, { flat: true, caps: true });
        D.cylinder(bx + 0.12, 0.864, d / 2 + 0.06, 0.02, 0.02, 0.012, 10, dark, { caps: true });
        D.bar(new Vector3(bx + 0.12, 0.876, d / 2 + 0.06), new Vector3(bx + 0.2, 0.97, d - 0.05), 0.003, brass);
        // the draining board, its grooves running down to the basin
        const rx = (w / 2 - 0.02 + (bx + 0.29)) / 2;
        const rw = w / 2 - 0.02 - (bx + 0.29);
        if (rw > 0.08) {
          D.box(rx, 0.8, d / 2, rw, 0.04, d - 0.04, wood);
          for (let k = 0; k < 5; k++) D.box(rx, 0.821, 0.1 + k * ((d - 0.2) / 4), rw - 0.04, 0.003, 0.012, groove);
        }
        // the tap: its arm out of the wall over the basin, the spout, the cross handle
        D.cylinder(bx, 1.16, 0.0, 0.03, 0.03, 0.04, 10, brass, { caps: true });
        D.bar(new Vector3(bx, 1.18, 0.0), new Vector3(bx, 1.18, 0.2), 0.022, brass);
        D.bar(new Vector3(bx, 1.18, 0.2), new Vector3(bx, 1.1, 0.215), 0.018, brass);
        D.bar(new Vector3(bx, 1.19, 0.07), new Vector3(bx, 1.26, 0.07), 0.01, brass);
        D.bar(new Vector3(bx - 0.04, 1.26, 0.07), new Vector3(bx + 0.04, 1.26, 0.07), 0.009, brass);
        D.bar(new Vector3(bx, 1.26, 0.03), new Vector3(bx, 1.26, 0.11), 0.009, brass);
      });
      B.blocks.push(footprint(x, zz, rot, w + 0.04, d + 0.04));
      return;
    }
    case 'soak': {
      // a frying pan left to soak in a sink: the pan on the basin's floor at a slight tilt, its
      // handle up on the front rim, filled with water gone dark over its burnt bottom, a crust of
      // black round the inside where it caught, a little foam of washing-up liquid to one side
      // (`at` the basin's floor at its centre; `size` the basin's inside [across, deep], the pan
      // kept inside it; the handle toward local +z)
      const [bw, bd] = t.size ?? [0.46, 0.36];
      const r = Math.min(0.13, bw / 2 - 0.03, bd / 2 - 0.02);
      const steel = zoned(mix(INKS.ink, INKS.paper, 0.3), z, { wet: 0.5 });
      const burnt = zoned(mix(INKS.ink, INKS.ochre, 0.08), z);
      const crust = zoned(mix(mix(INKS.ink, INKS.ochre, 0.3), INKS.vermilion, 0.06), z);
      const water = zoned(mix(mix(INKS.ink, INKS.ochre, 0.16), INKS.paper, 0.05), z, { wet: 1 });
      const handle = zoned(mix(TONES.wood, INKS.ink, 0.45), z, { wet: 0.2 });
      const foam = zoned(mix(INKS.card, 0xffffff, 0.4), z, { wet: 0.6 });
      const k = r / 0.13;
      D.at(x, y, zz, rot, () => {
        D.push(new Matrix4().makeTranslation(0, 0.004, -0.02).multiply(new Matrix4().makeRotationX(-0.1)));
        D.lathe(0, 0, 0, [[0.095 * k, 0], [r, 0.045], [r - 0.004, 0.049]], 18, steel);
        D.lathe(0, 0, 0, [[r - 0.004, 0.049], [0.09 * k, 0.008], [0, 0.008]], 18, burnt);
        // the black crust thick on the inside wall, above the water
        D.lathe(0, 0, 0, [[r - 0.007, 0.044], [r - 0.02, 0.03], [r - 0.026, 0.026]], 18, crust);
        // the water in it, dark over the burnt bottom, and the foam gathered on one side
        D.cylinder(0, 0.026, 0, r - 0.026, r - 0.026, 0.002, 18, water, { flat: true, caps: true });
        const bubbles: Array<[number, number, number]> = [[-0.06, -0.04, 0.016], [-0.075, -0.01, 0.012], [-0.045, -0.065, 0.011], [-0.085, -0.045, 0.009], [-0.03, -0.03, 0.008]];
        bubbles.forEach(([fx, fz, br]) => D.ball(fx * k, 0.029, fz * k, br, br * 0.5, br, foam, 0));
        // the handle, out of the water and up onto the front rim
        D.bar(new Vector3(0, 0.04, r - 0.005), new Vector3(0, 0.1, r + 0.17), 0.024, handle);
        D.bar(new Vector3(0, 0.038, r - 0.012), new Vector3(0, 0.05, r + 0.025), 0.014, steel);
        D.pop();
      });
      return;
    }
    case 'towel': {
      // a tea towel folded in three and hung over a bar to dry (a tap's arm, a rail): linen with a
      // red stripe near each end, the two halves hanging either side, one longer (`at` the top of
      // the fold, on the bar; the bar runs along local z; `size` [width along the bar, drop])
      const [w, drop] = t.size ?? [0.15, 0.26];
      const linen = zoned(mix(INKS.card, INKS.ochre, 0.06), z);
      const shade = zoned(mix(mix(INKS.card, INKS.ochre, 0.1), INKS.ink, 0.05), z);
      const stripe = zoned(mix(INKS.vermilion, INKS.paper, 0.12), z);
      D.at(x, y, zz, rot, () => {
        D.box(0, 0.012, 0, 0.034, 0.012, w, linen);
        for (const [sx, h, p] of [[-1, drop, linen], [1, drop * 0.72, shade]] as Array<[number, number, Paint]>) {
          D.box(sx * 0.017, 0.006 - h / 2, 0, 0.005, h, w, p);
          // the stripe, a hand from the hem, on the outer face
          D.box(sx * 0.0205, 0.006 - h + 0.06, 0, 0.002, 0.018, w + 0.001, stripe);
          D.box(sx * 0.0205, 0.006 - h + 0.035, 0, 0.002, 0.006, w + 0.001, stripe);
        }
      });
      return;
    }
    case 'tuque': {
      // a knitted wool tuque put down on a table, crown up: the turned-up cuff ribbed in a darker
      // blue, a cream band knitted round the crown, the crown gone soft and leaning to one side,
      // a fat cream pompom on top (`size` [r], the cuff's radius; the crown leans toward local +x)
      const r = t.size?.[0] ?? 0.095;
      const k = r / 0.095;
      const wool = zoned(mix(INKS.cobalt, INKS.paper, 0.2), z);
      const rib = zoned(mix(INKS.cobalt, INKS.ink, 0.32), z);
      const ridge = zoned(mix(INKS.cobalt, INKS.paper, 0.1), z);
      const band = zoned(mix(INKS.card, INKS.ochre, 0.08), z);
      const pom = zoned(mix(INKS.card, INKS.ochre, 0.05), z);
      D.at(x, y, zz, rot, () => {
        // off a head the crown slumps: sheared toward +x, its foot still flat on the table
        D.push(new Matrix4().set(1, 0.42, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
        D.lathe(0, 0, 0, [[0.094 * k, 0], [0.099 * k, 0.008 * k], [0.1 * k, 0.05 * k], [0.094 * k, 0.058 * k], [0, 0.058 * k]], 24, rib);
        // the rib: knit ridges up the cuff, lighter than the furrows between them
        for (let n = 0; n < 28; n++) {
          const a = (n / 28) * Math.PI * 2;
          D.at(Math.sin(a) * 0.099 * k, 0.029 * k, Math.cos(a) * 0.099 * k, a, () => D.box(0, 0, 0, 0.0075 * k, 0.044 * k, 0.004 * k, ridge));
        }
        // the crown: blue, a cream band, blue again up to the top
        const crown: Array<[number, number]> = [[0.091, 0], [0.091, 0.022], [0.088, 0.04], [0.08, 0.06], [0.064, 0.078], [0.04, 0.09], [0, 0.094]];
        const at = (i: number): [number, number] => [crown[i][0] * k, crown[i][1] * k];
        D.lathe(0, 0.056 * k, 0, [at(0), at(1)], 24, wool, { flat: true });
        D.lathe(0, 0.056 * k, 0, [at(1), [0.0905 * k, 0.034 * k]], 24, band, { flat: true });
        D.lathe(0, 0.056 * k, 0, [[0.0905 * k, 0.034 * k], at(2), at(3), at(4), at(5), at(6)], 24, wool);
        // the pompom, a fluff of balls
        const top = 0.146 * k;
        D.ball(0, top + 0.03 * k, 0, 0.04 * k, 0.034 * k, 0.04 * k, pom, 2);
        const puffs: Array<[number, number, number]> = [[0.024, 0.036, 0.012], [-0.022, 0.032, 0.016], [0.008, 0.05, -0.02], [-0.012, 0.02, -0.026], [0.026, 0.02, -0.01], [-0.026, 0.044, -0.004]];
        puffs.forEach(([px, py, pz]) => D.ball(px * k, top + py * k, pz * k, 0.02 * k, 0.018 * k, 0.02 * k, pom, 0));
        D.pop();
      });
      return;
    }
    case 'gaze': {
      // nothing to draw: a point you look at from where you can stand (a window up the street),
      // so the story can be tapped where the quarter already draws it
      return;
    }
    case 'armoire': {
      // a tall wardrobe against the wall: two panelled doors, a key in one, a cornice on top
      const [w, h] = t.size ?? [1.1, 2.2];
      const dd = 0.55;
      const wood = zoned(toneOf(t.tone, mix(TONES.wood, INKS.ink, 0.15)), z, { wet: 0.15 });
      const panel = zoned(mix(toneOf(t.tone, mix(TONES.wood, INKS.ink, 0.15)), INKS.ink, 0.18), z);
      const brass = zoned(TONES.brass, z, { wet: 0.6 });
      D.at(x, y, zz, rot, () => {
        D.box(0, h / 2 + 0.06, dd / 2, w, h - 0.12, dd, wood);
        D.box(0, 0.03, dd / 2 + 0.02, w + 0.04, 0.06, dd + 0.04, wood, { ny: false });
        D.box(0, h + 0.04, dd / 2 + 0.03, w + 0.12, 0.08, dd + 0.08, wood);
        D.box(0, h / 2 + 0.06, dd + 0.004, 0.008, h - 0.2, 0.006, panel);
        for (const s of [-1, 1]) {
          for (const [py, ph] of [[0.62, 0.7], [1.52, 0.85]]) D.box((s * w) / 4, py, dd + 0.006, w / 2 - 0.16, ph, 0.012, panel);
        }
        D.box(0.06, 1.1, dd + 0.015, 0.015, 0.05, 0.02, brass);
      });
      B.blocks.push(footprint(x, zz, rot, w + 0.12, dd + 0.08));
      return;
    }
    default:
      return;
  }
}

/** A rectangle round (x, z) turned by `rot`, `w` across its front and `d` deep. */
function footprint(x: number, z: number, rot: number, w: number, d: number): XZ[] {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]].map(([px, pz]): XZ => [x + px * c + pz * s, z - px * s + pz * c]);
}

/** A rectangle centred on (x, z), turned by `rot`, `w` across its front and `d` deep. */
function centred(x: number, z: number, rot: number, w: number, d: number): XZ[] {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([px, pz]): XZ => [x + px * c + pz * s, z - px * s + pz * c]);
}

/** A phone's lit screen: the ticket's lines, the first in bold (the screen is the light here). */
function phoneArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.cobalt, 0.06));
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.2));
    ctx.fillRect(0, 0, w, h * 0.16);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = css(INKS.ink);
    lines.forEach((text, i) => {
      let s = Math.round(w * (i === 0 ? 0.15 : 0.1));
      ctx.font = SANS(s, i === 0 ? 700 : 500);
      while (s > 6 && ctx.measureText(text).width > w * 0.9) {
        s -= 1;
        ctx.font = SANS(s, i === 0 ? 700 : 500);
      }
      ctx.fillText(text, w / 2, h * (0.36 + i * 0.13));
    });
  };
}

/**
 * Marin's plan, drawn by hand: the café's room with its long tables and the booth at the back,
 * and the back room's square with what it will be. `text`: the title, the back room's label
 * (written over two lines inside its square), then the labels of the room.
 */
function planArt(text: string[]) {
  const [title = '', back = '', ...room] = text;
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.paper, 0.15));
    ctx.fillRect(0, 0, w, h);
    const pencil = css(mix(INKS.ink, INKS.paper, 0.4));
    const felt = css(mix(INKS.cobalt, INKS.ink, 0.25));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = felt;
    let s = Math.round(h * 0.085);
    ctx.font = SANS(s, 700);
    while (s > 6 && ctx.measureText(title).width > w * 0.9) ctx.font = SANS(--s, 700);
    ctx.fillText(title, w / 2, h * 0.09);
    // the café's room, the back room beside it
    const y0 = h * 0.2;
    const y1 = h * 0.92;
    const xa = w * 0.05;
    const xb = w * 0.6;
    const xc = w * 0.95;
    ctx.strokeStyle = pencil;
    ctx.lineWidth = Math.max(2, w * 0.006);
    ctx.strokeRect(xa, y0, xb - xa, y1 - y0);
    ctx.strokeStyle = felt;
    ctx.lineWidth = Math.max(2, w * 0.008);
    ctx.strokeRect(xb, y0, xc - xb, (y1 - y0) * 0.66);
    // the door between them
    ctx.fillStyle = css(mix(INKS.card, INKS.paper, 0.15));
    ctx.fillRect(xb - 2, y0 + (y1 - y0) * 0.08, 5, (y1 - y0) * 0.1);
    // the zinc along the back, the long tables, the booth
    ctx.strokeStyle = pencil;
    ctx.lineWidth = Math.max(1.5, w * 0.004);
    ctx.strokeRect(xb - w * 0.07, y0 + (y1 - y0) * 0.25, w * 0.035, (y1 - y0) * 0.55);
    for (const ty of [0.5, 0.72]) ctx.strokeRect(xa + w * 0.05, y0 + (y1 - y0) * ty, w * 0.36, (y1 - y0) * 0.08);
    ctx.strokeRect(xa + w * 0.02, y0 + (y1 - y0) * 0.06, w * 0.2, (y1 - y0) * 0.1);
    // the labels
    ctx.fillStyle = felt;
    const label = (t: string, cx: number, cy: number, max: number, size: number) => {
      let k = Math.round(size);
      ctx.font = SANS(k, 700);
      while (k > 5 && ctx.measureText(t).width > max) ctx.font = SANS(--k, 700);
      ctx.fillText(t, cx, cy);
    };
    const words = back.split(' ');
    const cut = Math.max(1, Math.ceil(words.length / 3));
    const lines = words.length > 2 ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [back];
    const bcx = (xb + xc) / 2;
    const bcy = y0 + (y1 - y0) * 0.33;
    lines.forEach((t, k) => label(t, bcx, bcy + (k - (lines.length - 1) / 2) * h * 0.1, (xc - xb) * 0.86, h * 0.085));
    // in the room: by the long tables, by the booth, by the zinc (fractions of the room's plan)
    const spots: Array<[number, number, number]> = [[0.42, 0.42, 0.6], [0.22, 0.24, 0.36], [0.8, 0.88, 0.25]];
    room.forEach((t, k) => {
      const [px, py, max] = spots[k] ?? [0.42, 0.3, 0.6];
      label(t, xa + (xb - xa) * px, y0 + (y1 - y0) * py, (xb - xa) * max, h * 0.055);
    });
  };
}

/** A poster: a coloured sheet (sea green, poster red, paper), a slogan in white or ink capitals, a line each. */
/** A banner's words painted by hand: capitals in red, each a little off its line, a cobalt shadow, the paint run under a few. */
function clothArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const rand = seeded(2512).next;
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.08));
    ctx.fillRect(0, 0, w, h);
    // the folds of a cloth hung up wet: soft darker bands down it
    for (let k = 0; k < 9; k++) {
      const fx = w * (0.06 + k * 0.11 + (rand() - 0.5) * 0.04);
      const fw = w * (0.02 + rand() * 0.03);
      const g = ctx.createLinearGradient(fx - fw, 0, fx + fw, 0);
      g.addColorStop(0, 'rgba(120, 90, 40, 0)');
      g.addColorStop(0.5, `rgba(120, 90, 40, ${0.08 + rand() * 0.07})`);
      g.addColorStop(1, 'rgba(120, 90, 40, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(fx - fw, 0, fw * 2, h);
    }
    // the hem along the top and down the far end, its stitches
    ctx.fillStyle = 'rgba(120, 90, 40, 0.16)';
    ctx.fillRect(0, 0, w, h * 0.07);
    ctx.fillRect(0, 0, w * 0.018, h);
    ctx.strokeStyle = 'rgba(80, 60, 30, 0.45)';
    ctx.lineWidth = Math.max(1, h * 0.006);
    ctx.setLineDash([h * 0.025, h * 0.02]);
    ctx.beginPath();
    ctx.moveTo(w * 0.012, h * 0.06);
    ctx.lineTo(w, h * 0.06);
    ctx.moveTo(w * 0.014, h * 0.06);
    ctx.lineTo(w * 0.014, h);
    ctx.stroke();
    ctx.setLineDash([]);
    // the cut end: no hem, the weave loose along it
    ctx.strokeStyle = 'rgba(120, 90, 40, 0.5)';
    ctx.lineWidth = Math.max(1, h * 0.004);
    for (let k = 0; k < 40; k++) {
      const fy = (k / 40) * h + rand() * 3;
      ctx.beginPath();
      ctx.moveTo(w - 1, fy);
      ctx.lineTo(w - w * (0.004 + rand() * 0.01), fy + rand() * 4);
      ctx.stroke();
    }
    const n = Math.max(1, lines.length);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, row) => {
      // the painter ran out of room at the cut: the left margin wider than the right
      const left = w * 0.06;
      const right = w * 0.015;
      let s = Math.round(((h * 0.93) / n) * 0.5);
      ctx.font = SANS(s, 800);
      const fit = () => Array.from(line).reduce((sum, ch) => sum + ctx.measureText(ch).width * 1.08, 0);
      while (s > 6 && fit() > w - left - right) ctx.font = SANS(--s, 800);
      let px = w - right - fit();
      const cy = h * 0.07 + (h * 0.93 * (row + 0.5)) / n;
      Array.from(line).forEach((ch) => {
        const cw = ctx.measureText(ch).width * 1.08;
        const dy = (rand() - 0.5) * s * 0.12;
        const turn = (rand() - 0.5) * 0.09;
        ctx.save();
        ctx.translate(px + cw / 2, cy + dy);
        ctx.rotate(turn);
        ctx.fillStyle = css(mix(INKS.cobalt, INKS.paper, 0.2));
        ctx.fillText(ch, s * 0.05, s * 0.05);
        ctx.fillStyle = css(mix(INKS.vermilion, INKS.paper, 0.06));
        ctx.fillText(ch, 0, 0);
        ctx.restore();
        // a run of paint under some letters, still wet
        if (ch.trim() && rand() < 0.28) {
          ctx.fillStyle = css(mix(INKS.vermilion, INKS.paper, 0.15));
          const rx = px + cw * (0.3 + rand() * 0.4);
          const rl = s * (0.15 + rand() * 0.3);
          ctx.fillRect(rx, cy + dy + s * 0.36, Math.max(2, s * 0.05), rl);
          ctx.beginPath();
          ctx.arc(rx + Math.max(2, s * 0.05) / 2, cy + dy + s * 0.36 + rl, Math.max(2, s * 0.045), 0, Math.PI * 2);
          ctx.fill();
        }
        px += cw;
      });
    });
  };
}

function posterArt(lines: string[], variant: number) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const grounds = [mix(INKS.green, INKS.paper, 0.12), mix(INKS.vermilion, INKS.paper, 0.08), mix(INKS.card, INKS.ochre, 0.06)];
    const inks = [INKS.card, INKS.card, mix(INKS.green, INKS.ink, 0.3)];
    ctx.fillStyle = css(grounds[variant]);
    ctx.fillRect(0, 0, w, h);
    // a band and a wave at the foot: water
    ctx.strokeStyle = css(mix(inks[variant], grounds[variant], 0.35));
    ctx.lineWidth = Math.max(2, h * 0.012);
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      const y0 = h * (0.8 + k * 0.05);
      for (let px = 0; px <= w; px += w / 24) ctx.lineTo(px, y0 + Math.sin((px / w) * Math.PI * 4 + k) * h * 0.012);
      ctx.stroke();
    }
    ctx.fillStyle = css(inks[variant]);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const n = Math.max(1, lines.length);
    lines.forEach((line, k) => {
      let s = Math.round(h * (0.62 / n) * 0.62);
      ctx.font = SANS(s, 800);
      while (s > 6 && ctx.measureText(line).width > w * 0.86) ctx.font = SANS(--s, 800);
      ctx.fillText(line, w / 2, h * 0.1 + (h * 0.62 * (k + 0.5)) / n);
    });
  };
}

/** A map of the waterways, drawn plain: the Seine, the canal up to its basin, the two canals out of it, red pins. */
function waterwaysArt(text: string[]) {
  const [title = '', seine = '', canal = '', basin = '', ourcq = '', denis = ''] = text;
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.07));
    ctx.fillRect(0, 0, w, h);
    const water = css(mix(INKS.cobalt, INKS.paper, 0.35));
    const ink = css(mix(INKS.ink, INKS.paper, 0.2));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // the Seine, a wide curve across the foot
    ctx.strokeStyle = water;
    ctx.lineWidth = h * 0.06;
    ctx.beginPath();
    ctx.moveTo(w * 0.02, h * 0.7);
    ctx.bezierCurveTo(w * 0.3, h * 0.95, w * 0.6, h * 0.8, w * 0.98, h * 0.93);
    ctx.stroke();
    // the canal Saint-Martin up from it to the basin, then the Ourcq east and Saint-Denis north
    ctx.lineWidth = h * 0.022;
    ctx.beginPath();
    ctx.moveTo(w * 0.52, h * 0.86);
    ctx.lineTo(w * 0.5, h * 0.62);
    ctx.lineTo(w * 0.44, h * 0.42);
    ctx.lineTo(w * 0.5, h * 0.33);
    ctx.stroke();
    ctx.lineWidth = h * 0.045;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.33);
    ctx.lineTo(w * 0.58, h * 0.27);
    ctx.stroke();
    ctx.lineWidth = h * 0.02;
    ctx.beginPath();
    ctx.moveTo(w * 0.58, h * 0.27);
    ctx.lineTo(w * 0.97, h * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h * 0.27);
    ctx.lineTo(w * 0.6, h * 0.04);
    ctx.stroke();
    // the pins
    ctx.fillStyle = css(INKS.vermilion);
    for (const [px, py] of [[0.5, 0.7], [0.47, 0.5], [0.54, 0.3], [0.8, 0.23], [0.59, 0.12]] as Array<[number, number]>) {
      ctx.beginPath();
      ctx.arc(w * px, h * py, h * 0.018, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    const label = (t: string, px: number, py: number, size: number, align: CanvasTextAlign = 'left') => {
      ctx.textAlign = align;
      ctx.font = SERIF(Math.round(h * size), 600);
      ctx.fillText(t, w * px, h * py);
    };
    label(title, 0.04, 0.08, 0.075);
    label(seine, 0.1, 0.94, 0.05);
    label(canal, 0.53, 0.56, 0.045);
    label(basin, 0.62, 0.34, 0.042);
    label(ourcq, 0.95, 0.13, 0.042, 'right');
    label(denis, 0.63, 0.06, 0.042);
  };
}

/** A spreadsheet thrown on the wall: the light's square, a title row, then «label | value» rows in a grid. */
function sheetArt(text: string[]) {
  const [title = '', ...rows] = text;
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.cobalt, 0.04));
    ctx.fillRect(0, 0, w, h);
    // the light falls off a little at the corners
    const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.62);
    g.addColorStop(0, 'rgba(255,250,235,0)');
    g.addColorStop(1, 'rgba(120,120,140,0.22)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const m = w * 0.05;
    // the title band
    ctx.fillStyle = css(mix(INKS.green, INKS.paper, 0.1));
    ctx.fillRect(m, m, w - 2 * m, h * 0.17);
    ctx.fillStyle = css(INKS.card);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let s = Math.round(h * 0.1);
    ctx.font = SANS(s, 800);
    while (s > 6 && ctx.measureText(title).width > w * 0.84) ctx.font = SANS(--s, 800);
    ctx.fillText(title, w / 2, m + h * 0.085);
    // the grid
    const top = m + h * 0.21;
    const n = Math.max(1, rows.length);
    const rh = (h - top - m) / n;
    const split = w * 0.58;
    ctx.strokeStyle = css(mix(INKS.ink, INKS.paper, 0.6));
    ctx.lineWidth = Math.max(1, h * 0.004);
    for (let k = 0; k <= n; k++) {
      ctx.beginPath();
      ctx.moveTo(m, top + k * rh);
      ctx.lineTo(w - m, top + k * rh);
      ctx.stroke();
    }
    for (const gx of [m, split, w - m]) {
      ctx.beginPath();
      ctx.moveTo(gx, top);
      ctx.lineTo(gx, top + n * rh);
      ctx.stroke();
    }
    rows.forEach((row, k) => {
      const [label, value = ''] = row.split('|').map((v) => v.trim());
      const cy = top + (k + 0.5) * rh;
      const last = k === rows.length - 1;
      ctx.fillStyle = css(last ? mix(INKS.vermilion, INKS.ink, 0.15) : mix(INKS.ink, INKS.cobalt, 0.2));
      ctx.font = SANS(Math.round(rh * 0.42), last ? 800 : 600);
      ctx.textAlign = 'left';
      ctx.fillText(label, m + w * 0.025, cy);
      ctx.textAlign = 'right';
      ctx.fillText(value, w - m - w * 0.025, cy);
    });
  };
}

/** A folder's cover on a fridge door: buff card, its strap, and a white label in felt-tip capitals. */
function folderFaceArt(label: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.ochre, INKS.paper, 0.55));
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(mix(INKS.ink, INKS.cobalt, 0.2));
    ctx.fillRect(w * 0.8, 0, w * 0.035, h);
    ctx.fillStyle = css(INKS.paper);
    ctx.fillRect(w * 0.1, h * 0.14, w * 0.62, h * 0.3);
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.25));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = label.split(' ');
    const lines = words.length > 2 ? [words.slice(0, 2).join(' '), words.slice(2).join(' ')] : [label];
    let s = Math.round(h * 0.09);
    ctx.font = SANS(s, 700);
    while (s > 6 && Math.max(...lines.map((l) => ctx.measureText(l).width)) > w * 0.56) ctx.font = SANS(--s, 700);
    lines.forEach((l, k) => ctx.fillText(l, w * 0.41, h * (0.29 + (k - (lines.length - 1) / 2) * 0.11)));
  };
}

/**
 * A card written in a quick hand, a line a paragraph, wrapped to the card; the last paragraph
 * stops where it stops (an unfinished line is written as it is, with no full stop).
 */
function noteArt(paragraphs: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.paper, 0.6));
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.35));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const pad = w * 0.07;
    const wrap = (size: number) => {
      ctx.font = SERIF(size, 500);
      const rows: string[] = [];
      for (const p of paragraphs) {
        let row = '';
        for (const word of p.split(' ')) {
          const next = row ? `${row} ${word}` : word;
          if (row && ctx.measureText(next).width > w - 2 * pad) {
            rows.push(row);
            row = word;
          } else row = next;
        }
        rows.push(row);
      }
      return rows;
    };
    let size = Math.round(h * 0.1);
    let rows = wrap(size);
    while (size > 6 && rows.length * size * 1.22 > h - 2 * pad) rows = wrap(--size);
    rows.forEach((r, k) => ctx.fillText(r, pad, pad + size + k * size * 1.22));
  };
}

/**
 * A drawing in felt-tip from a dinner that went wrong: a pan with its omelette, the smoke going
 * up in three curls, and the smoke alarm in the corner shouting. No one in it.
 */
function drawingArt() {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(INKS.paper);
    ctx.fillRect(0, 0, w, h);
    const ink = css(mix(INKS.ink, INKS.cobalt, 0.2));
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, w * 0.012);
    // the pan, its handle out to the left, the omelette in it
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.ellipse(w * 0.46, h * 0.74, w * 0.2, h * 0.09, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.27, h * 0.76);
    ctx.lineTo(w * 0.06, h * 0.86);
    ctx.stroke();
    ctx.fillStyle = css(mix(INKS.ochre, INKS.paper, 0.15));
    ctx.beginPath();
    ctx.ellipse(w * 0.47, h * 0.73, w * 0.13, h * 0.05, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // the smoke, three curls
    ctx.strokeStyle = css(mix(INKS.ink, INKS.paper, 0.45));
    for (const k of [0, 1, 2]) {
      const sx = w * (0.38 + k * 0.08);
      ctx.beginPath();
      ctx.moveTo(sx, h * 0.62);
      ctx.bezierCurveTo(sx - w * 0.05, h * 0.5, sx + w * 0.05, h * 0.4, sx - w * 0.02, h * 0.26);
      ctx.stroke();
    }
    // the alarm on the ceiling, top right, and its shout
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.ellipse(w * 0.82, h * 0.14, w * 0.07, h * 0.05, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = css(INKS.vermilion);
    for (const k of [0, 1, 2]) {
      ctx.beginPath();
      ctx.moveTo(w * (0.74 - k * 0.02), h * (0.24 + k * 0.05));
      ctx.lineTo(w * (0.68 - k * 0.04), h * (0.3 + k * 0.07));
      ctx.stroke();
    }
    ctx.fillStyle = css(INKS.vermilion);
    ctx.font = SANS(Math.round(h * 0.12), 800);
    ctx.textAlign = 'center';
    ctx.fillText('BIIIP', w * 0.8, h * 0.42);
  };
}

/** Bubble wrap seen close: rows of soft bubbles, each with its catch of light, no outline. */
function bubbleArt() {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(mix(INKS.paper, INKS.card, 0.3), INKS.cobalt, 0.06));
    ctx.fillRect(0, 0, w, h);
    const r = Math.max(3, h * 0.035);
    const step = r * 2.6;
    for (let row = 0, y = r * 1.4; y < h; row++, y += step * 0.87) {
      for (let x = (row % 2 ? step / 2 : 0) + r * 1.2; x < w; x += step) {
        ctx.fillStyle = css(mix(mix(INKS.paper, INKS.card, 0.15), INKS.cobalt, 0.1));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = css(INKS.paper);
        ctx.beginPath();
        ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
}

/** A crate's stencil: the first line in red, the rest in black, sprayed through a stencil. */
function stencilArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const sizes = [0.14, 0.22, 0.09];
    const ys = [0.22, 0.5, 0.76];
    lines.forEach((t, k) => {
      ctx.fillStyle = css(k === 0 ? mix(INKS.vermilion, INKS.ink, 0.15) : mix(INKS.ink, INKS.paper, 0.08));
      let s = Math.round(h * (sizes[k] ?? 0.09));
      ctx.font = SANS(s, 800);
      while (s > 6 && ctx.measureText(t).width > w * 0.92) ctx.font = SANS(--s, 800);
      ctx.fillText(t, w / 2, h * (ys[k] ?? 0.76 + (k - 2) * 0.12));
    });
    // the stencil's bridges: thin gaps across the letters
    ctx.globalCompositeOperation = 'destination-out';
    for (let k = 0; k < 40; k++) ctx.fillRect((k / 40) * w + w * 0.008, 0, Math.max(1, w * 0.002), h);
    ctx.globalCompositeOperation = 'source-over';
  };
}

/**
 * A small oil in its gilt frame, leaning on the wall with its face to it: the frame's back in
 * raw wood and the gilt showing at its edge, the stretcher with its keys, the linen, and on the
 * linen what is written there (`text`, a line each: the first in ink, the rest in pencil).
 */
function framedBack(B: Build, t: RoomThing, i: number, key: string) {
  const D = B.dry;
  const z = t.zone;
  const rot = t.rot ?? 0;
  const [x, y, zz] = t.at;
  const [w, h] = t.size ?? [0.6, 0.5];
  const fw = 0.075;
  const linen = zoned(mix(INKS.card, INKS.ochre, 0.22), z);
  const wood = zoned(mix(TONES.wood, INKS.paper, 0.22), z);
  const back = zoned(mix(TONES.wood, INKS.ink, 0.2), z);
  const gilt = zoned(TONES.brass, z, { wet: 0.8 });
  const out = 0.13;
  const tilt = Math.asin(Math.min(0.5, out / h));
  D.at(x, y, zz, rot, () => {
    D.push(new Matrix4().makeTranslation(0, 0, out + 0.02).multiply(new Matrix4().makeRotationX(-tilt)));
    // the frame: its back in wood, the gilt moulding round its outer edge
    D.box(0, fw / 2, -0.02, w, fw, 0.04, back);
    D.box(0, h - fw / 2, -0.02, w, fw, 0.04, back);
    for (const sx of [-1, 1]) D.box(sx * (w / 2 - fw / 2), h / 2, -0.02, fw, h - 2 * fw, 0.04, back);
    D.box(0, 0.006, -0.03, w + 0.02, 0.012, 0.06, gilt);
    D.box(0, h - 0.006, -0.03, w + 0.02, 0.012, 0.06, gilt);
    for (const sx of [-1, 1]) D.box(sx * (w / 2 + 0.004), h / 2, -0.03, 0.012, h, 0.06, gilt);
    // the linen's back, and the stretcher bars over it
    D.box(0, h / 2, 0.002, w - 2 * fw + 0.03, h - 2 * fw + 0.03, 0.004, linen);
    const iw = w - 2 * fw;
    const ih = h - 2 * fw;
    D.box(0, fw + 0.015, 0.012, iw, 0.03, 0.02, wood);
    D.box(0, h - fw - 0.015, 0.012, iw, 0.03, 0.02, wood);
    for (const sx of [-1, 1]) D.box(sx * (iw / 2 - 0.015), h / 2, 0.012, 0.03, ih - 0.06, 0.02, wood);
    D.pop();
  });
  // what is written on the linen, between the bars
  const c = Math.cos(rot);
  const sn = Math.sin(rot);
  const yc = h / 2;
  const zc = 0.0045;
  const ly = yc * Math.cos(tilt) + zc * Math.sin(tilt);
  const lz = -yc * Math.sin(tilt) + zc * Math.cos(tilt) + out + 0.02;
  const n = new Vector3(sn * Math.cos(tilt), Math.sin(tilt), c * Math.cos(tilt));
  B.signs.push({ key, center: new Vector3(x + lz * sn, y + ly, zz + lz * c), normal: n, width: w - 2 * fw - 0.07, height: h - 2 * fw - 0.07, density: 2600, draw: inscriptionArt(t.text ?? []), indoor: (z ?? 'room') === 'room' });
  B.blocks.push(footprint(x, zz, rot, w + 0.1, out + 0.1));
  void i;
}

/** Lines written on the back of a canvas: the first in ink, firm; the rest in pencil, shaky. */
function inscriptionArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.22));
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    lines.forEach((line, k) => {
      const ink = k === 0;
      ctx.save();
      ctx.translate(w / 2, h * (lines.length === 1 ? 0.5 : 0.3 + (0.42 * k) / Math.max(1, lines.length - 1)));
      ctx.rotate(ink ? -0.02 : 0.035);
      ctx.fillStyle = css(ink ? mix(INKS.ink, INKS.cobalt, 0.35) : mix(INKS.ink, INKS.paper, 0.38));
      let sz = Math.round(h * (ink ? 0.16 : 0.13));
      ctx.font = SERIF(sz, ink ? 600 : 400);
      while (sz > 6 && ctx.measureText(line).width > w * 0.92) ctx.font = SERIF(--sz, ink ? 600 : 400);
      if (ink) ctx.fillText(line, 0, 0);
      else {
        // a recent hand, not steady: each letter a little off its line
        const wd = ctx.measureText(line).width;
        let u = -wd / 2;
        ctx.textAlign = 'left';
        Array.from(line).forEach((ch, j) => {
          ctx.fillText(ch, u, Math.sin(j * 1.7) * sz * 0.06);
          u += ctx.measureText(ch).width;
        });
      }
      ctx.restore();
    });
  };
}

/** A rug seen from above: a red field, a dark border with its stripes, a medallion, small motifs. */
function rugArt() {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const red = css(mix(mix(TONES.oxblood, INKS.vermilion, 0.3), INKS.ink, 0.06));
    const dark = css(mix(INKS.ink, INKS.cobalt, 0.25));
    const gold = css(mix(INKS.ochre, INKS.paper, 0.25));
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, w, h);
    const b = Math.min(w, h) * 0.12;
    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(1, b * 0.08);
    ctx.strokeRect(b * 0.3, b * 0.3, w - b * 0.6, h - b * 0.6);
    ctx.strokeRect(b * 0.75, b * 0.75, w - b * 1.5, h - b * 1.5);
    ctx.fillStyle = red;
    ctx.fillRect(b, b, w - 2 * b, h - 2 * b);
    // small motifs in the border
    ctx.fillStyle = css(mix(TONES.oxblood, INKS.vermilion, 0.2));
    for (let u = b; u < w - b; u += b * 0.9) {
      for (const v of [b * 0.52, h - b * 0.52]) {
        ctx.beginPath();
        ctx.arc(u, v, b * 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // the medallion, and the corners
    const lozenge = (cx: number, cy: number, rx: number, ry: number, c: string) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy);
      ctx.lineTo(cx, cy - ry);
      ctx.lineTo(cx + rx, cy);
      ctx.lineTo(cx, cy + ry);
      ctx.closePath();
      ctx.fill();
    };
    lozenge(w / 2, h / 2, w * 0.2, h * 0.28, dark);
    lozenge(w / 2, h / 2, w * 0.15, h * 0.21, gold);
    lozenge(w / 2, h / 2, w * 0.08, h * 0.12, red);
    for (const [cx, cy] of [[b, b], [w - b, b], [b, h - b], [w - b, h - b]]) lozenge(cx, cy, w * 0.09, h * 0.12, dark);
  };
}

/** A five-pointed star, filled. */
function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.42 : r;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

/** A banner's cloth: red to a point, a gold border, and its arms: a crown, a chevron, three stars. */
function bannerArt() {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h);
    const shape = (m: number) => {
      ctx.beginPath();
      ctx.moveTo(m, m);
      ctx.lineTo(w - m, m);
      ctx.lineTo(w - m, h * 0.76);
      ctx.lineTo(w / 2, h - m * 1.8);
      ctx.lineTo(m, h * 0.76);
      ctx.closePath();
    };
    ctx.fillStyle = css(mix(mix(TONES.oxblood, INKS.vermilion, 0.4), INKS.paper, 0.04));
    shape(0);
    ctx.fill();
    const gold = css(mix(INKS.sunflower, INKS.ochre, 0.4));
    ctx.strokeStyle = gold;
    ctx.lineWidth = Math.max(2, w * 0.022);
    shape(w * 0.06);
    ctx.stroke();
    ctx.fillStyle = gold;
    // the crown
    const cx = w / 2;
    const cy = h * 0.19;
    const cw = w * 0.38;
    const ch = h * 0.085;
    ctx.beginPath();
    ctx.moveTo(cx - cw / 2, cy + ch / 2);
    ctx.lineTo(cx - cw / 2, cy - ch / 2);
    ctx.lineTo(cx - cw / 4, cy);
    ctx.lineTo(cx, cy - ch * 0.85);
    ctx.lineTo(cx + cw / 4, cy);
    ctx.lineTo(cx + cw / 2, cy - ch / 2);
    ctx.lineTo(cx + cw / 2, cy + ch / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - cw / 2, cy + ch / 2 + h * 0.006, cw, ch * 0.3);
    // the chevron
    const vy = h * 0.47;
    const tk = h * 0.055;
    ctx.beginPath();
    ctx.moveTo(w * 0.14, vy + h * 0.13);
    ctx.lineTo(w / 2, vy - h * 0.05);
    ctx.lineTo(w * 0.86, vy + h * 0.13);
    ctx.lineTo(w * 0.86, vy + h * 0.13 + tk);
    ctx.lineTo(w / 2, vy - h * 0.05 + tk);
    ctx.lineTo(w * 0.14, vy + h * 0.13 + tk);
    ctx.closePath();
    ctx.fill();
    star(ctx, w * 0.27, h * 0.36, w * 0.075);
    star(ctx, w * 0.73, h * 0.36, w * 0.075);
    star(ctx, w / 2, h * 0.7, w * 0.085);
  };
}

/** An envelope's face: a name in a round hand, a stamp, and the postmark's ring with its town. */
function envelopeArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.08));
    ctx.fillRect(0, 0, w, h);
    // the stamp, top right
    const sw = w * 0.13;
    const sh = h * 0.3;
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.paper, 0.15));
    ctx.fillRect(w - sw - w * 0.04, h * 0.08, sw, sh);
    ctx.fillStyle = css(INKS.card);
    ctx.fillRect(w - sw - w * 0.04 + sw * 0.25, h * 0.08 + sh * 0.2, sw * 0.5, sh * 0.5);
    // the postmark across it: a ring with the town, and the wavy lines
    const pc = css(mix(INKS.ink, INKS.paper, 0.3));
    ctx.strokeStyle = pc;
    ctx.lineWidth = Math.max(1, h * 0.012);
    const px = w - sw - w * 0.12;
    const py = h * 0.24;
    const pr = h * 0.17;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = pc;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let ps = Math.round(h * 0.075);
    ctx.font = SANS(ps, 700);
    const town = lines[1] ?? '';
    while (ps > 5 && ctx.measureText(town).width > pr * 1.8) ctx.font = SANS(--ps, 700);
    ctx.fillText(town, px, py);
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let u = 0; u <= 1; u += 0.05) ctx.lineTo(px + pr * 1.1 + u * w * 0.2, py - h * 0.06 + k * h * 0.06 + Math.sin(u * 12) * h * 0.012);
      ctx.stroke();
    }
    // the name, in a round hand
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.4));
    let sz = Math.round(h * 0.2);
    ctx.font = SERIF(sz, 500);
    const name = lines[0] ?? '';
    while (sz > 6 && ctx.measureText(name).width > w * 0.6) ctx.font = SERIF(--sz, 500);
    ctx.fillText(name, w * 0.45, h * 0.62);
  };
}

/** A small card with a name written large in a painter's hand: ochre ink, a stroke under it. */
function handCardArt(name: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.1));
    ctx.fillRect(0, 0, w, h);
    // the pin's hole and a little shadow under the pin's head
    ctx.fillStyle = css(mix(INKS.card, INKS.ink, 0.25));
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.13, h * 0.03, 0, Math.PI * 2);
    ctx.fill();
    const ink = css(mix(mix(INKS.ochre, INKS.vermilion, 0.2), INKS.ink, 0.42));
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    let s = Math.round(h * 0.52);
    ctx.font = SERIF(s, 600);
    while (s > 6 && ctx.measureText(name).width > w * 0.8) ctx.font = SERIF(--s, 600);
    ctx.save();
    ctx.translate(w / 2, h * 0.66);
    ctx.rotate(-0.06);
    ctx.fillText(name, 0, 0);
    ctx.restore();
    // the stroke under it, quick, thicker where the brush came down
    ctx.strokeStyle = ink;
    ctx.lineCap = 'round';
    const tw = Math.min(w * 0.8, ctx.measureText(name).width);
    for (const [lw, dy] of [[h * 0.035, 0], [h * 0.018, h * 0.012]]) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(w / 2 - tw / 2, h * 0.79 + dy);
      ctx.quadraticCurveTo(w / 2, h * 0.75 + dy, w / 2 + tw / 2 + w * 0.04, h * 0.76 + dy);
      ctx.stroke();
    }
  };
}

/** A child's crayon drawing: the teacher waving from a train, a sun, a heart, the words and the date. */
function crayonArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.4));
    ctx.fillRect(0, 0, w, h);
    const R = { v: 90217 };
    const rand = () => {
      R.v = (R.v * 16807) % 2147483647;
      return R.v / 2147483647;
    };
    const u = Math.min(w, h);
    // a crayon line: drawn three times, a little off each time, so it reads waxy
    const scrawl = (pts: Array<[number, number]>, color: Hex, width: number) => {
      ctx.strokeStyle = css(color);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let k = 0; k < 3; k++) {
        ctx.lineWidth = width * (0.7 + rand() * 0.5);
        ctx.globalAlpha = 0.55 + rand() * 0.3;
        ctx.beginPath();
        pts.forEach(([px, py], j) => {
          const jx = px * w + (rand() - 0.5) * u * 0.008;
          const jy = py * h + (rand() - 0.5) * u * 0.008;
          if (j) ctx.lineTo(jx, jy);
          else ctx.moveTo(jx, jy);
        });
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    const fill = (x0: number, y0: number, x1: number, y1: number, color: Hex) => {
      // hatched like a child fills a shape: back and forth strokes
      const pts: Array<[number, number]> = [];
      for (let k = 0; k <= 10; k++) {
        const fy = y0 + ((y1 - y0) * k) / 10;
        pts.push(k % 2 ? [x1, fy] : [x0, fy]);
      }
      scrawl(pts, color, u * 0.02);
    };
    const ring = (cx: number, cy: number, rx: number, ry: number, color: Hex, width: number) => {
      const pts: Array<[number, number]> = [];
      for (let k = 0; k <= 14; k++) pts.push([cx + Math.cos((k / 14) * Math.PI * 2) * rx, cy + Math.sin((k / 14) * Math.PI * 2) * ry]);
      scrawl(pts, color, width);
    };
    const yellow = INKS.sunflower;
    const blue = mix(INKS.cobalt, INKS.paper, 0.1);
    const black = mix(INKS.ink, INKS.cobalt, 0.1);
    const red = INKS.vermilion;
    const green = mix(INKS.green, INKS.sunflower, 0.2);
    // the ground, a green line, and the rails
    scrawl([[0.03, 0.88], [0.97, 0.87]], green, u * 0.02);
    scrawl([[0.42, 0.82], [0.97, 0.82]], black, u * 0.01);
    // the sun, top left, with its rays
    ring(0.1, 0.3, 0.05, 0.07, yellow, u * 0.025);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      scrawl([[0.1 + Math.cos(a) * 0.065, 0.3 + Math.sin(a) * 0.09], [0.1 + Math.cos(a) * 0.09, 0.3 + Math.sin(a) * 0.125]], yellow, u * 0.012);
    }
    // the teacher: black curls, a round face, the yellow dress, one arm up waving
    ring(0.27, 0.43, 0.035, 0.05, mix(INKS.ochre, INKS.vermilion, 0.2), u * 0.012);
    for (let k = 0; k < 7; k++) ring(0.24 + k * 0.01, 0.37 + (k % 2) * 0.01, 0.012, 0.017, black, u * 0.012);
    scrawl([[0.26, 0.42], [0.262, 0.425]], black, u * 0.012);
    scrawl([[0.28, 0.42], [0.282, 0.425]], black, u * 0.012);
    scrawl([[0.258, 0.45], [0.27, 0.46], [0.284, 0.45]], red, u * 0.008);
    scrawl([[0.27, 0.48], [0.22, 0.75], [0.32, 0.75], [0.27, 0.48]], yellow, u * 0.014);
    fill(0.235, 0.56, 0.305, 0.74, yellow);
    scrawl([[0.25, 0.53], [0.2, 0.42]], mix(INKS.ochre, INKS.vermilion, 0.2), u * 0.012);
    scrawl([[0.29, 0.53], [0.34, 0.6]], mix(INKS.ochre, INKS.vermilion, 0.2), u * 0.012);
    scrawl([[0.25, 0.75], [0.25, 0.85]], black, u * 0.012);
    scrawl([[0.29, 0.75], [0.29, 0.85]], black, u * 0.012);
    // the train: an engine and a carriage, windows, wheels, smoke
    fill(0.45, 0.6, 0.66, 0.78, blue);
    scrawl([[0.45, 0.6], [0.66, 0.6], [0.66, 0.78], [0.45, 0.78], [0.45, 0.6]], blue, u * 0.014);
    fill(0.68, 0.52, 0.9, 0.78, red);
    scrawl([[0.68, 0.52], [0.9, 0.52], [0.9, 0.78], [0.68, 0.78], [0.68, 0.52]], red, u * 0.014);
    scrawl([[0.84, 0.52], [0.84, 0.42], [0.88, 0.42], [0.88, 0.52]], black, u * 0.012);
    ring(0.9, 0.34, 0.03, 0.04, mix(INKS.ink, INKS.paper, 0.5), u * 0.01);
    ring(0.95, 0.27, 0.025, 0.035, mix(INKS.ink, INKS.paper, 0.55), u * 0.01);
    for (const wx of [0.49, 0.6, 0.72, 0.85]) ring(wx, 0.8, 0.02, 0.028, black, u * 0.014);
    for (const wx of [0.5, 0.58]) scrawl([[wx, 0.64], [wx + 0.05, 0.64], [wx + 0.05, 0.7], [wx, 0.7], [wx, 0.64]], mix(INKS.cobalt, INKS.ink, 0.4), u * 0.01);
    // a heart, between her and the train
    scrawl([[0.39, 0.58], [0.37, 0.53], [0.385, 0.5], [0.39, 0.52], [0.395, 0.5], [0.41, 0.53], [0.39, 0.58]], red, u * 0.012);
    // the words across the top, wobbly capitals, and the date in the corner
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.vermilion, 0.15));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const title = (lines[0] ?? '').toUpperCase();
    let s = Math.round(h * 0.11);
    ctx.font = SANS(s, 700);
    while (s > 6 && ctx.measureText(title).width > w * 0.62) ctx.font = SANS(--s, 700);
    let cx = w * 0.6 - ctx.measureText(title).width / 2;
    Array.from(title).forEach((ch, k) => {
      ctx.save();
      const cw = ctx.measureText(ch).width;
      ctx.translate(cx + cw / 2, h * (0.15 + Math.sin(k * 1.7) * 0.012));
      ctx.rotate((rand() - 0.5) * 0.2);
      ctx.globalAlpha = 0.85;
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      cx += cw * 1.05;
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.ink, 0.2));
    ctx.font = SANS(Math.round(h * 0.085), 700);
    ctx.textAlign = 'right';
    ctx.save();
    ctx.translate(w * 0.96, h * 0.95);
    ctx.rotate(-0.05);
    ctx.fillText(lines[1] ?? '', 0, 0);
    ctx.restore();
  };
}

/**
 * Odile at the zinc in an instant photo: short white hair, moss-green cardigan, laughing off-frame.
 * With a caption (written on the white foot in a hand) it is another photo: daytime, the window's
 * light behind her, and she has turned the other way.
 */
function snapshotArt(caption = '') {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.paper, 0.2));
    ctx.fillRect(0, 0, w, h);
    const m = w * 0.07;
    const ph = w - 2 * m;
    const day = caption !== '';
    ctx.save();
    ctx.beginPath();
    ctx.rect(m, m, ph, ph);
    ctx.clip();
    if (day) {
      // the other photo is the same scene seen the other way round
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
    }
    // the café behind her: amber under a globe's glow at night; by day the window, pale, its bars
    const bg = ctx.createLinearGradient(0, m, 0, m + ph);
    bg.addColorStop(0, css(day ? mix(INKS.card, INKS.cobalt, 0.22) : mix(INKS.ochre, INKS.sunflower, 0.35)));
    bg.addColorStop(1, css(day ? mix(INKS.ochre, INKS.card, 0.45) : mix(INKS.ochre, INKS.ink, 0.35)));
    ctx.fillStyle = bg;
    ctx.fillRect(m, m, ph, ph);
    if (day) {
      ctx.fillStyle = css(mix(INKS.green, INKS.ink, 0.3));
      for (const u of [0.66, 0.94]) ctx.fillRect(m + ph * u, m, ph * 0.035, ph * 0.84);
      ctx.fillRect(m + ph * 0.66, m + ph * 0.36, ph * 0.34, ph * 0.03);
    } else {
      ctx.fillStyle = css(mix(INKS.card, INKS.sunflower, 0.5));
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(m + ph * 0.82, m + ph * 0.16, ph * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = css(mix(INKS.paper, INKS.ink, 0.4));
    ctx.fillRect(m, m + ph * 0.84, ph, ph * 0.16);
    // her shoulders in the moss-green cardigan, a white collar
    const cx = m + ph * 0.46;
    ctx.fillStyle = css(mix(mix(INKS.green, INKS.sunflower, 0.16), INKS.ink, 0.15));
    ctx.beginPath();
    ctx.ellipse(cx, m + ph * 1.05, ph * 0.44, ph * 0.3, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = css(INKS.card);
    ctx.beginPath();
    ctx.moveTo(cx - ph * 0.08, m + ph * 0.72);
    ctx.lineTo(cx, m + ph * 0.8);
    ctx.lineTo(cx + ph * 0.08, m + ph * 0.72);
    ctx.fill();
    // her face, turned a little to the left, laughing
    const fy = m + ph * 0.48;
    const k = 1.35;
    ctx.fillStyle = css(mix(INKS.card, INKS.vermilion, 0.18));
    ctx.beginPath();
    ctx.ellipse(cx, fy, ph * 0.15 * k, ph * 0.18 * k, -0.12, 0, Math.PI * 2);
    ctx.fill();
    // the short white hair, cut straight
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.5));
    ctx.beginPath();
    ctx.ellipse(cx, fy - ph * 0.06 * k, ph * 0.17 * k, ph * 0.15 * k, -0.12, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    ctx.fillRect(cx - ph * 0.17 * k, fy - ph * 0.08 * k, ph * 0.05 * k, ph * 0.12 * k);
    ctx.fillRect(cx + ph * 0.12 * k, fy - ph * 0.08 * k, ph * 0.05 * k, ph * 0.12 * k);
    // eyes shut with laughing, laugh lines, the open mouth
    ctx.strokeStyle = css(mix(INKS.ink, INKS.ochre, 0.2));
    ctx.lineWidth = Math.max(1, ph * 0.018);
    ctx.lineCap = 'round';
    for (const ex of [-0.065, 0.045]) {
      ctx.beginPath();
      ctx.arc(cx + ph * ex * k, fy - ph * 0.01 * k, ph * 0.03 * k, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.ink, 0.4));
    ctx.beginPath();
    ctx.ellipse(cx - ph * 0.01 * k, fy + ph * 0.08 * k, ph * 0.05 * k, ph * 0.03 * k, -0.1, 0, Math.PI);
    ctx.fill();
    ctx.restore();
    // the photo's paper a little faded at the edges
    ctx.strokeStyle = css(mix(INKS.card, INKS.ochre, 0.15));
    ctx.lineWidth = Math.max(1, w * 0.01);
    ctx.strokeRect(m, m, ph, ph);
    if (day) {
      // the caption on the foot, in blue ballpoint, a little uphill
      ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.35));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const foot = h - (m + ph);
      let s = Math.round(foot * 0.5);
      ctx.font = SERIF(s, 500);
      while (s > 6 && ctx.measureText(caption).width > w * 0.84) ctx.font = SERIF(--s, 500);
      ctx.save();
      ctx.translate(w / 2, m + ph + foot * 0.52);
      ctx.rotate(-0.04);
      ctx.fillText(caption, 0, 0);
      ctx.restore();
    }
  };
}

/**
 * The burnt Polaroid: Odile's kitchen at night, a pan on the ring and black smoke under the ceiling
 * in an orange light; through the window, from above and behind, the café's red neon, its letters
 * reversed; the frame browned and curled, the caption on its foot in a shaky hand.
 */
function burntArt(caption: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(mix(INKS.card, INKS.ochre, 0.35), INKS.ink, 0.1));
    ctx.fillRect(0, 0, w, h);
    // the browned edge, darker at the corners where it curled
    const edge = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.75);
    edge.addColorStop(0, 'rgba(0,0,0,0)');
    edge.addColorStop(1, css(mix(INKS.ochre, INKS.ink, 0.3)));
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
    const m = w * 0.07;
    const ph = w - 2 * m;
    ctx.save();
    ctx.beginPath();
    ctx.rect(m, m, ph, ph);
    ctx.clip();
    // the kitchen in the dark, lit orange from the ring
    const bg = ctx.createRadialGradient(m + ph * 0.38, m + ph * 0.72, ph * 0.05, m + ph * 0.38, m + ph * 0.72, ph * 0.8);
    bg.addColorStop(0, css(mix(INKS.sunflower, INKS.vermilion, 0.35)));
    bg.addColorStop(0.45, css(mix(INKS.vermilion, INKS.ink, 0.45)));
    bg.addColorStop(1, css(mix(INKS.ink, INKS.cobalt, 0.15)));
    ctx.fillStyle = bg;
    ctx.fillRect(m, m, ph, ph);
    // the black smoke under the ceiling
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.08));
    for (const [u, v, r] of [[0.15, 0.08, 0.2], [0.42, 0.05, 0.24], [0.7, 0.1, 0.2], [0.3, 0.2, 0.14], [0.55, 0.22, 0.12]]) {
      ctx.beginPath();
      ctx.ellipse(m + ph * u, m + ph * v, ph * r, ph * r * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // the cooker's edge, the ring's flame and the pan on it
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.3));
    ctx.fillRect(m, m + ph * 0.8, ph * 0.7, ph * 0.2);
    ctx.fillStyle = css(mix(INKS.sunflower, INKS.card, 0.3));
    ctx.beginPath();
    ctx.ellipse(m + ph * 0.38, m + ph * 0.79, ph * 0.12, ph * 0.03, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(INKS.ink);
    ctx.fillRect(m + ph * 0.24, m + ph * 0.7, ph * 0.28, ph * 0.07);
    ctx.fillRect(m + ph * 0.52, m + ph * 0.72, ph * 0.16, ph * 0.025);
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.sunflower, 0.4));
    for (const u of [0.3, 0.38, 0.46]) {
      ctx.beginPath();
      ctx.moveTo(m + ph * (u - 0.03), m + ph * 0.7);
      ctx.lineTo(m + ph * u, m + ph * 0.56);
      ctx.lineTo(m + ph * (u + 0.03), m + ph * 0.7);
      ctx.fill();
    }
    // the window, and down through it the neon's blade, its letters reversed (seen from behind)
    const wx = m + ph * 0.66;
    const wy = m + ph * 0.3;
    const ww = ph * 0.3;
    const wh = ph * 0.42;
    ctx.fillStyle = css(mix(INKS.ink, INKS.cobalt, 0.35));
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.ink, 0.1));
    ctx.save();
    ctx.translate(wx + ww / 2, wy + wh * 0.62);
    ctx.scale(-1, 1);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.max(4, Math.round(ww * 0.2))}px Georgia, serif`;
    ctx.shadowColor = css(INKS.vermilion);
    ctx.shadowBlur = ww * 0.12;
    ctx.fillText('MISTRAL', 0, 0, ww * 0.94);
    ctx.restore();
    ctx.strokeStyle = css(mix(INKS.ink, INKS.ochre, 0.2));
    ctx.lineWidth = Math.max(1, ph * 0.02);
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy);
    ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.stroke();
    ctx.restore();
    // the caption, shaky, on the foot
    ctx.fillStyle = css(mix(INKS.ink, INKS.cobalt, 0.25));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const foot = h - (m + ph);
    let size = Math.round(foot * 0.42);
    ctx.font = SERIF(size, 500);
    while (size > 5 && ctx.measureText(caption).width > w * 0.9) ctx.font = SERIF(--size, 500);
    ctx.save();
    ctx.translate(w / 2, m + ph + foot * 0.5);
    ctx.rotate(0.03);
    ctx.fillText(caption, 0, 0);
    ctx.restore();
  };
}

/**
 * A reply on a correspondence card: thick white stock with a thin grey rule round it, the words in
 * a neat upright hand in blue-black ink, the signature lower right with a short stroke under it.
 */
function omeletteArt() {
  // Lila's oil of the omelette, smoke and all: thick quick strokes, the colours of her classroom,
  // a black pan from a little above with the yellow omelette gone brown and black in the middle,
  // and the smoke rising out of it in one big curl to the top of the canvas. No signature.
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    let seed = 7;
    const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const dab = (u: number, v: number, len: number, ang: number, width: number, color: number) => {
      ctx.strokeStyle = css(color);
      ctx.lineWidth = Math.max(1, h * width);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(w * u - Math.cos(ang) * w * len * 0.5, h * v - Math.sin(ang) * w * len * 0.5);
      ctx.lineTo(w * u + Math.cos(ang) * w * len * 0.5, h * v + Math.sin(ang) * w * len * 0.5);
      ctx.stroke();
    };
    // the kitchen behind: a warm wall, the tiles above the cooker in blue, the cooker's top below
    ctx.fillStyle = css(mix(INKS.sunflower, INKS.ochre, 0.45));
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const v = r() * 0.62;
      dab(r(), v, 0.06 + r() * 0.08, (r() - 0.5) * 0.5, 0.035, mix(mix(INKS.sunflower, INKS.ochre, 0.3 + r() * 0.4), INKS.vermilion, r() * 0.2));
    }
    for (let c = 0; c < 9; c++) for (let q = 0; q < 3; q++) {
      const u = 0.03 + c * 0.115 + (r() - 0.5) * 0.01;
      const v = 0.38 + q * 0.085;
      ctx.fillStyle = css(mix(mix(INKS.cobalt, INKS.paper, 0.35 + r() * 0.2), INKS.green, r() * 0.15));
      ctx.fillRect(w * u, h * v, w * 0.1, h * 0.072);
    }
    for (let i = 0; i < 40; i++) dab(r(), 0.38 + r() * 0.25, 0.05 + r() * 0.06, (r() - 0.5) * 0.3, 0.025, mix(mix(INKS.cobalt, INKS.paper, 0.3 + r() * 0.3), INKS.sunflower, r() * 0.25));
    ctx.fillStyle = css(mix(INKS.ink, INKS.cobalt, 0.35));
    ctx.fillRect(0, h * 0.64, w, h * 0.36);
    for (let i = 0; i < 70; i++) dab(r(), 0.66 + r() * 0.32, 0.08 + r() * 0.1, (r() - 0.5) * 0.2, 0.03, mix(mix(INKS.ink, INKS.cobalt, 0.2 + r() * 0.3), INKS.paper, r() * 0.12));
    // the ring's flame peeping under the pan
    for (let i = 0; i < 9; i++) dab(0.3 + i * 0.045, 0.86, 0.02, -Math.PI / 2 + (r() - 0.5) * 0.4, 0.035, mix(INKS.cobalt, INKS.paper, 0.4));
    for (let i = 0; i < 7; i++) dab(0.33 + i * 0.05, 0.84, 0.025, -Math.PI / 2 + (r() - 0.5) * 0.4, 0.03, mix(INKS.vermilion, INKS.sunflower, 0.5));
    // the pan, from a little above, and its handle out to the right
    const cx = w * 0.46;
    const cy = h * 0.76;
    const rx = w * 0.27;
    const ry = h * 0.12;
    ctx.strokeStyle = css(INKS.ink);
    ctx.lineCap = 'round';
    ctx.lineWidth = h * 0.06;
    ctx.beginPath();
    ctx.moveTo(cx + rx * 0.9, cy - ry * 0.1);
    ctx.lineTo(w * 0.97, cy - h * 0.1);
    ctx.stroke();
    ctx.fillStyle = css(INKS.ink);
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.02, rx * 1.02, ry * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.18));
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.9, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // the omelette: yellow at its edge, browned, black in the middle where it caught
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.8, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = css(mix(INKS.sunflower, INKS.card, 0.15));
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r());
      const u = (cx + Math.cos(a) * rx * 0.75 * d) / w;
      const v = (cy + Math.sin(a) * ry * 0.75 * d) / h;
      const tone = d < 0.45 ? mix(INKS.ink, INKS.ochre, 0.15 * r()) : d < 0.75 ? mix(INKS.ochre, INKS.ink, 0.25 + r() * 0.3) : mix(INKS.sunflower, INKS.ochre, r() * 0.5);
      dab(u, v, 0.03 + r() * 0.04, (r() - 0.5) * 0.8, 0.035, tone);
    }
    ctx.restore();
    // the smoke: one big grey cloud climbing out of the pan and filling the top of the canvas,
    // darker low down where it leaves the pan, paler as it spreads
    for (let k = 0; k <= 60; k++) {
      const s = k / 60;
      const u = 0.46 + Math.sin(s * 4.6) * (0.05 + s * 0.14) + s * 0.04;
      const v = 0.68 - s * 0.66;
      const rad = 0.05 + s * 0.2;
      for (let j = 0; j < 4; j++) {
        ctx.fillStyle = css(mix(mix(INKS.ink, INKS.paper, 0.22 + s * 0.5 + r() * 0.08), INKS.cobalt, 0.06));
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(w * (u + (r() - 0.5) * rad * 0.9), h * (v + (r() - 0.5) * rad * 0.6), w * rad * (0.35 + r() * 0.3), h * rad * (0.55 + r() * 0.35), r() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // the brush going up through it: long soft strokes along the curl, a shade off the grey
    for (let i = 0; i < 40; i++) {
      const s = r();
      const u = 0.46 + Math.sin(s * 4.6) * (0.05 + s * 0.14) + s * 0.04 + (r() - 0.5) * (0.04 + s * 0.25);
      const v = 0.66 - s * 0.62;
      const ang = -Math.PI / 2 + Math.cos(s * 4.6) * 0.9 + (r() - 0.5) * 0.4;
      dab(u, v, 0.05 + s * 0.06, ang, 0.022, mix(mix(INKS.ink, INKS.paper, 0.3 + s * 0.45 + (r() - 0.5) * 0.12), INKS.cobalt, 0.06));
    }
    // the canvas's edge: the paint stops short of it, the linen showing
    ctx.strokeStyle = css(mix(INKS.card, INKS.ochre, 0.18));
    ctx.lineWidth = Math.max(1, h * 0.03);
    ctx.strokeRect(0, 0, w, h);
  };
}

function cafeCardArt(lines: string[]) {
  // a small café card folded in half and lying flat, the front half up: the café's name printed
  // small in red across its top, under it a name written large in a painter's ochre hand with a
  // stroke under it; the fold along its top edge, a shade darker
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.08));
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(mix(INKS.card, INKS.ink, 0.18));
    ctx.fillRect(0, 0, w, h * 0.05);
    const [name = '', print = ''] = lines;
    if (print) {
      ctx.fillStyle = css(mix(INKS.vermilion, INKS.ink, 0.1));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(h * 0.13)}px Georgia, serif`;
      ctx.fillText(print.toUpperCase(), w / 2, h * 0.19, w * 0.8);
      ctx.fillRect(w * 0.3, h * 0.28, w * 0.4, Math.max(1, h * 0.015));
    }
    const ink = css(mix(mix(INKS.ochre, INKS.vermilion, 0.2), INKS.ink, 0.42));
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    let s = Math.round(h * 0.42);
    ctx.font = SERIF(s, 600);
    while (s > 6 && ctx.measureText(name).width > w * 0.82) ctx.font = SERIF(--s, 600);
    ctx.save();
    ctx.translate(w / 2, h * 0.72);
    ctx.rotate(-0.04);
    ctx.fillText(name, 0, 0);
    const nw = ctx.measureText(name).width;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1, h * 0.03);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-nw * 0.45, h * 0.09);
    ctx.quadraticCurveTo(0, h * 0.13, nw * 0.5, h * 0.06);
    ctx.stroke();
    ctx.restore();
  };
}

function indexCardArt(lines: string[]) {
  // Gus's card: a white index card, the red line at its top and the pale blue rules under it,
  // the words pressed in black capitals across it (a faint lighter edge under each letter where
  // the plate bit into the card); no name on it
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.45));
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.paper, 0.3));
    ctx.fillRect(0, h * 0.16, w, Math.max(1, h * 0.012));
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.paper, 0.72));
    for (let k = 1; k <= 6; k++) ctx.fillRect(0, h * 0.16 + k * h * 0.13, w, Math.max(1, h * 0.007));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    const rows = lines.length || 1;
    lines.forEach((line, i) => {
      let s = Math.round(h * 0.21);
      ctx.font = SERIF(s, 700);
      while (s > 5 && ctx.measureText(line).width > w * 0.84) ctx.font = SERIF(--s, 700);
      const yy = h * (0.82 - (rows - 1 - i) * 0.27);
      ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.8));
      ctx.fillText(line, w / 2 + 1, yy + 1);
      ctx.fillStyle = css(mix(INKS.ink, INKS.cobalt, 0.08));
      ctx.fillText(line, w / 2, yy);
    });
  };
}

function wishCardArt(lines: string[]) {
  // the learner's New Year's wish: a small white card, a little paper star drawn in its corner,
  // the first words in blue ballpoint and the rest of the wish in a quick hand that runs on in
  // loops, legible only to whoever holds it; no name under it
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.6));
    ctx.fillRect(0, 0, w, h);
    // the star, gold, in the top right corner
    ctx.fillStyle = css(mix(INKS.sunflower, INKS.ochre, 0.3));
    const sx = w * 0.86;
    const sy = h * 0.2;
    const R = h * 0.1;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const rr = k % 2 ? R * 0.45 : R;
      ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    const ink = css(mix(INKS.cobalt, INKS.ink, 0.35));
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    const s = Math.round(h * 0.16);
    ctx.font = SERIF(s, 600);
    ctx.save();
    ctx.translate(w * 0.08, h * 0.27);
    ctx.rotate(-0.03);
    ctx.fillText(lines[0] ?? '', 0, 0);
    ctx.restore();
    // the wish itself: three lines of running loops, each a little shorter, slightly crooked
    ctx.lineWidth = Math.max(1, h * 0.012);
    const rows = [[0.48, 0.82], [0.66, 0.76], [0.84, 0.5]];
    rows.forEach(([yy, len], i) => {
      ctx.beginPath();
      const x0 = w * 0.08;
      const x1 = w * (0.08 + len);
      const amp = h * 0.035;
      const step = w * 0.018;
      ctx.moveTo(x0, h * yy);
      for (let xx = x0, k = 0; xx < x1; xx += step, k++) {
        const gap = (k + i * 3) % 9 === 0;
        const yv = h * yy - (xx - x0) * 0.03 - (k % 2 ? amp : 0) * (k % 5 === 2 ? 1.6 : 1);
        if (gap) ctx.moveTo(xx + step, h * yy - (xx - x0) * 0.03);
        else ctx.lineTo(xx, yv);
      }
      ctx.stroke();
    });
  };
}

function noteCardArt(lines: string[]) {
  // the learner's Christmas card: cream, a sprig of holly at the top, the words below it in a
  // quick blue ballpoint hand, each line a touch crooked; no name under them
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.3));
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = css(mix(INKS.vermilion, INKS.paper, 0.35));
    ctx.lineWidth = Math.max(1, w * 0.02);
    ctx.strokeRect(w * 0.06, h * 0.04, w * 0.88, h * 0.92);
    // the holly: two pointed leaves and three red berries
    const hx = w * 0.5;
    const hy = h * 0.17;
    ctx.fillStyle = css(mix(INKS.green, INKS.ink, 0.25));
    for (const a of [-0.5, Math.PI + 0.5]) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const L = w * 0.26;
      const W = w * 0.08;
      ctx.lineTo(L * 0.25, -W);
      ctx.lineTo(L * 0.4, -W * 0.45);
      ctx.lineTo(L * 0.6, -W);
      ctx.lineTo(L * 0.75, -W * 0.45);
      ctx.lineTo(L, 0);
      ctx.lineTo(L * 0.75, W * 0.45);
      ctx.lineTo(L * 0.6, W);
      ctx.lineTo(L * 0.4, W * 0.45);
      ctx.lineTo(L * 0.25, W);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = css(mix(INKS.vermilion, INKS.ink, 0.05));
    for (const [dx, dy] of [[-0.035, 0.02], [0.035, 0.02], [0, -0.03]]) {
      ctx.beginPath();
      ctx.arc(hx + w * dx, hy + w * dy, w * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
    // the words, in blue ballpoint
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.35));
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    let s = Math.round(h * 0.13);
    ctx.font = SERIF(s, 600);
    while (s > 5 && lines.some((l) => ctx.measureText(l).width > w * 0.82)) ctx.font = SERIF(--s, 600);
    const gap = Math.min(h * 0.16, (h * 0.62) / Math.max(1, lines.length));
    lines.forEach((l, k) => {
      ctx.save();
      ctx.translate(w * 0.1, h * 0.42 + k * gap);
      ctx.rotate(k % 2 ? -0.025 : 0.02);
      ctx.fillText(l, 0, 0);
      ctx.restore();
    });
  };
}

function replyCardArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.35));
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = css(mix(INKS.ink, INKS.paper, 0.6));
    ctx.lineWidth = Math.max(1, h * 0.012);
    ctx.strokeRect(w * 0.04, h * 0.06, w * 0.92, h * 0.88);
    const ink = css(mix(INKS.ink, INKS.cobalt, 0.4));
    ctx.fillStyle = ink;
    ctx.textBaseline = 'alphabetic';
    const body = lines.slice(0, -1);
    const sign = lines.length > 1 ? lines[lines.length - 1] : '';
    let s = Math.round(h * 0.34);
    ctx.font = SERIF(s, 600);
    while (s > 6 && body.some((l) => ctx.measureText(l).width > w * 0.8)) ctx.font = SERIF(--s, 600);
    ctx.textAlign = 'left';
    body.forEach((l, k) => ctx.fillText(l, w * 0.11, h * (0.46 + k * 0.28)));
    if (sign) {
      ctx.textAlign = 'right';
      ctx.font = SERIF(Math.round(s * 0.95), 600);
      const sx = w * 0.84;
      const sy = h * 0.82;
      ctx.fillText(sign, sx, sy);
      const sw = ctx.measureText(sign).width;
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1, h * 0.018);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - sw - w * 0.02, sy + h * 0.05);
      ctx.quadraticCurveTo(sx - sw / 2, sy + h * 0.08, sx + w * 0.05, sy + h * 0.02);
      ctx.stroke();
    }
  };
}

/** A recorded letter's envelope: the address window, and the green-and-white «recommandé» slip. */
function slipArt() {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, INKS.ochre, 0.05));
    ctx.fillRect(0, 0, w, h);
    // the window, the address behind it in grey lines
    ctx.strokeStyle = css(mix(INKS.ink, INKS.paper, 0.6));
    ctx.lineWidth = Math.max(1, h * 0.012);
    ctx.strokeRect(w * 0.46, h * 0.5, w * 0.46, h * 0.36);
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.55));
    for (let k = 0; k < 3; k++) ctx.fillRect(w * 0.5, h * (0.58 + k * 0.09), w * (0.3 - k * 0.04), h * 0.035);
    // the slip, top left: a green band, white below with its number's bars
    const sx = w * 0.05;
    const sy = h * 0.1;
    const sw = w * 0.36;
    const sh = h * 0.42;
    ctx.fillStyle = css(INKS.card);
    ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = css(mix(INKS.green, INKS.paper, 0.1));
    ctx.fillRect(sx, sy, sw, sh * 0.38);
    ctx.fillStyle = css(INKS.card);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    let s = Math.round(sh * 0.24);
    ctx.font = SANS(s, 700);
    while (s > 5 && ctx.measureText('RECOMMANDÉ AR').width > sw * 0.9) ctx.font = SANS(--s, 700);
    ctx.fillText('RECOMMANDÉ AR', sx + sw * 0.05, sy + sh * 0.2);
    ctx.fillStyle = css(INKS.ink);
    for (let k = 0; k < 26; k++) if ((k * 7) % 5 !== 1) ctx.fillRect(sx + sw * (0.06 + k * 0.034), sy + sh * 0.5, sw * 0.018, sh * 0.32);
  };
}

/** The recorded letter itself: its letterhead, the greeting, the body, the signature, two creases. */
function recordedArt(lines: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.card, 0xffffff, 0.3));
    ctx.fillRect(0, 0, w, h);
    // the creases where it was folded in three
    ctx.fillStyle = css(mix(INKS.card, INKS.ink, 0.08));
    for (const f of [1 / 3, 2 / 3]) ctx.fillRect(0, h * f - h * 0.003, w, h * 0.006);
    const pad = w * 0.1;
    const ink = css(mix(INKS.ink, INKS.cobalt, 0.15));
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = SANS(Math.round(h * 0.034), 700);
    ctx.fillText(lines[0] ?? '', pad, h * 0.09);
    ctx.fillRect(pad, h * 0.105, w - 2 * pad, h * 0.003);
    // the recipient's address, right, in grey lines
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.55));
    for (let k = 0; k < 3; k++) ctx.fillRect(w * 0.56, h * (0.16 + k * 0.03), w * (0.3 - k * 0.05), h * 0.012);
    ctx.fillStyle = ink;
    ctx.font = SANS(Math.round(h * 0.04), 700);
    ctx.fillText('Objet : fin du bail', pad, h * 0.3);
    const body = lines.slice(1, -1);
    const sign = lines.length > 2 ? lines[lines.length - 1] : '';
    let size = Math.round(h * 0.042);
    const wrap = () => {
      ctx.font = SERIF(size, 500);
      const rows: string[] = [];
      for (const p of body) {
        let row = '';
        for (const word of p.split(' ')) {
          const next = row ? `${row} ${word}` : word;
          if (row && ctx.measureText(next).width > w - 2 * pad) {
            rows.push(row);
            row = word;
          } else row = next;
        }
        rows.push(row);
      }
      return rows;
    };
    let rows = wrap();
    while (size > 6 && rows.length * size * 1.5 > h * 0.4) {
      size -= 1;
      rows = wrap();
    }
    rows.forEach((r, k) => ctx.fillText(r, pad, h * 0.38 + k * size * 1.5));
    // grey lines for the rest of the page, then the signature
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.6));
    const y0 = h * 0.38 + rows.length * size * 1.5;
    for (let k = 0; k < 4; k++) ctx.fillRect(pad, y0 + k * h * 0.035, (w - 2 * pad) * (k === 3 ? 0.5 : 0.95), h * 0.01);
    ctx.fillStyle = ink;
    ctx.font = SERIF(Math.round(h * 0.04), 500);
    ctx.textAlign = 'right';
    ctx.fillText(sign, w - pad, h * 0.86);
  };
}

/** A plain blue bank card: the gold chip, the name in raised capitals, no bank on it. */
function bankCardArt(name: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.paper, 0.1));
    ctx.fillRect(0, 0, w, h);
    // a lighter sweep across it
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.paper, 0.22));
    ctx.beginPath();
    ctx.moveTo(w * 0.45, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.55);
    ctx.closePath();
    ctx.fill();
    // the chip, its contacts
    ctx.fillStyle = css(mix(TONES.brass, INKS.paper, 0.2));
    ctx.fillRect(w * 0.1, h * 0.34, w * 0.15, h * 0.2);
    ctx.fillStyle = css(mix(TONES.brass, INKS.ink, 0.3));
    ctx.fillRect(w * 0.175, h * 0.34, w * 0.006, h * 0.2);
    for (const f of [0.41, 0.47]) ctx.fillRect(w * 0.1, h * f, w * 0.15, h * 0.012);
    // the number in four groups (no digits to read), and the name, raised and silvered
    ctx.fillStyle = css(mix(INKS.card, INKS.cobalt, 0.15));
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = SANS(Math.round(h * 0.11), 600);
    ctx.fillText('•••• •••• •••• ••••', w * 0.1, h * 0.68);
    let s = Math.round(h * 0.1);
    ctx.font = SANS(s, 600);
    while (s > 5 && ctx.measureText(name).width > w * 0.8) ctx.font = SANS(--s, 600);
    ctx.fillText(name, w * 0.1, h * 0.85);
  };
}

/**
 * A Polaroid: a lake under trees, a bench, two old people laughing on it (small, from where an
 * arm held the camera; no faces to read), and on the white border below, its caption in a hand.
 */
function polaroidArt(caption: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(INKS.card);
    ctx.fillRect(0, 0, w, h);
    const m = w * 0.07;
    const ph = h * 0.72;
    // the picture: sky, trees, the lake, the bank
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.paper, 0.6));
    ctx.fillRect(m, m, w - 2 * m, ph - m);
    ctx.fillStyle = css(mix(INKS.green, INKS.ink, 0.15));
    ctx.fillRect(m, m + (ph - m) * 0.22, w - 2 * m, (ph - m) * 0.2);
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.paper, 0.35));
    ctx.fillRect(m, m + (ph - m) * 0.42, w - 2 * m, (ph - m) * 0.2);
    ctx.fillStyle = css(mix(INKS.ochre, INKS.paper, 0.45));
    ctx.fillRect(m, m + (ph - m) * 0.62, w - 2 * m, (ph - m) * 0.38);
    // the bench, and the two of them on it, leaning into each other
    const by = m + (ph - m) * 0.78;
    ctx.fillStyle = css(mix(TONES.wood, INKS.ink, 0.3));
    ctx.fillRect(w * 0.22, by, w * 0.56, h * 0.025);
    ctx.fillRect(w * 0.22, by - h * 0.08, w * 0.56, h * 0.02);
    const person = (cx: number, coat: number, lean: number) => {
      ctx.fillStyle = css(coat);
      ctx.beginPath();
      ctx.ellipse(cx + lean, by - h * 0.05, w * 0.075, h * 0.07, lean * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(mix(INKS.paper, INKS.ink, 0.35));
      ctx.beginPath();
      ctx.arc(cx + lean * 2, by - h * 0.135, w * 0.04, 0, Math.PI * 2);
      ctx.fill();
    };
    person(w * 0.4, mix(INKS.green, INKS.sunflower, 0.15), w * 0.02);
    person(w * 0.6, mix(INKS.ink, INKS.cobalt, 0.3), -w * 0.02);
    // the caption, in her hand
    ctx.fillStyle = css(mix(INKS.cobalt, INKS.ink, 0.35));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let sz = Math.round(h * 0.075);
    ctx.font = SERIF(sz, 500);
    while (sz > 5 && ctx.measureText(caption).width > w * 0.9) ctx.font = SERIF(--sz, 500);
    ctx.fillText(caption, w / 2, ph + (h - ph) / 2);
  };
}

/** An old studio portrait gone sepia: a woman's head and shoulders in an oval, no features drawn. */
function portraitArt() {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(INKS.ochre, INKS.paper, 0.7));
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(mix(INKS.ochre, INKS.ink, 0.25));
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w * 0.4, h * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(mix(INKS.ochre, INKS.paper, 0.4));
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.42, w * 0.14, h * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.82, w * 0.3, h * 0.2, 0, Math.PI, 0);
    ctx.fill();
  };
}

/** A letterbox's card: a name typed on a slip. */
/** An intercom's face: the speaker's grille, then two columns of name cards and their buttons. */
function intercomArt(names: string[], rows: number) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(mix(mix(INKS.paper, INKS.ink, 0.22), INKS.ochre, 0.08));
    ctx.fillRect(0, 0, w, h);
    const top = h * (0.12 / (0.12 + rows * 0.045));
    // the grille: rows of small holes
    ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.15));
    for (let gy = top * 0.25; gy < top * 0.8; gy += top * 0.14) {
      for (let gx = w * 0.32; gx < w * 0.68; gx += w * 0.045) {
        ctx.beginPath();
        ctx.arc(gx, gy, Math.max(1, w * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const rh = (h - top) / rows;
    const cw = w / 2;
    names.forEach((name, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x0 = col * cw + cw * 0.06;
      const y0 = top + row * rh + rh * 0.14;
      const lw = cw * 0.66;
      const lh = rh * 0.72;
      ctx.fillStyle = css(INKS.card);
      ctx.fillRect(x0, y0, lw, lh);
      ctx.fillStyle = css(INKS.ink);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      let s = Math.round(lh * 0.62);
      ctx.font = SANS(s, 500);
      while (s > 5 && ctx.measureText(name).width > lw * 0.9) ctx.font = SANS(--s, 500);
      ctx.fillText(name, x0 + lw * 0.05, y0 + lh * 0.54);
      // the button
      ctx.fillStyle = css(mix(INKS.paper, INKS.ink, 0.5));
      ctx.beginPath();
      ctx.arc(x0 + lw + cw * 0.14, y0 + lh / 2, lh * 0.32, 0, Math.PI * 2);
      ctx.fill();
    });
  };
}

function labelArt(text: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(INKS.card);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(INKS.ink);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let s = Math.round(h * 0.62);
    ctx.font = SANS(s, 600);
    while (s > 6 && ctx.measureText(text).width > w * 0.92) ctx.font = SANS(--s, 600);
    ctx.fillText(text, w / 2, h * 0.54);
  };
}

/** A kitchen clock's face, its hands stopped at `hour` («3:40»). */
function clockFaceArt(hour: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * 0.48;
    ctx.fillStyle = css(INKS.card);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = css(INKS.ink);
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.fillRect(-r * 0.025, -r * 0.9, r * 0.05, r * (i % 3 === 0 ? 0.16 : 0.09));
      ctx.restore();
    }
    const [hh, mm] = hour.split(':').map(Number);
    const hand = (a: number, len: number, wid: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillRect(-wid / 2, -len, wid, len + r * 0.1);
      ctx.restore();
    };
    hand((((hh % 12) + (mm || 0) / 60) / 12) * Math.PI * 2, r * 0.5, r * 0.08);
    hand(((mm || 0) / 60) * Math.PI * 2, r * 0.74, r * 0.05);
  };
}

const MOIS = ['JANVIER', 'FÉVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOÛT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DÉCEMBRE'];

/**
 * A wall calendar: the month's name over its grid, the next month's top below (T2 reads it).
 * After the two months, what is written on it in a hand («12/4 dentiste» on the 12th of April,
 * «Tous les dimanches : M.» on every Sunday): then the days have their numbers too.
 */
function calendarArt(text: string[]) {
  const months = text.slice(0, 2);
  const notes = text.slice(2);
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = css(INKS.card);
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = css(INKS.vermilion);
    ctx.fillRect(0, 0, w, h * 0.13);
    ctx.fillStyle = css(INKS.card);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = SERIF(Math.round(h * 0.085), 700);
    ctx.fillText(months[0] ?? '', w / 2, h * 0.067);
    ctx.strokeStyle = css(mix(INKS.ink, INKS.paper, 0.45));
    ctx.lineWidth = Math.max(1, w * 0.004);
    const cw = (w * 0.88) / 7;
    const rh = h * 0.075;
    const grid = (y0: number, rows: number) => {
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.06, y0 + r * rh);
        ctx.lineTo(w * 0.94, y0 + r * rh);
        ctx.stroke();
      }
      for (let c = 0; c <= 7; c++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.06 + c * cw, y0);
        ctx.lineTo(w * 0.06 + c * cw, y0 + rows * rh);
        ctx.stroke();
      }
    };
    // the days of a month in its grid, Monday first, and what is written in them
    const ink = mix(INKS.cobalt, INKS.ink, 0.35);
    const days = (label: string, y0: number, rows: number) => {
      const [name, year] = label.split(' ');
      const m = MOIS.indexOf(name);
      if (m < 0 || !notes.length) return;
      const yr = Number(year);
      const first = (new Date(yr, m, 1).getDay() + 6) % 7;
      const count = new Date(yr, m + 1, 0).getDate();
      const sundays = notes.find((n) => /^Tous les dimanches/.test(n))?.split(':')[1]?.trim();
      for (let d = 1; d <= count; d++) {
        const k = first + d - 1;
        const r = Math.floor(k / 7);
        if (r >= rows) break;
        const cx = w * 0.06 + (k % 7) * cw;
        const cy = y0 + r * rh;
        ctx.textAlign = 'left';
        ctx.fillStyle = css(mix(INKS.ink, INKS.paper, 0.3));
        ctx.font = SANS(Math.round(rh * 0.26), 600);
        ctx.fillText(String(d), cx + cw * 0.08, cy + rh * 0.2);
        const own: string[] = [];
        notes.forEach((n) => {
          const e = /^(\d+)\/(\d+)\s+(.*)$/.exec(n);
          if (e && Number(e[1]) === d && Number(e[2]) === m + 1) own.push(e[3]);
        });
        const said = own.length ? own : k % 7 === 6 && sundays ? [sundays] : [];
        if (!said.length) continue;
        ctx.fillStyle = css(ink);
        ctx.textAlign = 'center';
        said[0].split(' — ').forEach((line, j) => {
          let sz = Math.round(rh * 0.3);
          ctx.font = SERIF(sz, 600);
          while (sz > 5 && ctx.measureText(line).width > cw * 0.96) ctx.font = SERIF(--sz, 600);
          ctx.fillText(line, cx + cw / 2, cy + rh * (0.55 + j * 0.3));
        });
      }
      ctx.textAlign = 'center';
    };
    grid(h * 0.17, 5);
    days(months[0] ?? '', h * 0.17, 5);
    if (months[1]) {
      ctx.fillStyle = css(INKS.ink);
      ctx.textAlign = 'center';
      ctx.font = SERIF(Math.round(h * 0.06), 700);
      ctx.fillText(months[1], w / 2, h * 0.6);
      grid(h * 0.66, 4);
      days(months[1], h * 0.66, 4);
    }
  };
}

/* ------------------------------------------------------------------------------------------ */
/* a courtyard                                                                                */
/* ------------------------------------------------------------------------------------------ */

/** The backs of the houses round a courtyard, rendered and plain, windows in rows, a few lit. */
function court(B: Build, c: RoomCourt) {
  const D = B.dry;
  const R = { v: c.seed };
  const rand = () => {
    R.v = (R.v * 16807) % 2147483647;
    return R.v / 2147483647;
  };
  const render = zoned(ROOM_TONES.render, 'out');
  const pane = zoned(TONES.pane, 'out', { wet: 0.6 });
  const lit: Paint = { color: mix(INKS.sunflower, INKS.card, 0.2), glow: 1, id: nextId() };
  const sill = zoned(mix(ROOM_TONES.render, INKS.paper, 0.35), 'out');
  const zinc = zoned(TONES.zincDark, 'out');
  const cobbles = zoned(FLOORS.cobbles.color, 'out', { pattern: PATTERN.cobbles });
  D.prism([[c.x0, c.z0], [c.x1, c.z0], [c.x1, c.z1], [c.x0, c.z1]], -0.2, 0, cobbles, { sides: false });
  const g = 4.6;
  const heights = [3.3, 3.15, 3.0, 2.9, 2.8, 2.7].slice(0, c.storeys);
  const top = g + heights.reduce((s, h) => s + h, 0);
  // each side seen from the courtyard: the courtyard on its right
  const sides: Array<{ k: RoomCourt['open']; a: XZ; b: XZ }> = [
    { k: 'n', a: [c.x0, c.z0], b: [c.x1, c.z0] },
    { k: 'e', a: [c.x1, c.z0], b: [c.x1, c.z1] },
    { k: 's', a: [c.x1, c.z1], b: [c.x0, c.z1] },
    { k: 'w', a: [c.x0, c.z1], b: [c.x0, c.z0] },
  ];
  for (const s of sides) {
    if (s.k === c.open) continue;
    const f = frameOf(s.a, s.b);
    D.push(f.m);
    D.box(f.len / 2, top / 2, -0.1, f.len, top, 0.2, render, { nz: false });
    const bays = Math.max(1, Math.round(f.len / 2.6));
    let y = g;
    heights.forEach((h) => {
      for (let i = 0; i < bays; i++) {
        const u = ((i + 0.5) * f.len) / bays;
        const on = rand() < c.lit;
        D.quadXYZ([u - 0.45, y + 0.5, 0.01, u + 0.45, y + 0.5, 0.01, u + 0.45, y + h * 0.78, 0.01, u - 0.45, y + h * 0.78, 0.01], on ? lit : pane);
        D.box(u, y + 0.46, 0.05, 1.0, 0.06, 0.1, sill);
      }
      y += h;
    });
    // the ground floor: a door, a low window
    D.quadXYZ([f.len * 0.3 - 0.5, 0, 0.01, f.len * 0.3 + 0.5, 0, 0.01, f.len * 0.3 + 0.5, 2.3, 0.01, f.len * 0.3 - 0.5, 2.3, 0.01], zoned(mix(INKS.green, INKS.ink, 0.45), 'out'));
    // a drainpipe down the wall
    D.bar(new Vector3(f.len * 0.85, 0, 0.08), new Vector3(f.len * 0.85, top, 0.08), 0.09, zinc);
    if (c.roofs) mansard(D, f.len, top, () => rand() < c.lit, lit, pane);
    D.pop();
  }
  // bins against the wall, green with their lids
  const bin = zoned(mix(INKS.green, INKS.ink, 0.2), 'out');
  const lid = zoned(mix(INKS.sunflower, INKS.ochre, 0.3), 'out');
  for (let i = 0; i < 2; i++) {
    const bx = c.x0 + 1.2 + i * 0.75;
    const bz = c.z0 + 0.55;
    D.box(bx, 0.5, bz, 0.6, 1.0, 0.7, bin, { ny: false });
    D.box(bx, 1.03, bz, 0.64, 0.06, 0.74, lid);
  }
  // a lamp over the courtyard door, and its pool on the cobbles
  B.lamps.push({ pos: new Vector3((c.x0 + c.x1) / 2, 2.8, c.z0 + 0.6), color: rgb(mix(INKS.sunflower, INKS.card, 0.2)), power: 0.7, range: 5.5, glint: true });
}

/* ------------------------------------------------------------------------------------------ */
/* a boulevard                                                                                */
/* ------------------------------------------------------------------------------------------ */

const FRONTS: Hex[] = [mix(INKS.green, INKS.ink, 0.35), mix(INKS.cobalt, INKS.ink, 0.3), mix(INKS.vermilion, INKS.ink, 0.45), mix(INKS.ink, INKS.ochre, 0.2)];
const AWNINGS: Hex[] = [mix(INKS.vermilion, INKS.ink, 0.15), mix(INKS.green, INKS.ink, 0.2), mix(INKS.ochre, INKS.vermilion, 0.3), mix(INKS.cobalt, INKS.ink, 0.15)];

/**
 * The boulevard under a window: the pavements and the roadway between them, plane trees and lamps
 * along both kerbs, a bench or two, and across it a row of stone houses with their shops (no names
 * on them), balconies on the second and the fifth floors, and their zinc.
 */
function boulevard(B: Build, b: RoomBoulevard, night: boolean) {
  const s = b.side === 'n' ? -1 : 1;
  const walkW = Math.min(6, b.width * 0.22);
  const far = b.z + s * b.width;
  const near = b.z;
  const span = (z0: number, z1: number): XZ[] => [[b.x0, Math.min(z0, z1)], [b.x1, Math.min(z0, z1)], [b.x1, Math.max(z0, z1)], [b.x0, Math.max(z0, z1)]];
  const walk: Paint = { color: TONES.pavement, pattern: PATTERN.grit, id: nextId() };
  const road: Paint = { color: TONES.asphalt, pattern: PATTERN.grit, id: nextId() };
  const curb: Paint = { color: TONES.curb, id: nextId() };
  B.wet.prism(span(near, near + s * walkW), -0.2, KERB, walk, { sides: false });
  B.wet.prism(span(far, far - s * walkW), -0.2, KERB, walk, { sides: false });
  B.wet.prism(span(near + s * walkW, far - s * walkW), -0.2, 0, road, { sides: false });
  for (const kz of [near + s * walkW, far - s * walkW]) B.dry.box((b.x0 + b.x1) / 2, KERB / 2, kz, b.x1 - b.x0, KERB, 0.2, curb, { ny: false });
  // the white dashes down the middle
  const dash: Paint = { color: mix(INKS.card, INKS.paper, 0.4), id: nextId() };
  for (let x = b.x0 + 1; x < b.x1 - 3; x += 6) B.dry.box(x + 1.5, 0.005, (near + far) / 2, 3, 0.01, 0.14, dash, { ny: false });
  // plane trees along both kerbs, lamps between them, and a bench on the far pavement
  const R0 = B.rand;
  for (const ours of [true, false]) {
    const kz = ours ? near + s * (walkW - 1.1) : far - s * (walkW - 1.1);
    for (let x = b.x0 + 3 + (ours ? 0 : 3.5); x < b.x1 - 2; x += 8) {
      const tx = x + R0.range(-0.4, 0.4);
      if (ours && b.clear && tx > b.clear[0] && tx < b.clear[1]) continue;
      planeTree(B, tx, kz, KERB, 1.15);
    }
    for (let x = b.x0 + 7 + (ours ? 0 : 4); x < b.x1 - 2; x += 24) quayLamp(B, x, kz, KERB, night);
  }
  for (let x = b.x0 + 11; x < b.x1 - 4; x += 24) bench(B, x, far - s * (walkW - 2.2), b.side === 'n' ? 0 : Math.PI, KERB);
  // the houses across it, a few to the length, each with its own stone and shops
  const R = { v: b.seed * 7 + 3 };
  const rand = () => {
    R.v = (R.v * 16807) % 2147483647;
    return R.v / 2147483647;
  };
  let u = b.x0;
  let n = 0;
  while (u < b.x1 - 6) {
    const w = Math.min(b.x1 - u, 12 + rand() * 7);
    const bays = Math.max(3, Math.round(w / 3.0));
    const shops: Shop[] = [];
    for (let k = 0; k < bays; ) {
      const roll = rand();
      if (roll < 0.2 && k < bays - 1) {
        shops.push({ from: k, to: k, kind: 'door', color: FRONTS[Math.floor(rand() * FRONTS.length)] });
        k += 1;
      } else if (roll < 0.75) {
        const to = Math.min(bays - 1, k + (rand() < 0.5 ? 1 : 0));
        shops.push({ from: k, to, kind: 'shop', color: FRONTS[Math.floor(rand() * FRONTS.length)], awning: rand() < 0.5 ? AWNINGS[Math.floor(rand() * AWNINGS.length)] : undefined, lit: night });
        k = to + 1;
      } else {
        shops.push({ from: k, to: k, kind: 'shutter' });
        k += 1;
      }
    }
    const a: XZ = b.side === 'n' ? [u, far] : [u + w, far];
    const c: XZ = b.side === 'n' ? [u + w, far] : [u, far];
    building(B, { runs: [{ a, b: c, bays, shops }], depth: 14, style: 'haussmann', storeys: b.storeys, wall: WALLS[Math.floor(rand() * 3)], balconies: [2, 5], lit: b.lit ?? 0, seed: b.seed + n });
    u += w;
    n++;
  }
}

/* ------------------------------------------------------------------------------------------ */
/* the canal                                                                                  */
/* ------------------------------------------------------------------------------------------ */

/**
 * The quai de Valmy and the canal under a window on its façade, laid from the quai's own plan:
 * our pavement, the road and its zebra to the café's corner, the strip of setts with its plane
 * trees (where the quai has them, and the gap by the corner), the lamps on the edge, the quay
 * walls and their coping, the water, and across it the quai de Jemmapes and its houses.
 */
function canal(B: Build, c: RoomCanal, night: boolean) {
  const P = PLAN;
  const { z0, z1 } = c;
  const span = (x0: number, x1: number, za = z0, zb = z1): XZ[] => [[x0, za], [x1, za], [x1, zb], [x0, zb]];
  const walk: Paint = { color: TONES.pavement, pattern: PATTERN.grit, id: nextId() };
  const road: Paint = { color: TONES.asphalt, pattern: PATTERN.grit, id: nextId() };
  const setts: Paint = { color: mix(TONES.stoneGround, INKS.cobalt, 0.08), pattern: PATTERN.cobbles, id: nextId() };
  const curb: Paint = { color: TONES.curb, id: nextId() };
  const L = P.lancry;
  // our side: the pavement (the rue de Lancry crosses it), the road, the strip
  B.wet.prism(span(P.valmy.walk[0], P.valmy.walk[1], z0, Math.min(z1, L.road[0])), -0.2, KERB, walk, { sides: false });
  if (z1 > L.road[1]) B.wet.prism(span(P.valmy.walk[0], P.valmy.walk[1], L.road[1], z1), -0.2, KERB, walk, { sides: false });
  if (z1 > L.road[0]) B.wet.prism(span(P.valmy.walk[0] - 6, P.valmy.walk[1], Math.max(z0, L.road[0]), Math.min(z1, L.road[1])), -0.2, 0, road, { sides: false });
  B.wet.prism(span(P.valmy.road[0], P.valmy.road[1]), -0.2, 0, road, { sides: false });
  B.wet.prism(span(P.valmy.strip[0], P.valmy.strip[1] - 0.45), -0.2, KERB, setts, { sides: false });
  // across the water
  B.wet.prism(span(P.jemmapes.strip[0] + 0.45, P.jemmapes.strip[1]), -0.2, KERB, setts, { sides: false });
  B.wet.prism(span(P.jemmapes.road[0], P.jemmapes.road[1]), -0.2, 0, road, { sides: false });
  B.wet.prism(span(P.jemmapes.walk[0], P.jemmapes.walk[1]), -0.2, KERB, walk, { sides: false });
  for (const x of [P.valmy.walk[1], P.valmy.strip[0], P.jemmapes.strip[1], P.jemmapes.walk[0]]) B.dry.box(x, KERB / 2, (z0 + z1) / 2, 0.16, KERB, z1 - z0, curb, { ny: false });
  // the zebra over the quai to the café's corner
  const zebra: Paint = { color: mix(INKS.card, INKS.ink, 0.08), id: nextId() };
  for (let x = P.valmy.road[0] + 0.25; x < P.valmy.road[1] - 0.4; x += 1.0) B.dry.box(x + 0.25, 0.004, -10.3, 0.5, 0.008, 2.6, zebra, { ny: false });
  // the quay walls down to the water, their coping, and the water
  const quayWall: Paint = { color: TONES.quayWall, pattern: PATTERN.courses, id: nextId() };
  const coping: Paint = { color: mix(TONES.quayStone, INKS.paper, 0.25), id: nextId() };
  const tide: Paint = { color: mix(TONES.quayWall, INKS.green, 0.45), id: nextId() };
  for (const side of [-1, 1] as const) {
    const xEdge = side * P.canal.x1;
    B.dry.quadXYZ(
      side < 0
        ? [xEdge, P.water - 0.8, z1, xEdge, P.water - 0.8, z0, xEdge, KERB, z0, xEdge, KERB, z1]
        : [xEdge, P.water - 0.8, z0, xEdge, P.water - 0.8, z1, xEdge, KERB, z1, xEdge, KERB, z0],
      quayWall,
    );
    B.dry.box(xEdge + side * 0.22, KERB + 0.06, (z0 + z1) / 2, 0.5, 0.12, z1 - z0, coping, { ny: false });
    B.dry.box(xEdge - side * 0.006, P.water + 0.25, (z0 + z1) / 2, 0.01, 0.5, z1 - z0, tide, { ny: false, py: false });
  }
  B.wet.quadXYZ([P.canal.x0, P.water, z1, P.canal.x1, P.water, z1, P.canal.x1, P.water, z0, P.canal.x0, P.water, z0], { color: TONES.water, wet: 0.9, id: nextId() });
  // the plane trees where the quai has them, the lamps on the edge, the benches facing the water
  const R0 = B.rand;
  for (let z = P.zMin + 4; z < P.zMax - 2; z += 8.5) {
    if (z > z0 - 4 && z < z1 + 4) {
      if (!(z > P.bridge.z0 - 4 && z < P.bridge.westFoot + 3) && !(z > -12.5 && z < -7)) planeTree(B, -14.3, z, KERB, R0.range(0.92, 1.12));
      if (!(z > P.bridge.eastFoot - 3 && z < P.bridge.z1 + 4)) planeTree(B, 14.3, z + 4, KERB, R0.range(0.92, 1.12));
    }
  }
  for (let z = P.zMin + 10; z < P.zMax; z += 23) {
    if (z > z0 && z < z1) quayLamp(B, -11.2, z, KERB, night);
    if (z + 11.5 > z0 && z + 11.5 < z1) quayLamp(B, 11.2, z + 11.5, KERB, night);
  }
  if (z0 < -12.4 && -12.4 < z1) quayLamp(B, -24.6, -12.4, KERB, night);
  for (const z of [-90, -20, 10, 55]) if (z > z0 && z < z1) bench(B, 12.4, z, -Math.PI / 2, KERB);
  // the houses across the water, a few to the length, their shops shut or open, no names on them
  const R = { v: c.seed * 7 + 3 };
  const rand = () => {
    R.v = (R.v * 16807) % 2147483647;
    return R.v / 2147483647;
  };
  const face = P.jemmapes.face;
  let u = z0;
  let n = 0;
  while (u < z1 - 6) {
    const w = Math.min(z1 - u, 12 + rand() * 9);
    const bays = Math.max(3, Math.round(w / 3.1));
    const shops: Shop[] = [];
    for (let k = 0; k < bays; ) {
      const roll = rand();
      if (roll < 0.2 && k < bays - 1) {
        shops.push({ from: k, to: k, kind: 'door', color: FRONTS[Math.floor(rand() * FRONTS.length)] });
        k += 1;
      } else if (roll < 0.7) {
        const to = Math.min(bays - 1, k + (rand() < 0.5 ? 1 : 0));
        shops.push({ from: k, to, kind: 'shop', color: FRONTS[Math.floor(rand() * FRONTS.length)], awning: rand() < 0.45 ? AWNINGS[Math.floor(rand() * AWNINGS.length)] : undefined, lit: night });
        k = to + 1;
      } else {
        shops.push({ from: k, to: k, kind: 'shutter' });
        k += 1;
      }
    }
    building(B, { runs: [{ a: [face, u], b: [face, u + w], bays, shops }], depth: 14, style: rand() < 0.6 ? 'haussmann' : 'faubourg', storeys: c.storeys - (rand() < 0.35 ? 1 : 0), wall: WALLS[Math.floor(rand() * 3)], balconies: [2, 5], lit: c.lit ?? 0, seed: c.seed + n });
    u += w;
    n++;
  }
}

/**
 * A mansard over a side of a courtyard, in its frame (the courtyard on +w): the gutter, the steep
 * zinc brisis with a dormer a bay, the shallow terrasson behind it, and the chimney stacks with
 * their pots. What a top floor sees across the courtyard at night.
 */
function mansard(D: Press, len: number, top: number, on: () => boolean, lit: Paint, pane: Paint) {
  const zinc = zoned(TONES.zinc, 'out', { pattern: PATTERN.seams });
  const zincDark = zoned(TONES.zincDark, 'out', { pattern: PATTERN.seams });
  const cheek = zoned(TONES.zincDark, 'out');
  const stack = zoned(TONES.chimney, 'out');
  const pot = zoned(TONES.pot, 'out');
  const frame = zoned(mix(INKS.card, INKS.ochre, 0.12), 'out');
  const rise = 2.7;
  const back = 1.0;
  const crest = 3.4;
  const far = 4.2;
  D.box(len / 2, top + 0.06, 0.04, len, 0.12, 0.18, cheek);
  D.quadXYZ([0, top, 0, len, top, 0, len, top + rise, -back, 0, top + rise, -back], zinc);
  D.quadXYZ([0, top + rise, -back, len, top + rise, -back, len, top + crest, -far, 0, top + crest, -far], zincDark);
  const bays = Math.max(1, Math.round(len / 2.6));
  for (let i = 0; i < bays; i++) {
    const u = ((i + 0.5) * len) / bays;
    // the dormer: its cheeks in zinc, a painted frame round its window, a cap over it
    D.box(u, top + 1.05, -0.45, 1.1, 1.7, 0.5, cheek);
    D.quadXYZ([u - 0.45, top + 0.36, -0.195, u + 0.45, top + 0.36, -0.195, u + 0.45, top + 1.78, -0.195, u - 0.45, top + 1.78, -0.195], frame);
    D.quadXYZ([u - 0.34, top + 0.46, -0.19, u + 0.34, top + 0.46, -0.19, u + 0.34, top + 1.66, -0.19, u - 0.34, top + 1.66, -0.19], on() ? lit : pane);
    D.box(u, top + 1.95, -0.46, 1.24, 0.1, 0.62, zincDark);
  }
  // the stacks on the party walls, three pots each
  const stacks = Math.max(1, Math.round(len / 5.5));
  for (let k = 0; k < stacks; k++) {
    const u = ((k + 0.5) * len) / stacks + 0.6;
    D.box(u, top + 3.55, -2.6, 0.95, 1.3, 0.45, stack);
    D.box(u, top + 4.24, -2.6, 1.05, 0.08, 0.55, stack);
    for (let j = 0; j < 3; j++) D.cylinder(u - 0.3 + j * 0.3, top + 4.28, -2.6, 0.075, 0.09, 0.36, 8, pot);
  }
}

/* ------------------------------------------------------------------------------------------ */
/* the room                                                                                   */
/* ------------------------------------------------------------------------------------------ */

/** Is (x, z) inside the polygon? */
function inPoly(shape: XZ[], x: number, z: number) {
  let c = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [xi, zi] = shape[i];
    const [xj, zj] = shape[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** The room's own floors and flights, the ground its lamps light. */
/** A floor you walk: the room's, or one under the sky (a roof); never a room seen and not entered. */
function walked(f: RoomFloor) {
  return (f.zone ?? 'room') !== 'sealed' && f.walk !== false;
}

/** The sheltered ground: what counts as indoors (the camera's reach, the lamps' pools); a roof is not. */
export function roomGround(spec: RoomSpec): XZ[][] {
  return spec.floors
    .filter((f) => (f.zone ?? 'room') === 'room')
    .map((f) => f.shape)
    .concat(spec.flights.map((F) => flightPlan(F).shape));
}

/** Lay the room into the build. */
export function buildRoom(B: Build, spec: RoomSpec): RoomBuilt {
  /* ---- floors and ceilings ----------------------------------------------------------------- */
  spec.floors.forEach((fl) => {
    const finish = FLOORS[fl.finish];
    const paint = zoned(finish.color, fl.zone, { pattern: finish.pattern });
    // a landing over the stairwell shows the thickness of its floor
    const thick = fl.y > 1 ? 0.32 : 0.2;
    if (fl.drawn !== false) B.dry.prism(fl.shape, fl.y - thick, fl.y, paint, { sides: fl.y > 1, bottom: fl.y > 1 });
    if (walked(fl)) B.walk.push({ shape: fl.shape, y: fl.y });
  });
  spec.ceilings.forEach((c) => {
    B.dry.prism(c.shape, c.y, c.y + 0.05, zoned(mix(ROOM_TONES.cream, INKS.paper, 0.4), c.zone), { top: false, sides: false, bottom: true });
  });

  /* ---- walls, with the doors and windows that stand in them -------------------------------- */
  const holesOf = spec.walls.map((): Hole[] => []);
  const windowHoles = new Set<Hole>();
  spec.doors.forEach((d) => {
    const w = spec.walls[d.wall];
    const [b0] = pair(w.base);
    holesOf[d.wall].push({ u0: d.u0, u1: d.u1, y0: b0 - 0.01, y1: b0 + d.height });
  });
  spec.windows.forEach((win) => {
    const h = { u0: win.u0, u1: win.u1, y0: win.y0, y1: win.y1 };
    holesOf[win.wall].push(h);
    windowHoles.add(h);
  });
  const plainHoles = new Set<Hole>();
  (spec.holes ?? []).forEach((o) => {
    const h = { u0: o.u0, u1: o.u1, y0: o.y0, y1: o.y1 };
    holesOf[o.wall].push(h);
    if (!o.framed) plainHoles.add(h);
  });
  spec.walls.forEach((w, i) => buildWall(B.dry, w, holesOf[i], windowHoles, plainHoles));
  // a doorway with no door in it: its jambs, and the architrave round it on this side
  (spec.holes ?? [])
    .filter((o) => o.framed)
    .forEach((o) => {
      const w = spec.walls[o.wall];
      B.dry.push(frameOf(w.a, w.b).m);
      architrave(B.dry, o.u0, o.u1, o.y0 + 0.01, o.y1, zoned(mix(toneOf(w.tone, ROOM_TONES.ochre), INKS.paper, 0.25), w.zone));
      B.dry.pop();
    });

  /* ---- the doors: their frames, their leaves on hinges, their mats ------------------------- */
  const doors: RoomBuilt['doors'] = [];
  spec.doors.forEach((d) => {
    const w = spec.walls[d.wall];
    const f = frameOf(w.a, w.b);
    const [b0] = pair(w.base);
    const zone = w.zone;
    B.dry.push(f.m);
    const frame = zoned(mix(toneOf(w.tone, ROOM_TONES.ochre), INKS.paper, 0.25), zone);
    architrave(B.dry, d.u0, d.u1, b0, b0 + d.height, frame);
    // the stop the leaf shuts against, on the side it does not swing to: no gap shows round it
    const stop = d.swing === 'out' ? -WALL + 0.09 : -0.09;
    B.dry.box(d.u0 + 0.012, b0 + d.height / 2, stop, 0.024, d.height, 0.02, frame);
    B.dry.box(d.u1 - 0.012, b0 + d.height / 2, stop, 0.024, d.height, 0.02, frame);
    B.dry.box((d.u0 + d.u1) / 2, b0 + d.height - 0.012, stop, d.u1 - d.u0, 0.024, 0.02, frame);
    if (d.mat) B.dry.box((d.u0 + d.u1) / 2, b0 + 0.01, 0.3, Math.min(0.8, d.u1 - d.u0 - 0.05), 0.02, 0.48, zoned(mix(INKS.ochre, INKS.ink, 0.42), zone, { pattern: PATTERN.ribs }), { ny: false });
    B.dry.pop();
    const wood = zoned(toneOf(d.tone, ROOM_TONES.brown), zone, { wet: 0.15 });
    const brass = zoned(TONES.brass, zone, { wet: 0.7 });
    const leaves: Array<[number, number, number]> =
      d.hinge === 'both'
        ? [
            [d.u0, 1, (d.u1 - d.u0) / 2],
            [d.u1, -1, (d.u1 - d.u0) / 2],
          ]
        : d.hinge === 'left'
          ? [[d.u0, 1, d.u1 - d.u0]]
          : [[d.u1, -1, d.u1 - d.u0]];
    leaves.forEach(([u, sign, width], k) => {
      const depth = d.swing === 'out' ? -WALL + 0.05 : -0.05;
      const p = new Vector3(u + sign * 0.01, b0, depth).applyMatrix4(f.m);
      doors.push({
        key: leaves.length > 1 ? `${d.key}:${k}` : d.key,
        leaf: doorLeaf(width - 0.02, d.height - 0.01, sign, wood, brass, k === 0 ? d.numeral : undefined),
        hinge: p,
        angle: Math.atan2(-f.t.z, f.t.x),
        sign,
        // a leaf swings toward the side it opens to: away from the room is -z in the wall's frame
        dir: d.swing === 'out' ? 1 : -1,
        max: 1.38,
      });
    });
  });

  /* ---- windows ---------------------------------------------------------------------------- */
  spec.windows.forEach((win) => {
    const w = spec.walls[win.wall];
    const f = frameOf(w.a, w.b);
    windowIn(B, B.dry, f, win, w.zone);
    const [b0] = pair(w.base);
    if (win.shutters === 'closed') slatLight(B, f, win, b0, 4.2);
    balconyOut(B, f, win, b0);
    if (win.sun && win.shutters !== 'closed') {
      const p = new Vector3((win.u0 + win.u1) / 2, 0, 0.5).applyMatrix4(f.m);
      const under = spec.floors.find((fl) => Math.abs(fl.y - b0) < 0.05 && inPoly(fl.shape, p.x, p.z));
      sunThrough(B, f, win, b0, under?.finish ?? 'boards', AMBIANCES[spec.ambiance].sunDir);
    }
  });

  /* ---- the stairs, the balustrades ------------------------------------------------------- */
  spec.flights.forEach((F) => {
    buildFlight(B, F);
    const plan = flightPlan(F);
    B.walk.push({ shape: plan.walk, y: plan.ramp });
  });
  spec.rails.forEach((r) => {
    const a = new Vector3(r.a[0], r.a[1], r.a[2]);
    const b = new Vector3(r.b[0], r.b[1], r.b[2]);
    balustrade(B, a, b, 'room');
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const nx = (-(b.z - a.z) / len) * 0.08;
    const nz = ((b.x - a.x) / len) * 0.08;
    B.blocks.push([[a.x - nx, a.z - nz], [b.x - nx, b.z - nz], [b.x + nx, b.z + nz], [a.x + nx, a.z + nz]]);
  });

  /* ---- lamps, the switches of their circuits -------------------------------------------- */
  // each lamp's pool is laid on the floor under it (a landing's lamp lights the landing)
  const floorUnder = (x: number, y: number, z: number) => Math.max(0, ...spec.floors.filter((f) => f.y < y && inPoly(f.shape, x, z)).map((f) => f.y));
  const bulbs: RoomBuilt['bulbs'] = spec.lights.map((L) => ({ key: L.key, circuit: L.circuit ?? null, ...lampOf(B, L, floorUnder(L.at[0], L.at[1], L.at[2])) }));
  spec.switches.forEach((s) => switchAt(B, s));

  /* ---- things, and the courtyards ------------------------------------------------------- */
  spec.things.forEach((t, i) => thing(B, t, i));
  spec.courts.forEach((c) => court(B, c));
  (spec.boulevards ?? []).forEach((b) => boulevard(B, b, spec.ambiance === 'nuit'));
  (spec.canals ?? []).forEach((c) => canal(B, c, spec.ambiance === 'nuit'));

  /* ---- where it all stands --------------------------------------------------------------- */
  const ground = roomGround(spec);
  const inside = (x: number, z: number) => ground.some((s) => inPoly(s, x, z) || nearPoly(s, x, z, 0.2));
  const pts: XZ[] = [
    ...spec.floors.flatMap((f) => f.shape),
    ...spec.walls.flatMap((w) => [w.a, w.b]),
    ...spec.courts.flatMap((c): XZ[] => [[c.x0, c.z0], [c.x1, c.z1]]),
    ...spec.flights.flatMap((F) => flightPlan(F).shape),
  ];
  const xs = pts.map((p) => p[0]);
  const zs = pts.map((p) => p[1]);
  const bounds = { x0: Math.min(...xs) - 2, z0: Math.min(...zs) - 2, x1: Math.max(...xs) + 2, z1: Math.max(...zs) + 2 };
  const shelter = spec.floors.filter((f) => (f.zone ?? 'room') !== 'out').flatMap((f) => f.shape).concat(spec.flights.flatMap((F) => flightPlan(F).shape));
  const sx = shelter.map((p) => p[0]);
  const sz = shelter.map((p) => p[1]);
  const marks: Record<string, Vector3> = {};
  Object.keys(spec.marks).forEach((k) => {
    const [x, y, z] = spec.marks[k];
    marks[k] = new Vector3(x, y, z);
  });
  const [px, pz] = spec.start.pos;
  return {
    spec,
    start: { pos: new Vector3(px, 0, pz), look: new Vector3(spec.start.look[0], spec.start.look[1], spec.start.look[2]) },
    marks,
    doors,
    bulbs,
    openings: spec.doors.map((d) => {
      const w = spec.walls[d.wall];
      const f = frameOf(w.a, w.b);
      const [b0] = pair(w.base);
      const u = (d.u0 + d.u1) / 2;
      return { key: d.key, opens: d.opens ?? 'never', centre: new Vector3(u, b0 + 1.45, 0.02).applyMatrix4(f.m), front: new Vector3(u, b0, 0.7).applyMatrix4(f.m) };
    }),
    switches: spec.switches.map((s) => ({ key: s.key, circuit: s.circuit, at: new Vector3(s.at[0], s.at[1], s.at[2]), facing: new Vector3(s.facing[0], 0, s.facing[1]).normalize() })),
    inside,
    bounds,
    // a room under the sky has nowhere dry
    dry: shelter.length ? [Math.min(...sx) - 0.4, Math.min(...sz) - 0.4, Math.max(...sx) + 0.4, Math.max(...sz) + 0.4] : [0, 0, -1, -1],
  };
}

/** Is (x, z) within `r` of the polygon's outline? */
function nearPoly(shape: XZ[], x: number, z: number, r: number) {
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [ax, az] = shape[j];
    const [bx, bz] = shape[i];
    const dx = bx - ax;
    const dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    if (Math.hypot(x - (ax + dx * t), z - (az + dz * t)) < r) return true;
  }
  return false;
}
