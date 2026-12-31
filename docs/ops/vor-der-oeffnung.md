# Before the app opens

What one learner costs, and what is to be done before L'Atelier goes beyond the invited testers.
Written on 31 December 2026 from the code, the providers' price lists and earlier measurements. Nothing was changed and the
production database was not read. All prices are in US dollars, before tax.

[P] = from the provider's price list, read on 31 December 2026. [C] = counted in the code or the episodes. [M] = measured
earlier. [E] = estimated. Measure again before you rely on an estimate.

Security and privacy findings are not in this file: the repository is public, and by `CLAUDE.md` they go to the owner in the chat.
What is written here about privacy is a technical check, not legal advice.

## The short version

- **One day played costs about 6 cents**, so a learner who plays 22 days a month costs about **$1.40** at the providers.
  The likely range is $0.70 to $2.60.
- With servers and plans, all together: about **$6 a month** per learner with 10 learners, **$2.80** with 100, **$1.90** with 1,000.
- The two biggest items are the live answers in the talks (almost half) and the reading aloud of words and sentences (a third).
- **Opening the app and playing Le jour starts none of the old surfaces.** They cost only when somebody opens them.
- The cheapest saving: keep the sound of a word once it was made, for everybody.

## 1. One day of Le jour

| What | How much a day | Price | Cents a day |
| --- | --- | --- | --- |
| A character answers the learner's own sentence (Claude Sonnet 5.6) | 3.5 answers [E]; 2 to 3 planned turns [C] and a second try now and then | 0.8 cents an answer [M]; the tokens give 0.7 to 1.0 [E] | 2.8 |
| The voice of these answers (ElevenLabs v4 Turbo) | about 250 characters [E] | $0.04 per 1,000 characters [P] | 1.0 |
| Words and sentences read aloud (the same) | about 30 words of 8 characters [C], and 250 characters of sentences [E] | $0.04 per 1,000 characters [P] | 2.0 |
| Listening to what the learner says (OpenAI) | about 50 seconds [E] | $0.003 a minute [P] | 0.3 |
| Romy's news, the learner's own part | 2 to 3 short calls [C] and one spoken reply | small model, $0.10 / $0.50 per million tokens [P] | 0.3 |
| **Together** | | | **about 6** |

A short day without much talking is about 3 cents, a long one at the fast speed about 12 [E].

For everybody together, however many play: Romy's two stories a day and their voices, about $3 a month [E].

What costs nothing per learner: the story, its recorded voices, the pictures, the exercises, the checking of card, tile and choice
answers.

## 2. The old surfaces

- The start page leads to `/jour`, and `/jour` loads only free things [C]. The first paid call comes when the learner plays.
- The preparation of the old daily pages at night is off in `render.yaml` [C]. It was most of the spending before.
- What is left at night: Romy's news (above), and small repairs of shared exercises when some are found broken [C].
- Somebody who opens an old surface directly still causes calls. What such a day costs was not measured. Switching the surfaces off
  ends it, in the order of `backend-audit-2026-12-23.md`.

## 3. A month with 10, 100 and 1,000 learners

Assumed: every learner plays 22 days a month at 6 cents; the reading aloud works as it does today; the server sizes are estimates from the
benchmarks of 23 December, not a load test.

| A month | 10 | 100 | 1,000 |
| --- | --- | --- | --- |
| Answers, listening, news | $10 | $75 | $718 |
| Characters read aloud | 0.18 million | 1.8 million | 17.6 million |
| ElevenLabs | $22 (Creator) | $99 (Pro) | about $704 (Scale $299 and $405 on top) |
| Render: servers, database, workspace | $30 (as today) | about $104 | about $446 |
| **Together** | **about $62** | **about $278** | **about $1,870** |
| **Per learner** | **$6.20** | **$2.80** | **$1.90** |
| The same when words and sentences are made once for everybody | $6.20 | about $2.10 | about $1.50 |

Render at 100: web and worker at 2 GB ($25 each), database with 1 GB ($19), key value ($10), workspace Pro ($25).
Render at 1,000: three web servers and one worker at 4 GB ($85 each), database with 4 GB and 20 GB of storage ($61), key value
with 1 GB ($20), workspace Pro ($25). [P] for the prices, [E] for the sizes.

Not in it: Apple's yearly fee, a domain, e-mail delivery, error reports, tax, recording new episodes, anybody's work, and what Apple keeps
of a price should there be one.

Per learner by days played, at the providers only: 10 days $0.60, 22 days $1.40, 30 days $1.90.

## 4. What the limits mean

- The limits are $1 per learner and day and $5 for the whole service and day (`render.yaml`). At 6 cents a day, about 80 people
  playing on the same day reach the $5. **It has to be raised before the hundredth learner, not after.**
- A rule of thumb: twice what is expected on a full day. That is about $10 at 100 learners and about $90 at 1,000.
- A limit in the app counts what the app knows of. The last word is a monthly limit in the account of each provider.
- ElevenLabs allows only so many lines at the same moment, by plan. What is above that is read by the reserve voice, which sounds
  different and costs about three times as much. The app's own number (`ELEVENLABS_MAX_CONCURRENT`, 3 for each process) goes up
  together with the plan.

**When a provider's credit is used up**, the learner can play on:

| Provider | What the learner notices |
| --- | --- |
| Anthropic | The characters give their written answer instead of one to the learner's own sentence |
| ElevenLabs | The reserve voice reads, then the phone's own |
| OpenAI | No listening: the learner types. Romy has no new stories |

The recorded story and the exercises are not touched by any of it. The owner should hear of it before the learners do (task 3).

## 5. What to do, in this order

Size: S = up to a day, M = two to three days, L = has to be cut into parts.

### Before 100 people

| | Task | Size | Why |
| --- | --- | --- | --- |
| 1 | The privacy and security points from the chat | S to M each | They come before everything below |
| 2 | Make the sound of a word or sentence once and keep it for everybody | M | Saves a quarter of the costs per learner and makes the words quicker. The whole basic vocabulary read once costs about $2 |
| 3 | A message to the owner when a credit runs low, when a provider refuses, or when half of the day's limit is used by noon | S | Otherwise it is noticed only when the characters turn quiet |
| 4 | Monthly limits in the accounts of Anthropic, OpenAI and ElevenLabs | S, the owner | The only limit that holds whatever the app does |
| 5 | Raise the service's daily limit to $10; ElevenLabs Pro when the characters need it | S, the owner's word | Section 4 |
| 6 | The bigger database and server, workspace Pro; restore a backup of the real plan once | S, the owner's word | Today's server has 512 MB. Pro keeps seven days of backups, today three |
| 7 | The start of Le jour quicker on the server, and an index for the event table | M | The slowest request of the start takes half a second of computing; it is the first thing to jam in the evening |

### Before the App Store

What Apple and the law ask for. This is the list of what has to be shown, not a statement of what is missing.

| | Task | Size |
| --- | --- | --- |
| 8 | Final privacy policy and terms, read by somebody who knows the law: who receives what, how long it is kept, how to delete it | M, the owner |
| 9 | The contracts on data processing with every provider, kept in one place | S, the owner |
| 10 | Apple's privacy labels, age rating, trader details for the EU, a demo account that is ready to play, a contact address | S, the owner with an agent |
| 11 | Apple's rules for AI (say who receives the data and ask first), for account deletion and for names other people see, each tried on an iPhone | M |
| 12 | A load test with 100 learners at once on a copy, never on production | M |
| 13 | The old surfaces switched off for everybody new | L, the owner decides each one |
| 14 | If the app is to cost money: Apple's in-app purchase, and a price after 13 | L, the owner |

### Can wait

- **A cheaper model for the answers.** Haiku 5.5 costs a twentieth and would save almost half of what a day costs. The talks are the heart of the
  app, so only after a comparison the owner has read and heard.
- Several web servers and a bigger ElevenLabs plan: when more than about 300 people play.
- A data region in the EU at OpenAI: only on request to their sales, worth it when schools ask.
- Deleting old tables and code: saves work, hardly any money.

**Recommendation:** 1 first, then 2 and 3 together; 4 to 6 are an hour of the owner's time. With these about 100 people can come. 7 and 12
before it is announced anywhere.

## 6. Where the prices come from

Read on 31 December 2026: platform.claude.com/docs/en/about-claude/pricing · developers.openai.com/api/docs/pricing ·
elevenlabs.io/pricing and elevenlabs.io/pricing/api · render.com/pricing. Render's page names its sizes differently from `render.yaml`; they were matched
by memory and processor.

## 7. What was not checked

- The real spending of the last weeks (it lies in the production database) and the settings in the providers' accounts.
- How often learners really talk, and how long they speak: there are too few of them. After two weeks with the first testers the 3.5
  answers and the 22 days can be replaced by real numbers.
- How the server does with many people at once.
- Whether the reserve voice steps in often today.
