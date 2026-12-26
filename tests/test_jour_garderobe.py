"""«Le jour» dresses the learner: every piece of the wardrobe can be earned by playing it, and nothing else.

The other half, the old screens that still count, is in ``tests/test_wp79_achievements.py``.
"""
from __future__ import annotations

import re
from datetime import UTC, date, datetime, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db.models.atelier import AtelierSession
from app.db.models.jour import JourState
from app.db.models.progress import UserVocabularyProgress
from app.db.models.vocabulary import VocabularyWord
from app.services.achievement import CATALOGUE, AchievementService
from app.services.jour import etat
from app.services.jour.practice import DONE, KEY, OPENED
from app.services.streak import record_practice_day
from tests.test_atelier import _token, _user

T0 = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)
SCRIPT = Path(__file__).resolve().parents[1] / "web-frontend" / "components" / "jour" / "script"
STORY = [item for item in CATALOGUE if item.measure == "story"]


@pytest.fixture(autouse=True)
def no_luck(monkeypatch):
    """What is counted here is counted to the piece: luck has its own tests (``tests/test_trouvailles.py``)."""

    monkeypatch.setattr("app.services.achievement.trouvailles", lambda *_: [])


def _held(db, user) -> set[str]:
    return {item.achievement_key for item in AchievementService(db).get_user_achievements(user.id)}


def _earns(db, user) -> set[str]:
    db.commit()
    return {row.achievement_key for row in AchievementService(db).check_and_unlock(user=user)}


def _write(db, user, **state) -> None:
    row = etat.read(db, user=user)
    etat.write(db, user=user, owner=str(user.id), rev=row.rev if row else 0, etat={"v": 1, "done": {}, "chosen": {}, **state}, now=T0)
    db.commit()


def _round(db, user, *, day: int, status: str = DONE, on: int = 0, off: int = 0) -> None:
    said = [{"turn": i, "said": "Je cherche Odile.", "better": None, "on": i < on, "fr": "Moi aussi.", "clip": None} for i in range(on + off)]
    db.add(AtelierSession(user_id=user.id, selected_concept_ids=[], recap_payload={}, status=status, quote_payload={KEY: {"day": day, "words": [], "talks": {"margaux-1": said}}}))
    db.commit()


# -- what is decided -----------------------------------------------------------


def test_each_decision_and_each_ending_brings_its_own_piece_at_once(db_session):
    user = _user(db_session)
    _write(db_session, user, chosen={"secret": "garder", "verite": "oui"})
    assert _held(db_session, user) == {"secret_garder"}, "the other one is not lost, only not earned; what Monsieur Marchand is told brings nothing"
    _write(db_session, user, chosen={"secret": "garder", "page": "lire", "fin": "chercher"}, fins=["bus"])
    assert _held(db_session, user) == {"secret_garder", "page_lire", "fin_bus"}


def test_a_story_begun_again_takes_nothing_back_and_the_other_way_adds_its_piece(db_session):
    user = _user(db_session)
    _write(db_session, user, chosen={"secret": "garder"}, fins=["bus"])
    _write(db_session, user, fins=["bus"])  # begun again: nothing is decided any more
    assert _held(db_session, user) == {"secret_garder", "fin_bus"}
    _write(db_session, user, chosen={"secret": "dire"}, fins=["bus", "lettre"])
    assert _held(db_session, user) == {"secret_garder", "secret_dire", "fin_bus", "fin_lettre"}


def test_what_was_decided_before_there_was_a_wardrobe_counts(db_session):
    user = _user(db_session)
    db_session.add(JourState(user_id=user.id, rev=4, bilans={}, etat={"chosen": {"croissant": "couper"}, "fins": ["cafes"]}))
    assert _earns(db_session, user) == {"croissant_couper", "fin_cafes", "first_chapter"}


def test_the_ending_of_a_journey_evening_is_not_the_end_of_the_first_week(db_session):
    user = _user(db_session)
    db_session.add(JourState(user_id=user.id, rev=4, bilans={}, etat={"chosen": {}, "fins": ["vingtquatre", "sel"]}))
    assert "first_chapter" not in _earns(db_session, user)


def test_a_story_begun_again_before_anybody_looked_still_brings_what_was_decided(db_session):
    user = _user(db_session)
    db_session.add(JourState(user_id=user.id, rev=4, bilans={}, etat={"chosen": {"portrait": "lila"}}))
    db_session.commit()
    _write(db_session, user)
    assert _held(db_session, user) == {"portrait_lila"}


def test_a_step_that_decides_nothing_does_not_look_at_the_wardrobe(db_session, monkeypatch):
    user = _user(db_session)
    _write(db_session, user, chosen={"secret": "garder"})
    monkeypatch.setattr(AchievementService, "unlock_story", lambda *_, **__: pytest.fail("nothing was decided"))
    _write(db_session, user, chosen={"secret": "garder"}, at={"n": 1, "step": 12})


@pytest.mark.parametrize("odd", [{"chosen": None}, {"chosen": ["secret"]}, {"fins": "bus"}, {"chosen": {"secret": ["garder"]}}, {"done": None, "fins": None}])
def test_a_state_of_an_odd_shape_is_kept_and_earns_nothing(db_session, odd):
    user = _user(db_session)
    _write(db_session, user, **odd)
    assert etat.read(db_session, user=user).rev == 1
    assert _earns(db_session, user) == set()


def test_the_wardrobe_never_costs_the_story_its_save(db_session, monkeypatch):
    def torn(*_args, **_kwargs):
        raise RuntimeError("no wardrobe today")

    monkeypatch.setattr(AchievementService, "unlock_story", torn)
    user = _user(db_session)
    _write(db_session, user, chosen={"secret": "garder"})
    assert etat.read(db_session, user=user).etat["chosen"] == {"secret": "garder"}


def test_no_option_is_worth_more_and_every_one_exists_in_the_script():
    for decision in {item.told[0] for item in STORY}:
        assert len({item.tier for item in STORY if item.told[0] == decision}) == 1, f"{decision}: one way is rarer than the other"
    told: dict[str, set[str]] = {}
    for item in STORY:
        told.setdefault(item.told[0], set()).add(item.told[1])
    for key, options in told.items():
        written: set[str] = set()
        # the endings are those of the first week; the journeys have their own
        for path in SCRIPT.glob("day*.ts" if key == "fins" else "*.ts"):
            source = path.read_text(encoding="utf-8")
            if key == "fins":
                written |= set(re.findall(r"do: 'fin', id: '(\w+)'", source))
                continue
            for block in re.findall(rf"do: 'choice', key: '{key}'.*?options: \[(.*?)\n\s*\]", source, flags=re.S):
                written |= set(re.findall(r"\bid: '(\w+)', (?:\.\.\.t|re: )", block))
        assert options == written, f"{key}: every option brings a piece, or none does"


# -- the ones that could not be earned here -----------------------------------


def test_days_answers_and_the_first_week_count_like_the_old_ones(db_session):
    user = _user(db_session)
    _round(db_session, user, day=1, status=OPENED, off=2)
    assert _earns(db_session, user) == set(), "a day not finished, and nothing that was understood"
    _round(db_session, user, day=1, on=1)
    assert _earns(db_session, user) == {"first_scene", "first_letter"}
    _round(db_session, user, day=2, status=OPENED, on=8)
    assert _earns(db_session, user) == set(), "nine answers are not ten"
    _round(db_session, user, day=2, on=1, off=3)
    assert _earns(db_session, user) == {"helps_10"}
    for _ in range(2):
        _round(db_session, user, day=3, on=20)
    assert _earns(db_session, user) == {"helps_50"}
    _round(db_session, user, day=4, on=50)
    assert _earns(db_session, user) == {"helps_100"}
    _write(db_session, user, done={"5": "2026-12-05T09:00:00.000Z"}, fins=["cafes"])
    assert _earns(db_session, user) == {"first_chapter"}
    for day in range(5, 10):
        _round(db_session, user, day=day)
    assert _earns(db_session, user) == {"scenes_10"}


def test_days_played_without_a_net_count_and_none_counts_twice(db_session):
    user = _user(db_session)
    nine = {str(n): f"2026-12-{n:02}T09:00:00.000Z" for n in range(1, 10)}
    for day in range(1, 6):
        _round(db_session, user, day=day)
    _write(db_session, user, done=nine)
    assert "scenes_10" not in _earns(db_session, user), "five of these nine days had a round as well"
    _write(db_session, user, done={**nine, "501": "2026-12-10T09:00:00.000Z"})
    assert "scenes_10" in _earns(db_session, user)


def test_answers_count_while_no_model_answers(db_session):
    user = _user(db_session)
    for day in range(1, 6):
        etat.garder_bilan(db_session, user=user, day=day, version="A2", tally={}, sentences=["Je cherche Odile.", "Il est tard."], standing={})
    assert {"first_letter", "helps_10", "first_chapter"} <= _earns(db_session, user)


def test_somebody_else_earns_nothing_from_it(db_session):
    mine, other = _user(db_session), _user(db_session)
    _round(db_session, mine, day=1, on=12)
    _write(db_session, mine, chosen={"secret": "dire"}, fins=["bus"])
    assert _earns(db_session, other) == set()


def test_the_whole_wardrobe_is_there_for_somebody_who_only_plays_le_jour(db_session):
    user = _user(db_session)
    for day in range(1, 11):
        _round(db_session, user, day=day, on=10)
    much = "je cherche une vieille lettre bleue dans le petit café parce que mon amie pense encore souvent à cette belle histoire triste"
    for _ in range(10):
        said = [{"turn": i, "said": much, "better": None, "on": True, "fr": "Moi aussi.", "clip": None} for i in range(2)]
        db_session.add(AtelierSession(user_id=user.id, selected_concept_ids=[], recap_payload={}, status=DONE, quote_payload={KEY: {"day": 1, "words": [], "talks": {"margaux-1": said}}}))
    fins: list[str] = []
    for item in STORY:  # as somebody would who tells the story again and again: the endings stay known, the decisions do not
        key, value = item.told
        fins += [value] if key == "fins" else []
        _write(db_session, user, fins=fins, chosen={} if key == "fins" else {key: value})
    for offset in range(30):
        record_practice_day(db_session, user, on_date=date(2026, 12, 1) + timedelta(days=offset))
    for i in range(50):
        word = VocabularyWord(language="fr", word=f"mot{i}", normalized_word=f"mot{i}", english_translation=f"w{i}", frequency_rank=i + 1)
        db_session.add(word)
        db_session.flush()
        db_session.add(UserVocabularyProgress(user_id=user.id, word_id=word.id, state="new"))
    _earns(db_session, user)
    assert _held(db_session, user) == {item.key for item in CATALOGUE if item.measure != "luck"}


# -- as the app asks for it ----------------------------------------------------


def test_a_piece_decided_a_moment_ago_can_be_put_on(client: TestClient):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    wears = {"avatar": {"v": 1, "pin": "bulle"}}
    refused = client.put("/api/v1/avatar", headers=headers, json=wears)
    assert refused.status_code == 403 and refused.json()["detail"]["item"] == "bulle"
    owner = client.get("/api/v1/jour/state", headers=headers).json()["owner"]
    kept = client.put("/api/v1/jour/state", headers=headers, json={"owner": owner, "rev": 0, "etat": {"v": 1, "done": {}, "chosen": {"secret": "dire"}}})
    assert kept.status_code == 200
    worn = client.put("/api/v1/avatar", headers=headers, json=wears)
    assert worn.status_code == 200 and worn.json()["unlocked"] == ["bulle"]
