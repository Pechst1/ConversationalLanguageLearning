/**
 * Le jour · who can stand on the stage: the jointed cast, Camille, Lucien, Bastien Roux and the learner.
 */
import { avatarFigure } from '@/components/avatar/avatar-figure';
import { camille } from '@/components/cast/vivant/figures/camille';
import { lucien } from '@/components/cast/vivant/figures/lucien';
import { roux } from '@/components/cast/vivant/figures/roux';
import type { ExpressionId, FigureDef } from '@/components/cast/vivant/kit';
import { figureFor } from '@/components/cast/vivant/registry';
import type { AvatarConfig } from '@/lib/avatar';

import type { Who } from './types';

export function figureOf(who: Who, avatar: AvatarConfig | null): FigureDef | null {
  if (who === 'toi') return avatarFigure(avatar, 'Toi');
  // one Camille for everybody: this story never says whether Camille is a man or a woman
  if (who === 'camille') return camille;
  // only in this story, so not in the app's own cast
  if (who === 'lucien') return lucien;
  if (who === 'roux') return roux;
  return figureFor(who);
}

/** The figure with a mouth that can move in this face: the voice decides when (see Acteur). */
export function speaking(fig: FigureDef, face: ExpressionId): FigureDef {
  const def = fig.expressions[face];
  if (def.talk) return fig;
  return { ...fig, expressions: { ...fig.expressions, [face]: { ...def, talk: true } } };
}
