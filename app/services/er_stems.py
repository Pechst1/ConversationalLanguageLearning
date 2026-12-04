"""The stem of an «-er» verb before a mute ending (#1169).

The present of an «-er» verb was built in two places by gluing the ending onto the
infinitive's stem («préférer» -> «préfér» + «e»). That is right for «écouter» and wrong for
every verb whose stem ends in «é» + consonant(s) (préférer, espérer, répéter, céder,
protéger, célébrer…): before a mute ending (-e, -es, -ent) that «é» becomes «è»
(«je préfère», «ils préfèrent»), while «nous préférons», «préférais» and «préféré» keep it.
The rule pass of the corrections then taught «Je préfére», and the drill tables would have.

:func:`stem_before_mute_ending` is the one place that knows it. A stem whose last vowel is a
plain «e» before one consonant (lever, acheter, appeler, jeter) is ``None``: «achète» and
«appelle» take different paths that the letters alone cannot tell, so a caller writes nothing
rather than a guess.
"""

from __future__ import annotations

import re

__all__ = ["stem_before_mute_ending"]

_CONSONANT = r"(?:gu|qu|[bcçdfghjklmnpqrstvwxz])"
#: The stem's last vowel is «é» with only consonants after it: «préfér», «célébr», «protég», «lég(u)».
_E_ACUTE_SYLLABLE = re.compile(rf"é({_CONSONANT}+)$")
#: The stem's last vowel is a plain «e» before one consonant: «lev», «achet», «appel».
#: («vexer» keeps its «e»: an «x» closes the syllable.)
_MUTE_E_SYLLABLE = re.compile(r"(?<![aeiouéèêëy])e(?:gu|qu|[bcçdfghjklmnpqrstvz])$")


def stem_before_mute_ending(infinitive: str) -> str | None:
    """The stem ``infinitive`` («-er») takes before «-e», «-es», «-ent», or ``None``.

    «préférer» -> «préfèr», «célébrer» -> «célèbr», «écouter» -> «écout», «créer» -> «cré»;
    «lever», «acheter», «appeler» -> ``None`` (the letters cannot tell «è» from a doubled
    consonant). Anything that is no «-er» verb comes back as its stem untouched."""

    if not infinitive.endswith("er"):
        return infinitive[:-2]
    stem = infinitive[:-2]
    found = _E_ACUTE_SYLLABLE.search(stem)
    if found is not None:
        return stem[: found.start()] + "è" + found.group(1)
    if _MUTE_E_SYLLABLE.search(stem):
        return None
    return stem
