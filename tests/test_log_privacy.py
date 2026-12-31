"""What a learner wrote, their name and their address stay out of the log, and the log still says what broke."""
from __future__ import annotations

import ast
import io
import json
import os
import time
import traceback
import uuid
from pathlib import Path
from types import SimpleNamespace

import psycopg2
import pytest
import sqlalchemy as sa
from loguru import logger
from pydantic import BaseModel, ValidationError
from sqlalchemy.orm import Session, declarative_base

from app.core import observability
from app.core.observability import code_of, outline, ruled, scrub_text
from app.db.errors import _without_values, keep_values_out_of_errors
from app.services import letter_voice, living_story, story_split
from app.services.jour import talk
from app.services.season import day_contract
from tests.test_jour import _learner, _open, catalog  # noqa: F401 - fixture

SAID = "J’ai perdu la lettre de Mathilde Quernec"
MAIL = "mathilde.quernec@example.com"
PRIVATE = ("Mathilde", "Quernec", "lettre", "mathilde.quernec")


@pytest.fixture(params=["json", "text"])
def log(request):
    """The app's own sink; ``log()`` is everything it has written."""

    stream = io.StringIO()
    observability.configure_logging(fmt=request.param, stream=stream, level="DEBUG")
    yield stream.getvalue
    observability.configure_logging(fmt="text")


def _silent_about(text: str) -> None:
    assert not [word for word in PRIVATE if word.lower() in text.lower()], text


# -- an answer that was refused --------------------------------------------------


@pytest.mark.parametrize(
    ("answer", "why"),
    [
        (json.dumps({"on": True, "fr": "This is not French, my dear Mathilde", "tr": "x", "better": SAID}), "breaks the scene"),
        (f'{{"fr": "{SAID}', "is not JSON"),
    ],
)
def test_a_refused_answer_is_logged_by_its_kind_and_length(catalog, monkeypatch, log, answer, why) -> None:  # noqa: F811
    user = _learner(catalog)
    _, session = _open(catalog, user)
    monkeypatch.setattr(talk, "_ask", lambda *_a, **_k: SimpleNamespace(content=answer, cost=0.008, model="a-model", provider="p", total_tokens=9))
    assert talk.respond(catalog, user=user, round_id=session.id, key="marchand-2", turn=1, text=SAID, chosen={}) is None
    line = next(row for row in log().splitlines() if "answer refused" in row)
    assert why in line and f"{len(answer)} characters" in line and str(session.id) in line and "marchand-2:1" in line and "a-model" in line
    _silent_about(log())


def test_the_reasons_of_a_guard_keep_their_code_and_their_measure() -> None:
    notes = [f"false_successful_grading: «{SAID}» was not met", f"The task «{SAID}» has 13 words; say it in fewer.", f"{SAID}: no code"]
    told = outline(notes)
    assert told == f"false_successful_grading; 13 words; 3 notes, {sum(map(len, notes))} characters"
    assert outline(None) == outline([]) == "0 notes, 0 characters"
    assert outline("place_name_title") == "place_name_title"
    assert code_of(notes[0], "refused") == "false_successful_grading" and code_of(notes[2], "refused") == "refused"


def test_a_note_of_our_own_is_logged_by_its_rule() -> None:
    note = ruled("task_too_long", f"The task «{SAID}» has 13 words; say it in fewer.")
    assert note == f"The task «{SAID}» has 13 words; say it in fewer.", "the writer reads the whole note"
    assert outline(note) == f"task_too_long; 13 words; 1 note, {len(note)} characters"
    assert outline([note, ruled("schema", SAID, "beats.0 too_short")]).startswith("task_too_long; schema (beats.0 too_short); 13 words; 2 notes")
    assert code_of(note, "refused") == "task_too_long"
    assert json.loads(json.dumps({"previous_rejections": [note]})) == {"previous_rejections": [str(note)]}
    assert outline(living_story.StoryUnavailable("page_text", hint=note).feedback).startswith("page_text: task_too_long; 13 words")


def _plan(**changes) -> story_split.PagePlan:
    base = {
        "location_id": "user_apartment", "cast": ["lila"], "lead_id": "lila", "task": "Tell Lila what happened.",
        "change": {"before": "a", "after": "b"}, "question": "Alors ?", "beats": ["a", "b", "c"],
    }
    return story_split.PagePlan.model_construct(**{**base, **changes})


@pytest.mark.parametrize(
    ("stranger", "named"),
    [("odile", "not_a_speaker_today (odile_ferrand);"), ("mathilde_quernec", "not_a_speaker_today;")],
)
def test_somebody_who_may_not_be_there_is_named_when_we_made_them_up(stranger, named) -> None:
    """The writer's own invention could be the name of somebody the learner knows."""

    world = {"cast": [{"id": "lila"}], "locations": [{"id": "user_apartment"}]}
    issue = story_split.plan_issue(_plan(cast=["lila", stranger]), {"world": world})
    assert stranger in issue and outline(issue).startswith(named)
    _silent_about(outline(issue))


def test_an_answer_that_does_not_fit_names_the_field_and_what_is_wrong_with_it() -> None:
    try:
        story_split.PagePlan.model_validate({"beats": [], "cast": {"Mathilde Quernec": 1}, "change": {"before": SAID * 20, "after": "b"}})
    except ValidationError as exc:
        said = ", ".join(living_story._misfits(story_split.PagePlan, exc.errors()))
    assert "change.before string_too_long" in said and "missing" in said
    _silent_about(said)

    class Taken(BaseModel):
        parts: dict[str, int]

    try:
        Taken.model_validate({"parts": {SAID: "x"}})
    except ValidationError as exc:
        assert living_story._misfits(Taken, exc.errors()) == ["parts.… int_parsing"]


@pytest.mark.parametrize(
    ("issue", "rule"),
    [
        (letter_voice.voice_problems([f"{SAID} : tu viens avec votre sac ?"], register=None, level="B1")[0], "tu_and_vous"),
        (day_contract.page_issue({"lead": "lila"}, lead_id=SAID, location_id="x", speakers={"lila"}, places=set()), "contract_lead"),
        (living_story.tolerant_scene_json({SAID: 1})[1][0], "unknown_keys"),
    ],
)
def test_the_rules_say_which_they_are(issue, rule) -> None:
    assert outline(issue).startswith(f"{rule};")
    _silent_about(outline(issue))


#: Functions whose notes go to the writer and into the log: each says which rule it is.
_RULES = {
    "services/story_split.py": ("plan_issue", "_cast_issue", "page_question_issue", "panel_question_issue", "chapter_text_issue", "act_plan_issue"),
    "services/season/day_contract.py": ("page_issue",),
    "services/living_story.py": ("title_issue", "tolerant_scene_json"),
    "services/letter_voice.py": ("voice_problems", "french_problems"),
    "services/scene_items.py": ("validate_lexicon",),
    "services/missions.py": ("_llm_scenario", "_logistics_problems"),
}


def test_no_rule_forgets_its_name() -> None:
    """A note without one is only a number of characters in the log: nobody can see why a page was refused."""

    app, nameless = Path(observability.__file__).parents[1], []
    for file, names in _RULES.items():
        functions = {node.name: node for node in ast.walk(ast.parse((app / file).read_text())) if isinstance(node, ast.FunctionDef)}
        for name in names:
            for node in ast.walk(functions[name]):
                returned = node.value if isinstance(node, ast.Return) else None
                words = isinstance(returned, ast.JoinedStr | ast.BinOp) or (isinstance(returned, ast.Constant) and isinstance(returned.value, str))
                if isinstance(node, ast.Call) and ast.unparse(node.func) in {"notes.append", "problems.append", "dropped.append"}:
                    words = not (isinstance(node.args[0], ast.Call) and ast.unparse(node.args[0].func) == "ruled")
                if words:
                    nameless.append(f"{file}:{node.lineno} {name}")
    assert nameless == []


#: Where a rule's name or what it is about is not written out in the call, read one by one: each comes from a closed set of ours.
_FROM_A_SET_OF_OURS = {
    ("services/letter_voice.py", "'tense_above_level', *tenses"): "the names of the tenses we look for",
    ("services/living_story.py", "f'{self}: {self.hint.rule}'"): "the code of the refusal and the rule of its hint",
    ("services/living_story.py", "value.rule"): "the rule of the note that is cut",
    ("services/living_story.py", "'schema', *_misfits(schema, errors[:4])"): "our field names and pydantic's codes",
    ("services/missions.py", "str(verdict.reason)"): "lexical_coverage.REJECT_…",
    ("services/missions.py", "finding.code"): "the codes of lane_guards.scene_findings",
    ("services/story_split.py", "'not_a_speaker_today', *known"): "ids of the cast registry",
    ("services/story_split.py", "*repeat"): "act_repeat: its reason is written out there",
}


def test_what_a_rule_says_about_itself_is_ours() -> None:
    """It is printed as it stands, so nothing the writer or a learner wrote may be in it."""

    app, found = Path(observability.__file__).parents[1], set()
    for path in sorted(app.rglob("*.py")):
        for node in ast.walk(ast.parse(path.read_text())):
            if isinstance(node, ast.Call) and ast.unparse(node.func).split(".")[-1] == "ruled":
                shown = [arg for index, arg in enumerate(node.args) if index != 1]
                if not node.keywords and len(shown) == 1 and isinstance(shown[0], ast.Constant):
                    continue
                found.add((path.relative_to(app).as_posix(), ", ".join(map(ast.unparse, [*shown, *node.keywords]))))
    assert found == set(_FROM_A_SET_OF_OURS)


def test_a_refused_attempt_is_logged_by_its_rule_also_when_the_note_is_cut(caplog) -> None:
    note = ruled("task_too_long", f"«{SAID}» " * 40)
    with caplog.at_level("INFO", logger="app.services.living_story"):
        living_story._refused("page_plan", living_story.StoryUnavailable("page_plan", hint=note), attempt=0)
    assert "task_too_long; 1 note, 600 characters" in caplog.text
    assert living_story._clip(note, 160).rule == "task_too_long"
    _silent_about(caplog.text)


def test_a_lead_the_writer_made_up_is_not_named(log) -> None:
    for cast in (["mathilde_quernec"], ["odile"]):
        story_split.PagePlan._lead_from_cast({"cast": cast})
    assert "lead read as nobody we know" in log() and "lead read as odile_ferrand" in log()
    _silent_about(log())


def test_the_words_of_the_turn_critic_stay_out_of_the_reason(monkeypatch, log) -> None:
    """A reason travels: into the log, a stored event, the text of an exception. The hint keeps the words for the retry."""

    from pydantic import create_model

    from app.services import living_story as engine

    schema = create_model(next(iter(engine.CRITIC_STAGES)))
    note = f"reply_ignores_learner: the learner wrote «{SAID}»"
    refusal = engine.Review(accepted=False, issues=[note])
    monkeypatch.setattr(engine, "CRITIC_ENABLED", True)
    monkeypatch.setattr(engine, "_json_call", lambda _s, _p, asked, *_a, **_k: (refusal if asked is engine.Review else schema(), None))
    with pytest.raises(engine.StoryUnavailable) as caught:
        engine._approved("system", {}, schema, lambda _proposal: None, db=None, user=SimpleNamespace(id=uuid.uuid4()))
    assert str(caught.value) == "reply_ignores_learner" and note in caught.value.hint
    assert "reply_ignores_learner" in log()
    _silent_about(log())


def test_the_critic_of_an_ending_gives_its_code_too(monkeypatch, log) -> None:
    from app.services import living_story as engine
    from app.services import story_lanes as lanes
    from tests.test_scene_facts_467 import HISTORY, REPLY_4, _payload, _run_lane

    note = f"reply_ignores_learner: the learner wrote «{SAID}»"
    story = lanes.StoryTurn(resolution_fr="Les pâtes sont prêtes.", summary_native="The pasta is ready.")
    monkeypatch.setattr(engine, "CRITIC_ENABLED", True)
    monkeypatch.setattr(
        engine, "_json_call",
        lambda _s, _p, asked, *_a, **_k: (lanes.TurnReview(accepted=False, issues=[note]) if asked is lanes.TurnReview else story, None),
    )
    result = _run_lane(_payload(REPLY_4, HISTORY))
    assert result.turn is None and result.reason == "reply_ignores_learner" and note in result.hint
    _silent_about(log())


# -- a database error -------------------------------------------------------------


@pytest.mark.parametrize(
    ("raised", "expected"),
    [
        (psycopg2.IntegrityError(f'duplicate key value violates unique constraint "ix_users_email"\nDETAIL:  Key (email)=({MAIL}) already exists.\n'), 'duplicate key value violates unique constraint "ix_users_email"'),
        (psycopg2.IntegrityError(f'null value in column "x" of relation "jour_states" violates not-null constraint\nDETAIL:  Failing row contains (1, {SAID}\n: "zwei", null).\n'), 'null value in column "x" of relation "jour_states" violates not-null constraint'),
        (psycopg2.DataError(f'invalid input syntax for type uuid: "{SAID}\nund noch eine"\nLINE 1: SELECT \'{SAID}\'\n'), 'invalid input syntax for type uuid: "…"'),
        (psycopg2.DataError(f'value "{SAID}" is out of range for type integer'), 'value "…" is out of range for type integer'),
        (psycopg2.DataError(f'time zone "{SAID}" not recognized'), 'time zone "…" not recognized'),
        (psycopg2.DataError(f'invalid value "{SAID}" for "YYYY"\nDETAIL:  Value must be an integer.\n'), 'invalid value "…"'),
        (psycopg2.DataError(f'invalid input syntax for type integer: "constraint "{SAID}" x"'), 'invalid input syntax for type integer: "…"'),
        (psycopg2.IntegrityError('insert or update on table "a" violates foreign key constraint "a_b_fkey"\nDETAIL:  Key (b)=(1)'), 'insert or update on table "a" violates foreign key constraint "a_b_fkey"'),
        (psycopg2.OperationalError('connection to server on socket "/tmp/x" failed: FATAL:  database "y" does not exist'), 'connection to server on socket "/tmp/x" failed: FATAL:  database "y" does not exist'),
        (psycopg2.OperationalError("server closed the connection unexpectedly\n\tThis probably means the server terminated"), "server closed the connection unexpectedly"),
        (LookupError(f"'{SAID}' is not among the defined enum values"), f"{len(SAID) + 39} characters not shown"),
        (TypeError("Object of type datetime is not JSON serializable"), "Object of type datetime is not JSON serializable"),
    ],
)
def test_what_a_database_error_says(raised, expected) -> None:
    assert _without_values(raised) == expected


def _table():
    class Learner(declarative_base()):
        __tablename__ = f"log_privacy_{uuid.uuid4().hex[:8]}"
        id = sa.Column(sa.Integer, primary_key=True)
        email = sa.Column(sa.String(120), unique=True, nullable=False)
        said = sa.Column(sa.Text)
        level = sa.Column(sa.Integer, nullable=False)

    return Learner


@pytest.fixture(
    params=["sqlite", pytest.param("postgres", marks=pytest.mark.skipif(not os.environ.get("DELETION_PG_URL"), reason="set DELETION_PG_URL to a PostgreSQL server"))]
)
def guarded(request):
    url = "sqlite://" if request.param == "sqlite" else os.environ["DELETION_PG_URL"]
    engine = keep_values_out_of_errors(sa.create_engine(url, hide_parameters=True))
    learner = _table()
    learner.metadata.create_all(engine)
    yield engine, learner
    learner.metadata.drop_all(engine)
    engine.dispose()


def test_a_database_error_names_the_rule_and_no_value(guarded, log) -> None:
    engine, Learner = guarded
    broken = [
        lambda db: (db.add(Learner(email=MAIL, said=SAID, level=1)), db.flush(), db.add(Learner(email=MAIL, said=SAID, level=2)), db.flush()),
        lambda db: (db.add(Learner(email=MAIL, said=SAID, level=None)), db.flush()),
        lambda db: db.execute(sa.text("SELECT nothing FROM nowhere WHERE said = :said"), {"said": SAID}),
        lambda db: db.execute(sa.insert(Learner).values(email=MAIL, said={"a": SAID}, level=1)),
    ]
    for act in broken:
        with Session(engine) as db:
            with pytest.raises(sa.exc.SQLAlchemyError) as caught:
                act(db)
            for text in (str(caught.value), repr(caught.value), str(caught.value.orig), "".join(traceback.format_exception(caught.value))):
                _silent_about(text.replace("SELECT nothing", ""))
            # a session that is used on after a failure repeats what failed
            try:
                db.execute(sa.text("SELECT 1"))
            except sa.exc.SQLAlchemyError as again:
                _silent_about(str(again))
        logger.opt(exception=caught.value).error("the request failed: {}", caught.value)
    written = log()
    _silent_about(written)
    assert Learner.__tablename__ in written and written.count("the request failed") == len(broken)
    if engine.dialect.name == "postgresql":
        assert "[23505]" in written and "[23502]" in written and f"{Learner.__tablename__}_email_key" in written


def test_the_app_s_own_engine_is_one_of_these(monkeypatch, log) -> None:
    from app.db import session

    assert session.engine.hide_parameters is True
    assert list(session.engine.dialect.dispatch.handle_error)

    class Closed:
        def rollback(self) -> None: ...
        def close(self) -> None: ...

    monkeypatch.setattr(session, "SessionLocal", Closed)
    request = session.get_db()
    next(request)
    with pytest.raises(ValueError):
        request.throw(ValueError(SAID))
    assert f"ValueError: {len(SAID)} characters not shown" in log()
    _silent_about(log())


# -- what libraries write by themselves -------------------------------------------


class _Answer(BaseModel):
    level: int


def test_a_validation_error_and_an_address_are_masked_in_every_line(log) -> None:
    for value in (SAID, [SAID, f"{SAID}, input_type=str"], {"said": SAID}):
        try:
            _Answer(level=value)
        except ValidationError as exc:
            logger.warning("the answer is unusable: {}", exc)
            logger.exception("the answer is unusable")
            logger.bind(error=str(exc), nested={"again": [str(exc)]}).warning("the answer is unusable")
    logger.info("sent to {}", MAIL)
    logger.bind(to=MAIL).info("sent")
    _silent_about(log())
    assert "level" in log() and "…@…" in log() and "ValidationError" in log()


def test_the_error_tracker_gets_the_same() -> None:
    try:
        _Answer(level=SAID)
    except ValidationError as exc:
        said = str(exc)
    event = observability.scrub_event(
        {
            "logentry": {"message": said, "params": [MAIL]},
            "extra": {"to": MAIL},
            "breadcrumbs": {"values": [{"message": said, "data": {"x": SAID}}]},
            "exception": {"values": [{"type": "ValidationError", "value": said}, {"type": "Empty", "value": None}]},
        }
    )
    _silent_about(json.dumps(event, ensure_ascii=False))
    assert "level" in event["exception"]["values"][0]["value"]


def test_masking_leaves_an_ordinary_line_alone() -> None:
    line = "Le jour talk margaux-1:2 unanswered: timeout after 9 s «ça @ midi»"
    assert scrub_text(line) == line


@pytest.mark.parametrize(
    "line",
    ["GET /" + "a" * 100_000, "a@" * 50_000, "a." * 50_000 + "@", "x@" + "a." * 50_000, "input_value=" * 10_000 + ", input_type", ", input_type=" + "input_value=" * 50_000, "%40" * 30_000],
)
def test_a_very_long_line_costs_no_time(line) -> None:
    """Strangers write into the access log too: the time may only grow with the length."""

    began = time.perf_counter()
    scrub_text(line)
    scrub_text(line + "@")
    assert time.perf_counter() - began < 2


#: What holds an answer, a sentence or the reasons that quote them, by the names the code uses.
_WORDS = {"content", "text", "original_text", "corrected_text", "learner_text", "said", "sentence", "answer", "hint", "feedback", "issues", "transcript",
    "problems", "errors", "repairs", "taken", "dropped", "found", "payload", "data", "proposed"}
#: What is handed over under one of these names and is something else, read one by one. The
#: whole argument stands here: another one in the same file is looked at anew.
_LOOKED_AT = {
    ("api/v1/endpoints/analytics.py", "payload.source"): "the crash of a signed-out app: where, and the browser's message",
    ("api/v1/endpoints/analytics.py", "payload.route"): "the crash of a signed-out app: where, and the browser's message",
    ("api/v1/endpoints/analytics.py", "payload.message[:200]"): "the crash of a signed-out app: where, and the browser's message",
    ("services/answer_memo.py", "taken"): "a number",
    ("services/atelier.py", "errors[:5]"): "what a set from our own bank breaks",
    ("services/journey_content.py", "problems"): "what a scenario of our own breaks; one that names an earlier day is only taken when it breaks nothing",
    ("services/journey_conversation.py", "proposed"): "one of the declared outcome keys",
    ("services/journey_latency.py", "', '.join(_moved_parts(payload.get('key_parts'), parts)) or 'unknown'"): "the names of the parts that moved",
    ("services/missions.py", "[problem.kind for problem in problems]"): "the kinds of the problems",
    ("services/rehearsal.py", "[_SCENE_QUOTED.sub('…', problem) for problem in problems[:3]]"): "our own notes, what they quote cut out",
    ("services/revue/pictogram.py", "'; '.join(errors)"): "what a drawing for the news breaks",
    ("services/season/bridges.py", "'; '.join(problems[:8])"): "the written season",
    ("services/season/epilogue.py", "'; '.join(problems[:8])"): "the written season",
    ("services/session_moment_planner.py", "payload['deck_words_used']"): "a number",
}
_LEVELS = {"debug", "info", "warning", "error", "exception", "critical"}


def _handed_over(node: ast.AST):
    if isinstance(node, ast.Call) and ast.unparse(node.func) in {"len", "outline", "type", "bool"}:
        return
    if isinstance(node, ast.Attribute | ast.Name) and (node.attr if isinstance(node, ast.Attribute) else node.id) in _WORDS:
        yield node
    for child in ast.iter_child_nodes(node):
        yield from _handed_over(child)


def test_no_log_call_is_handed_an_answer_or_a_sentence() -> None:
    """Say its length, its kind or ``outline(…)`` instead. The answer of a provider that *failed* is no learner's text."""

    root, found = Path(__file__).resolve().parent.parent, []
    for path in sorted((root / "app").rglob("*.py")):
        for call in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if not (isinstance(call, ast.Call) and isinstance(call.func, ast.Attribute) and call.func.attr in _LEVELS):
                continue
            if not ast.unparse(call.func.value).lower().startswith("logg"):
                continue
            for argument in [*call.args, *(keyword.value for keyword in call.keywords)]:
                if (path.relative_to(root / "app").as_posix(), ast.unparse(argument)) in _LOOKED_AT:
                    continue
                found += [f"{path.relative_to(root)}:{call.lineno} {ast.unparse(node)}" for node in _handed_over(argument) if ast.unparse(node) != "response.text"]
    assert found == []
