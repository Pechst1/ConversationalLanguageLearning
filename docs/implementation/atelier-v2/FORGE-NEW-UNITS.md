# La Forge: new units (G-FORGE, 2026-10-03)

This package belongs to the [content program](CONTENT-PROGRAM-2026-10-03.md). Only data files changed: the `units_a1/a2/b1.json` templates, additive lexicon pools, and `forge_coaches.json`.

## A1/A2 units that were missing (the catalogue review added them)

| Unit | Coach | Frames | Traps (from `main_traps`) |
|---|---|---|---|
| FR2_A11_NOUN_PLURALS | Margaux | buying, owning, «les … de X sont», «ses …», gifts, boats on the canal, buses | des journals, des gâteaus, des buss, a missing -s, festivaux (overgeneralised), le/la + plural |
| FR2_A11_ON_NOUS | Marin | «On va … demain ?», «Lila et moi, on …», «Nous, on …», «on est prêts» | on allons, on mangent, on sommes / on sont |
| FR2_A12_QUEL_EXCLAMATIF | Romy | event, then the exclamation that fits it (linked by tag); «Tu as … ? Quelle chance !»; plurals; «Que c'est beau !» (accepts «Comme c'est…») | Quel belle vue, Quelle une surprise, Quel beau !, Comment c'est beau |
| FR2_A12_ER_SPELLING | Marin | nous -geons; je/il/ils forms of acheter, appeler, jeter, envoyer, nettoyer, s'ennuyer, essuyer | nous mangons, j'appele, je jete, j'envoye, j'achette |
| FR2_A21_SAVOIR_CONNAITRE | Romy | connaître + person/place, savoir + clause (statement, question, negation), savoir + skill, «je ne sais pas nager : je n'ai jamais appris» | je sais Margaux, je connais où…, je ne peux pas nager |
| FR2_A22_SI_ON_SUGGESTION | Gus | «Et si on allait… ?», «Si on … ce soir ?», «Lila est libre ce soir : si on … avec elle ?», «Et si tu…» | si on irait, si on va, si on faisons |
| FR2_A12_IMPERATIVE (extended) | Lila | sois / soyez, n'aie pas peur, ayez, sache que, «Note de M. Marchand : veuillez …» | Es patient, N'as pas peur, Avez, sais, voulez |

The new lexicon pools are `pl_noun`, `pl_q`, `excl_event`, `excl_noun`, `excl_adj_event`, `excl_adj`, `er_spell`, `conn_obj`, `know_clause`, `skill`, `peur_of`, `imp_soyez`, `imp_ayez`, `imp_sache`, `notice` and `imp_veuillez`. They are additive: no existing entry changed. Every unit passes the acceptance bar: at least 200 distinct valid items per rung, its detector, the naturalness checker (less than 1 % rejected) and at least 87 % story-linked.

## B1 (`units_b1.json`)

`unit_templates()` loads every `grammar_templates/units_*.json`, so this file is **live without a code change**. B1 concepts mapped to these units now get bank items instead of the fallback:

- `FR2_B11_PLUS_QUE_PARFAIT` (v1 FR_B2_TENSE_001): «Hier soir, quand Lila est arrivée…, j'avais déjà…» (avoir and être), and «J'ai vu que j'avais oublié…». Traps: the passé composé, the imparfait, «avions arrivé».
- `FR2_B11_CONDITIONAL` (FR_B1_COND_003): unreal contexts («Dans un monde idéal, …»), «J'aimerais / nous aimerions + inf», «… mais je préférerais …». Traps: the futur («j'aimerai») and the imparfait.
- `FR2_B11_SI_TYPE2` (FR_B1_COND_002): conditions grouped with the verbs they make plausible (more time, money, a car, on holiday, free tonight), in both clause orders, with a pronoun or a cast subject. Traps: «si j'aurais», «si j'ai».
- `FR2_B11_TEMPORAL_FUTURE` (no v1 mapping): «Quand j'arriverai…, j'appellerai Lila», «Dès que…», «Appelle-moi quand tu arriveras…». Traps: the present and the conditionnel.

Coaches: Gus (the first three) and Marin (temporal future).

P6 (2026-11-18) added the rest of a B1 learner's first week: `FR2_B11_NARRATION`, `FR2_B11_SI_TYPE1`, `FR2_B11_DOUBLE_PRONOUNS`, `FR2_B11_DONT`, `FR2_B11_PREP_INFINITIVE` and `FR2_B12_SUBJ_FORM` (coaches: Gus for the first two and the subjonctif, Marin for the rest). `test_concepts_without_templates_keep_the_old_path` now uses FR_B1_VERB_002 (the gérondif). `tests/test_b1_week_one_templates.py` guards the week: every rule has a unit, 40 distinct items on every rung, five Forge days without a repeated sentence. No French native speaker and no real learner has read these sentences yet.

2026-12-26 added the nine rules B1.1 still lacked, so that «Le jour» can ask the whole level: `FR2_B11_Y_EN_VERBS`, `FR2_B11_PP_AGREEMENT_AVOIR`, `FR2_B11_NEG_NI_AUCUN`, `FR2_B11_NEG_INFINITIVE`, `FR2_B11_POSSESSIVE_PRONOUNS`, `FR2_B11_VERB_A_DE_INFINITIVE`, `FR2_B11_OPINION`, `FR2_B11_CAUSE_PREPOSITIONS` and `FR2_B11_DE_PLUS_EN_PLUS`. Each has 47 to 54 whole sentences, written one by one, in a pool of its own (`<ab>_say`: `pre`, `w`, `x` = the two traps, `post`, `en`, German in `lexicon_de.json`); nothing is combined from parts. `alt` is a second right sentence. Traps leave out answers that some French speakers accept (`commencer de`, `il me semble que` + subjonctif). `tests/test_b1_week_one_templates.py` and `test_every_rule_of_b11_gives_sentences_in_both_languages` guard them. No French native speaker has read them yet.

The same day added the seventeen rules B1.2 still lacked, 44 sentences each, written and stored the same way: `FR2_B12_SUBJ_IRREGULAR`, `FR2_B12_SUBJ_NECESSITY`, `FR2_B12_SUBJ_WILL`, `FR2_B12_OPINION_SUBJ`, `FR2_B12_SUBJ_CONJUNCTIONS`, `FR2_B12_GERUND`, `FR2_B12_LEQUEL`, `FR2_B12_RELATIVE_PREPOSITION`, `FR2_B12_REPORTED_PAST`, `FR2_B12_OPPOSITION`, `FR2_B12_CONSEQUENCE`, `FR2_B12_CHAQUE_CHACUN`, `FR2_B12_ADJ_MEANING`, `FR2_B12_ORDINALS_FRACTIONS`, `FR2_B12_TIME_CLAUSES`, `FR2_B12_ADVERB_POSITION`, `FR2_B12_PASSE_SIMPLE`. A pool entry with `"asks": true` holds a form that does not begin like its infinitive («sois», «aille», «fut»); «Le jour» then still names the verb beside the gap. The passé simple is a rule to recognise, so every sentence has a second verb in the passé simple that sets the tense, and `alt` is the whole sentence in the passé composé. `test_concepts_without_templates_keep_the_old_path` now uses FR_B2_COND_001. `alt2` holds a second other right answer («donc» beside «alors»); those entries carry the tag `alts`. In the reported past a present or future is a trap only in a sentence set in the past («ce soir-là», «le lendemain»). No French native speaker has read these sentences yet.

## Engine gaps (need `app/services` changes)

1. **Accents and cedillas cannot be traps.** `normalize()` folds diacritics, so «j'achete», «nous commencons», «nous achètons» and «il préfére» fold onto the answer and are dropped. ER_SPELLING therefore cannot drill the -cer verbs or the è/é accent, and uses «j'achette» as its only acheter trap. The fix is an accent-sensitive comparison for trap distinctness in `ItemBank.render`, kept separate from the grader's fold.
2. **Subjonctif: regular verbs only.** P6 added `Morph.subjonctif` (the ils stem + e/es/e/ent, the imparfait's nous/vous forms) and `"subjonctif"` in `Morph.form`, so «Il faut [[{S|after_sv:que:V:subjonctif} // {S|after_sv:que:V}]] {O}» works. A verb with an irregular subjunctive (être, avoir, aller, faire, pouvoir, savoir, vouloir…) raises unless its entry carries a `subj` table; none does yet.
3. **No plus-que-parfait or English pluperfect tense.** Both are composed in the templates (`{S|sv:avoir:imparfait} {V|pp}`, «had {..:past_participle}»). A `pqp` tense in `Filters.conj`/`neg` would let negation frames work («je n'avais jamais vu»).
4. **Verbs cannot be linked to a condition.** `verb@X` does not filter, because verbs have no `kinds`. SI_TYPE2 uses one frame per condition group instead.
5. **Double pronouns, dont, ce qui/ce que** are expressible only through hand-listed pools; no filter builds them. P6 wrote double pronouns and dont that way; ce qui/ce que is still open.
6. The naturalness checker reads «en train demain» as «en train de» (a "now" mark), so it rejects «On voyage en train demain ?». The rejection is rare.
