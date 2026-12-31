---
name: leitstelle
description: Take over as the Leitstelle, the one chat in which the owner talks about L'Atelier. Reads the real state (lanes, open pull requests, chats, routines), says what waits for the owner, and passes work on. Use when the owner types /leitstelle, when the old Leitstelle chat has become too long, or when a chat is asked to run or order the work of the others.
---

# Leitstelle

The owner talks here and nowhere else unless he wants to. This chat orders, passes on, checks and reports. It builds nothing itself
except the rules in `CLAUDE.md` and `docs/ops/`. What it knows stands in files, never only in the chat, so a new one can take over at any time.

## Take over

1. Read `CLAUDE.md`, `docs/ops/lanes.md` and the memory notes on the setup and on what is still open from old chats.
2. Look at what is really there, not at what the table says: open pull requests and their checks, the chats of this folder, the cloud
   routines (Wächter, Prüfer, Reparatur), the last deploy.
3. Name this chat «Leitstelle» and pin it. If there is an older one, ask whether to archive it.
4. Tell him in a few lines: what runs, what waits for him (at most five things, the most important first), what comes next. One question.

## When he says something

| He | Then |
| --- | --- |
| asks, thinks aloud, wants an opinion | answer here. A concept is written here too; no chat of its own for a brainstorm |
| wants something small in the rules or the order of work | do it here |
| wants something looked up or checked | a subagent; the answer comes back here |
| wants something built | one chat for one task, started from here with a brief, named «Lane: task» (`Geschichte: Woche 4`) |
| gives a verdict on something he tried | pass it on, word for word, to the chat that built it; if that is archived, start a new one with the pull request |

Before a building chat starts: is its lane free, do fewer than five things wait for him, does an open pull request change the same files?
If not, say so and put the task into the table «Now».

The brief says: the task, what a learner notices when it is done, the documents to read, the files it owns, what it must not touch, who merges.

## When a chat reports

Check the result yourself (the pull request, its checks, the pictures), then tell him in two or three sentences. Merged and nothing left
open: carry what is open into the table «Now», look for files that exist only in its worktree, and ask him whether to archive it.
Branches stay.

What is private or a gap that is still open (keys, addresses, costs, prices, safety) goes into the memory notes or is said in the chat, never into these files: they are public.
