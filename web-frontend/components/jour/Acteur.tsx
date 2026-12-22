/**
 * Le jour · somebody on the stage. The jointed figure, plus the one thing it could not do yet:
 * its mouth follows the voice that is really playing (`onMouth`), and is still when nobody speaks.
 */
import React, { useEffect, useMemo, useRef } from 'react';

import type { AvatarConfig } from '@/lib/avatar';
import { CastRig } from '@/components/cast/CastRig';
import type { ExpressionId, GestureId } from '@/components/cast/vivant/kit';
import { VivantFigure } from '@/components/cast/vivant/VivantFigure';

import { figureOf, speaking } from './troupe';
import type { Who } from './types';
import { onMouth } from './voice';

export type ActeurProps = {
  who: Who;
  face?: ExpressionId;
  act?: GestureId | null;
  /** goes up each time the same gesture is played again */
  take?: number;
  loop?: boolean;
  width: number;
  crop?: 'full' | 'bust' | 'head';
  avatar?: AvatarConfig | null;
};

export function Acteur({ who, face = 'neutre', act = null, take = 0, loop, width, crop = 'full', avatar = null }: ActeurProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const fig = useMemo(() => {
    const base = figureOf(who, avatar);
    return base ? speaking(base, face) : null;
  }, [who, face, avatar]);
  useEffect(
    () =>
      onMouth((speaker, mouth) => {
        const svg = ref.current?.querySelector('svg');
        if (!svg) return;
        if (speaker === who && mouth !== null) svg.setAttribute('data-mouth', String(mouth));
        else svg.removeAttribute('data-mouth');
      }),
    [who],
  );
  return (
    <span className="jr-acteur" ref={ref} data-who={who}>
      {fig ? (
        <VivantFigure key={act ? `${act}-${take}` : 'rest'} id={fig.key} figure={fig} expression={face} gesture={act} loop={loop} size={width} crop={crop} label="" />
      ) : (
        <CastRig id={who} mood={face === 'joie' ? 'ravie' : face === 'emu' ? 'emue' : 'neutre'} size={width} crop={crop} />
      )}
    </span>
  );
}
