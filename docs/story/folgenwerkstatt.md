# The workshop: how a week of episodes is made

A week is five episodes, in A2 and B1. This is the way from the season plan to the phone. The owner decides twice, before the writing and
before the recording, because those are the two places where a no is cheap.

| Step | Who | Done when |
| --- | --- | --- |
| 1. **Brief** | the writer | one page in German, below. **The owner says yes** |
| 2. **Draw** | an illustrator, beside the writing | new people, places and objects stand on the stage; the owner has seen each new person once |
| 3. **Write** | one writer, all five episodes, A2 and then B1 | `jour.test.js`, `figures.test.js` and the walk pass; the episodes stand in `ATTENTE` |
| 4. **Read** | four readers at once, each alone | every point is settled or answered |
| 5. **Silent version** | the writer | it is on the owner's iPhone without voices. **The owner has played it** |
| 6. **Record** | the script, at most three requests at a time | every line is transcribed again and compared with its text; the bad ones are redone |
| 7. **Out** | the weekly train | `le-jour.md`, «Written, and not recorded yet» |

**One writer.** Five episodes by five agents have five tones, and the joke of Monday is not remembered on Thursday. What is shared out is the
reading: somebody who wrote a line cannot hear any more whether it is good.

## The brief

One page. Per episode: what happens, in two sentences; what the learner decides; **what moves**; the bet, if there is one; the rule for A2 and B1, and **what the wrong form makes happen in the story**; the last line.
It is kept in `docs/story/briefe/`. Then: who is new, what has to be drawn, what comes back from earlier weeks, who is angry with whom, and at most two open questions with a recommendation.

## The four readers

They are agents in `.claude/agents/` and get the episodes, not the writer's reasons. They do not see each other's notes.

| Reader | Asks |
| --- | --- |
| `leser-sprache` | Would somebody in Paris say this? Is it A2, is it B1? Are the German and the English right and natural? |
| `leser-figuren` | Who speaks, with the names covered? Does anything contradict the figure book or an earlier episode? |
| `leser-lehrkraft` | Is the rule needed or only mentioned? Can an exercise be solved by trying? Is a right answer refused? |
| `leser-lernende` | Plays both versions as a learner: where was it dull, where was I lost, where did I laugh, would I come back tomorrow? |

The writer answers every point: changed, or why not. Two readers who contradict each other are a question for the owner, not a compromise.

## Every episode moves

The owner, 31 December 2026: the episodes were too static, all built from the same blocks.

- **At least one moment in every episode moves, and French steers it.** Somebody is led through a street, the bus really drives and one has to act on what
  passes, people walk because of what the learner said. What could be solved without the French is decoration and does not count.
- **Not the same kind two days running,** and nothing counts down. With reduced motion the moment is still there and just as solvable.
- **Two or three bets in a week of five, not one every day.** A bet stands where the evening's French really answers it; the other days have
  something else to look forward to. The episodes that are out keep theirs.
- **The next ones are more alive than the first three** (the owner, 31 December 2026): somebody in the background has a small life of their own, the place answers a tap and a sentence, and it has its sounds; quietly, and never in the way of the French. What that means and what it must not do: «Mehr Leben» in `docs/story/bewegte-momente.md`.
- **The list is never finished.** A better idea replaces a block from here. Whoever writes a week brings at least one idea nobody has seen in the app yet.

## What always holds

- Two recorded weeks lie ready ahead of the fastest learner. Fewer: this comes before everything else.
- Nothing is recorded before the owner has played the silent version. Before recording: count the characters and compare them with what the account has left.
- A changed line after the recording costs a new recording. Collect such wishes in `next_recording` and do them together.
- Nobody reads their own French alone: a person who grew up with French should read a week before the app opens to everybody.
