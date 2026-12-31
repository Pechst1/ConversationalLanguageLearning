# The improvement loop

> **State on 30 December 2026.** This page describes the loop of the old surfaces. For «Le jour» `docs/ops/lanes.md` holds: the Prüfer walks
> twice a week (`live-walk.md`), the Reparatur fixes at most three findings a day (`reparatur.md`). Off are the explore walk, the night shift
> and the Quartier forge (since 4 December) and the paid gold transcripts, nightly, weekly and the day of acts (since 30 December, the
> owner's word: they scored the old serial). The free gold gate in the checks stays: a change to a prompt of an old surface still fails without a
> paid run, so leave those prompts alone.

Goal: the app gets a little better every day without anyone having to remember to
test it. The walks find problems, issues hold them as a queue, the night shift fixes
as many as it can in parallel, the owner merges in the morning, the next walk checks
the fix.

```
 Berlin   02:17 scripted walk (CI, fake provider)
          03:43 live walk (cloud, real model, production) ─┐
          04:57 explore walk (cloud, fake provider)       ├─► issues + triage → queue:ready
          06:30 night shift (cloud): plan → fix ×15 in waves of 5 → verify → digest
 morning  owner merges (ready-to-merge list first) ──► CI on main ──► Render deploys
 next     live walk checks /health release, re-tests deployed fixes, closes or reopens
```

## The two walks

| | scripted walk | explore walk |
|---|---|---|
| what | `npm run walk`, 7 days × en/de/fr, fixed answers | `npm run explore`, an agent plays as a stranger and writes its own answers |
| judges | does it work: no errors, a way forward, one verdict, no English on French screens | does it make sense: the 22 questions of `docs/ops/walk-rubric.md`, scored 1–5 per day |
| where | GitHub Actions, nightly 02:17 UTC and on demand | a Claude Code routine in a cloud session |
| cost | free (fake provider) | agent time; model calls only in live mode |
| procedure | `.github/workflows/walk.yml` | `.claude/skills/explore-walk/SKILL.md` |

Both judging walks, the cloud explore walk and the app walk on the Mac simulator,
score the same rubric, `docs/ops/walk-rubric.md`, so their numbers compare. Each report
puts the scores beside the previous walk's, which makes every question a trend line:
a fix should move its question up, and a drop flags a regression no assertion catches.

A finding from the explore walk that can be checked mechanically becomes a new
assertion in `e2e/lib/learner-walk.mjs`, so it can never come back unnoticed. That is
how the scripted walk grows.

## The queue

The open `walk-finding` issues are the queue. Every walk ends with **triage**: each
new or changed finding gets exactly one state, one lane and one size, and a comment
that starts with **Done when:** and names the check a fix must pass.

| label | meaning |
|---|---|
| `queue:ready` | reproduced, has a done-when, small enough for one night |
| `queue:working` | claimed by a night-shift agent (never two on one issue) |
| `queue:pr` | a PR that fixes it is open, or merged and waiting for the live check |
| `queue:owner` | needs the owner: a product decision, a device check, or another thread owns it |
| `lane:code` / `lane:story` | how it is fixed and proven (below) |
| `size:S` / `size:M` | one focused change / several files or one subsystem; larger work is split or goes to `queue:owner` |

**Learner reports** (beta): a learner's «Something here looks wrong» tap under a verdict
is stored as a `looks_wrong` feedback report. `scripts/loop/learner_reports.py --file`
(owner account in `ATELIER_ADMIN_EMAIL`/`ATELIER_ADMIN_PASSWORD`, API in `ATELIER_API_URL`)
files one `walk-finding` + `source:learner` + `queue:owner` issue per new report. The issue
names the report and its shape only; the exact text stays on /pilot-ops («What looked
wrong?») because this repository is public. The owner reads it there and triages the issue
into the queue like any other finding.

`scripts/loop/loop_queue.py` does the label moves (`claim`, `release`, `mark-pr`),
lists the queue in fix order (`ready`: severity, then size, then age), creates the
labels (`ensure-labels`) and writes the digest (`digest`).

Lanes:

- **code** (UI, drills, API, copy): the PR adds the test or walk assertion that fails
  without the fix. Small ones outside the owner-only paths get `loop:merge-ready`.
- **story** (prompts, guards, authored lines): the PR adds a deterministic guard or the
  smallest prompt change, plus a test that feeds the walk's **exact** text and asserts
  it is caught. Always a draft with `needs-owner-review`. No paid model calls in tests.
  `scripts/prompt_regression.py` replays 10 golden story cases (`tests/prompt_regression/`)
  through the real planner, writer and reply checks with recorded answers: a changed
  prompt shows as a snapshot diff the PR must explain. A change to a gold surface's prompts
  or models must pass the gold gate before it merges, and a story fix counts as proven only
  when its gate verdict is «rose» (see «Gold transcripts» below).

## The nightly routines

1. **Live walk** (cloud, 03:43, `docs/ops/live-walk.md`): plays «Le jour» and nothing else, one real
   day on production, scores it, files findings by lane and re-tests fixes of Le jour that are live. It
   leaves the queue below, and the issues about the older surfaces, alone.
2. **Explore walk** (cloud, 04:57, `explore-walk` skill): fake provider, two personas,
   report in `docs/ops/walks/<date>.md`, files findings, re-tests merged code-lane
   fixes, triages. It no longer fixes anything itself.
3. **Night shift** (cloud, 06:30, `night-shift` skill and `.claude/workflows/night-shift.js`):
   - plans clusters from `queue:ready` so no two agents touch the same file;
   - takes up to 3 `root-cause` issues first, each with its ready children;
   - fixes up to 15 clusters (at most 3 story) in waves of 5, each agent in its own
     worktree and branch `claude/night-<date>-<issue>`;
   - writes the test first and shows it failing on the unfixed code; before opening the PR
     the fixer runs `scripts/loop/red_green.py`, which puts every non-test change back
     to main and requires the PR's tests to fail there and pass with the fix;
   - has a second agent review every PR against the done-when and run `red_green.py`
     again; only a passing review with a proven red/green adds `loop:merge-ready`. A PR
     that fails is closed with `loop:failed-verify` (`loop_queue.py pr-reject`), and its
     issues go back to `queue:ready` with the reviewer's notes, so the next night starts
     from them; after two failed attempts an issue goes to `queue:owner`;
   - posts the digest: queue counts, tonight's PRs, the ones ready to merge, anything
     left `queue:working`, and what waits for the owner.
   With 30 or more night-shift PRs open it opens nothing new.
   Cloud sessions block GitHub GraphQL, so the loop never calls `gh issue` or `gh pr`:
   `loop_queue.py` talks REST through `gh api` and also covers reading an issue,
   commenting, opening a PR, its diff and the verifier's verdict.
   Every cloud session runs `scripts/loop/session_start.sh` on start (the SessionStart
   hook in `.claude/settings.json`): `setup_env.sh` builds the Python 3.11 venv and
   node_modules (a worktree links the main checkout's), and the local Postgres starts on
   :5432 like CI's. No fixer or verifier has to remember it.

The loop never pushes to main. By default it does not merge either: the owner merges;
for the small code fixes, `python scripts/loop/loop_queue.py merge-ready` lists the PRs whose
every check is green, that are under 1200 lines and touch no owner-only path (migrations,
data model, deploy, dependencies, CI, the loop's own rules; since 4 Nov the story engine and
`app/core` are no longer owner-only), and `--merge` merges exactly
those with the owner's login, so CI runs on main and Render deploys. It merges nothing
while the newest CI run on main is red.

**Auto-merge (owner switch).** With `autoMerge: true` in the night shift's args, the
digest step runs `merge-ready --merge --max 4 --wait-minutes 40` itself: only code-lane
PRs that the verifier proved red/green and labelled, all checks green, under 1200 lines,
outside the owner-only paths, one at a time, each only after CI passed on main's current
head, so a red main always names one PR. Since 4 Nov (Vincent) story-lane and size M PRs
merge the same way once verified; until the night-shift workflow opens them as ready PRs
with the label, they still wait. The routine now runs this step in its main session. The next
live walk re-tests each merged fix once it is deployed.
The cloud sessions' permission check refused that step as a merge without review on 30 and
31 Oct, so the owner allowed exactly this one command in `.claude/settings.json`
(`python scripts/loop/loop_queue.py merge-ready`, 31 Oct). The script's own checks above still
decide what merges, and `.claude/` and `scripts/loop/` stay owner-only paths, so no night-shift
PR can widen the rule.

**Trend.** `python scripts/loop/rubric_trend.py --write` turns every walk report's score
table into `docs/ops/walks/TREND.md`: each rubric question, night by night, fake-provider
and live walks apart. The explore walk regenerates it with each report.

**The routines' own PRs (4 Nov).** The live walk, the explore walk and the Quartier forge
merge their own report or forge PR with `merge-ready --merge --pr N --wait-minutes 30`. It
waits for that PR's checks, needs all of them green and main green, and refuses a PR that
changes anything outside its branch family's paths (`ROUTINE_BRANCHES` in `loop_queue.py`):
`claude/live-walk-*` only `docs/ops/live-walks/` and `TREND.md`, `claude/walk-report-*` only
`docs/ops/walks/`, `claude/forge-*` only the Quartier's data, kit and screen. The merge runs in
the routine's main session, where the owner's permission is written in the prompt; merges from
inside a workflow's agents were refused as "Merge Without Review" on 2, 3 and 4 Nov.

**Merged is not live.** Render deploys only after main's checks pass, so the live
walk compares `GET /health` → `release` (the deployed commit) with the merge commit
before it re-tests a fix.

## Gold transcripts (the story score)

The walks say whether a day felt right; they cannot say whether a story fix helped,
because each walk plays different text. The gold transcripts can: 20 to 30 fixed learner
inputs per surface (scene answer, La Forge free text, Courrier reply, correction), taken
from the live-walk reports, run every night against the production prompts and models
(`render.yaml`'s values for `atelier-api`) and scored 0–100 by a judge model on fixed
written criteria (`tests/gold_transcripts/criteria.py`).

- **When:** the «Nightly gold transcripts» cloud routine, every night at 05:40 Berlin, before
  the night shift (weekly from 31 Oct; nightly since 14 Nov, when the owner chose «the core
  day plus 25 real learners»): `python scripts/gold_transcripts.py run --max-usd 1.5 --post`.
  Never in PR CI (the script refuses there); the offline tests in
  `tests/test_gold_transcripts.py` and `tests/test_gold_gate.py` run in CI.
- **Cost:** every call goes through a meter that refuses the call that could pass the cap
  (US$1.50 a run, at most US$2); a full run costs about US$0.60, about US$18 a month nightly.
- **The gate** (since 14 Nov): no change to what a model is asked, or to which model answers,
  on a gold surface merges unless that surface's gold score holds. `gold_transcripts.py check`
  runs in PR CI (backend shard 1, free): it renders every call the four weekly surfaces make
  on the gold inputs with production settings, hashes them per surface and compares with
  `tests/gold_transcripts/gate.json`. A changed surface fails CI until whoever made the change
  runs `gold_transcripts.py gate --max-usd 1.5` (paid): main and the branch are run on the
  same night, on the branch's inputs and criteria, and paired item by item. A surface that
  falls by more than the tolerance stays blocked; one that holds or rises gets its new
  fingerprint in `gate.json`, and committing it turns CI green. A fix that claims to improve
  a surface counts only when its verdict is «rose». Details: `tests/gold_transcripts/README.md`.
- **Where:** its own comment on the digest issue (#121): per surface the score, the change
  since the last run, the last seven runs, and the weakest criterion; the items that
  lost points under a fold. The hidden `gold-scores` line in each comment is the history.
- **Proof:** a story-lane fix is proven when its gate verdict is «rose», and its surface's
  score holds on the nightly runs after it is deployed. A drop with no story change is a regression to look at; changing a
  criterion restarts the trend.
- **Judge:** `claude-sonnet-5-5`, paid from the owner's Claude API credits (calibrated on
  31 Oct with `rejudge`); a judge change restarts the trend.
- **Comparing models:** `--label NAME --set KEY=VALUE` runs the same inputs with other
  settings outside the production trend; `--surface page` scores the night writer's page
  (not in the weekly run; `tests/gold_transcripts/README.md`).
- **A day of acts** (Phase 2 «Folge in Akten»): on Sundays its own routine runs
  `python scripts/gold_transcripts.py run --surface day --max-usd 2 --post`, one day of the
  set a week: the page and each later act an Intensif learner plays, written as the night
  writes them and judged act by act by `gpt-6.1-sol` (a later act's «new» against the day's
  first act). Its own comment and criteria version; it shows each week whether acts 2 and
  3 hold up against act 1, and what an act costs the night writer.

## Live mode (owner decision)

Fake-provider walks cannot judge whether the story answers the learner: replies are
matched by keywords and the authored fallback wins. Two ways to judge it live:

- **Local stack with a model key:** add `OPENAI_API_KEY` as a secret in the cloud
  environment the routine runs in, and give `e2e/explore.mjs` a `--live` switch that
  starts the API without the fake provider (not built yet: the harness refuses live
  mode today). Cost: one season day is a handful of small classifier and
  correction calls per persona.
- **Production:** add `atelier-api-3njh.onrender.com` to the environment's allowed
  domains and allow a walk test address in `REGISTRATION_ALLOWED_EMAILS`. Tests what
  learners really get, but writes test learners into the production database.
