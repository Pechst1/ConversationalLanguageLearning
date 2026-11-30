"""Deterministic learner-facing sentences, in the three languages we ship.

The design contract splits the app's words in two (docs/design-overhaul-2026-08-31.md
§Principles): the *fiction* and the publication chrome are French — "Le Courrier",
"La séance du jour", "Reprenez cette faute de grammaire" — while everything that
*explains* something to the learner follows their `native_language`. A German
beginner must be able to read why a form was wrong without first learning the
French for "agreement".

Until WP-21 the deterministic corrector broke the second half of that rule. The
rule-based detector, the error-memory labels, the brief-exercise fallbacks and the
authored erratum prose in the Courrier were English-only literals (with two
stragglers that were hardcoded *German*, which is worse: an English-speaking
learner got a German verdict). None of them go through a provider, so no prompt
change can fix them — they need a table.

This module is that table. It is deliberately dumb:

* keys are stable identifiers, never English sentences, so a grep for English in
  learner-facing code stays meaningful;
* every key carries all three languages — a missing entry is a test failure, not
  a silent English fallback;
* `{placeholders}` are filled by `str.format`, and a bad placeholder returns the
  unformatted sentence rather than raising inside a correction path.

Nothing here invents French content. The French column is the *chrome* voice the
design already uses; the English and German columns say the same thing in the
learner's own language.
"""
from __future__ import annotations

from typing import Any

from app.services.chrome_language import fold_language
from app.services.glosses import DEFAULT_GLOSS_LANGUAGE

#: The languages the copy table is complete in. Anything else falls back to `en`.
SUPPORTED_COPY_LANGUAGES: tuple[str, ...] = ("en", "de", "fr")

# ---------------------------------------------------------------------------
# The table. Grouped by the surface that authors the string, because that is how
# a reviewer checks it: open the surface, read the row.
# ---------------------------------------------------------------------------

LEARNER_COPY: dict[str, dict[str, str]] = {
    # -- app/core/error_detection/rules.py: the rule-based detector -----------
    "detect.article_feminine_with_masculine": {
        "en": "A feminine article looks wrong in front of this masculine noun.",
        "de": "Vor diesem maskulinen Substantiv wirkt der feminine Artikel falsch.",
        "fr": "L’article féminin semble incorrect devant ce nom masculin.",
    },
    "detect.article_masculine_with_feminine": {
        "en": "A masculine article looks wrong in front of this feminine noun.",
        "de": "Vor diesem femininen Substantiv wirkt der maskuline Artikel falsch.",
        "fr": "L’article masculin semble incorrect devant ce nom féminin.",
    },
    "detect.verb_infinitive_after_pronoun": {
        "en": "After a subject pronoun the verb is conjugated, not left in the infinitive.",
        "de": "Nach einem Subjektpronomen wird das Verb konjugiert, nicht im Infinitiv gelassen.",
        "fr": "Après un pronom sujet, le verbe se conjugue ; il ne reste pas à l’infinitif.",
    },
    "detect.verb_ending_mismatch": {
        "en": "This verb ending does not match the subject pronoun.",
        "de": "Diese Verbendung passt nicht zum Subjektpronomen.",
        "fr": "Cette terminaison de verbe ne correspond pas au pronom sujet.",
    },
    "detect.false_friend_actuellement": {
        "en": "“Actuellement” means “currently”, not “actually”.",
        "de": "„Actuellement“ heißt „zurzeit“, nicht „eigentlich“.",
        "fr": "« Actuellement » veut dire « en ce moment », pas « en fait ».",
    },
    "detect.false_friend_librairie": {
        "en": "“Librairie” is a bookshop; a library is “bibliothèque”.",
        "de": "„Librairie“ ist eine Buchhandlung; eine Bibliothek heißt „bibliothèque“.",
        "fr": "« Librairie » désigne le commerce ; la bibliothèque se dit « bibliothèque ».",
    },
    "detect.false_friend_sensible": {
        "en": "“Sensible” means “sensitive”; for “sensible” use “raisonnable”.",
        "de": "„Sensible“ heißt „empfindsam“; für „vernünftig“ nimm „raisonnable“.",
        "fr": "« Sensible » veut dire « émotif » ; pour « raisonnable », dis « raisonnable ».",
    },
    "detect.false_friend_deception": {
        "en": "“Déception” means “disappointment”; deception is “tromperie”.",
        "de": "„Déception“ heißt „Enttäuschung“; Täuschung ist „tromperie“.",
        "fr": "« Déception » veut dire « désillusion » ; la tromperie se dit « tromperie ».",
    },
    "detect.false_friend_suggestion": {
        "en": "Check what this word actually means before using it again.",
        "de": "Prüfe die tatsächliche Bedeutung dieses Wortes, bevor du es wieder benutzt.",
        "fr": "Révise l’usage correct de ce mot avant de le réutiliser.",
    },
    "detect.summary_heuristic_only": {
        "en": "Automated check only — no teacher review on this answer.",
        "de": "Nur automatische Prüfung — keine Lehrer-Durchsicht für diese Antwort.",
        "fr": "Relecture automatique seulement — pas de correction détaillée ici.",
    },
    "detect.summary_default": {
        "en": "Nothing else to repair in this answer.",
        "de": "In dieser Antwort gibt es nichts weiter zu korrigieren.",
        "fr": "Rien d’autre à reprendre dans cette réponse.",
    },
    # -- app/services/error_memory.py: the durable erratum ledger -------------
    "erratum.form_needs_review": {
        "en": "This form needs another look.",
        "de": "Diese Form musst du dir noch einmal ansehen.",
        "fr": "Cette forme est à revoir.",
    },
    "erratum.label_pronoun_choice": {
        "en": "Pronoun choice",
        "de": "Pronomenwahl",
        "fr": "Choix du pronom",
    },
    "erratum.label_vocabulary_choice": {
        "en": "Vocabulary choice",
        "de": "Wortwahl",
        "fr": "Choix du mot",
    },
    "erratum.label_spelling": {
        "en": "Spelling",
        "de": "Rechtschreibung",
        "fr": "Orthographe",
    },
    "erratum.label_language_repair": {
        "en": "Language repair",
        "de": "Sprachliche Korrektur",
        "fr": "Reprise de langue",
    },
    # -- app/services/atelier.py: the recognize round's immediate feedback (WP-56).
    # The background relecture rewrites these in the learner's language a moment
    # later; until it lands, the deterministic line must already be readable.
    "atelier.recognize.chose_requires": {
        "en": "You chose “{learner}”; this item needs “{target}”.",
        "de": "Du hast „{learner}“ gewählt; hier ist „{target}“ nötig.",
        "fr": "Tu as choisi « {learner} » ; il faut « {target} » ici.",
    },
    # #828: with a named slip after it, the line says only what was given (the slip
    # names the right form); typed or picked as main's ``_typed_fill`` reads it.
    "atelier.recognize.chose": {
        "en": "You chose “{learner}”.",
        "de": "Du hast „{learner}“ gewählt.",
        "fr": "Tu as choisi « {learner} ».",
    },
    "atelier.recognize.wrote": {
        "en": "You wrote “{learner}”.",
        "de": "Du hast „{learner}“ geschrieben.",
        "fr": "Tu as écrit « {learner} ».",
    },
    "atelier.recognize.blank_needs": {
        "en": "You chose “{learner}”, but this blank needs “{target}”.",
        "de": "Du hast „{learner}“ gewählt, aber in diese Lücke gehört „{target}“.",
        "fr": "Tu as choisi « {learner} », mais ce blanc demande « {target} ».",
    },
    # Walk of 19 Nov: a typed fill (La Forge's «Tape la forme») was written, not chosen.
    "atelier.recognize.wrote_requires": {
        "en": "You wrote “{learner}”; this item needs “{target}”.",
        "de": "Du hast „{learner}“ geschrieben; hier ist „{target}“ nötig.",
        "fr": "Tu as écrit « {learner} » ; il faut « {target} » ici.",
    },
    "atelier.recognize.wrote_blank_needs": {
        "en": "You wrote “{learner}”, but this blank needs “{target}”.",
        "de": "Du hast „{learner}“ geschrieben, aber in diese Lücke gehört „{target}“.",
        "fr": "Tu as écrit « {learner} », mais ce blanc demande « {target} ».",
    },
    "atelier.recognize.classified_as": {
        "en": "You classified “{prompt}” as “{learner}”, but the target label is “{target}”.",
        "de": "Du hast „{prompt}“ als „{learner}“ eingeordnet; richtig wäre „{target}“.",
        "fr": "Tu as classé « {prompt} » comme « {learner} » ; l’étiquette attendue est « {target} ».",
    },
    # Issue #104: a judgement («Correct» / «À corriger») answered wrongly names the
    # sentence, never the buttons.
    "atelier.judgement.was_correct": {
        "en": "“{sentence}” is already correct; there is nothing to fix.",
        "de": "„{sentence}“ stimmt so; hier gibt es nichts zu korrigieren.",
        "fr": "« {sentence} » est déjà correcte ; il n’y a rien à corriger.",
    },
    "atelier.judgement.should_be": {
        "en": "“{sentence}” is not right; it should be “{corrected}”.",
        "de": "„{sentence}“ stimmt nicht; richtig ist „{corrected}“.",
        "fr": "« {sentence} » n’est pas correcte ; il faut « {corrected} ».",
    },
    "atelier.judgement.needs_fixing": {
        "en": "“{sentence}” is not right yet; it needs fixing.",
        "de": "„{sentence}“ stimmt noch nicht; der Satz muss korrigiert werden.",
        "fr": "« {sentence} » n’est pas encore correcte ; elle est à corriger.",
    },
    "atelier.recognize.word_bank_mismatch": {
        "en": "The sentence you built does not match the target sentence.",
        "de": "Der Satz, den du gebaut hast, stimmt nicht mit dem Zielsatz überein.",
        "fr": "La phrase construite ne correspond pas à la phrase attendue.",
    },
    "atelier.recognize.word_bank_rebuild": {
        "en": "Rebuild the sentence as: {target}",
        "de": "Baue den Satz so: {target}",
        "fr": "Reconstruis la phrase ainsi : {target}",
    },
    "atelier.recognize.rule_reference": {
        "en": "Rule: {title}.",
        "de": "Regel: {title}.",
        "fr": "Règle : {title}.",
    },
    # #380: a miss that changes a word every choice shares (the noun, the pronoun)
    # is not a slip in the day's rule, so it must not recite the rule.
    # Walk of 19 Nov: the first clause stands alone, because while the solution waits
    # the clause that names it is dropped (``solution_gate.scrub_hint``).
    "atelier.recognize.other_words": {
        "en": "Another word of the line differs, not only the rule’s form: this line asks for “{target}”, not “{learner}”.",
        "de": "Hier weicht ein anderes Wort der Zeile ab, nicht nur die Form der Regel: Die Zeile verlangt „{target}“, nicht „{learner}“.",
        "fr": "Un autre mot de la ligne diffère, pas seulement la forme de la règle : la ligne demande « {target} », pas « {learner} ».",
    },
    "atelier.recognize.other_words_repair": {
        "en": "Read the English line again and type the words it asks for.",
        "de": "Lies die englische Zeile noch einmal und tippe die gesuchten Wörter.",
        "fr": "Relis la ligne anglaise et tape les mots qu’elle demande.",
    },
    "atelier.recognize.missing_label": {
        "en": "Missing answer",
        "de": "Fehlende Antwort",
        "fr": "Réponse manquante",
    },
    "atelier.recognize.missing_why": {
        "en": "You left this item blank, so there is no grammar choice to review.",
        "de": "Du hast dieses Element leer gelassen, also gibt es keine Grammatikwahl zu prüfen.",
        "fr": "Tu as laissé cet élément vide : il n’y a aucun choix grammatical à revoir.",
    },
    "atelier.recognize.missing_repair": {
        "en": "Answer the item first; a blank item is not filed as an erratum.",
        "de": "Beantworte das Element zuerst; ein leeres Element wird nicht als Erratum abgelegt.",
        "fr": "Réponds d’abord ; un élément vide n’est pas consigné comme erratum.",
    },
    # -- the fallback classify sets (#196): the English column is the stored
    # answer key, every column is what the learner reads on the button -----------
    "atelier.classify.article_changes": {
        "en": "article changes",
        "de": "Der Artikel ändert sich",
        "fr": "l’article change",
    },
    "atelier.classify.etre_exception": {
        "en": "être exception",
        "de": "Ausnahme bei être",
        "fr": "exception d’être",
    },
    "atelier.classify.background_habit": {
        "en": "background/habit",
        "de": "Hintergrund oder Gewohnheit",
        "fr": "contexte ou habitude",
    },
    "atelier.classify.bounded_event": {
        "en": "bounded event",
        "de": "Abgeschlossenes Ereignis",
        "fr": "événement achevé",
    },
    "atelier.classify.present_condition": {
        "en": "present condition",
        "de": "Bedingung im Präsens",
        "fr": "condition au présent",
    },
    "atelier.classify.future_result": {
        "en": "future result",
        "de": "Folge im Futur",
        "fr": "conséquence au futur",
    },
    "atelier.classify.imperative_result": {
        "en": "imperative result",
        "de": "Folge im Imperativ",
        "fr": "conséquence à l’impératif",
    },
    # Older stored fallback sets carry this generic second button; shown in the chrome language.
    "atelier.classify.different_role": {
        "en": "different grammar role",
        "de": "Andere grammatische Rolle",
        "fr": "autre rôle grammatical",
    },
    "atelier.recognize.label_classification": {
        "en": "Classification",
        "de": "Einordnung",
        "fr": "Classement",
    },
    "atelier.recognize.label_word_bank": {
        "en": "Word bank",
        "de": "Wortbank",
        "fr": "Banque de mots",
    },
    # -- app/services/atelier.py: the profile-specific erratum prose (WP-67) ---
    # WP-56 put the *generic* recognize feedback in the learner's language and
    # left the three hand-written grammar families — si type 1, the article
    # after negation, imparfait vs passé composé — as English literals, which is
    # the worst of both: the learner who most needs an explanation (they just
    # got the item wrong) is the one who cannot read it. Same rule as above: the
    # French column is the publication's own voice, `{placeholders}` are the
    # learner's own words and the expected form, and every backtick span is a
    # French form quoted verbatim in all three columns.
    "atelier.si.label_target_form": {
        "en": "Target form needed",
        "de": "Verlangte Form",
        "fr": "Forme attendue",
    },
    "atelier.si.label_imperative_result": {
        "en": "Imperative result",
        "de": "Imperativ als Folge",
        "fr": "Résultat à l’impératif",
    },
    "atelier.si.label_form_classification": {
        "en": "Form classification",
        "de": "Formbestimmung",
        "fr": "Identification de la forme",
    },
    "atelier.si.label_conditional_vs_future": {
        "en": "Conditional vs future",
        "de": "Conditionnel statt Futur",
        "fr": "Conditionnel ou futur",
    },
    "atelier.si.label_future_after_si": {
        "en": "Future placed after si",
        "de": "Futur nach « si »",
        "fr": "Futur placé après « si »",
    },
    "atelier.si.label_future_result": {
        "en": "Future result",
        "de": "Futur als Folge",
        "fr": "Résultat au futur",
    },
    "atelier.si.fill_present_in_result": {
        "en": "You used present `appelle` in the result clause. In si type 1, the si-clause stays present and the consequence takes future simple, so the blank needs `appellerai`.",
        "de": "Du hast im Folgesatz das Präsens `appelle` benutzt. Beim si-Typ 1 bleibt der si-Satz im Präsens und die Folge steht im Futur simple: hier gehört `appellerai` in die Lücke.",
        "fr": "Tu as mis le présent `appelle` dans la principale. Au si de type 1, la subordonnée reste au présent et la conséquence passe au futur simple : ce blanc demande `appellerai`.",
    },
    "atelier.si.fill_conditional_in_result": {
        "en": "You used conditional `appellerais`, which belongs to a hypothetical si frame. This sentence is a real future condition, so the result needs future simple `appellerai`.",
        "de": "Du hast das Conditionnel `appellerais` benutzt, das zum hypothetischen si-Satz gehört. Hier steht eine reale Bedingung in der Zukunft, also braucht die Folge das Futur simple `appellerai`.",
        "fr": "Tu as employé le conditionnel `appellerais`, qui appartient à l’hypothèse. Ici la condition est réelle et future : la conséquence demande le futur simple `appellerai`.",
    },
    "atelier.si.fill_past_in_result": {
        "en": "You used past tense `ai appelé`, but the sentence says what will happen if the condition is met. The result needs future simple `appellerai`.",
        "de": "Du hast die Vergangenheit `ai appelé` benutzt, aber der Satz sagt, was geschehen *wird*, wenn die Bedingung eintritt. Die Folge braucht das Futur simple `appellerai`.",
        "fr": "Tu as employé le passé `ai appelé`, alors que la phrase dit ce qui arrivera si la condition se réalise. La conséquence demande le futur simple `appellerai`.",
    },
    "atelier.si.fill_result_needs_future": {
        "en": "This si-clause is in the present, so the result clause needs future simple here.",
        "de": "Dieser si-Satz steht im Präsens, also braucht der Folgesatz hier das Futur simple.",
        "fr": "Cette subordonnée en « si » est au présent : la principale demande donc le futur simple.",
    },
    "atelier.si.repair_present_then_future": {
        "en": "Keep the verb after si in the present, then put the consequence in future simple.",
        "de": "Lass das Verb nach « si » im Präsens und setze die Folge ins Futur simple.",
        "fr": "Garde le verbe après « si » au présent, puis mets la conséquence au futur simple.",
    },
    "atelier.si.fill_imperative_expected": {
        "en": "Future `prendras` can be grammatical in si type 1, but this blank is a direct instruction: `take your coat`. The expected result is imperative `prends`.",
        "de": "Das Futur `prendras` ist beim si-Typ 1 grammatisch möglich, aber diese Lücke ist eine direkte Aufforderung: „nimm deinen Mantel“. Erwartet wird der Imperativ `prends`.",
        "fr": "Le futur `prendras` est possible au si de type 1, mais ce blanc est une consigne directe : « prends ton manteau ». La forme attendue est l’impératif `prends`.",
    },
    # #828: these lines serve a typed gap too, so they say what does not fit, not «You chose».
    "atelier.si.fill_imperative_generic": {
        "en": "`{learner}` does not fit: the result clause is a command, so it needs the imperative `prends`.",
        "de": "`{learner}` passt hier nicht: Der Folgesatz ist eine Aufforderung und braucht den Imperativ `prends`.",
        "fr": "`{learner}` ne va pas ici : la principale est un ordre, il faut l’impératif `prends`.",
    },
    "atelier.si.repair_imperative_result": {
        "en": "When the result tells someone what to do, use the imperative after the si-clause.",
        "de": "Wenn die Folge jemandem sagt, was zu tun ist, steht nach dem si-Satz der Imperativ.",
        "fr": "Quand la conséquence dit quoi faire, emploie l’impératif après la subordonnée en « si ».",
    },
    "atelier.si.fill_irons_present": {
        "en": "You used present `allons` in the result clause. With a present si-clause, the consequence should be future simple: `irons`.",
        "de": "Du hast im Folgesatz das Präsens `allons` benutzt. Mit einem si-Satz im Präsens gehört die Folge ins Futur simple: `irons`.",
        "fr": "Tu as mis le présent `allons` dans la principale. Avec un « si » au présent, la conséquence passe au futur simple : `irons`.",
    },
    "atelier.si.fill_irons_conditional": {
        "en": "You used conditional `irions`, but this is a real future condition, not a hypothetical one. Use future simple `irons`.",
        "de": "Du hast das Conditionnel `irions` benutzt, aber das ist eine reale, keine hypothetische Bedingung. Nimm das Futur simple `irons`.",
        "fr": "Tu as employé le conditionnel `irions`, mais la condition est réelle, pas hypothétique. Emploie le futur simple `irons`.",
    },
    "atelier.si.fill_irons_generic": {
        "en": "The condition is present, so the consequence needs future simple `irons`.",
        "de": "Die Bedingung steht im Präsens, also braucht die Folge das Futur simple `irons`.",
        "fr": "La condition est au présent : la conséquence demande le futur simple `irons`.",
    },
    "atelier.si.repair_present_then_future_short": {
        "en": "Use present after si, then future simple for the consequence.",
        "de": "Nach « si » das Präsens, für die Folge das Futur simple.",
        "fr": "Présent après « si », puis futur simple pour la conséquence.",
    },
    "atelier.si.classify_present": {
        "en": "You classified `{prompt}` as `{learner}`, but `{prompt}` is present tense in the si-clause.",
        "de": "Du hast `{prompt}` als `{learner}` eingeordnet, aber `{prompt}` steht im Präsens im si-Satz.",
        "fr": "Tu as classé `{prompt}` comme `{learner}`, mais `{prompt}` est au présent dans la subordonnée en « si ».",
    },
    "atelier.si.classify_imperative": {
        "en": "You classified `{prompt}` as `{learner}`, but here `{prompt}` is an imperative command form, which can serve as the result in si type 1.",
        "de": "Du hast `{prompt}` als `{learner}` eingeordnet, aber `{prompt}` ist hier ein Imperativ, der beim si-Typ 1 als Folge stehen kann.",
        "fr": "Tu as classé `{prompt}` comme `{learner}`, mais `{prompt}` est ici un impératif, qui peut servir de résultat au si de type 1.",
    },
    "atelier.si.classify_future": {
        "en": "You classified `{prompt}` as `{learner}`, but `{prompt}` is future simple; the `-rai` ending marks the future result.",
        "de": "Du hast `{prompt}` als `{learner}` eingeordnet, aber `{prompt}` steht im Futur simple; die Endung `-rai` markiert die Folge in der Zukunft.",
        "fr": "Tu as classé `{prompt}` comme `{learner}`, mais `{prompt}` est au futur simple ; la terminaison `-rai` marque le résultat futur.",
    },
    "atelier.si.repair_name_the_form": {
        "en": "Name the verb form before reading the whole sentence frame.",
        "de": "Bestimme zuerst die Verbform, dann lies den ganzen Satzrahmen.",
        "fr": "Nomme la forme du verbe avant de lire tout le cadre de la phrase.",
    },
    "atelier.si.word_bank_conditional_why": {
        "en": "You built the right si-frame, but the result verb is `répondrais`, which is conditional. In a real condition with si + present, the consequence uses future simple: `répondrai`.",
        "de": "Der si-Rahmen stimmt, aber das Verb der Folge ist `répondrais`, also Conditionnel. Bei einer realen Bedingung mit si + Präsens steht die Folge im Futur simple: `répondrai`.",
        "fr": "Le cadre en « si » est juste, mais le verbe de la principale est `répondrais`, au conditionnel. Dans une condition réelle avec si + présent, la conséquence prend le futur simple : `répondrai`.",
    },
    "atelier.si.word_bank_conditional_repair": {
        "en": "Keep `Si elle appelle` in the present, then change only the result verb to future simple: `je répondrai`.",
        "de": "Lass `Si elle appelle` im Präsens und setze nur das Verb der Folge ins Futur simple: `je répondrai`.",
        "fr": "Garde `Si elle appelle` au présent, puis change seulement le verbe de la principale : `je répondrai`.",
    },
    "atelier.si.word_bank_future_after_si_why": {
        "en": "You put future `arriverons` inside the si-clause and present `partons` in the result. In si type 1, the condition stays present: `Si nous partons maintenant`; the consequence carries the future: `nous arriverons tôt`.",
        "de": "Du hast das Futur `arriverons` in den si-Satz gesetzt und das Präsens `partons` in die Folge. Beim si-Typ 1 bleibt die Bedingung im Präsens: `Si nous partons maintenant`; die Folge trägt das Futur: `nous arriverons tôt`.",
        "fr": "Tu as mis le futur `arriverons` dans la subordonnée et le présent `partons` dans la principale. Au si de type 1, la condition reste au présent : `Si nous partons maintenant` ; la conséquence porte le futur : `nous arriverons tôt`.",
    },
    "atelier.si.word_bank_future_after_si_repair": {
        "en": "Put the present action after `si`, then put the future action after the comma: `Si nous partons maintenant, nous arriverons tôt`.",
        "de": "Setze die Handlung im Präsens hinter `si` und die Handlung im Futur hinter das Komma: `Si nous partons maintenant, nous arriverons tôt`.",
        "fr": "Mets l’action au présent après `si`, puis l’action au futur après la virgule : `Si nous partons maintenant, nous arriverons tôt`.",
    },
    "atelier.si.word_bank_future_result_why": {
        "en": "The result clause uses `{learner_form}`, but si type 1 needs future simple `{target_form}` here.",
        "de": "Die Folge benutzt `{learner_form}`, aber der si-Typ 1 braucht hier das Futur simple `{target_form}`.",
        "fr": "La principale emploie `{learner_form}`, alors que le si de type 1 demande ici le futur simple `{target_form}`.",
    },
    "atelier.si.word_bank_result_missing_why": {
        "en": "The si-clause is present, but the result clause does not carry the future or imperative form that this pattern needs.",
        "de": "Der si-Satz steht im Präsens, aber die Folge trägt weder das Futur noch den Imperativ, den dieses Muster verlangt.",
        "fr": "La subordonnée en « si » est au présent, mais la principale ne porte ni le futur ni l’impératif que ce schéma demande.",
    },
    "atelier.si.word_bank_result_missing_repair": {
        "en": "Use present after `si`, then put the consequence in future simple or imperative.",
        "de": "Nach `si` das Präsens, dann die Folge im Futur simple oder im Imperativ.",
        "fr": "Présent après `si`, puis la conséquence au futur simple ou à l’impératif.",
    },
    "atelier.negation.label_article": {
        "en": "Article after negation",
        "de": "Artikel nach der Verneinung",
        "fr": "Article après la négation",
    },
    "atelier.negation.label_pattern": {
        "en": "Negation pattern",
        "de": "Verneinungsmuster",
        "fr": "Schéma de négation",
    },
    "atelier.negation.fill_kept_article": {
        "en": "You kept `{learner}` after `pas`. For a negated quantity, du/de la/des/un/une become `de` or `d'` after `pas`, so this blank needs `{target}`.",
        "de": "Du hast `{learner}` nach `pas` stehen lassen. Bei einer verneinten Menge werden du/de la/des/un/une nach `pas` zu `de` oder `d'`: hier gehört `{target}` in die Lücke.",
        "fr": "Tu as gardé `{learner}` après `pas`. Devant une quantité niée, du/de la/des/un/une deviennent `de` ou `d'` après `pas` : ce blanc demande `{target}`.",
    },
    "atelier.negation.fill_generic": {
        "en": "After `pas`, a negated quantity uses `de` or `d'` before the noun.",
        "de": "Nach `pas` steht bei einer verneinten Menge `de` oder `d'` vor dem Substantiv.",
        "fr": "Après `pas`, une quantité niée prend `de` ou `d'` devant le nom.",
    },
    "atelier.negation.repair_check_quantity": {
        "en": "Check whether the original article expresses quantity; after ne...pas, change it to de/d' unless the verb is être.",
        "de": "Prüfe, ob der ursprüngliche Artikel eine Menge ausdrückt; nach ne…pas wird er zu de/d', außer das Verb ist être.",
        "fr": "Vérifie si l’article de départ exprime une quantité ; après ne…pas, il devient de/d', sauf avec le verbe être.",
    },
    "atelier.negation.classify_etre_exception": {
        "en": "You classified this as `{learner}`, but with `être`, the original article stays: `ce n'est pas du café`.",
        "de": "Du hast das als `{learner}` eingeordnet, aber mit `être` bleibt der ursprüngliche Artikel stehen: `ce n'est pas du café`.",
        "fr": "Tu as classé cela comme `{learner}`, mais avec `être` l’article d’origine reste : `ce n'est pas du café`.",
    },
    "atelier.negation.classify_normal": {
        "en": "You classified this as `{learner}`, but this is a normal negated quantity where the article changes to de/d'.",
        "de": "Du hast das als `{learner}` eingeordnet, aber hier steht eine gewöhnliche verneinte Menge, bei der der Artikel zu de/d' wird.",
        "fr": "Tu as classé cela comme `{learner}`, mais c’est une quantité niée ordinaire, où l’article devient de/d'.",
    },
    "atelier.negation.repair_check_etre": {
        "en": "First check whether the verb is être; if it is not, a negated quantity changes to de/d'.",
        "de": "Prüfe zuerst, ob das Verb être ist; wenn nicht, wird die verneinte Menge zu de/d'.",
        "fr": "Vérifie d’abord si le verbe est être ; sinon, la quantité niée devient de/d'.",
    },
    "atelier.negation.word_bank_why": {
        "en": "After pas, a negated quantity changes du/de la/des/un/une to de or d'.",
        "de": "Nach pas wird bei einer verneinten Menge du/de la/des/un/une zu de oder d'.",
        "fr": "Après pas, une quantité niée change du/de la/des/un/une en de ou d'.",
    },
    "atelier.negation.word_bank_repair": {
        "en": "Keep ne...pas around the verb, then use de or d' before the noun unless the verb is être.",
        "de": "Lass ne…pas um das Verb stehen und setze dann de oder d' vor das Substantiv, außer das Verb ist être.",
        "fr": "Garde ne…pas autour du verbe, puis mets de ou d' devant le nom, sauf si le verbe est être.",
    },
    "atelier.tense.label_background_vs_event": {
        "en": "Background vs event",
        "de": "Hintergrund oder Ereignis",
        "fr": "Arrière-plan ou événement",
    },
    "atelier.tense.fill_needs_imparfait": {
        "en": "`{learner}` does not fit: this verb describes the ongoing background of the sentence, so it needs imparfait: `{target}`.",
        "de": "`{learner}` passt hier nicht: Dieses Verb beschreibt den laufenden Hintergrund des Satzes und braucht das Imparfait: `{target}`.",
        "fr": "`{learner}` ne va pas ici : ce verbe décrit l’arrière-plan en cours, il demande l’imparfait `{target}`.",
    },
    "atelier.tense.fill_needs_passe_compose": {
        "en": "`{learner}` does not fit: this verb is the bounded completed event, so it needs passé composé: `{target}`.",
        "de": "`{learner}` passt hier nicht: Dieses Verb ist das abgeschlossene, begrenzte Ereignis und braucht das Passé composé: `{target}`.",
        "fr": "`{learner}` ne va pas ici : ce verbe est l’événement borné et achevé, il demande le passé composé `{target}`.",
    },
    "atelier.tense.repair_ask_ongoing": {
        "en": "Ask whether the verb is ongoing background or a completed event, then choose imparfait or passé composé.",
        "de": "Frag dich, ob das Verb laufender Hintergrund oder abgeschlossenes Ereignis ist, und wähle dann Imparfait oder Passé composé.",
        "fr": "Demande-te si le verbe est un arrière-plan qui dure ou un événement achevé, puis choisis l’imparfait ou le passé composé.",
    },
    "atelier.tense.classify_background": {
        "en": "You classified `{prompt}` as `{learner}`, but it describes an ongoing scene or state, so it belongs to the background/imparfait side.",
        "de": "Du hast `{prompt}` als `{learner}` eingeordnet, aber es beschreibt eine laufende Szene oder einen Zustand und gehört auf die Seite Hintergrund/Imparfait.",
        "fr": "Tu as classé `{prompt}` comme `{learner}`, mais cela décrit une scène ou un état qui dure : c’est le côté arrière-plan/imparfait.",
    },
    "atelier.tense.classify_event": {
        "en": "You classified `{prompt}` as `{learner}`, but it is a bounded completed event, so it belongs to the passé composé side.",
        "de": "Du hast `{prompt}` als `{learner}` eingeordnet, aber es ist ein abgeschlossenes, begrenztes Ereignis und gehört auf die Seite Passé composé.",
        "fr": "Tu as classé `{prompt}` comme `{learner}`, mais c’est un événement borné et achevé : c’est le côté passé composé.",
    },
    "atelier.tense.repair_background_or_event": {
        "en": "Use background for ongoing scene-setting; use bounded event for a completed interruption or action.",
        "de": "Hintergrund für die laufende Szene; begrenztes Ereignis für eine abgeschlossene Unterbrechung oder Handlung.",
        "fr": "Arrière-plan pour la scène qui dure ; événement borné pour une interruption ou une action achevée.",
    },
    "atelier.tense.word_bank_why": {
        "en": "The sentence needs the same background/event contrast as the target.",
        "de": "Der Satz braucht denselben Kontrast zwischen Hintergrund und Ereignis wie die Zielfassung.",
        "fr": "La phrase demande le même contraste arrière-plan / événement que la phrase attendue.",
    },
    "atelier.tense.word_bank_repair": {
        "en": "Use imparfait for the ongoing scene and passé composé for the bounded event.",
        "de": "Imparfait für die laufende Szene, Passé composé für das begrenzte Ereignis.",
        "fr": "Imparfait pour la scène qui dure, passé composé pour l’événement borné.",
    },
    "atelier.word_bank.label_word_order": {
        "en": "Word order",
        "de": "Wortstellung",
        "fr": "Ordre des mots",
    },
    "atelier.word_bank.label_target_sentence": {
        "en": "Target sentence",
        "de": "Zielsatz",
        "fr": "Phrase attendue",
    },
    "atelier.word_bank.order_why": {
        "en": "The right words are present, but they are not assembled in the target order.",
        "de": "Die richtigen Wörter sind da, aber sie stehen nicht in der verlangten Reihenfolge.",
        "fr": "Les bons mots sont là, mais ils ne sont pas assemblés dans l’ordre attendu.",
    },
    "atelier.word_bank.order_repair": {
        "en": "Move the chips into this order: {target}",
        "de": "Bring die Bausteine in diese Reihenfolge: {target}",
        "fr": "Remets les étiquettes dans cet ordre : {target}",
    },
    "atelier.word_bank.rule_order_why": {
        "en": "The order of these words is today's rule, and yours breaks it. {rule}",
        "de": "Die Reihenfolge dieser Wörter ist die Regel von heute, und deine bricht sie. {rule}",
        "fr": "L’ordre de ces mots est la règle du jour, et le tien la brise. {rule}",
    },
    "atelier.word_bank.rule_order_repair": {
        "en": "Put them in the rule's order: {target}",
        "de": "Bring sie in die Reihenfolge der Regel: {target}",
        "fr": "Remets-les dans l’ordre de la règle : {target}",
    },
    "atelier.word_bank.label_spelling_slip": {
        "en": "Spelling slip",
        "de": "Schreibfehler",
        "fr": "Faute d’orthographe",
    },
    "atelier.word_bank.spelling_why": {
        "en": "You wrote `{learner}`, but the target word here is `{target}`.",
        "de": "Du hast `{learner}` geschrieben, aber das Zielwort ist hier `{target}`.",
        "fr": "Tu as écrit `{learner}`, alors que le mot attendu ici est `{target}`.",
    },
    "atelier.word_bank.spelling_repair": {
        "en": "Keep the sentence frame, then fix the spelling of `{target}`.",
        "de": "Behalte den Satzrahmen und korrigiere nur die Schreibung von `{target}`.",
        "fr": "Garde la structure de la phrase, puis corrige l’orthographe de `{target}`.",
    },
    # -- the rewrite and output ladders' deterministic errata -----------------
    "atelier.transform.missing_label": {
        "en": "Missing rewrite",
        "de": "Fehlende Umformung",
        "fr": "Réécriture manquante",
    },
    "atelier.transform.missing_why": {
        "en": "This rewrite was not attempted.",
        "de": "Diese Umformung wurde nicht versucht.",
        "fr": "Cette réécriture n’a pas été tentée.",
    },
    "atelier.transform.missing_repair": {
        "en": "Submit the rewrite when you want it reviewed; missed transform rows are not scheduled as grammar errata.",
        "de": "Schick die Umformung ab, wenn du sie geprüft haben willst; ausgelassene Zeilen werden nicht als Grammatik-Erratum eingeplant.",
        "fr": "Envoie la réécriture quand tu veux qu’elle soit relue ; une ligne laissée de côté n’est pas consignée comme erratum de grammaire.",
    },
    # -- Owner 2026-11-13: the hint shown before a second chance -------------
    # It says where and why, never the right form (app/services/solution_gate.py).
    "forge.second_chance.hint": {
        "en": "Look again at the marked words: what does the rule ask for here?",
        "de": "Sieh dir die markierten Wörter noch einmal an: Was verlangt die Regel hier?",
        "fr": "Regarde encore les mots marqués : que demande la règle ici ?",
    },
    "forge.second_chance.task_hint": {
        "en": "Read the task again: what is it asking you to use?",
        "de": "Lies die Aufgabe noch einmal: Was sollst du verwenden?",
        "fr": "Relis la consigne : qu’est-ce qu’elle te demande d’utiliser ?",
    },
    # R2 (walk of 17 Nov): a free card's task note, said in plain words — what is missing
    # is the card's rule; what the sentence says is the learner's to choose.
    "forge.second_chance.task_rule_hint": {
        "en": "Your sentence does not show this card's rule yet ({rule}). What it says is up to you.",
        "de": "In deinem Satz fehlt noch die Regel dieser Karte ({rule}). Was er sagt, entscheidest du.",
        "fr": "Ta phrase ne montre pas encore la règle de cette carte ({rule}). Ce qu’elle dit, c’est toi qui choisis.",
    },
    "forge.second_chance.choice_hint": {
        "en": "Not this one. Look at the rule again and choose once more.",
        "de": "Nicht diese. Sieh dir die Regel noch einmal an und wähle neu.",
        "fr": "Pas celle-ci. Relis la règle et choisis à nouveau.",
    },
    # #1024: the daily drill's withheld pick. Its choices lock and the item comes back at
    # the end of the set (the sheet says so), so no line promises a choice now; a word
    # item names the word, never a rule.
    "journey.withheld.word_choice": {
        "en": "Not this one: think again about what «{word}» means.",
        "de": "Nicht diese: Überleg noch einmal, was „{word}“ bedeutet.",
        "fr": "Pas celle-ci : repense à ce que veut dire « {word} ».",
    },
    "journey.withheld.word_choice_plain": {
        "en": "Not this one: think again about what the word means.",
        "de": "Nicht diese: Überleg noch einmal, was das Wort bedeutet.",
        "fr": "Pas celle-ci : repense à ce que veut dire le mot.",
    },
    "journey.withheld.rule_choice": {
        "en": "Not this one. Look at the rule again before this one comes back.",
        "de": "Nicht diese. Sieh dir die Regel noch einmal an, bevor die Aufgabe wiederkommt.",
        "fr": "Pas celle-ci. Relis la règle avant que l’exercice revienne.",
    },
    "journey.withheld.choice": {
        "en": "Not this one.",
        "de": "Nicht diese.",
        "fr": "Pas celle-ci.",
    },
    # -- WP-S1 (La Forge): the local token diff names what is wrong -----------
    "forge.diff.ending": {
        "en": "The ending is off: you wrote «{learner}», the form here is «{target}».",
        "de": "Die Endung stimmt nicht: Du hast «{learner}» geschrieben, hier steht «{target}».",
        "fr": "La terminaison ne va pas : tu as écrit « {learner} », la forme attendue est « {target} ».",
    },
    "forge.diff.word": {
        "en": "You wrote «{learner}»; here it is «{target}».",
        "de": "Du hast «{learner}» geschrieben; hier steht «{target}».",
        "fr": "Tu as écrit « {learner} » ; ici, c’est « {target} ».",
    },
    # #300: a word the line showed and the learner left as it was is not one they wrote.
    "forge.diff.left": {
        "en": "«{learner}» was left as shown, but it is wrong: here it is «{target}».",
        "de": "«{learner}» blieb stehen, ist aber falsch: Hier steht «{target}».",
        "fr": "« {learner} » est resté tel quel, mais c’est faux : ici, c’est « {target} ».",
    },
    # #449: the slip decides the note, the rule card is only the fallback. Each row
    # names what the learner did and what the line needs; none quotes a rule card.
    "forge.slip.cod_for_coi.why": {
        "en": "«{learner}» stands for a complement introduced by «à» (an indirect object). Here the verb takes a direct object, with no «à»: «{target}».",
        "de": "«{learner}» ersetzt eine Ergänzung mit «à» (indirektes Objekt). Hier hat das Verb ein direktes Objekt, ohne «à»: «{target}».",
        "fr": "« {learner} » remplace un complément introduit par « à » (COI). Ici le verbe se construit sans « à » : c’est un COD, donc « {target} ».",
    },
    "forge.slip.coi_for_cod.why": {
        "en": "«{learner}» stands for a direct object (no «à»). Here the verb takes «à» before the person, an indirect object: «{target}».",
        "de": "«{learner}» ersetzt ein direktes Objekt (ohne «à»). Hier steht «à» vor der Person, also ein indirektes Objekt: «{target}».",
        "fr": "« {learner} » remplace un COD (pas de « à »). Ici le verbe se construit avec « à » devant la personne : c’est un COI, donc « {target} ».",
    },
    "forge.slip.object_pronoun.repair": {
        "en": "No «à» before the noun: le/la/les (direct object). With «à»: lui/leur (indirect object).",
        "de": "Kein «à» vor dem Nomen: le/la/les (direktes Objekt). Mit «à»: lui/leur (indirektes Objekt).",
        "fr": "Pas de « à » devant le nom : le/la/les (COD). Avec « à » : lui/leur (COI).",
    },
    "forge.slip.count.p": {"en": "plural", "de": "Mehrzahl", "fr": "pluriel"},
    "forge.slip.count.s": {"en": "singular", "de": "Einzahl", "fr": "singulier"},
    "forge.slip.gender.f": {"en": "feminine", "de": "weiblich", "fr": "féminin"},
    "forge.slip.gender.m": {"en": "masculine", "de": "männlich", "fr": "masculin"},
    "forge.slip.gender.why": {
        "en": "«{noun}» is {gender_word} in French: «{target} {noun}», not «{learner} {noun}».",
        "de": "«{noun}» ist im Französischen {gender_word}: «{target} {noun}», nicht «{learner} {noun}».",
        "fr": "« {noun} » est {gender_word} : « {target} {noun} », pas « {learner} {noun} ».",
    },
    "forge.slip.gender.repair": {
        "en": "Learn the noun with its article: «{target} {noun}».",
        "de": "Lern das Nomen mit seinem Artikel: «{target} {noun}».",
        "fr": "Apprends le nom avec son article : « {target} {noun} ».",
    },
    "forge.slip.number.why": {
        "en": "«{noun}» here is {count}: «{target} {noun}», not «{learner}».",
        "de": "«{noun}» steht hier in der {count}: «{target} {noun}», nicht «{learner}».",
        "fr": "Ici, « {noun} » est au {count} : « {target} {noun} », pas « {learner} ».",
    },
    "forge.slip.number.repair": {
        "en": "The article shows how many: «{target} {noun}».",
        "de": "Der Artikel zeigt, wie viele: «{target} {noun}».",
        "fr": "L’article dit combien : « {target} {noun} ».",
    },
    # #852: «quel» agrees with its noun (it is no article).
    "forge.slip.quel.repair": {
        "en": "«quel» agrees with its noun: «{target} {noun}».",
        "de": "«quel» richtet sich nach seinem Nomen: «{target} {noun}».",
        "fr": "« quel » s’accorde avec son nom : « {target} {noun} ».",
    },
    # #852: a question word for another: say what each one asks about.
    "forge.slip.question_word.why": {
        "en": "«{learner}» asks “{learner_asks}”; this question asks “{target_asks}”: «{target}».",
        "de": "«{learner}» fragt „{learner_asks}“; diese Frage fragt „{target_asks}“: «{target}».",
        "fr": "« {learner} » demande {learner_asks} ; cette question demande {target_asks} : « {target} ».",
    },
    "forge.slip.question_word.repair": {
        "en": "Read what the question asks, then take its word: “{target_asks}” is «{target}».",
        "de": "Lies, wonach gefragt wird, und nimm sein Fragewort: „{target_asks}“ ist «{target}».",
        "fr": "Regarde ce que la question demande, puis prends son mot : {target_asks}, c’est « {target} ».",
    },
    "forge.slip.question_word.asks.place": {"en": "where", "de": "wo", "fr": "le lieu"},
    "forge.slip.question_word.asks.time": {"en": "when", "de": "wann", "fr": "le moment"},
    "forge.slip.question_word.asks.manner": {"en": "how", "de": "wie", "fr": "la manière"},
    "forge.slip.question_word.asks.amount": {"en": "how much, how many", "de": "wie viel", "fr": "la quantité"},
    "forge.slip.question_word.asks.reason": {"en": "why", "de": "warum", "fr": "la raison"},
    "forge.slip.question_word.asks.person": {"en": "who", "de": "wer", "fr": "la personne"},
    # #992: every slip note says first what is wrong with the form written, in a sentence
    # of its own that does not name the right form; the right form comes in the next one.
    # While the solution waits (``solution_gate.scrub_hint``) only the first is served,
    # and it still gives the reason (««veut» goes with il/elle/on, not with «tu».»),
    # never the rule card's gloss alone.
    "forge.slip.person_subject.why": {
        "en": "«{learner}» goes with {persons}, not with «{subject}». With «{subject}», «{lemma}» is «{target}».",
        "de": "«{learner}» gehört zu {persons}, nicht zu «{subject}». Mit «{subject}» heißt «{lemma}» «{target}».",
        "fr": "« {learner} » va avec {persons}, pas avec « {subject} ». Avec « {subject} », « {lemma} » se conjugue « {target} ».",
    },
    "forge.slip.person.why": {
        "en": "«{learner}» goes with {persons}, not with the subject here. The form of «{lemma}» needed here is «{target}».",
        "de": "«{learner}» gehört zu {persons}, nicht zum Subjekt hier. Hier lautet die Form von «{lemma}» «{target}».",
        "fr": "« {learner} » va avec {persons}, pas avec le sujet d’ici. Ici, la forme de « {lemma} » est « {target} ».",
    },
    "forge.slip.person.repair": {
        "en": "Look at who does it, then pick the form of «{lemma}» for that person.",
        "de": "Schau, wer handelt, und nimm die Form von «{lemma}» für diese Person.",
        "fr": "Regarde qui fait l’action, puis prends la forme de « {lemma} » pour cette personne.",
    },
    # #992: another tense of the same verb («voudrai», future, for «voudrais»).
    "forge.slip.tense.why": {
        "en": "«{learner}» is «{lemma}» {learner_tense}. This line needs it {target_tense}: «{target}».",
        "de": "«{learner}» ist «{lemma}» {learner_tense}. Dieser Satz verlangt «{lemma}» {target_tense}: «{target}».",
        "fr": "« {learner} » est « {lemma} » {learner_tense}. Cette phrase le demande {target_tense} : « {target} ».",
    },
    "forge.slip.tense.repair": {
        "en": "Keep «{lemma}» and change its ending: {target_tense} it is «{target}».",
        "de": "Behalte «{lemma}» und ändere die Endung: {target_tense} lautet die Form «{target}».",
        "fr": "Garde « {lemma} » et change la terminaison : {target_tense}, c’est « {target} ».",
    },
    "forge.slip.tense.name.present": {"en": "in the present", "de": "im Präsens", "fr": "au présent"},
    "forge.slip.tense.name.imparfait": {"en": "in the imparfait", "de": "im Imparfait", "fr": "à l’imparfait"},
    "forge.slip.tense.name.futur_simple": {"en": "in the future", "de": "im Futur", "fr": "au futur"},
    "forge.slip.tense.name.conditionnel_present": {"en": "in the conditional", "de": "im Konditional", "fr": "au conditionnel"},
    "forge.slip.tense.name.subjonctif_present": {"en": "in the subjunctive", "de": "im Subjonctif", "fr": "au subjonctif"},
    # #992: no form of the verb the line needs («somme», «et» for «es»).
    "forge.slip.not_a_form_subject.why": {
        "en": "«{learner}» is not a form of «{lemma}». With «{subject}», «{lemma}» is «{target}».",
        "de": "«{learner}» ist keine Form von «{lemma}». Mit «{subject}» heißt «{lemma}» «{target}».",
        "fr": "« {learner} » n’est pas une forme de « {lemma} ». Avec « {subject} », « {lemma} » se conjugue « {target} ».",
    },
    "forge.slip.not_a_form.why": {
        "en": "«{learner}» is not a form of «{lemma}». The form needed here is «{target}».",
        "de": "«{learner}» ist keine Form von «{lemma}». Hier lautet die Form «{target}».",
        "fr": "« {learner} » n’est pas une forme de « {lemma} ». Ici, la forme est « {target} ».",
    },
    # #992: a form of another verb («On est froid»: froid takes avoir).
    "forge.slip.other_verb.why": {
        "en": "«{learner}» comes from «{learner_lemma}». This line needs «{lemma}»: «{target}».",
        "de": "«{learner}» kommt von «{learner_lemma}». Dieser Satz braucht «{lemma}»: «{target}».",
        "fr": "« {learner} » vient de « {learner_lemma} ». Cette phrase demande « {lemma} » : « {target} ».",
    },
    # #992: the infinitive where the passé composé needs the participle («On a lire»).
    "forge.slip.participle.why": {
        "en": "«{learner}» is the infinitive; after «{aux}» the passé composé takes the past participle. Here that is «{target}».",
        "de": "«{learner}» ist der Infinitiv; nach «{aux}» steht im Passé composé das Partizip. Hier ist das «{target}».",
        "fr": "« {learner} » est l’infinitif ; après « {aux} », le passé composé prend le participe passé. Ici, c’est « {target} ».",
    },
    "forge.slip.participle.repair": {
        "en": "Keep «{aux}» and turn «{learner}» into its participle: «{target}».",
        "de": "Behalte «{aux}» und mach aus «{learner}» das Partizip: «{target}».",
        "fr": "Garde « {aux} » et mets « {learner} » au participe passé : « {target} ».",
    },
    "forge.slip.verb.repair": {
        "en": "Find the verb the line needs, then its form for the subject: «{target}».",
        "de": "Such das Verb, das der Satz braucht, dann seine Form für das Subjekt: «{target}».",
        "fr": "Trouve le verbe dont la phrase a besoin, puis sa forme pour le sujet : « {target} ».",
    },
    "forge.slip.elision.why": {
        "en": "Before a vowel or a silent h, «{learner}» drops its vowel and takes an apostrophe: «{target}». That is the spelling, not another verb.",
        "de": "Vor einem Vokal oder stummen h verliert «{learner}» den Vokal und bekommt einen Apostroph: «{target}». Das ist die Schreibweise, nicht ein anderes Verb.",
        "fr": "Devant une voyelle ou un h muet, « {learner} » perd sa voyelle et prend une apostrophe : « {target} ». C’est l’élision, pas un autre verbe.",
    },
    "forge.slip.elision.repair": {
        "en": "Join «{target}» to the next word, with the apostrophe and no space.",
        "de": "Schreib «{target}» mit Apostroph und ohne Leerzeichen an das nächste Wort.",
        "fr": "Colle « {target} » au mot suivant, avec l’apostrophe et sans espace.",
    },
    # #992: «A word is missing» stands alone while the solution waits (the word is scrubbed).
    "forge.diff.missing": {
        "en": "A word is missing: «{target}».",
        "de": "Ein Wort fehlt: «{target}».",
        "fr": "Il manque un mot : « {target} ».",
    },
    "forge.diff.extra": {
        "en": "«{learner}» does not belong in this line.",
        "de": "«{learner}» gehört nicht in diesen Satz.",
        "fr": "« {learner} » n’a pas sa place dans cette ligne.",
    },
    # #574: a difference the right sentence has and the model's list left out.
    "forge.diff.accent": {
        "en": "Mind the accent: «{target}».",
        "de": "Achte auf den Akzent: «{target}».",
        "fr": "Attention à l’accent : « {target} ».",
    },
    "forge.diff.label": {
        "en": "Correction",
        "de": "Korrektur",
        "fr": "Correction",
    },
    "forge.diff.order": {
        "en": "The words are right, but not in this order.",
        "de": "Die Wörter stimmen, aber nicht in dieser Reihenfolge.",
        "fr": "Les mots sont justes, mais pas dans cet ordre.",
    },
    "atelier.output.missing_label": {
        "en": "Missing output",
        "de": "Fehlende Ausgabe",
        "fr": "Production manquante",
    },
    "atelier.output.missing_why": {
        "en": "This output step was left blank, so it cannot strengthen active use yet.",
        "de": "Dieser Schritt blieb leer und kann den aktiven Gebrauch deshalb noch nicht festigen.",
        "fr": "Cette étape est restée vide : elle ne peut pas encore renforcer l’usage actif.",
    },
    "atelier.output.missing_repair": {
        "en": "Produce one sentence or turn before submitting; blank output is not scheduled as grammar errata.",
        "de": "Schreib einen Satz oder eine Replik, bevor du abschickst; eine leere Ausgabe wird nicht als Grammatik-Erratum eingeplant.",
        "fr": "Produis une phrase ou une réplique avant d’envoyer ; une production vide n’est pas consignée comme erratum de grammaire.",
    },
    "atelier.output.target_count_why": {
        "en": "This step is stronger when you use {label} at least {target_count} time(s); this answer used it {detected_count}.",
        "de": "Dieser Schritt wird stärker, wenn du {label} mindestens {target_count}-mal benutzt; diese Antwort benutzt es {detected_count}-mal.",
        "fr": "Cette étape porte mieux quand tu emploies {label} au moins {target_count} fois ; cette réponse l’emploie {detected_count} fois.",
    },
    "atelier.si.output_pattern_hint": {
        "en": "Use si + present, then a future simple or imperative result.",
        "de": "Nimm si + Präsens und als Folge das Futur simple oder den Imperativ.",
        "fr": "Emploie si + présent, puis une conséquence au futur simple ou à l’impératif.",
    },
    "atelier.si.output_future_result_why": {
        "en": "You wrote `{learner_form}` in the result clause. With si + present for a real condition, the result uses future simple, so this should be `{target_form}`.",
        "de": "Du hast `{learner_form}` in die Folge geschrieben. Bei si + Präsens für eine reale Bedingung steht die Folge im Futur simple: hier also `{target_form}`.",
        "fr": "Tu as écrit `{learner_form}` dans la principale. Avec si + présent pour une condition réelle, la conséquence prend le futur simple : ce serait donc `{target_form}`.",
    },
    "atelier.si.output_future_result_repair": {
        "en": "Keep your si-clause, then change only the result verb from conditional to future simple.",
        "de": "Behalte deinen si-Satz und ändere nur das Verb der Folge vom Conditionnel ins Futur simple.",
        "fr": "Garde ta subordonnée en « si », puis passe seulement le verbe de la principale du conditionnel au futur simple.",
    },
    "atelier.si.label_result_form_needed": {
        "en": "Result form needed",
        "de": "Form der Folge fehlt",
        "fr": "Forme du résultat attendue",
    },
    "atelier.si.output_result_missing_why": {
        "en": "Your si-clause is in the present, but the consequence does not show a future simple or imperative result.",
        "de": "Dein si-Satz steht im Präsens, aber die Folge zeigt weder ein Futur simple noch einen Imperativ.",
        "fr": "Ta subordonnée en « si » est au présent, mais la conséquence ne montre ni futur simple ni impératif.",
    },
    "atelier.si.output_result_missing_repair": {
        "en": "After the comma, make the consequence future simple or a direct command.",
        "de": "Setze die Folge nach dem Komma ins Futur simple oder in den Imperativ.",
        "fr": "Après la virgule, mets la conséquence au futur simple ou à l’impératif.",
    },
    "atelier.si.label_clause_tense": {
        "en": "Si-clause tense",
        "de": "Zeitform im si-Satz",
        "fr": "Temps de la subordonnée en « si »",
    },
    "atelier.si.output_clause_tense_why": {
        "en": "You put `{learner_form}` inside the si-clause. In si type 1, the verb right after si stays in the present.",
        "de": "Du hast `{learner_form}` in den si-Satz gesetzt. Beim si-Typ 1 bleibt das Verb direkt nach si im Präsens.",
        "fr": "Tu as mis `{learner_form}` dans la subordonnée. Au si de type 1, le verbe qui suit « si » reste au présent.",
    },
    "atelier.si.output_clause_tense_repair": {
        "en": "Move the future idea to the result clause; keep the condition after si in the present.",
        "de": "Verschieb die Zukunft in die Folge; die Bedingung nach si bleibt im Präsens.",
        "fr": "Déplace l’idée de futur dans la principale ; la condition après « si » reste au présent.",
    },
    "atelier.si.the_verb_after_si": {
        "en": "the verb after si",
        "de": "das Verb nach si",
        "fr": "le verbe après « si »",
    },
    # The two errata that had the *opposite* defect: French prose shown to a
    # learner who may not read French yet. Same rule, other direction.
    "atelier.writing.too_short_label": {
        "en": "Paragraph too short",
        "de": "Absatz zu kurz",
        "fr": "Paragraphe trop court",
    },
    # EXERCISE-QA: the counts arrive already pluralised (``word_count``), so no
    # learner reads «Wort/Wörter» or «word(s)».
    "atelier.writing.too_short_why": {
        "en": "{written_words} written; this assignment asks for {required}.",
        "de": "{written_words} geschrieben; diese Aufgabe verlangt {required}.",
        "fr": "{written_words} écrits ; cette consigne en demande {required}.",
    },
    "atelier.writing.too_short_repair": {
        "en": "Add {missing_words} to complete the paragraph.",
        "de": "Ergänze noch {missing_words}, um den Absatz zu vervollständigen.",
        "fr": "Ajoute encore {missing_words} pour compléter le paragraphe.",
    },
    "atelier.lexical_gap.label": {
        "en": "French word needed",
        "de": "Französisches Wort nötig",
        "fr": "Mot en français",
    },
    "atelier.lexical_gap.in_german": {
        "en": "in German",
        "de": "auf Deutsch",
        "fr": "en allemand",
    },
    "atelier.lexical_gap.in_english": {
        "en": "in English",
        "de": "auf Englisch",
        "fr": "en anglais",
    },
    "atelier.lexical_gap.in_your_language": {
        "en": "in your own language",
        "de": "in deiner eigenen Sprache",
        "fr": "dans ta langue",
    },
    "atelier.lexical_gap.why": {
        "en": "You wrote « {fragment} » {language}. In French this is « {french} »{gloss}.",
        "de": "Du hast « {fragment} » {language} geschrieben. Auf Französisch heißt das « {french} »{gloss}.",
        "fr": "Tu as écrit « {fragment} » {language}. En français, cela donne « {french} »{gloss}.",
    },
    "atelier.lexical_gap.repair": {
        "en": "Replace « {fragment} » with « {french} ».",
        "de": "Ersetze « {fragment} » durch « {french} ».",
        "fr": "Remplace « {fragment} » par « {french} ».",
    },
    "atelier.writing.missing_target_label": {
        "en": "Missing writing target",
        "de": "Fehlendes Schreibziel",
        "fr": "Objectif d’écriture manquant",
    },
    "atelier.writing.missing_target_why": {
        "en": "The writing submitted successfully, but it used this target {detected_count} time(s) instead of {target_count}.",
        "de": "Der Text wurde abgeschickt, benutzt dieses Ziel aber {detected_count}-mal statt {target_count}-mal.",
        "fr": "Le texte est bien parti, mais il emploie cet objectif {detected_count} fois au lieu de {target_count}.",
    },
    "atelier.writing.missing_target_repair": {
        "en": "Add the target naturally in revision; do not block submission for this.",
        "de": "Ergänze das Ziel beim Überarbeiten ganz natürlich; das Abschicken soll daran nicht scheitern.",
        "fr": "Ajoute l’objectif naturellement à la relecture ; cela ne doit pas empêcher d’envoyer.",
    },
    # The three no-concept floors of the correction service: an erratum filed
    # against no catalogue concept still has to say something readable.
    "atelier.generic.label": {
        "en": "Grammar target",
        "de": "Grammatikziel",
        "fr": "Objectif de grammaire",
    },
    "atelier.generic.this_form": {
        "en": "this form",
        "de": "diese Form",
        "fr": "cette forme",
    },
    "atelier.generic.no_label": {
        "en": "no label",
        "de": "keine Einordnung",
        "fr": "aucune étiquette",
    },
    "atelier.generic.why": {
        "en": "The answer does not match the requested grammar target.",
        "de": "Die Antwort trifft das verlangte Grammatikziel nicht.",
        "fr": "La réponse ne correspond pas à l’objectif de grammaire demandé.",
    },
    "atelier.generic.repair": {
        "en": "Name the trigger, then apply the target form.",
        "de": "Benenne den Auslöser und wende dann die Zielform an.",
        "fr": "Nomme le déclencheur, puis applique la forme visée.",
    },
    "erratum.repair_use_suggestion": {
        "en": "Use “{suggestion}” here, then try the same contrast in a fresh sentence.",
        "de": "Nimm hier „{suggestion}“ und übe denselben Kontrast dann in einem neuen Satz.",
        "fr": "Emploie « {suggestion} » ici, puis reprends le même contraste dans une autre phrase.",
    },
    "erratum.source_practice": {
        "en": "Practice",
        "de": "Übung",
        "fr": "Pratique",
    },
    # -- app/services/brief_exercise_service.py: the short drill --------------
    "brief.repair_review_requested_form": {
        "en": "Review the requested form, then answer a fresh version of this exercise.",
        "de": "Sieh dir die verlangte Form noch einmal an und beantworte dann eine neue Fassung dieser Übung.",
        "fr": "Revois la forme demandée, puis refais une nouvelle version de cet exercice.",
    },
    "brief.feedback_correct": {
        "en": "That matches the grammar task.",
        "de": "Das passt zur Grammatikaufgabe.",
        "fr": "Cela correspond à la consigne de grammaire.",
    },
    "brief.feedback_incorrect": {
        "en": "Not this time. The expected answer is: {answer}",
        "de": "Leider falsch. Richtig wäre: {answer}",
        "fr": "Pas cette fois. La réponse attendue est : {answer}",
    },
    "brief.feedback_exact_correct": {
        "en": "Correct.",
        "de": "Richtig.",
        "fr": "Correct.",
    },
    "brief.feedback_near": {
        "en": "Close. The expected answer is: {answer}",
        "de": "Fast. Die erwartete Antwort ist: {answer}",
        "fr": "Presque. La réponse attendue est : {answer}",
    },
    "brief.label_review": {
        "en": "Review",
        "de": "Wiederholung",
        "fr": "Révision",
    },
    "brief.label_brief_exercise": {
        "en": "Brief exercise",
        "de": "Kurzübung",
        "fr": "Exercice court",
    },
    # -- app/services/missions.py: the authored Courrier fallback -------------
    "mission.objective_submitted": {
        "en": "Submitted",
        "de": "Abgeschickt",
        "fr": "Envoyé",
    },
    "mission.objective_unassessed": {
        "en": "Not corrected yet",
        "de": "Noch nicht korrigiert",
        "fr": "Pas encore corrigé",
    },
    "mission.objective_no_answer": {
        "en": "No answer yet",
        "de": "Noch keine Antwort",
        "fr": "Pas encore de réponse",
    },
    # WP-125A: a suggested word the learner did not use is an unobserved
    # opportunity, never a shortfall. Neutral, no praise either way.
    "mission.vocabulary_used": {
        "en": "“{word}” appears in your reply.",
        "de": "„{word}“ steht in deiner Antwort.",
        "fr": "« {word} » figure dans ta réponse.",
    },
    "mission.vocabulary_unused": {
        "en": "“{word}” did not come up this time; the review date for this word is unchanged.",
        "de": "„{word}“ kam diesmal nicht vor. Seine Wiederholung bleibt, wie sie war.",
        "fr": "« {word} » n’a pas servi cette fois. Sa révision reste inchangée.",
    },
    # WP-138: an optional grammar target (or an old mistake to repair) the reply
    # did not need is "not practised", never a mistake and never a shortfall.
    "mission.target_unpractised": {
        "en": "Not practised this time; nothing counts against you.",
        "de": "Diesmal nicht geübt; das zählt nicht gegen dich.",
        "fr": "Pas pratiqué cette fois ; rien n’est compté contre toi.",
    },
    "mission.vocabulary_translation_why": {
        "en": "You wrote the meaning (“{meaning}”) rather than the French word “{word}”.",
        "de": "Du hast die Bedeutung („{meaning}“) geschrieben statt des französischen Worts „{word}“.",
        "fr": "Tu as écrit le sens (« {meaning} ») plutôt que le mot français « {word} ».",
    },
    "mission.vocabulary_translation_hint": {
        "en": "Write “{word}” itself in a French sentence.",
        "de": "Schreib „{word}“ selbst in einen französischen Satz.",
        "fr": "Écris « {word} » lui-même dans une phrase française.",
    },
    "mission.target_generic_label": {
        "en": "Target",
        "de": "Ziel",
        "fr": "Objectif",
    },
    "mission.empty_label": {
        "en": "Missing mission response",
        "de": "Fehlende Antwort auf den Auftrag",
        "fr": "Réponse manquante",
    },
    "mission.empty_target": {
        "en": "Write a short French response before submitting.",
        "de": "Schreibe eine kurze französische Antwort, bevor du abschickst.",
        "fr": "Écris une courte réponse en français avant d’envoyer.",
    },
    "mission.empty_why": {
        "en": "You submitted an empty response, so there is no French to review.",
        "de": "Du hast eine leere Antwort abgeschickt, es gibt also kein Französisch zu prüfen.",
        "fr": "Tu as envoyé une réponse vide : il n’y a pas de français à relire.",
    },
    "mission.empty_hint": {
        "en": "Write two or three sentences that answer the brief.",
        "de": "Schreibe zwei oder drei Sätze, die den Auftrag beantworten.",
        "fr": "Écris deux ou trois phrases qui répondent à la consigne.",
    },
    "mission.short_label": {
        "en": "Too little context",
        "de": "Zu wenig Kontext",
        "fr": "Trop peu de contexte",
    },
    "mission.short_why": {
        "en": "Your answer is understandable, but it is too short to show the mission targets.",
        "de": "Deine Antwort ist verständlich, aber zu kurz, um die Ziele des Auftrags zu zeigen.",
        "fr": "Ta réponse se comprend, mais elle est trop courte pour montrer les objectifs.",
    },
    "mission.short_hint": {
        "en": "Add one reason, one concrete detail, and one target grammar form.",
        "de": "Ergänze einen Grund, ein konkretes Detail und eine Zielform der Grammatik.",
        "fr": "Ajoute une raison, un détail concret et une forme de grammaire visée.",
    },
    "mission.rule_avoir_vous_label": {
        "en": "Conjugation: vous avez",
        "de": "Konjugation: vous avez",
        "fr": "Conjugaison : vous avez",
    },
    "mission.rule_avoir_vous_why": {
        "en": "With “vous”, the verb avoir is “avez”, not “avet”.",
        "de": "Mit „vous“ heißt avoir „avez“, nicht „avet“.",
        "fr": "Avec « vous », le verbe avoir donne « avez », pas « avet ».",
    },
    "mission.rule_avoir_vous_hint": {
        "en": "Write “vous avez” before a noun or a past participle.",
        "de": "Schreibe „vous avez“ vor einem Substantiv oder Partizip.",
        "fr": "Écris « vous avez » devant un nom ou un participe passé.",
    },
    "mission.rule_probleme_label": {
        "en": "Spelling: problème",
        "de": "Rechtschreibung: problème",
        "fr": "Orthographe : problème",
    },
    "mission.rule_probleme_why": {
        "en": "The French word is “problème”, with an accent grave.",
        "de": "Das französische Wort ist „problème“, mit Accent grave.",
        "fr": "Le mot français est « problème », avec un accent grave.",
    },
    "mission.rule_probleme_hint": {
        "en": "Write “problème”, or “problèmes” in the plural.",
        "de": "Schreibe „problème“, im Plural „problèmes“.",
        "fr": "Écris « problème », ou « problèmes » au pluriel.",
    },
    # -- app/services/atelier.py: the authored fallback exercises (WP-67) -----
    # These instructions are written once, cached in `atelier_exercise_sets` and
    # shared across learners, so they cannot be generated in one learner's
    # language: they carry a `instruction_key` and are resolved on the way out
    # (`_with_learner_instructions`, the same discipline `_with_fr_titles`
    # already uses for the French concept titles). The French sentence the
    # learner must rewrite is data and stays identical in all three columns;
    # only the instruction around it moves.
    "atelier.transform.negation.1": {
        "en": "Make this negative and change the partitive 'du' to its form after 'pas'.",
        "de": "Verneine den Satz und setze das Teilungswort 'du' in die Form nach 'pas'.",
        "fr": "Mets la phrase à la négative et change le partitif « du » en sa forme après « pas ».",
    },
    "atelier.transform.negation.2": {
        "en": "Negate 'C'est du café' with ne…pas, watching the être exception.",
        "de": "Verneine 'C'est du café' mit ne…pas und achte auf die être-Ausnahme.",
        "fr": "Nie « C'est du café » avec ne…pas, en surveillant l’exception d’être.",
    },
    "atelier.transform.negation.3": {
        "en": "Repair the article 'une' after 'pas' to its negated quantity form.",
        "de": "Korrigiere den Artikel 'une' nach 'pas' zur Form der verneinten Menge.",
        "fr": "Corrige l’article « une » après « pas » en sa forme de quantité niée.",
    },
    "atelier.transform.tense.1": {
        "en": "Change 'pleut' to the imparfait and 'sors' to the passé composé.",
        "de": "Setze 'pleut' ins Imparfait und 'sors' ins Passé composé.",
        "fr": "Mets « pleut » à l’imparfait et « sors » au passé composé.",
    },
    "atelier.transform.tense.2": {
        "en": "Turn the habit 'lisais' into a single completed event in the passé composé.",
        "de": "Mach aus der Gewohnheit 'lisais' ein einzelnes abgeschlossenes Ereignis im Passé composé.",
        "fr": "Transforme l’habitude « lisais » en un seul événement achevé au passé composé.",
    },
    "atelier.transform.tense.3": {
        "en": "Repair the contrast: put 'suis' in the imparfait and 'sonnait' in the passé composé.",
        "de": "Korrigiere den Kontrast: 'suis' ins Imparfait, 'sonnait' ins Passé composé.",
        "fr": "Corrige le contraste : « suis » à l’imparfait et « sonnait » au passé composé.",
    },
    "atelier.transform.si.1": {
        "en": "Rewrite 'Quand il arrivera, on commencera' to start with a si-clause whose condition is in the present.",
        "de": "Schreibe 'Quand il arrivera, on commencera' so um, dass der Satz mit einem si-Satz im Präsens beginnt.",
        "fr": "Réécris « Quand il arrivera, on commencera » pour commencer par une subordonnée en « si » dont la condition est au présent.",
    },
    "atelier.transform.si.2": {
        "en": "Make this a si type 1: put 'avais' in the present and 'viendrais' in the future.",
        "de": "Mach daraus einen si-Typ 1: 'avais' ins Präsens, 'viendrais' ins Futur.",
        "fr": "Fais-en un si de type 1 : « avais » au présent et « viendrais » au futur.",
    },
    "atelier.transform.si.3": {
        "en": "Repair the verb 'viendras' after 'si': the condition must be in the present.",
        "de": "Korrigiere das Verb 'viendras' nach 'si': die Bedingung muss im Präsens stehen.",
        "fr": "Corrige le verbe « viendras » après « si » : la condition doit être au présent.",
    },
    "atelier.transform.conditional_mood.1": {
        "en": "Rewrite 'veux' as 'voudrais' so the request sounds polite.",
        "de": "Schreibe 'veux' als 'voudrais', damit die Bitte höflich klingt.",
        "fr": "Réécris « veux » en « voudrais » pour que la demande soit polie.",
    },
    "atelier.transform.conditional_mood.2": {
        "en": "Rewrite as a polite possibility instead of a plain fact: put the verb in the conditional.",
        "de": "Schreibe es als höfliche Möglichkeit statt als schlichte Tatsache: setze das Verb ins Conditionnel.",
        "fr": "Réécris en possibilité polie plutôt qu’en fait brut : mets le verbe au conditionnel.",
    },
    "atelier.transform.conditional_mood.3": {
        "en": "Repair the verb: a polite wish needs the conditional, not the present.",
        "de": "Korrigiere das Verb: ein höflicher Wunsch braucht das Conditionnel, nicht das Präsens.",
        "fr": "Corrige le verbe : un souhait poli demande le conditionnel, pas le présent.",
    },
    "atelier.transform.mood.1": {
        "en": "Rewrite 'es' as 'sois' after adding 'il faut que'.",
        "de": "Füge 'il faut que' hinzu und schreibe 'es' als 'sois'.",
        "fr": "Ajoute « il faut que » et réécris « es » en « sois ».",
    },
    "atelier.transform.mood.2": {
        "en": "Rewrite as a wish instead of a certainty: keep 'demain' and put the verb in the subjunctive.",
        "de": "Schreibe es als Wunsch statt als Gewissheit: behalte 'demain' und setze das Verb in den Subjonctif.",
        "fr": "Réécris en souhait plutôt qu’en certitude : garde « demain » et mets le verbe au subjonctif.",
    },
    "atelier.transform.mood.3": {
        "en": "Repair the verb after 'bien que': this trigger requires the subjunctive.",
        "de": "Korrigiere das Verb nach 'bien que': dieser Auslöser verlangt den Subjonctif.",
        "fr": "Corrige le verbe après « bien que » : ce déclencheur exige le subjonctif.",
    },
    "atelier.transform.relative_pronoun.1": {
        "en": "Repair 'qui' to 'que': this relative pronoun replaces a direct object.",
        "de": "Korrigiere 'qui' zu 'que': dieses Relativpronomen vertritt ein direktes Objekt.",
        "fr": "Corrige « qui » en « que » : ce pronom relatif remplace un complément d’objet direct.",
    },
    "atelier.transform.relative_pronoun.2": {
        "en": "Repair the relative pronoun: 'arrive' needs its subject relative pronoun.",
        "de": "Korrigiere das Relativpronomen: 'arrive' braucht das Relativpronomen des Subjekts.",
        "fr": "Corrige le pronom relatif : « arrive » demande son pronom relatif sujet.",
    },
    "atelier.transform.relative_pronoun.3": {
        "en": "Repair the relative pronoun: this clause names a place, so it needs the locative relative pronoun.",
        "de": "Korrigiere das Relativpronomen: dieser Nebensatz nennt einen Ort und braucht das Relativpronomen des Ortes.",
        "fr": "Corrige le pronom relatif : cette proposition nomme un lieu, il lui faut le relatif de lieu.",
    },
    "atelier.transform.pronoun_choice.1": {
        "en": "Replace 'Marc' with 'le', the direct object pronoun.",
        "de": "Ersetze 'Marc' durch 'le', das direkte Objektpronomen.",
        "fr": "Remplace « Marc » par « le », le pronom complément d’objet direct.",
    },
    "atelier.transform.pronoun_choice.2": {
        "en": "Replace 'à Paul' with the indirect object pronoun, keeping 'parlons'.",
        "de": "Ersetze 'à Paul' durch das indirekte Objektpronomen und behalte 'parlons'.",
        "fr": "Remplace « à Paul » par le pronom complément d’objet indirect, en gardant « parlons ».",
    },
    "atelier.transform.pronoun_choice.3": {
        "en": "Repair the pronoun: a quantity taken from a group needs 'en', not a direct object pronoun.",
        "de": "Korrigiere das Pronomen: eine Menge aus einer Gruppe braucht 'en', kein direktes Objektpronomen.",
        "fr": "Corrige le pronom : une quantité prise dans un ensemble demande « en », pas un pronom d’objet direct.",
    },
    "atelier.transform.determiner.1": {
        "en": "Rewrite 'une' as 'la': this gare is a specific, already-known one.",
        "de": "Schreibe 'une' als 'la': diese gare ist eine bestimmte, bereits bekannte.",
        "fr": "Réécris « une » en « la » : cette gare est précise et déjà connue.",
    },
    "atelier.transform.determiner.2": {
        "en": "Rewrite for several tickets: change the article and noun to plural.",
        "de": "Schreibe es für mehrere Fahrkarten um: Artikel und Substantiv in den Plural.",
        "fr": "Réécris pour plusieurs billets : mets l’article et le nom au pluriel.",
    },
    "atelier.transform.determiner.3": {
        "en": "Repair the article: ordering one coffee needs the indefinite article, not the definite one.",
        "de": "Korrigiere den Artikel: wer einen Kaffee bestellt, braucht den unbestimmten Artikel, nicht den bestimmten.",
        "fr": "Corrige l’article : commander un café demande l’article indéfini, pas le défini.",
    },
    "atelier.transform.agreement.1": {
        "en": "Rewrite 'maison' as the plural 'maisons', agreeing the rest of the sentence.",
        "de": "Schreibe 'maison' im Plural 'maisons' und passe den Rest des Satzes an.",
        "fr": "Réécris « maison » au pluriel « maisons » et accorde le reste de la phrase.",
    },
    "atelier.transform.agreement.2": {
        "en": "Rewrite in the feminine, agreeing the determiner and the adjective with the new noun.",
        "de": "Schreibe es im Femininum und passe Begleiter und Adjektiv an das neue Substantiv an.",
        "fr": "Réécris au féminin, en accordant le déterminant et l’adjectif avec le nouveau nom.",
    },
    "atelier.transform.agreement.3": {
        "en": "Repair the past participle: with être, it must agree with the plural subject.",
        "de": "Korrigiere das Partizip: mit être richtet es sich nach dem Subjekt im Plural.",
        "fr": "Corrige le participe passé : avec être, il s’accorde avec le sujet pluriel.",
    },
    "atelier.transform.preposition.1": {
        "en": "Rewrite 'au bureau de' as 'chez' to say 'at Marie's place'.",
        "de": "Schreibe 'au bureau de' als 'chez', um „bei Marie“ zu sagen.",
        "fr": "Réécris « au bureau de » en « chez » pour dire « chez Marie ».",
    },
    "atelier.transform.preposition.2": {
        "en": "Add the preposition 'parler' needs before its topic.",
        "de": "Ergänze die Präposition, die 'parler' vor seinem Thema verlangt.",
        "fr": "Ajoute la préposition que « parler » demande devant son sujet de conversation.",
    },
    "atelier.transform.preposition.3": {
        "en": "Repair the preposition: living on a street uses 'dans', not 'à'.",
        "de": "Korrigiere die Präposition: in einer Straße wohnen heißt 'dans', nicht 'à'.",
        "fr": "Corrige la préposition : habiter une rue se dit avec « dans », pas « à ».",
    },
    "atelier.transform.comparison.1": {
        "en": "Rewrite 'aussi' as 'plus': she is faster, not equally fast.",
        "de": "Schreibe 'aussi' als 'plus': sie ist schneller, nicht gleich schnell.",
        "fr": "Réécris « aussi » en « plus » : elle est plus rapide, pas aussi rapide.",
    },
    "atelier.transform.comparison.2": {
        "en": "Rewrite to say this coffee costs less, not more.",
        "de": "Schreibe es so um, dass dieser Kaffee weniger kostet, nicht mehr.",
        "fr": "Réécris pour dire que ce café coûte moins cher, pas plus cher.",
    },
    "atelier.transform.comparison.3": {
        "en": "Repair the comparison: equality between two people needs 'aussi… que', not 'si… que'.",
        "de": "Korrigiere den Vergleich: Gleichheit zwischen zwei Personen braucht 'aussi… que', nicht 'si… que'.",
        "fr": "Corrige la comparaison : l’égalité entre deux personnes demande « aussi… que », pas « si… que ».",
    },
    "atelier.transform.generic.1": {
        "en": "Rewrite 'Je pratique' as 'Nous pratiquons' for the subject 'we'.",
        "de": "Schreibe 'Je pratique' als 'Nous pratiquons' für das Subjekt „wir“.",
        "fr": "Réécris « Je pratique » en « Nous pratiquons » pour le sujet « nous ».",
    },
    "atelier.transform.generic.2": {
        "en": "Rewrite in the passé composé, as something already done.",
        "de": "Schreibe es im Passé composé, als etwas bereits Getanes.",
        "fr": "Réécris au passé composé, comme quelque chose de déjà fait.",
    },
    "atelier.transform.generic.3": {
        "en": "Repair the verb: it must agree with the singular subject 'elle'.",
        "de": "Korrigiere das Verb: es richtet sich nach dem Subjekt 'elle' im Singular.",
        "fr": "Corrige le verbe : il s’accorde avec le sujet singulier « elle ».",
    },
    # #447 / #146: a unit's own ✗ sentence, repaired. The instruction names no form, so it
    # fits whichever rule the unit teaches and never gives the answer away.
    "atelier.transform.repair_pair": {
        "en": "Repair the sentence: it breaks today's rule.",
        "de": "Korrigiere den Satz: Er verstößt gegen die Regel von heute.",
        "fr": "Corrige la phrase : elle ne respecte pas la règle du jour.",
    },
    # -- app/services/item_bank.py: WP-S2 La Forge item-bank instructions -----
    "forge.word_bank": {
        "en": "Build it. One word is extra.",
        "de": "Bau den Satz. Ein Wort ist zu viel.",
        "fr": "Construis la phrase. Un mot est en trop.",
    },
    "forge.word_bank_all": {
        "en": "Build the sentence.",
        "de": "Bau den Satz.",
        "fr": "Construis la phrase.",
    },
    "forge.transform": {
        "en": "Fix the one mistake.",
        "de": "Korrigiere den einen Fehler.",
        "fr": "Corrige la faute.",
    },
    "forge.sentence": {
        "en": "Write the sentence in French.",
        "de": "Schreib den Satz auf Französisch.",
        "fr": "Écris la phrase en français.",
    },
    "forge.speak": {
        "en": "Say it in French.",
        "de": "Sag es auf Französisch.",
        "fr": "Dis-le en français.",
    },
    "forge.conversation": {
        "en": "Write it in French, with this rule.",
        "de": "Schreib es auf Französisch, mit dieser Regel.",
        "fr": "Écris-le en français, avec cette règle.",
    },
    # WP-S5: the free-use rung as a two-line scene with the rule's coach.
    "forge.scene": {
        "en": "Answer in French, with this rule.",
        "de": "Antworte auf Französisch, mit dieser Regel.",
        "fr": "Réponds en français, avec cette règle.",
    },
    "atelier.fallback.output_instruction": {
        "en": "Use the target grammar visibly in your answer.",
        "de": "Benutze die Zielgrammatik sichtbar in deiner Antwort.",
        "fr": "Emploie visiblement la grammaire visée dans ta réponse.",
    },
    # -- the fallback set's task text (#196): a rule with no task of its own gets
    # one of these situations. The English column is the text sets cached before
    # #196 still hold, byte for byte, so the serve-time lookup finds them
    # (``fallback_prompt_table``); the quoted French is what the learner answers.
    "atelier.fallback.prompt.tense_aspect.sentence": {
        "en": "Yesterday a friend asks why you arrived late. Explain what was happening and what happened in one French sentence.",
        "de": "Ein Freund fragt dich, warum du gestern zu spät warst. Erkläre in einem französischen Satz, was gerade los war und was dann passiert ist.",
        "fr": "Un ami te demande pourquoi tu étais en retard hier. Explique en une phrase ce qui se passait et ce qui s’est passé.",
    },
    "atelier.fallback.prompt.tense_aspect.speak": {
        "en": "A colleague asks what you were doing when the phone rang. Say one sentence with the background and the event.",
        "de": "Eine Kollegin fragt dich, was du gerade gemacht hast, als das Telefon klingelte. Sag einen Satz auf Französisch mit dem Hintergrund und dem Ereignis.",
        "fr": "Une collègue te demande ce que tu faisais quand le téléphone a sonné. Dis une phrase avec le contexte et l’événement.",
    },
    "atelier.fallback.prompt.tense_aspect.conversation": {
        "en": "Message received: « Pourquoi tu n'as pas répondu hier soir ? » Reply with what was going on and what happened.",
        "de": "Neue Nachricht: « Pourquoi tu n’as pas répondu hier soir ? » Antworte mit dem, was gerade los war, und dem, was dann passiert ist.",
        "fr": "Message reçu : « Pourquoi tu n’as pas répondu hier soir ? » Réponds avec ce qui se passait et ce qui s’est passé.",
    },
    "atelier.fallback.prompt.si_present_result_form.sentence": {
        "en": "A colleague asks: « Tu termines tôt aujourd'hui ? » Answer with what you will do if that happens.",
        "de": "Ein Kollege fragt: « Tu termines tôt aujourd’hui ? » Antworte mit dem, was du tun wirst, wenn es so kommt.",
        "fr": "Un collègue te demande : « Tu termines tôt aujourd’hui ? » Réponds en disant ce que tu feras si c’est le cas.",
    },
    "atelier.fallback.prompt.si_present_result_form.speak": {
        "en": "A friend asks what you will do if it rains tomorrow. Say one natural si + present answer.",
        "de": "Eine Freundin fragt, was du machst, wenn es morgen regnet. Gib eine natürliche Antwort mit si + Präsens.",
        "fr": "Une amie te demande ce que tu feras s’il pleut demain. Donne une réponse naturelle avec si + présent.",
    },
    "atelier.fallback.prompt.si_present_result_form.conversation": {
        "en": "Message received: « S'il pleut demain, on fait quoi ? » Reply with a real condition and its consequence.",
        "de": "Neue Nachricht: « S’il pleut demain, on fait quoi ? » Antworte mit einer echten Bedingung und ihrer Folge.",
        "fr": "Message reçu : « S’il pleut demain, on fait quoi ? » Réponds avec une condition réelle et sa conséquence.",
    },
    "atelier.fallback.prompt.article_after_negation.sentence": {
        "en": "A friend asks what food or drink is left at home today. Say one thing you do not have.",
        "de": "Ein Freund fragt, was heute zu Hause noch zu essen oder zu trinken da ist. Nenne eine Sache, die du nicht hast.",
        "fr": "Un ami te demande ce qu’il reste à manger ou à boire chez toi aujourd’hui. Dis une chose que tu n’as pas.",
    },
    "atelier.fallback.prompt.article_after_negation.speak": {
        "en": "At a cafe, someone asks what is available. Say one missing item with ne...pas de/d'.",
        "de": "Im Café fragt jemand, was es gibt. Nenne etwas, das fehlt, mit ne… pas de/d’.",
        "fr": "Au café, quelqu’un demande ce qu’il y a. Cite une chose qui manque, avec ne… pas de/d’.",
    },
    "atelier.fallback.prompt.article_after_negation.conversation": {
        "en": "Message received: « Tu as encore du café ? » Reply with a negated quantity.",
        "de": "Neue Nachricht: « Tu as encore du café ? » Antworte mit einer verneinten Mengenangabe.",
        "fr": "Message reçu : « Tu as encore du café ? » Réponds avec une quantité à la forme négative.",
    },
    "atelier.fallback.prompt.generic.sentence": {
        "en": "A friend asks for one concrete update about today. Answer in French with one complete sentence.",
        "de": "Ein Freund möchte eine konkrete Neuigkeit von deinem Tag hören. Antworte mit einem ganzen Satz auf Französisch.",
        "fr": "Une amie te demande une nouvelle concrète de ta journée. Réponds par une phrase complète.",
    },
    # Stored in French before #196 (``fallback_prompt_table`` still finds that text).
    "atelier.fallback.prompt.generic.speak": {
        "en": "Your friend asks: « Quel est ton programme pour demain matin ? » Give one activity and an exact time.",
        "de": "Deine Freundin fragt: « Quel est ton programme pour demain matin ? » Nenne eine Aktivität und eine genaue Uhrzeit.",
        "fr": "Ton amie demande : « Quel est ton programme pour demain matin ? » Donne une activité et une heure précises.",
    },
    "atelier.fallback.prompt.generic.conversation": {
        "en": "Message received: « Qu'est-ce qui se passe ? » Reply naturally in French.",
        "de": "Neue Nachricht: « Qu’est-ce qui se passe ? » Antworte ganz natürlich auf Französisch.",
        "fr": "Message reçu : « Qu’est-ce qui se passe ? » Réponds naturellement.",
    },
    # The paragraph round («produce»).
    "atelier.fallback.produce.tense_aspect": {
        "en": "A friend asks what happened yesterday when your plans changed. Write a short French note that contrasts the background scene with the completed events.",
        "de": "Ein Freund fragt, was gestern passiert ist, als sich deine Pläne geändert haben. Schreib eine kurze Nachricht auf Französisch, die den Hintergrund der Szene den abgeschlossenen Ereignissen gegenüberstellt.",
        "fr": "Un ami te demande ce qui s’est passé hier quand tes projets ont changé. Écris un court message qui oppose le contexte (ce qui se passait) aux actions terminées.",
    },
    "atelier.fallback.produce.si_present_result_form": {
        "en": "A teammate asks how tomorrow's plan changes if the weather or timing changes. Write a short French reply with real si-conditions and their consequences.",
        "de": "Eine Teamkollegin fragt, wie sich der Plan für morgen ändert, wenn sich das Wetter oder die Uhrzeit ändert. Schreib eine kurze Antwort auf Französisch mit echten si-Bedingungen und ihren Folgen.",
        "fr": "Une coéquipière te demande comment le plan de demain change si la météo ou l’horaire change. Écris une courte réponse avec de vraies conditions en si et leurs conséquences.",
    },
    "atelier.fallback.produce.article_after_negation": {
        "en": "A roommate asks what supplies are missing before shopping. Write a short French note naming what you do not have.",
        "de": "Deine Mitbewohnerin fragt vor dem Einkaufen, was fehlt. Schreib eine kurze Notiz auf Französisch und nenne, was du nicht hast.",
        "fr": "Ta colocataire te demande ce qui manque avant les courses. Écris un petit mot qui dit ce que tu n’as pas.",
    },
    # Before #196 the English ended «…, making this pattern visible: <the unit's
    # pattern>». The pattern carries English glosses («le + masc. noun»), so no
    # column quotes it; the rule card on the same screen shows it.
    "atelier.fallback.produce.generic": {
        "en": "A friend asks for a short update about today's plan. Write a French note with concrete details, with today's rule clearly visible.",
        "de": "Eine Freundin fragt, wie dein Plan für heute aussieht. Schreib eine kurze Nachricht auf Französisch mit konkreten Details, in der die Regel von heute gut zu sehen ist.",
        "fr": "Une amie te demande où en est ton programme d’aujourd’hui. Écris un petit message avec des détails concrets, où la règle du jour se voit bien.",
    },
    # -- app/services/vocabulary_credit.py: a word's repair, in the learner's language.
    # EXPERIENCE-REVIEW 2026-10-04: these were English literals; a German learner read
    # «The word appartement needs another repair in context.» in the day's items.
    "vocabulary.erratum.missed.label": {
        "en": "Use the word: {word}",
        "de": "Benutze das Wort: {word}",
        "fr": "Place le mot : {word}",
    },
    "vocabulary.erratum.missed.why": {
        "en": "The task asked for “{word}”, and your answer did not use it.",
        "de": "Die Aufgabe wollte „{word}“, und deine Antwort benutzt es nicht.",
        "fr": "La tâche demandait « {word} », et ta réponse ne l’emploie pas.",
    },
    "vocabulary.erratum.missed.hint": {
        "en": "Use “{word}” ({meaning}) naturally in a sentence.",
        "de": "Benutze „{word}“ ({meaning}) ganz natürlich in einem Satz.",
        "fr": "Emploie « {word} » ({meaning}) naturellement dans une phrase.",
    },
    "vocabulary.erratum.wrong.label": {
        "en": "Word: {word}",
        "de": "Wort: {word}",
        "fr": "Mot : {word}",
    },
    "vocabulary.erratum.wrong.why": {
        "en": "“{word}” was not quite right here. It comes back in a sentence.",
        "de": "„{word}“ war hier noch nicht richtig. Es kommt in einem Satz wieder.",
        "fr": "« {word} » n’était pas encore juste ici. Il reviendra dans une phrase.",
    },
    "vocabulary.erratum.wrong.hint": {
        "en": "Use “{word}” for “{meaning}” in a new sentence.",
        "de": "Benutze „{word}“ für „{meaning}“ in einem neuen Satz.",
        "fr": "Emploie « {word} » pour « {meaning} » dans une nouvelle phrase.",
    },
    # -- app/services/pragmatics.py: WP-33 register and pragmatics ------------
    # Explicit meta-pragmatic instruction: the line names the rule *and* the
    # reason, because "instruction beats exposure" only holds when the learner
    # is told why (Taguchi 2015). `{counterpart}` is the character's own name;
    # `{reason}` is the scene's own declared reason and may be empty, so every
    # sentence must still read correctly without it.
    "pragmatics.register_use_vous": {
        "en": "Here it is “vous”: {counterpart} addresses you with vous. {reason}",
        "de": "Hier gilt „vous“: {counterpart} siezt dich. {reason}",
        "fr": "Ici, c’est « vous » : {counterpart} te vouvoie. {reason}",
    },
    "pragmatics.register_use_tu": {
        "en": "Here it is “tu”: {counterpart} uses tu with you, and the verb follows it. {reason}",
        "de": "Hier gilt „tu“: {counterpart} duzt dich, und das Verb geht mit. {reason}",
        "fr": "Ici, c’est « tu » : {counterpart} te tutoie, et le verbe suit. {reason}",
    },
    "pragmatics.register_mixed": {
        "en": "One register per conversation: this answer uses both tu and vous.",
        "de": "Eine Anrede pro Gespräch: diese Antwort benutzt tu und vous zugleich.",
        "fr": "Une seule adresse par conversation : cette réponse mêle « tu » et « vous ».",
    },
    "pragmatics.bare_imperative": {
        "en": "That is an order. Ask instead: “je voudrais…”, or “est-ce que vous pouvez…”.",
        "de": "Das ist ein Befehl. Frag lieber: „je voudrais…“ oder „est-ce que vous pouvez…“.",
        "fr": "C’est un ordre. Demande plutôt : « je voudrais… » ou « est-ce que vous pouvez… ».",
    },
    "pragmatics.blunt_want": {
        "en": "“Je veux” is blunt in a shop or an office. “Je voudrais” is the request.",
        "de": "„Je veux“ klingt im Laden oder Amt schroff. „Je voudrais“ ist die Bitte.",
        "fr": "« Je veux » est brutal dans un commerce. La demande, c’est « je voudrais ».",
    },
    "pragmatics.missing_greeting": {
        "en": "In France you greet first: “bonjour” opens the exchange before the request.",
        "de": "In Frankreich grüßt man zuerst: „bonjour“ eröffnet das Gespräch vor der Bitte.",
        "fr": "En France, on salue d’abord : « bonjour » ouvre l’échange avant la demande.",
    },
    "pragmatics.missing_politeness": {
        "en": "Nothing softens this request — “s’il vous plaît” or “je voudrais” does it.",
        "de": "Nichts mildert diese Bitte — „s’il vous plaît“ oder „je voudrais“ tut es.",
        "fr": "Rien n’adoucit cette demande — « s’il vous plaît » ou « je voudrais » suffit.",
    },
    "pragmatics.missing_closing": {
        "en": "The exchange ends on a word: “merci”, “au revoir”, “bonne journée”.",
        "de": "Der Austausch endet mit einem Wort: „merci“, „au revoir“, „bonne journée“.",
        "fr": "L’échange se ferme sur un mot : « merci », « au revoir », « bonne journée ».",
    },
    "pragmatics.register_not_evaluated": {
        "en": "Register was not assessed here — nothing in these answers addressed anyone.",
        "de": "Die Anrede wurde hier nicht bewertet — keine Antwort sprach jemanden an.",
        "fr": "L’adresse n’a pas été évaluée ici — aucune réponse ne s’adresse à quelqu’un.",
    },
    "capability.register_title": {
        "en": "Speak to the right person the right way",
        "de": "Die passende Anrede treffen",
        "fr": "S’adresser comme il faut",
    },
    "capability.register_context_with": {
        "en": "Kept {register} with {character}.",
        "de": "{register} bei {character} durchgehalten.",
        "fr": "« {register} » tenu avec {character}.",
    },
    "capability.register_context_bare": {
        "en": "Kept the scene’s register.",
        "de": "Die Anrede der Szene gehalten.",
        "fr": "L’adresse de la scène tenue.",
    },
    "capability.register_context_slip_with": {
        "en": "Slipped out of {register} with {character}.",
        "de": "Aus {register} bei {character} herausgefallen.",
        "fr": "Sortie de « {register} » avec {character}.",
    },
    "capability.register_context_slip_bare": {
        "en": "Slipped out of the scene’s register.",
        "de": "Aus der Anrede der Szene herausgefallen.",
        "fr": "Sortie de l’adresse de la scène.",
    },
    # -- app/services/journey_conversation.py: WP-36 self-repair --------------
    # The character asks first, in French, and that question is not copy: it is
    # the fiction. What *is* copy is the explicit correction that follows a
    # repair the learner did not manage — explicit meaning the right form is
    # named outright, in their own language (Lyster & Ranta 1997: 50 % uptake
    # against 31 % for a recast). `{why}` is the erratum's stored explanation
    # and is appended by the caller, so each sentence must end cleanly without it.
    "self_repair.explicit_note": {
        "en": "That was the one you were just asked about: it is “{correct}”, not “{wrong}”.",
        "de": "Danach wurde eben gefragt: Es heißt „{correct}“, nicht „{wrong}“.",
        "fr": "C’est ce qu’on venait de te demander : on dit « {correct} », pas « {wrong} ».",
    },
    # A season day corrects a repeated mistake in the margin only, without asking first.
    "self_repair.margin_note": {
        "en": "It is “{correct}”, not “{wrong}”.",
        "de": "Es heißt „{correct}“, nicht „{wrong}“.",
        "fr": "On dit « {correct} », pas « {wrong} ».",
    },
}


#: EXERCISE-QA: «1 Wort» / «3 Wörter» — never «Wort/Wörter», «word(s)», «mot(s)».
_WORD_COUNT: dict[str, tuple[str, str]] = {
    "en": ("{count} word", "{count} words"),
    "de": ("{count} Wort", "{count} Wörter"),
    "fr": ("{count} mot", "{count} mots"),
}


def word_count(count: int, native_language: str | None) -> str:
    """A pluralised word count in the learner's language."""

    language = copy_language(native_language)
    one, many = _WORD_COUNT[language]
    # French counts 0 and 1 in the singular («0 mot»); English and German only 1.
    singular = int(count) in ((0, 1) if language == "fr" else (1,))
    return (one if singular else many).format(count=int(count))


#: The copy column to read for a learner, with `en` as the safe default (S3: the
#: one fold, owned by ``chrome_language``).
copy_language = fold_language


def learner_text(key: str, native_language: Any = None, **fields: Any) -> str:
    """One deterministic sentence, in the learner's language.

    An unknown key returns the key itself: a visible defect in a correction card
    beats an exception thrown while grading a learner's answer.
    """
    row = LEARNER_COPY.get(key)
    if not row:
        return key
    template = row.get(copy_language(native_language)) or row.get(DEFAULT_GLOSS_LANGUAGE) or ""
    if not fields:
        return template
    try:
        return template.format(**fields)
    except (KeyError, IndexError, ValueError):
        return template


#: English sentence -> key, for content that was written into shared storage
#: before it carried a key. `atelier_exercise_sets` rows are generated once and
#: reused by every learner, so a payload cached last week holds the English
#: instruction and no `instruction_key`; rather than bump the generator version
#: and regenerate every cached set, the serve-time localizer looks the sentence
#: up here. The keys stay the identifiers — this index is derived from the `en`
#: column, never authored — so a grep for English in learner-facing code still
#: finds only this file.
_ENGLISH_INDEX: dict[str, str] = {}
for _key, _row in LEARNER_COPY.items():
    _english = _row.get("en")
    if _english and _english not in _ENGLISH_INDEX:
        _ENGLISH_INDEX[_english] = _key
del _key, _row, _english
#: Text diet (2026-10-12): the forge instructions were shortened, but cached sets
#: still carry the old English with no key. The old sentences stay findable here
#: so those sets keep reaching German and French learners in their language.
_ENGLISH_INDEX.update(
    {
        "Build the sentence. One chip is not needed.": "forge.word_bank",
        "Build the sentence with the chips.": "forge.word_bank_all",
        "Correct the sentence: fix the part that breaks today's rule. Keep the rest.": "forge.transform",
        "Say it aloud in French, then check the transcript.": "forge.speak",
        "Answer the message in French, with the rule of the day.": "forge.conversation",
        # #780: the same stored item is posed on a review too; «today's» left the cue.
        "Reply in French, with today's rule.": "forge.conversation",
        "Answer in French, with the rule of the day.": "forge.scene",
    }
)


def key_for_english(text: Any) -> str | None:
    """The copy key whose English column is exactly `text`, if there is one."""
    return _ENGLISH_INDEX.get(str(text or "").strip())


def learner_text_for_english(text: Any, native_language: Any = None) -> str:
    """Re-read a stored English sentence in the learner's language.

    Unknown text is returned unchanged: this is a repair for content already in
    the database, never a translation service, and a sentence nobody authored a
    row for must still reach the learner.
    """
    key = key_for_english(text)
    if key is None:
        return str(text or "")
    return learner_text(key, native_language)


#: #196: La Forge's fallback task texts (``atelier.fallback.prompt.*`` and
#: ``atelier.fallback.produce.*``) as cached sets hold them: the English column,
#: the generic speak task that was stored in French, and the generic paragraph
#: task that ended with the unit's pattern.
FALLBACK_PROMPT_KEYS: tuple[str, ...] = tuple(
    key for key in LEARNER_COPY if key.startswith(("atelier.fallback.prompt.", "atelier.fallback.produce."))
)
_STORED_PROMPTS: dict[str, str] = {LEARNER_COPY[key]["en"]: key for key in FALLBACK_PROMPT_KEYS}
_STORED_PROMPTS[LEARNER_COPY["atelier.fallback.prompt.generic.speak"]["fr"]] = "atelier.fallback.prompt.generic.speak"
_STORED_PROMPT_PREFIXES: tuple[tuple[str, str], ...] = (
    (
        "A friend asks for a short update about today's plan. "
        "Write a French note with concrete details, making this pattern visible:",
        "atelier.fallback.produce.generic",
    ),
)


def fallback_prompt_key(text: Any) -> str | None:
    """The copy key of a La Forge fallback task text as a set stored it, if it is one."""

    stored = " ".join(str(text or "").split())
    if not stored:
        return None
    key = _STORED_PROMPTS.get(stored)
    if key is not None:
        return key
    return next((key for prefix, key in _STORED_PROMPT_PREFIXES if stored.startswith(prefix)), None)


def fallback_prompt_table(text: Any) -> dict[str, str] | None:
    """``prompt_l10n`` (every chrome language) for a stored fallback task text (#196).

    Exercise sets are generated once and shared, so a set cached before its task
    carried a table holds only the English sentence; the serve-time layer
    (``item_bank.with_goal``) gives it this table, like a stored instruction.
    Anything else (a model-written task, a curated lesson's scene) is ``None``.
    """

    key = fallback_prompt_key(text)
    if key is None:
        return None
    return {language: learner_text(key, language) for language in SUPPORTED_COPY_LANGUAGES}


__all__ = [
    "FALLBACK_PROMPT_KEYS",
    "LEARNER_COPY",
    "SUPPORTED_COPY_LANGUAGES",
    "copy_language",
    "fallback_prompt_key",
    "fallback_prompt_table",
    "key_for_english",
    "learner_text",
    "learner_text_for_english",
]
