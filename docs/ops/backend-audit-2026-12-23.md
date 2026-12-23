# Backend audit, 23 December 2026

How big the backend is, what Le jour needs of it, what each old surface costs, and in which order it can go.
A snapshot of 494 Python modules (277,378 lines) from the day before week 2 was merged; line numbers are the snapshot's. Measure again
before you rely on a number. Benchmarks ran on a local Postgres 16 with 4 cores; production is slower.

[M] = measured. [S] = static analysis by script. [R] = concluded from reading the code.

## The short version

- Le jour, Romy's news, accounts and infrastructure need at most about 85k of the 277k lines. About 10k are dead, 8.4k more serve
  only routes no screen calls, the old serial with the daily journey is about 62k. Every old surface except La Forge: about 109k.
- Removing code makes changes and tests faster and stops background work. It does **not** fix memory: all app code is about
  69 MB of an idle 350 MB, the French spaCy model alone 117 MB.
- **Before the serial goes, Le jour has to count towards the level** (section 4).

### In which order

1. Dead code, `anki_sync`, routes nobody calls (check operator routes and older phone builds first).
2. Sessions, audio sessions, library. 3. Radio, Correcteur, Carte.
4. Cut the couplings between Le jour and the old modules (listed in section 1).
5. Le jour counts towards the level.
6. The serial off by its switch for two quiet weeks, then its code removed.
7. Missions, journal, rehearsal, appels, as the owner decides.
8. Tables last, after a backup that was restored once.

The owner decides before each surface goes, and what happens to what learners made there.

## 1. Reachability [S]

Method: AST symbol graph (function/class level) from route handlers, Celery tasks, app start and boot scripts; the front end's calls extracted with the TypeScript compiler (const-prefixed URLs resolved, generated types excluded). Generic attribute names (close, get, ...) are not followed, so a few "unreached" symbols are in truth reached; string/registry lookups were handled by hand for `daily_journey_adapters` and `revue.rubriques.loop`.

| Group | Lines |
|---|---|
| All | 277.4k |
| Reached by something live (called route, scheduled task, boot) | 251.2k |
| Needed by Le jour + Romy's news + account/infrastructure | 84.6k |
| Le jour alone, static upper bound | 36.8k |
| Le jour alone, functions really executed by tests/test_jour.py (57 tests) [M] | 17.0k lines in 133 modules that total 115k lines |
| Reached only by routes the front end never calls | 8.4k |
| Reached by nothing | 17.9k raw; about 10k after removing `__all__` lists and known false positives |

Exclusive lines per surface (unreachable if only that surface goes) / routes:
daily_journey 55.7k/18; feuilleton (serial, story engine, graphic novel, episode audio) 5.6k/20; jour news 10.3k/11; sessions+audio-session 9.9k/16; La Forge + atelier 6.7k/22; vocabulary 4.2k/16; revue rest 3.3k/13; progress/achievements/dossier/gold 3.3k/15; library (stories) 3.1k/14; missions+intake+npcs 2.9k/12; ops 1.9k/6; rehearsal 1.8k/7; correcteur 1.5k/3; journal 1.1k/5; appels 0.9k/5; grammar map 0.9k/6; carte 0.9k/3; radio 0.55k/4; placement 0.5k/6; gold report 0.45k; verdict tasks 0.2k.

Joint removal (savings overlap, so they are not the sum of the lines above):
- daily_journey + feuilleton: 62.1k
- + radio, carte, correcteur, appels: 67.0k
- sessions_audio + library: 13.1k
- missions + journal + rehearsal + appels (alone, serial still there): 6.8k
- daily_journey + feuilleton + sessions_audio + library: 75.2k
- + radio, correcteur, carte, rehearsal, appels, revue rest: 99.4k
- + missions, journal: 109.1k
- + forge (its screens; the picker/item bank stay): 130.9k
- + verdict tasks: 146.0k

What Le jour really uses from old modules (executed lines [M] / file lines):
item_bank 1776/4408 (+ item_bank_de 343); atelier_assets 923/1093 (blueprint seeding, via the catalogue); progress 819/1850; answer_acceptance 685/2268; cefr_progress 664/925; unified_srs 608/1270; level_plan 586/707; grammar_catalog 526/789; level_forecast 443/703; core.forge 410/1130; gold_ledger 379/1565; forge_picker 330/875; atelier 314/9455; grammar_feedback 296/624; concept_life 291/784; item_semantics 271; level_coverage 247; enhanced_srs 245; intake_throttle 194; lexical_coverage 175/1222; cast_registry 125; forge 116/2457; vocabulary_pace 113; journey_learning 98/4839; daily_session 91; word_review 93; kept_words 70; season.turns 33.
Couplings to break before the serial goes: `cast_registry`/`address.known_register -> season.format.load_season`; `vocabulary_pace.todays_journey/journey_reservation -> DailyJourney`; `level_plan.practice_time -> journey_events.active_windows`; `forge_picker._review_queue -> UnifiedSRSService -> fault_quality -> correction_contract`; `season.turns.reply_is_not_french`; `journey_learning.lock_learning_credit / record_drill_credit / journey_credited_today / measured_avoidance_rate`; `endpoints/atelier.py get_atelier_user` (jour.py imports the whole endpoint for it); jour news uses `/daily-journeys/line-audio/{clip}`.

Routes never called by the current front end (68): analytics errors/statistics/vocabulary/pilot-gold; anki import x2, statistics, due-cards, rehydrate; forge/state, forge/sessions/{id}; audio-session/scenarios; 12 grammar routes (concepts, due, review, streak, graph, achievements...); 12 progress routes (cefr/recompute, cefr/checkpoint, queue, unified-queue, anki, review, bump, insights...); 7 stories routes; sessions/quick-start, live-stories; npcs x3; story-engine season-frontier, world-orders; revue/admin x2; serial threads create/advance, onboarding/seen; users list and {id}; achievements/check; errata review; workshop/compose; missions submit; journal/entries; notifications/test; intake/{id}; vocabulary/band-check. Of these, revue/admin, pilot-gold, season-frontier/world-orders and anki import look like operator/curl routes. Installed iPhone builds carry older bundles. 37 of ~223 methods in web-frontend/services/api.ts are unused.

Modules with no importer in app/ (scripts or tests only, or dead): analytics_service 62, coulisses 527, story_seeder 326 (script), season/story_judge 1082 (script), season/admin 132, season/fidelity 168, season/transcript 145, core/prompts/grammar_prompts 268, core/srs/schedule 220, core/srs/sm2 218, core/srs/rhythm_horizon 358, utils/exceptions 102, vocab_metrics 181 (script). tasks/anki_sync 161 runs from the beat.

## 2. Cost while nobody plays

Memory/time [M]: third-party libs 74 MB; `import app.main` 205 MB / 3.4 s; second app build +11 MB / 0.7 s; spaCy import 44 MB + French pipeline 73 MB with the Docker compact lemma tables (252 MB with plain tables); idle about 350 MB. Traced memory of all app.* modules about 69 MB. Worker with all tasks 134 MB. `openapi()` +9 MB, 3.6 s on first call. A FastAPI with only the jour router still loads 354 app modules (195 MB), because jour.py imports the atelier endpoint and the deps.

Beat [R]: password mail 30 s, heartbeat 60 s, verdict sweep 300 s, memo sweep 900 s, seven tasks every 15 min, daily snapshot/anki sync/word-bank audit/prefetch x2/retire/revue intake/gold report = about 5,400 messages a day. Paid when nobody plays: only the revue intake (daily; leads + desks) and, for seven days after a learner's last `journey_*` event, the scene prefetch and acts. `GET /daily-journeys/today` writes no `journey_*` event [M], so a learner who only plays Le jour drops out after 7 days.
anki_sync.py:13 posts to http://localhost:8765 for every user, every day, in production: cannot work.

Database [M]: 86 tables, 360 indexes, 93 migrations. 54 non-unique indexes are a prefix duplicate of another. 10 foreign keys without an index (word_interactions.message_id/session_id, user_errors.message_id/session_id, user_grammar_progress.concept_id, chapters.default_next_chapter_id, daily_journeys.learning_session_id, atelier_served_items.atelier_session_id, user_can_do_stamps.journey_id, verdict_records.supersedes_id): they slow deletes.
Tables that lose their last reader [S]: sessions+library: npc_relationships, story_progress, user_scenario_states. Serial: daily_journey_mutations, episode_audio_clips, story_pool_pages, verdict_appeals. All old surfaces: + learner_artefacts, rehearsals, revue_corrections, revue_relectures. anki_import_records is only read by unused routes. Few tables fall because level, export and unified SRS read the rest.

Tests [S + recorded CI durations in tests/ci_durations.json]: 688 files, 202k lines, 3,144 s serial.
| If removed | files that touch it (delete or edit) | files mostly about it (delete) |
|---|---|---|
| serial + journey | 237 files, 100.0k lines, 1,543 s | 51 files, 17.3k lines, 196 s |
| sessions + library | 34, 15.3k, 93 s | 14, 2.7k, 11 s |
| radio, correcteur, carte | 17, 8.0k, 35 s | 2, 0.1k |
| missions, journal, rehearsal, appels | 44, 19.5k, 377 s | 9, 3.8k, 4 s |
| all old except forge | 329, 129.9k, 1,921 s | 108, 35.1k, 291 s |
"Touch" = imports a symbol that would disappear, or names one of its URLs. The true saving is between the two columns.
Implementation-coupled tests: 1,752 uses of private names (`_x`), 97 files import or monkeypatch private app symbols, 169 files read source/doc files as text (many are legitimate JSON fixtures), 5 use inspect.getsource. The shape is a consequence of 816-line functions.

## 3. Request cost [M]
Synthetic learner; warm second call. Queries / ms.
| Request | 1,500 words | 6,000 words |
|---|---|---|
| POST /jour/practice (new round) | 49 / 752 | 57 / 1,007 |
| POST answers (one full round) | 189 / 198 | 189 / 127 |
| POST /jour/finish | 75 / 784 | 93 / 1,965 (cold 1,356) |
| GET /jour/standing | 70 / 319 | 88 / 1,621 (cold 1,183) |
| GET /jour/house | 5 / 12 | 5 / 8 |
| GET /atelier/today | 321 / 679 (first ever 797 / 2,369) | 330 / 1,230 |
| GET /daily-journeys/today | 223 / 443 | 241 / 1,693 |
| GET /missions/today | 18 / 39 (cold 60 / 369) | 18 / 38 (cold 69 / 784) |
| GET /progress/level | 66 / 599 | 75 / 896 |
| GET /grammar/notebook | 113 / 366, 502 KB | not run |
| GET /revue/week | 16 / 30 | not run |
| GET /users/me/export | 68 / 262, 1.3 MB | 77 / 403, 2.1 MB |
Timings varied by up to 2x between runs. 8 threads on /jour/standing (1,500 words), one process: 1.5 req/s, 496 ms CPU each. /users/me: 87 req/s.

Causes:
- atelier_assets.py:212 -> :149: one query per grammar concept (206 a call), from `scheduler.ensure_catalog()` in endpoints/atelier.py:1475. The catalogue is checked on every read of Home. Also grammar.py:597 and :703.
- grammar.py:671: `approved_blueprint_payload` per concept (100 queries).
- standing.py:64 and level_coverage.py:317 both load every vocabulary row as ORM objects; 5 queries read user_vocabulary_progress per call. Profile (6,000 words): half in `_words`, half in `lemma_states`.
- verdict_cutover.py:63 and verdict_ledger.py:471: the same constant row read 3x + 3x per level computation, each inside its own savepoint.
- /daily-journeys/today computes the whole level twice.
- practice.py:156 loads the last 60 full `quote_payload`s on each open; index is (user_id, status), order is started_at.

Connection held during a model call [M, provider replaced by a spy that reads pool.checkedout()]:
held: /jour voice (episode_audio.py:148 via talk.py:333; no explicit timeout; called twice on failure), /audio/speak (audio.py:202), /intake/text (45 s timeout), POST /missions (missions.py:3616), /missions/{id}/turns (missions.py:7530, 2 s timeout), POST /revue/sessions (encounter.py:1263).
not held: /jour talk (commits first). /jour listen also commits first [R]. The revue turn additionally holds the row lock (revue.py:184) [R].
Not exercised: atelier/forge grading, journal, rehearsal, journey attempts, graphic novel, library.

pilot_events: no index on occurred_at alone; every paid call reads the day's spend from it: 2M rows 80-184 ms [M]. No retention job.

Push pass [M, 1,000 learners in one zone at the reminder time, sending stubbed]: 10,001 queries, 5.3 s. Outside the window 1 query, but it loads every user with a push device.

## 4. Level and Le jour [R, plus rows checked in the test database]
- `_computed_level` (cefr_progress.py:510) = one above the highest closed band, or a release/placement floor.
- A band is closed by `record_checkpoint_result`; its only in-app caller is `can_do.settle_respond` (can_do.py:385), called by daily_journey.py:6236 for an epreuve scene of the generated serial. The route POST /progress/cefr/checkpoint is not called by any screen.
- So a learner who only plays Le jour can never pass a band, whatever they know; only a placement test moves them. `verified` stays false (seen in the test response).
- Le jour writes no AtelierAttempt (0 rows after two finished rounds [M]) and closes its session as `jour_done`; `practice_time` (level_plan.py:171) and `_active_days` (cefr_progress.py:422) look for `completed`, AtelierAttempt, missions, scenes, finished journeys. Rule practice therefore counts neither as an active day nor as practice time; the forecast never leaves "plan". Word reviews do count as time.
- `confirmed_prior` needs 40 attempts: never reached.

## 6. Duplicates [R]
- Level: cefr_progress, level_plan, level_coverage, level_checkpoint, level_forecast form one engine (keep). Beside it: goal_estimate, learner_model, `missions.py:1054`, `episode_audio._learner_band`, `line_audio._learner_band`, `journey_content` band, `proficiency_level` fallbacks.
- Scheduling: core/srs/{memory,sm2,schedule,rhythm_horizon,simulation} (1,951 lines), srs.py, enhanced_srs.py (Anki SM-2 + FSRS), vocab_fsrs.py, unified_srs.py. Le jour executes memory, vocab_fsrs, enhanced_srs, unified_srs.
- Progress: progress.py, analytics.py, analytics_service.py (dead), insights_service.py (unused route).
- Rewards: gold_ledger, atelier_rewards, achievement, achievement_recap, seals.
- Sessions: AtelierSession, LearningSession, DailyJourney, RevueSession, audio session.

Size: living_story 13,021; atelier 9,455; missions 8,729; journey_planner 7,467; daily_journey 7,188; graphic_novel 7,164; correction_contract 5,025; journey_learning 4,839; item_bank 4,408; revue/encounter 4,381; journey_conversation 4,368. 76 functions over 150 lines; longest `_plan_practice_day` 816, `_plan_journey_once` 766, `_serial_story_script` 611. Five of the six largest files belong to old surfaces (atelier.py is the exception, in part).

## 7. Not checked
Production data, logs and dashboard settings; real model latency and price; CI minutes beyond the recorded durations; the front end's own dead code; request paths listed as not exercised above.

