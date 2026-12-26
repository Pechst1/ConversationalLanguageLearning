/**
 * Le jour · where a rule belongs: the past has five forms, and this is the first of them. One field for each
 * form: half full once it is begun, full when all its rules hold (app/services/jour/familles.py). A form of a
 * level below the learner's own is pale: taken as known, not learned here.
 */
import React, { useEffect, useState } from 'react';

import { motionIsStill } from '@/lib/motion';

import { mots } from './mots';
import type { Famille, Forme } from './pratique';
import { sound } from './sounds';
import type { Lang } from './types';

/** A form is full when all of it holds; parts from before the learner's level need not be shown again. */
export const plein = (f: Forme): boolean => f.held > 0 && f.held + (f.avant ?? 0) >= f.parts;
export const champ = (f: Forme): '' | 'half' | 'full' | 'avant' => (plein(f) ? 'full' : f.met || f.seed ? 'half' : f.avant ? 'avant' : '');

/** What the bar says before the rule (`vue` false) and after it. */
export function dite(famille: Famille, vue: boolean, lang: Lang): { fields: Array<ReturnType<typeof champ>>; right: string; form: string; under: string } {
  const t = mots(lang);
  const { formes, at, part } = famille;
  const fields = formes.map((f, i) => (vue && famille.new && i === at ? champ({ ...f, met: f.met + 1 }) : champ(f)));
  // what was known before stands pale beside it and is not counted, as in the collection
  const begun = fields.filter((f) => f === 'half' || f === 'full').length;
  const next = fields[at] === '' || fields[at] === 'avant';
  const before = formes.slice(0, at).filter(champ).length;
  return {
    fields,
    // whoever comes in at B1 begins with the fourth: the number is always that of the field that is marked
    right: next ? (!famille.tense ? t.themeNext : at === before ? t.formNext : t.formAt)(at + 1, formes.length) : t.formsBegun(begun, formes.length),
    form: formes[at].fr,
    under: part && formes[at].parts > 1 ? (vue ? t.partDone : t.part)(part, formes[at].parts) : '',
  };
}

/** `gagne`: the rule was just seen, so its field fills while one looks. */
export function Balken({ famille, lang, gagne }: { famille: Famille; lang: Lang; gagne?: boolean }) {
  const [vue, setVue] = useState(() => Boolean(gagne) && motionIsStill());
  useEffect(() => {
    if (!gagne || vue) return undefined;
    const id = setTimeout(() => { setVue(true); if (famille.new) sound.right(5); }, 700);
    return () => clearTimeout(id);
  }, [gagne, vue, famille]);
  const { fields, right, form, under } = dite(famille, vue, lang);
  return (
    <div className="jr-famille" data-gagne={(gagne && vue && famille.new) || undefined}>
      <p className="jr-famille__tete"><strong>{famille.title}</strong><small>{right}</small></p>
      <div className="jr-famille__barre" aria-hidden="true">
        {fields.map((f, i) => <i key={famille.formes[i].fr} data-f={f || undefined} data-now={(i === famille.at && !gagne) || undefined} data-at={i === famille.at || undefined}><b /></i>)}
      </div>
      <p className="jr-famille__forme"><em lang="fr">{form}</em>{under ? ` · ${under}` : ''}</p>
    </div>
  );
}
