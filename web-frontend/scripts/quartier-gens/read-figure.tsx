/**
 * Reads a resident from the drawing the app already has: the joints, every shape with its colour, every face and
 * every gesture. It runs in a browser, because only a browser can say where the stylesheet puts an arm at a given
 * moment. Nothing is drawn again here, so a figure that is changed in components/cast/vivant/ only has to be read again.
 */
import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

import { VivantFigure } from '@/components/cast/vivant/VivantFigure';
import { EXPRESSIONS, GESTURES, figureCss, gestureFaces } from '@/components/cast/vivant/kit';
import type { ExpressionId, FigureDef, GestureId } from '@/components/cast/vivant/kit';
import { JAMBES } from '@/components/jour/mouvement/pas';
import type { Visage } from '@/components/jour/quartier/socle/marionnette';
import { figureOf } from '@/components/jour/troupe';
import type { Who } from '@/components/jour/types';

import type { Carte, Drawing, Geste, Matrix, Piste, Shape } from './types';

/** The faces somebody can make in the street, and the two with which they also speak. */
const FACES: Visage[] = ['neutre', 'joie', 'malice', 'fier', 'surprise', 'emu', 'fatigue'];
const SPEAKING: ExpressionId[] = ['neutre', 'joie'];

/** Groups of the drawing with one of these classes move, appear or disappear by themselves: each becomes a joint. */
const JOINT = /^tv-(j|p|po|hand|face|show|rest|front|back|blink|gaze|hp|idle|sw|mouth|fx-)/;
/** The ones a gesture moves or shows. The rest (blinking, looking about, swaying) is animated by the quarter itself. */
const IN_GESTURES = /tv-(j|p|po|hand|face|show|rest|front|back)\b/;
/** Faces that are not made in the street. */
const NOT_IN_STREET = /tv-face--(panique|fache|amour)/;
/** The ones that are not always there. */
const COMES_AND_GOES = /tv-(hand|face|show|rest|front|back|po|mouth|fx-)/;

const FRAMES_PER_SECOND = 15;
/** Points along each curve of an outline. */
const CURVE_POINTS = 10;
/** Below this, nothing is seen. */
const INVISIBLE = 0.02;
/** What an outline is made of, for everything that is not a path. */
const GEOMETRY = ['cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'x1', 'y1', 'x2', 'y2', 'points'];

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];
const rounded = (value: number, digits: number): number => Math.round(value * 10 ** digits) / 10 ** digits;

const times = (a: Matrix, b: Matrix): Matrix => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];

/** The matrix in an element's own `transform` attribute. */
function drawnMatrix(el: SVGGraphicsElement): Matrix {
  const all = el.transform.baseVal.consolidate();
  if (!all) return IDENTITY;
  const { a, b, c, d, e, f } = all.matrix;
  return [a, b, c, d, e, f];
}

/** The matrix the stylesheet gives it at this moment. */
function styledMatrix(el: Element): Matrix {
  const numbers = getComputedStyle(el).transform.match(/matrix\(([^)]+)\)/);
  return numbers ? (numbers[1].split(',').map(Number) as Matrix) : IDENTITY;
}

const isThere = (el: Element): boolean => {
  const style = getComputedStyle(el);
  return style.display !== 'none' && Number(style.opacity) > 0.5;
};

/** The figure with the faces of the street: it speaks with two of them, and has no tears or hearts around its head. */
function inStreet(figure: FigureDef): FigureDef {
  const expressions = { ...figure.expressions };
  for (const face of EXPRESSIONS) expressions[face] = { ...expressions[face], talk: SPEAKING.includes(face), fx: undefined };
  return { ...figure, expressions };
}

/** Everything that moves in the drawing, stopped at its beginning. */
function stopped(svg: SVGSVGElement): Animation[] {
  const animations = svg.getAnimations({ subtree: true });
  for (const animation of animations) {
    animation.pause();
    animation.currentTime = 0;
  }
  return animations;
}

const hexOf = (colour: string): string => `#${new THREE.Color(colour).getHexString()}`;
function alphaOf(colour: string): number {
  const alpha = colour.match(/rgba\([^)]*,\s*([\d.]+)\)/);
  return alpha ? Number(alpha[1]) : 1;
}

/** An element as three.js reads it: only its outline, filled or as a line. */
function pathsOf(el: SVGElement, paint: string): THREE.ShapePath[] {
  const names = el.tagName === 'path' ? ['d'] : GEOMETRY.filter((name) => el.hasAttribute(name));
  const outline = names.map((name) => `${name}="${el.getAttribute(name)}"`).join(' ');
  return new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><${el.tagName} ${outline} ${paint}/></svg>`).paths;
}

/** What one element paints: the areas it fills, then its line. `m` leads from the element to its joint. */
function shapesOf(el: SVGElement, joint: number, m: Matrix, opacityAround: number): Shape[] {
  const style = getComputedStyle(el);
  const opacity = opacityAround * Number(style.opacity);
  if (style.display === 'none' || el.getAttribute('display') === 'none' || opacity < INVISIBLE) return [];
  if (el.tagName === 'path' && !el.getAttribute('d')) return [];
  const flat = (points: THREE.Vector2[]): number[] =>
    points.flatMap((p) => [rounded(m[0] * p.x + m[2] * p.y + m[4], 2), rounded(m[1] * p.x + m[3] * p.y + m[5], 2)]);
  const shapes: Shape[] = [];

  const filled = style.fill === 'none' ? 0 : alphaOf(style.fill);
  if (filled > INVISIBLE) {
    for (const shape of pathsOf(el, 'fill="#000"').flatMap((path) => path.toShapes())) {
      const points = shape.extractPoints(CURVE_POINTS);
      const outline = flat(points.shape);
      if (outline.length < 6) continue;
      shapes.push({ joint, colour: hexOf(style.fill), opacity: rounded(opacity * filled, 2), kind: 'area', outline, holes: points.holes.map(flat) });
    }
  }

  const width = parseFloat(style.strokeWidth);
  if (style.stroke !== 'none' && width > 0) {
    const lines = pathsOf(el, 'fill="none" stroke="#000"')
      .flatMap((path) => path.subPaths.map((line) => flat(line.getPoints(CURVE_POINTS))))
      .filter((line) => line.length >= 4);
    const scale = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
    if (lines.length) {
      shapes.push({ joint, colour: hexOf(style.stroke), opacity: rounded(opacity * alphaOf(style.stroke), 2), kind: 'line', width: rounded(width * scale, 2), lines });
    }
  }
  return shapes;
}

type Joint = Carte['noeuds'][number] & { el: Element };

/** Walks through the drawing in the order in which it is painted. */
function readParts(svg: SVGSVGElement): { joints: Joint[]; shapes: Shape[] } {
  const joints: Joint[] = [{ p: -1, m: IDENTITY, c: 'racine', el: svg }];
  const shapes: Shape[] = [];
  const walk = (parent: Element, joint: number, m: Matrix, opacity: number): void => {
    for (const el of Array.from(parent.children) as SVGGraphicsElement[]) {
      if (el.tagName === 'style' || el.tagName === 'defs') continue;
      if (el.tagName !== 'g') {
        shapes.push(...shapesOf(el, joint, m, opacity));
        continue;
      }
      const classes = (el.getAttribute('class') ?? '').split(/\s+/).filter((name) => JOINT.test(name)).join(' ');
      if (classes) {
        // the lid and the head are placed by the stylesheet alone
        const own = /tv-(blink|hp)/.test(classes) ? IDENTITY : drawnMatrix(el);
        joints.push({ p: joint, m: times(m, own).map((value) => rounded(value, 2)) as Matrix, c: classes, el });
        walk(el, joints.length - 1, IDENTITY, opacity);
      } else {
        const own = Number(getComputedStyle(el).opacity);
        if (own > INVISIBLE) walk(el, joint, times(m, drawnMatrix(el)), opacity * own);
      }
    }
  };
  walk(svg, 0, IDENTITY, 1);
  return { joints, shapes };
}

/** A turn that goes on past 180° instead of jumping to -180°. */
function withoutJumps(angles: number[]): number[] {
  const out = angles.slice();
  for (let i = 1; i < out.length; i++) {
    while (out[i] - out[i - 1] > 180) out[i] -= 360;
    while (out[i] - out[i - 1] < -180) out[i] += 360;
  }
  return out.map((angle) => rounded(angle, 1));
}

/** Plays one gesture frame by frame and writes down where everything is. The figure already wears the gesture's classes. */
function readGesture(svg: SVGSVGElement, figure: FigureDef, joints: Joint[], id: GestureId): Geste {
  const { seconds, keys, peak } = figure.gestures[id];
  const frames = Math.max(8, Math.round(seconds * FRAMES_PER_SECOND));
  const animations = stopped(svg) as CSSAnimation[];
  const followed = joints
    .map((joint, index) => ({ ...joint, index, r: [] as number[], s: [] as number[], x: [] as number[], y: [] as number[], seen: '' }))
    .filter(({ c }) => IN_GESTURES.test(c) && !NOT_IN_STREET.test(c));
  for (let frame = 0; frame < frames; frame++) {
    const now = (frame / (frames - 1)) * seconds * 1000;
    for (const animation of animations) {
      // only the gesture itself runs; breathing, blinking and looking about stand still. At its very end it would be over
      if (animation.animationName.startsWith(`tv-${figure.key}-`)) animation.currentTime = Math.min(now, seconds * 1000 - 0.5);
    }
    for (const joint of followed) {
      const [a, b, , , e, f] = styledMatrix(joint.el);
      joint.r.push(rounded((Math.atan2(b, a) * 180) / Math.PI, 1));
      joint.s.push(rounded(Math.hypot(a, b), 2));
      joint.x.push(rounded(e, 1));
      joint.y.push(rounded(f, 1));
      joint.seen += isThere(joint.el) ? '1' : '0';
    }
  }
  const p: Geste['p'] = {};
  const v: Geste['v'] = {};
  for (const { index, r, s, x, y, seen } of followed) {
    const piste: Piste = {};
    const turns = withoutJumps(r);
    if (turns.some((angle) => Math.abs(angle) > 0.05)) piste.r = turns;
    if (s.some((scale) => Math.abs(scale - 1) > 0.005)) piste.s = s;
    if (x.some((shift) => Math.abs(shift) > 0.05)) piste.x = x;
    if (y.some((shift) => Math.abs(shift) > 0.05)) piste.y = y;
    if (Object.keys(piste).length) p[index] = piste;
    v[index] = seen;
  }
  const faces = gestureFaces(figure, id);
  return { s: seconds, n: frames, p, v, pic: keys[peak]?.at ?? 0.5, act: faces.act?.[0], puis: faces.then?.[1] };
}

/** The drawing of `who`. Everything is measured at once, without waiting for a frame: the page need not be visible. */
function readFigure(who: Who): Drawing {
  const drawn = figureOf(who, null);
  if (!drawn) throw new Error(`no jointed drawing of ${who}`);
  const figure = inStreet(drawn);
  const stylesheet = document.head.appendChild(document.createElement('style'));
  stylesheet.textContent = figureCss(figure);
  const stage = document.body.appendChild(document.createElement('div'));
  const root = createRoot(stage);
  flushSync(() => root.render(<VivantFigure id={figure.key} figure={figure} faces="all" css="none" size={200} label="" />));
  const svg = stage.querySelector('svg')!;
  const atRest = svg.getAttribute('class')!;

  stopped(svg);
  const { joints, shapes } = readParts(svg);

  const tetes: Carte['tetes'] = {};
  const head = joints.find(({ c }) => c.includes('tv-hp'));
  for (const face of FACES) {
    svg.setAttribute('class', atRest.replace(/tv-e--\w+/, `tv-e--${face}`));
    if (head) tetes[face] = styledMatrix(head.el).map((value, i) => rounded(value, i < 4 ? 4 : 2)) as Matrix;
  }

  const gestes: Carte['gestes'] = {};
  for (const id of GESTURES) {
    svg.setAttribute('class', `${atRest} tv-g--${id} tv--acting`);
    gestes[id] = readGesture(svg, figure, joints, id);
  }

  svg.setAttribute('class', atRest);
  stopped(svg);
  const vis0: Carte['vis0'] = {};
  const sw: Carte['sw'] = {};
  joints.forEach(({ c, el }, index) => {
    if (COMES_AND_GOES.test(c)) vis0[index] = isThere(el) ? 1 : 0;
    if (c.includes('tv-sw')) sw[index] = ['a', 't', 'd'].map((name) => parseFloat((el as SVGElement).style.getPropertyValue(`--tv-sw-${name}`)));
  });

  // faces that are neither made in the street nor by a gesture, with everything in them
  const made = [...FACES, ...Object.values(gestes).flatMap(({ act, puis }) => [act, puis])];
  const morts: number[] = [];
  joints.forEach(({ p, c }, index) => {
    const face = c.match(/tv-face--(\S+)/)?.[1];
    if ((face && !made.includes(face)) || morts.includes(p)) morts.push(index);
  });

  root.unmount();
  stage.remove();
  stylesheet.remove();
  return {
    carte: {
      who,
      cadre: figure.rig.crops.full,
      cou: figure.neck,
      hanches: figure.hips,
      tete: figure.rig.head,
      idle: figure.idle,
      cligne: figure.blink,
      jambes: JAMBES[who],
      noeuds: joints.map(({ p, m, c }) => ({ p, m, c })),
      vis0,
      sw,
      tetes,
      gestes,
      morts,
    },
    shapes: shapes.filter(({ joint }) => !morts.includes(joint)),
  };
}

Object.assign(window, { readFigure });
