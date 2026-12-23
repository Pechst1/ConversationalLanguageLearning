/**
 * Le jour · who can stand on the stage: the jointed cast, Camille, Lucien and the learner.
 */
import { avatarFigure } from '@/components/avatar/avatar-figure';
import { camille, camilleF } from '@/components/cast/vivant/figures/camille';
import { lucien } from '@/components/cast/vivant/figures/lucien';
import type { ExpressionId, FigureDef } from '@/components/cast/vivant/kit';
import { figureFor } from '@/components/cast/vivant/registry';
import { castVariant } from '@/lib/cast-variants';
import type { AvatarConfig } from '@/lib/avatar';

import type { Who } from './types';

export function figureOf(who: Who, avatar: AvatarConfig | null): FigureDef | null {
  if (who === 'toi') return avatarFigure(avatar, 'Toi');
  if (who === 'camille') return castVariant('camille_marchand') === 'f' ? camilleF : camille;
  // only in this story, so not in the app's own cast
  if (who === 'lucien') return lucien;
  return figureFor(who);
}

/** The figure with a mouth that can move in this face: the voice decides when (see Acteur). */
export function speaking(fig: FigureDef, face: ExpressionId): FigureDef {
  const def = fig.expressions[face];
  if (def.talk) return fig;
  return { ...fig, expressions: { ...fig.expressions, [face]: { ...def, talk: true } } };
}
