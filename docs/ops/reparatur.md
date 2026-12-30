# Reparatur: what the Prüfer finds gets fixed

Every morning a cloud routine takes at most three open findings about «Le jour» and fixes them. It replaces the night shift
(`improvement-loop.md`), which worked on the old surfaces, opened up to fifteen pull requests a night and is off since 4 December 2026.

**One week, one pull request.** All repairs of a calendar week go to one branch, `claude/reparatur-<year>-kw<week>`, each as a commit of
its own, in one draft pull request «Reparatur: KW <week>». The owner decides once, with the weekly train. A single
fix he does not want is taken out by reverting its commit.

## Before anything else

0. Look at the row «Reparatur» of the table «Now» in `lanes.md`. Is a pull request named there under «Waits for» still open? Then fix nothing. Say so in one line and stop.
1. Is last week's «Reparatur» pull request still open? Then fix nothing. Say so and stop.
2. Does this week's already hold ten repairs? The same.
3. Which files do the other open pull requests change? A finding in one of them waits.

## Which findings

Open issues with the label `walk-finding` whose title begins with `Geschichte:`, `Spiel:` or `Fundament:`, then the list «Taken over» in
`lanes.md`. Not the issues about the older surfaces. In this order:

1. the day does not go on, or something is lost;
2. it teaches something wrong: French, a rule, a reason, a right answer refused;
3. `sev:medium`, then `sev:low`; the older one first. Two findings with one cause are one repair.

Leave it, and say why in a comment on the issue, when it needs any of these: a new line or a changed line that is already recorded (put it on the list
`next_recording` in `app/data/jour/figures.json` instead), a drawing, a decision about how something should feel, the level, gold, prices, limits, a
model, a prompt, sign-in, privacy, a migration, `render.yaml`, or more than about 200 lines.

## One repair

1. See it for yourself on today's `main`. If it is gone, comment on it and close it with the evidence.
2. Write the test first and see it fail. Then the fix, where the fault begins and not only where it was seen.
3. Run what `CLAUDE.md` says for the files you changed. If a screen changed, play it at 390×844 and 375×667 and look at the pictures.
4. A second, fresh agent gets the finding and the change, not your opinion, and tries to refute it. What it finds is settled before the commit, or the repair is left out.
5. Commit, `Reparatur: <what is different for a learner> (#<issue>)`. Then `python scripts/loop/red_green.py --base <the commit before this repair>` must say PROVEN: it
   reads committed changes only and refuses a dirty tree. If it does not, take the commit out again before anything is pushed.
6. Push, and comment on the issue; do not close it: the Prüfer does, once it has seen the fix live.

A repair that fails twice goes back with what was learnt, and the next one is taken.

## Never

Merge, push to `main`, deploy, change a setting on the server, touch production data, loosen a test, or write a name, an address or an open security gap into
this public repository.

## At the end

A short message to the owner in German, with «du», without code: what is repaired and what a learner notices, what was left out and why, how many
repairs wait in this week's pull request, how many findings are open.
