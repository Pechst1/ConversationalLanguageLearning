# Evergreen dossiers (WP-119 §4.3)

Twelve authored editorial dossiers in the §3.1 schema (`app/services/revue/dossier.py`),
loaded by `app/services/revue/evergreen.py`. They fill a thin week, and they are the only
content of the test and walk harnesses. `tests/test_revue_evergreen.py` checks that they
pass the Anchor, Attribution and Temporal checks offline.

| id | topic | when it plays | comes back | sources |
|---|---|---|---|---|
| `evergreen-galette-des-rois` | culture | 1 → 31 January | every year | fr.wikipedia.org |
| `evergreen-soldes-d-hiver` | city | 7 January → 3 February **2026** | **renewed by hand** | service-public.gouv.fr (2) |
| `evergreen-bac` | culture | 8 June → 12 July | every year | fr.wikipedia.org |
| `evergreen-fete-de-la-musique` | culture | 15 → 28 June | every year | fetedelamusique.culture.gouv.fr, fr.wikipedia.org |
| `evergreen-tour-de-france` | sport | 2 → 25 July **2027** | **renewed by hand** | fr.wikipedia.org (2) |
| `evergreen-quatorze-juillet` | culture | 6 → 19 July | every year | fr.wikipedia.org (2) |
| `evergreen-rentree` | culture | 24 August → 13 September | every year | service-public.gouv.fr (2), fr.wikipedia.org |
| `evergreen-toussaint` | culture | 26 October → 8 November | every year | fr.wikipedia.org (2) |
| `evergreen-beaujolais-nouveau` | food | third Thursday of November, and 10 days | every year, by rule | beaujolais.com (Inter Beaujolais), fr.wikipedia.org |
| `evergreen-noel-au-marche` | culture | 27 November → 24 December | every year | noel.strasbourg.eu, fr.wikipedia.org |
| `evergreen-marche-du-dimanche` | food | all year | always | paris.fr, fr.wikipedia.org |
| `evergreen-greve-transports` | work | all year | always | ecologie.gouv.fr, fr.wikipedia.org |

## Layout

- `<id>.json`: one dossier. The file name is the dossier id. `evergreen` is `true`.
- `sources/<source_id>.txt`: the excerpt for one source. The first line is
  `# <url> — fetched <YYYY-MM-DD>`. After it come the passages that contain the quotes,
  copied verbatim and joined by ` […] `, at most 120 words. `evergreen_source_texts()`
  returns them with the header line removed, and the Anchor check compares against them.
  Source ids are global across all dossiers, so each dossier prefixes its own
  (`beaujolais_…`, `greve_…`).

## The quote rule

Every claim's `quote` must be a **verbatim** substring of a real public page, at most 40
words after `fold()`. Keep accents. Apostrophes and quotation marks may differ (’ vs ',
« » vs "), because `fold()` makes them the same. The quote must appear in that source's
excerpt file, and the claim's `url` and `published_at` must be the source's.

- Wikipedia sources link to a **permanent revision** (`index.php?title=…&oldid=…`), so
  the quoted text cannot drift. Their `published_at` is that revision's date.
- Official pages use their own date: "Publié le", or "Vérifié le", or "Mise à jour le"
  when that is the only date the page shows. `noel.strasbourg.eu/notre-histoire` shows
  no date, so its `published_at` is the day it was read (2026-10-02).
- One quote comes from a table: in `rentree_sp_calendrier`, the row "Rentrée des élèves …"
  of the service-public.gouv.fr calendar. In the excerpt, each heading and its cell are
  joined with a single space.

## What the checks expect (and how the text is written for them)

- **Temporal.** A claim's `fr` or the `summary_fr` must not contain a weekday or a
  relative date ("jeudi", "dimanche", "demain", "aujourd'hui"). The only exception is a
  weekday followed by a day number ("le jeudi 19 novembre"). So the Beaujolais claim says
  "entre le 15 et le 21 novembre" instead of "le troisième jeudi de novembre". The marché claim
  says "six jours sur sept" instead of "sauf le lundi". Titles, quotes and uncertainties
  are not scanned.
- **Attribution.** A `fact` must not contain a word of judgement (`checks.OPINION_LEXICON`).
  Every dossier has at least one `interpretation` with `attributed_to`.
- **Anchor (phase 0).** A claim's `fr` must share a content word with its quote.
- **Policy.** Titles, summaries, claims and quotes must pass `policy.is_sensitive`. A
  place `brief` describes a place with nobody in it, so `policy.plate_forbidden_hits` must
  return nothing.

## Weeks and time scopes

`EditorialDossier.week` is required. Each JSON stores the ISO week in which its
`happening` window **starts** (for example, `2026-W47` for Beaujolais). The stored week is
only there to satisfy the schema. `evergreens_for_week(week)` ignores it and uses
`time_scope` alone: a dossier matches when its window overlaps that week's Monday to
Sunday. Matches are sorted most specific first (shortest window, then id). This way
`evergreen_for(week)` returns a seasonal dossier before the two year-round ones (the
market and the strike). `relevant_until` is at least two weeks after each window ends.

The year in a stored window does not matter, except for the stories in `ONE_EDITION`:
`edition(dossier, year)` gives each story its window of that year, on the same days or by the
rule in `MOVABLE`. The market has the regulars' takes and plays all year, so no week is empty,
and `tests/test_revue_evergreen.py` checks this for the current year and the next.

So a story that comes back every year must not say anything that is only true in one year. A
number or a date from one year names its year («En 2026, l'allocation est passée de…»).

## Every year

- **Winter sales** (`ONE_EDITION`). The story still tells 2026 and does not play in 2027. For
  2027 the dates are 6 January → 9 February, and the sales last **five** weeks instead of four
  (decree of 22 December 2026; service-public.gouv.fr/particuliers/actualites/A17952, read
  2026-12-25). So the window, c1, c2 («quatre semaines»), the summary and the takes must change
  together. Le jour's private page (`components/jour/poche.ts`) speaks this story's A2 takes,
  its intox and c2 from recordings: a changed line needs a new recording, or `jour.test.js` fails.
- **Tour de France** (`ONE_EDITION`). It tells the 2027 edition. For 2028: new dates, new start.
- **Rentrée.** c1 names the dates of 2026 and 2027, c3 the allowance of 2026. Both stay true, but
  newer ones are better (the calendar: vosdroits/F31952; the allowance changes on 1 April).
- **Year-round numbers.** Read again: Paris's 91 markets (paris.fr, still 91 on 2026-12-25) and
  the strike's 48-hour notice. A bill that makes it 72 hours passed an Assembly committee on
  14 January 2026; no later step was found on 2026-12-25.

## Adding a dossier

1. Find a stable public French page. Prefer official sites (service-public.gouv.fr, a
   ministry, a city) or a Wikipedia permanent revision.
2. Copy the passages that hold your quotes into `sources/<dossier>_<source>.txt`, under
   the header line. Stay within 120 words.
3. Write `<id>.json`:
   - 3–4 claims, mostly `fact`, with at least one `interpretation` that has `attributed_to`;
   - 1–3 entities (a person only if needed, and always with a `role`);
   - 1–2 uncertainties (real gaps a learner could ask about);
   - 2 angles with different `purpose`s;
   - 1 place whose `brief` shows no people;
   - `time_scope`, with `week` set to the ISO week of the window's start;
   - `"evergreen": true`.
4. Add the id to `EXPECTED_IDS` in `tests/test_revue_evergreen.py`, then run
   `.venv/bin/python -m pytest tests/test_revue_evergreen.py -q`.

## À vérifier

Every quote was checked against the live page on 2026-10-02 (the Tour's dates and start, and the
rentrée's calendar, on 2026-12-25), and nothing is unverified.
Some page dates are worth a second look:

- `noel_strasbourg`: the page shows no date (see above).
- `noel_strasbourg` says the market moved to place Broglie in 1870, and the same site's
  "Christkindelsmärik" magazine page says 1871. No claim uses that date.
- Several Wikipedia revisions and official pages are dated **after** the 2026 window they
  describe. Temporal skips its source-age rule for evergreens, so the checks accept this.
