/**
 * What is read from a drawing. `Carte` is the first part of public/quartier-jour/<who>.json as it stands there; its
 * short French keys are the ones components/jour/quartier/socle/marionnette.ts reads.
 */
import type { FigureDef, Pt } from '@/components/cast/vivant/kit';
import type { Jambes } from '@/components/jour/mouvement/pas';

/** An SVG matrix: x' = a x + c y + e, y' = b x + d y + f. */
export type Matrix = [a: number, b: number, c: number, d: number, e: number, f: number];

/** A painted area or a line, with its outlines as flat lists: x, y, x, y … in the frame of its joint. */
export type Shape = {
  joint: number;
  /** #rrggbb */
  colour: string;
  /** 1 = lets nothing through */
  opacity: number;
} & ({ kind: 'area'; outline: number[]; holes: number[][] } | { kind: 'line'; width: number; lines: number[][] });

/** How a joint turns (degrees), grows and shifts, one number per frame; only what really changes. */
export type Piste = { r?: number[]; s?: number[]; x?: number[]; y?: number[] };

export type Geste = {
  /** seconds, and how many frames they are cut into */
  s: number;
  n: number;
  /** by joint: its movement, and whether it is there ('1') or not ('0') in each frame */
  p: Record<number, Piste>;
  v: Record<number, string>;
  /** the moment that stands for the whole gesture, 0 to 1 */
  pic: number;
  /** the face during the gesture, and the one after it */
  act?: string;
  puis?: string;
};

export type Carte = {
  who: string;
  cadre: number[];
  cou: Pt;
  hanches: Pt;
  tete: Pt;
  idle: FigureDef['idle'];
  /** seconds from one blink to the next */
  cligne: number;
  jambes?: Jambes;
  /** the joints, parents before children: what each hangs on (-1 for the first), where, and its class names */
  noeuds: { p: number; m: Matrix; c: string }[];
  /** which parts are there (1) while nothing is happening */
  vis0: Record<number, number>;
  /** hair, scarves and the like: how far they swing, how long it takes, when they start */
  sw: Record<number, number[]>;
  /** how the head is held with each face */
  tetes: Record<string, Matrix>;
  gestes: Record<string, Geste>;
  /** joints that are never shown, so that nothing is stored for them */
  morts: number[];
};

export type Drawing = { carte: Carte; shapes: Shape[] };
