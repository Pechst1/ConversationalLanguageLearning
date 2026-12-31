"""«Le jour», the season: how far a learner is stays with their account, episodes come from the server,
and the morning reminder speaks from the story they are really in."""
from __future__ import annotations

import json
from datetime import UTC, date, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.db.models.jour import JourState
from app.db.models.pilot_event import PilotEvent
from app.services.jour import etat, rappel, saison
from tests.test_atelier import _token, _user

T0 = datetime(2026, 12, 1, 9, 0, tzinfo=UTC)


def _state(days: int = 1, **more) -> dict:
    return {"v": 1, "compte": 2, "done": {str(n): f"2026-12-{n:02}T09:00:00.000Z" for n in range(1, days + 1)}, "at": None, "chosen": {}, "said": 0, **more}


def _told(db, kind: str) -> list[dict]:
    rows = db.query(PilotEvent).filter(PilotEvent.event_type == kind).order_by(PilotEvent.occurred_at, PilotEvent.id).all()
    return [row.payload for row in rows]


def test_the_state_is_kept_with_the_account_and_the_older_copy_gets_the_newer_one(client: TestClient):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    empty = client.get("/api/v1/jour/state", headers=headers).json()
    assert (empty["rev"], empty["etat"]) == (0, None)
    mine = {"owner": empty["owner"], "etat": _state(2)}
    first = client.put("/api/v1/jour/state", headers=headers, json={**mine, "rev": 0})
    assert first.status_code == 200 and first.json()["rev"] == 1
    late = client.put("/api/v1/jour/state", headers=headers, json={**mine, "rev": 0, "etat": _state(1)})
    assert late.status_code == 409
    assert late.json() == first.json(), "whoever was overtaken is told what is there"
    assert client.get("/api/v1/jour/state", headers=headers).json()["etat"]["done"].keys() == {"1", "2"}


def test_a_story_never_ends_up_with_somebody_else(client: TestClient):
    his = {"Authorization": f"Bearer {_token(client)}"}
    hers = {"Authorization": f"Bearer {_token(client)}"}
    owner = client.get("/api/v1/jour/state", headers=his).json()["owner"]
    refused = client.put("/api/v1/jour/state", headers=hers, json={"owner": owner, "rev": 0, "etat": _state(3)})
    assert refused.status_code == 409 and refused.json()["etat"] is None and refused.json()["owner"] != owner
    assert client.get("/api/v1/jour/state", headers=hers).json()["rev"] == 0


def test_a_story_has_a_size(client: TestClient):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    owner = client.get("/api/v1/jour/state", headers=headers).json()["owner"]
    big = client.put("/api/v1/jour/state", headers=headers, json={"owner": owner, "rev": 0, "etat": _state(dit={"x": "a" * etat.MAX_BYTES})})
    assert big.status_code == 413
    assert client.get("/api/v1/jour/state", headers=headers).json()["rev"] == 0


def test_days_decisions_and_places_somebody_left_are_counted(db_session):
    user = _user(db_session)

    def write(rev: int, state: dict, minutes: int) -> None:
        etat.write(db_session, user=user, owner=str(user.id), rev=rev, etat=state, now=T0 + timedelta(minutes=minutes))

    write(0, _state(3, chosen={"secret": "dire"}), 0)
    assert _told(db_session, "jour_day_done") == [], "what the phone brings along is no news"
    write(1, _state(3, chosen={"secret": "dire"}, at={"day": 4, "step": 7, "fait": "free", "version": "A2"}), 5)
    write(2, _state(3, chosen={"secret": "dire"}, at={"day": 4, "step": 8, "fait": "write", "version": "A2"}), 6)
    assert _told(db_session, "jour_left") == []
    write(3, _state(4, chosen={"secret": "dire", "verite": "tout"}), 66)
    assert _told(db_session, "jour_day_done") == [{"day": 4, "version": "A2"}]
    assert _told(db_session, "jour_choice") == [{"key": "verite", "value": "tout", "version": "A2"}]
    assert _told(db_session, "jour_left") == [{"day": 4, "step": 8, "fait": "write", "version": "A2", "minutes": 60}]


def test_a_place_somebody_left_in_a_journey_is_counted_once(db_session):
    user = _user(db_session)

    def write(rev: int, minutes: int, **more) -> None:
        etat.write(db_session, user=user, owner=str(user.id), rev=rev, etat=_state(3, **more), now=T0 + timedelta(minutes=minutes))

    def mark(day: int, minutes: int) -> dict:
        return {"day": day, "step": 5, "fait": "free", "version": "B1", "le": (T0 + timedelta(minutes=minutes)).isoformat()}

    write(0, 0, la={"marin": mark(912, 0)})
    write(1, 90, la={"marin": mark(912, 0)}, at=mark(4, 90))
    assert [left["day"] for left in _told(db_session, "jour_left")] == [912]
    write(2, 200, la={"marin": mark(912, 0)}, at=mark(4, 200))
    assert sorted(left["day"] for left in _told(db_session, "jour_left")) == [4, 912], "the one that only lies there was told of"


def test_how_an_episode_went_is_kept_the_first_time_only(client: TestClient, db_session):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    played = {"day": 1, "version": "A2", "heard": {"right": 3, "asked": 4}, "first": {"right": 9, "asked": 12}, "said": 5, "aloud": 1, "sentences": ["J’ai mangé une pizza."]}
    for right in (3, 4):
        done = client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": None, "episode": {**played, "heard": {"right": right, "asked": 4}}})
        assert done.status_code == 200, done.text
    kept = db_session.query(JourState).one().bilans["1"]
    assert (kept["heard"], kept["sentences"], kept["version"]) == ({"right": 3, "asked": 4}, ["J’ai mangé une pizza."], "A2")
    assert {"band", "percent", "words", "rules", "at"} <= kept.keys()
    assert client.get("/api/v1/jour/state", headers=headers).json()["etat"] is None, "a record is not yet a story"


def test_an_episode_told_in_its_first_words_is_kept_as_one(client: TestClient, db_session):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    episode = {"day": 1, "version": "A1", "heard": {"right": 1, "asked": 1}, "first": {"right": 13, "asked": 15}, "said": 3, "aloud": 0, "sentences": ["Un café, s’il vous plaît."]}
    done = client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": None, "episode": episode})
    assert done.status_code == 200, done.text
    assert db_session.query(JourState).one().bilans["1"]["version"] == "A1"
    refused = client.post("/api/v1/jour/finish", headers=headers, json={"practice_id": None, "episode": {**episode, "version": "C2"}})
    assert refused.status_code == 422


def test_the_season_is_served_whole(client: TestClient):
    headers = {"Authorization": f"Bearer {_token(client)}"}
    season = client.get("/api/v1/jour/season", headers=headers).json()
    assert [entry["n"] for entry in season["episodes"]] == list(range(1, len(season["episodes"]) + 1))
    for entry in season["episodes"]:
        assert entry["bref"]["fr"] and entry["hook"]["fr"] and entry["who"] and entry["titre"]["fr"]
        for version in saison.VERSIONS:
            text = client.get(f"/api/v1/jour/episodes/{entry['n']}/{version}", headers=headers)
            if version not in entry:
                assert entry["n"] <= 5 and text.status_code == 404
                continue
            body = text.json()
            assert body["day"]["n"] == entry["n"] and body["day"]["voix"] == entry[version]["voix"]
            sound = client.get(f"/api/v1/jour/voices/{entry[version]['voix']}", headers=headers)
            assert sound.status_code == 200 and sound.headers["content-type"] == "audio/mpeg"
            for pack, start, size, _mouth in body["clips"].values():
                assert start + size <= saison.voices(pack).stat().st_size
    for missing in ("episodes/99/A2", "episodes/1/C3", "voices/1", "voices/999"):
        assert client.get(f"/api/v1/jour/{missing}", headers=headers).status_code == 404
    assert client.get("/api/v1/jour/season").status_code in (401, 403)


def _plays(db, user, done: dict[str, str]) -> None:
    db.add(JourState(user_id=user.id, etat={**_state(0), "done": done}, bilans={}, rev=1))
    db.flush()


@pytest.fixture
def player(db_session):
    user = _user(db_session)
    user.native_language, user.timezone, user.cefr_estimate = "de", "Europe/Berlin", "A2"
    return user


def test_the_morning_reminder_is_the_last_line_of_the_last_episode(db_session, player):
    assert rappel.morning(db_session, player, today=date(2026, 12, 2)) == (False, None), "somebody who does not play it hears from elsewhere"
    _plays(db_session, player, {"1": "2026-11-30T18:00:00.000Z", "2": "2026-12-01T18:00:00.000Z"})
    plays, push = rappel.morning(db_session, player, today=date(2026, 12, 2))
    hook = saison.episode(2)["hook"]
    assert plays and push.title == "Gus" and push.message.split("\n")[0] == hook["fr"]
    assert push.message.split("\n")[1] == hook["de"], "below B1 with its meaning"
    assert push.character_id == "augustin_de_roncourt" and push.image
    db_session.add(PilotEvent(user_id=player.id, event_type="morning_edition_sent", entity_id="2026-12-02", payload={"message": push.message}))
    db_session.flush()
    _, again = rappel.morning(db_session, player, today=date(2026, 12, 3))
    assert again.source == "authored" and hook["fr"] not in again.message, "nobody says the same thing twice"


def test_nobody_is_reminded_of_a_day_already_played_or_hounded(db_session, player):
    # half past one at night still belongs to the evening before
    _plays(db_session, player, {"1": "2026-12-01T00:30:00.000Z"})
    assert rappel.morning(db_session, player, today=date(2026, 11, 30)) == (True, None)
    sent = [gone for gone in range(1, 40) if rappel.morning(db_session, player, today=date(2026, 11, 30) + timedelta(days=gone))[1]]
    assert sent == [1, 2, 3, 4, 6, 9, 12, 21, 28, 35]


def test_a_day_without_an_episode_reminds_in_somebodys_own_words(db_session, player):
    _plays(db_session, player, {"5": "2026-12-01T09:00:00.000Z", "501": "2026-12-02T09:00:00.000Z"})
    _, push = rappel.morning(db_session, player, today=date(2026, 12, 3))
    assert push.source == "authored" and push.message


def test_the_cast_of_the_script_is_known_to_the_reminder():
    from app.services.cast_registry import resolve_id
    from app.services.serial_notifications import MORNING_LINES_TU

    # a guest of the story writes too, without a portrait: Lucien, and Roux at the end of episode 14
    said = {entry["who"] for entry in saison.season()["episodes"]}
    assert "lucien" in said and {who for who in said if resolve_id(who) is None} == {"lucien", "roux"}
    assert rappel.callers() and set(rappel.callers()) <= set(MORNING_LINES_TU)
    json.dumps(saison.season())


# -- the day's rule ----------------------------------------------------------------


@pytest.fixture
def catalog(monkeypatch, db_session):
    from app.config import settings
    from app.services.atelier import AtelierScheduler

    monkeypatch.setattr(settings, "ATELIER_GRAMMAR_CATALOG_VERSION", "v2", raising=False)
    AtelierScheduler(db_session).ensure_catalog()
    return db_session


def _at(db, band: str, *, met: dict[str, bool] | None = None, when: datetime = T0):
    """A learner at ``band`` who has met these rules (``True``: holds them), a while ago."""

    from app.db.models.grammar import GrammarConcept, UserGrammarProgress

    user = _user(db)
    user.native_language, user.cefr_estimate, user.proficiency_level = "de", f"{band}.1", band
    for external_id, held in (met or {}).items():
        concept = db.query(GrammarConcept).filter(GrammarConcept.external_id == external_id).one()
        db.add(UserGrammarProgress(
            user_id=user.id, concept_id=concept.id, reps=4, introduced_at=when - timedelta(days=60),
            held_at=when - timedelta(days=9) if held else None, next_review=when + timedelta(days=9),
        ))
    db.commit()
    return user


def _rule(db, user, rules: list[str], when: datetime = T0) -> str | None:
    from app.db.models.grammar import GrammarConcept
    from app.services.jour.practice import _story_rule

    picked = _story_rule(db, user, rules, now=when)
    return db.get(GrammarConcept, picked).external_id if picked else None


def test_the_story_offers_rules_and_the_learner_gets_their_next_one(catalog):
    offered = ["FR2_B11_DONT", "FR2_A22_RELATIVE_QUI_QUE", "FR2_A21_COD", "FR2_A11_LE_LA"]
    assert _rule(catalog, _at(catalog, "A1"), offered) == "FR2_A11_LE_LA" or _rule(catalog, _at(catalog, "A1"), offered) is None
    # relative pronouns stand on the object pronouns, so those come first
    assert _rule(catalog, _at(catalog, "A2"), offered) == "FR2_A21_COD"
    assert _rule(catalog, _at(catalog, "A2", met={"FR2_A21_COD": True}), offered) == "FR2_A22_RELATIVE_QUI_QUE"
    assert _rule(catalog, _at(catalog, "B1"), offered) == "FR2_B11_DONT", "what lies below one's level counts as met"
    everything = dict.fromkeys(offered, True)
    assert _rule(catalog, _at(catalog, "B1", met=everything), offered) is None, "nothing left here: the picker has its own"


def test_no_more_new_rules_than_the_week_has_room_for(catalog):
    from app.db.models.grammar import GrammarConcept, UserGrammarProgress

    user = _at(catalog, "A2")
    row = catalog.query(GrammarConcept).filter(GrammarConcept.external_id == "FR2_A21_PC_AVOIR").one()
    catalog.add(UserGrammarProgress(user_id=user.id, concept_id=row.id, reps=1, forge_rung=2, introduced_at=T0 - timedelta(hours=2), next_review=T0 + timedelta(days=1)))
    catalog.commit()
    assert _rule(catalog, user, ["FR2_A21_COD"]) is None, "one was new today already"
    assert _rule(catalog, user, ["FR2_A21_COD", "FR2_A21_PC_AVOIR"]) == "FR2_A21_PC_AVOIR", "one that was begun goes on"
    assert _rule(catalog, user, ["FR2_A21_COD"], T0 + timedelta(days=3)) == "FR2_A21_COD"


def test_a_day_always_has_a_rule_to_practise(catalog, monkeypatch):
    from app.services import item_bank
    from app.services.jour import practice

    without = {"FR2_B11_PLUS_QUE_PARFAIT", "FR2_B11_NARRATION"}
    real = item_bank.units_for_external_id
    monkeypatch.setattr(item_bank, "units_for_external_id", lambda unit: [] if unit in without else real(unit))
    user = _at(catalog, "B1")
    opened = practice.open_round(catalog, user=user, day=501, now=T0)
    today = [rule for rule in opened["rules"] if rule["role"] == "today"]
    assert len(today) == 1 and len(today[0]["items"]) >= 4
    assert today[0]["items"][0]["unit"].startswith("FR2_B1") and today[0]["items"][0]["unit"] not in without


def test_every_rule_an_episode_names_can_be_practised():
    from app.services import item_bank

    named = {rule for entry in saison.season()["episodes"] for version in saison.VERSIONS if entry.get(version)
             for rule in json.loads(saison.script(entry["n"], version).read_text(encoding="utf-8"))["day"]["learn"]["rules"]}
    assert all(item_bank.units_for_external_id(rule) == [rule] for rule in named), named


def test_a_day_begun_is_told_once_with_the_time_it_took(db_session):
    user = _user(db_session)

    def write(rev: int, state: dict, minutes: int) -> None:
        etat.write(db_session, user=user, owner=str(user.id), rev=rev, etat=state, now=T0 + timedelta(minutes=minutes))

    def mark(day: int, minutes: int, seconds) -> dict:
        return {"day": day, "step": 2, "fait": "prep", "version": "A2", "le": (T0 + timedelta(minutes=minutes)).isoformat(), "s": seconds}

    # the first thing an account hears of a new learner is the day they are at
    write(0, _state(0, at=mark(1, 0, 20)), 0)
    write(1, _state(0, at=mark(1, 3, 180)), 3)
    assert _told(db_session, "jour_begun") == [{"day": 1, "version": "A2"}]
    write(2, _state(0, at=mark(1, 90, 200)), 90)
    assert _told(db_session, "jour_left") == [{"day": 1, "step": 2, "fait": "prep", "version": "A2", "minutes": 87, "seconds": 180}]
    write(3, _state(1, duree={"1": 640}), 99)
    assert _told(db_session, "jour_day_done") == [{"day": 1, "version": "A2", "seconds": 640}]
    # what a phone says is not always a time
    write(4, _state(2, duree={"2": "long"}), 100)
    write(5, _state(3, duree={"3": 10**9}), 101)
    done = sorted(_told(db_session, "jour_day_done"), key=lambda told: told["day"])  # written in the same second
    assert done[1:] == [{"day": 2, "version": "A2"}, {"day": 3, "version": "A2"}]


def test_an_old_bookmark_brought_along_is_no_day_begun(db_session):
    user = _user(db_session)
    old = {"day": 3, "step": 2, "version": "A2", "le": (T0 - timedelta(days=4)).isoformat()}
    etat.write(db_session, user=user, owner=str(user.id), rev=0, etat=_state(2, at=old), now=T0)
    assert _told(db_session, "jour_begun") == []


@pytest.mark.parametrize(("band", "count"), [("B11", 21), ("B12", 20)])
def test_every_rule_of_b1_gives_sentences_in_both_languages(catalog, band, count):
    from app.db.models.grammar import GrammarConcept
    from app.services.jour import practice

    user = _at(catalog, "B1")
    rules = catalog.query(GrammarConcept).filter(GrammarConcept.external_id.like(f"FR2_{band}_%")).all()
    assert len(rules) == count
    for rule in rules:
        for native in ("de", "en"):
            items = practice._bank_items(catalog, user=user, concept=rule, count=8, blocked=set(), native=native, seed=band)
            assert len(items) == 8, f"{rule.external_id} ({native}): {len(items)}"
            assert len({item["id"] for item in items}) == 8, f"{rule.external_id} ({native}) repeats itself"


@pytest.mark.parametrize(("unit", "verbs"), [
    ("FR2_B12_SUBJ_IRREGULAR", {"être", "avoir", "aller", "faire", "pouvoir", "savoir", "vouloir"}),
    ("FR2_B12_PASSE_SIMPLE", None),
])
def test_a_form_unlike_its_infinitive_still_says_which_verb_is_asked(unit, verbs):
    """«sois» and «fut» do not begin like «être»: a typed gap without the verb would have more than one answer."""

    import random

    from app.services import item_bank
    from app.services.jour.items import rule_item

    drawn = item_bank.default_bank().sample(unit, random.Random(unit), detector=item_bank.unit_detector(unit))
    asked = [rule_item(item, concept_id=1, native="de") for _, item in zip(range(40), drawn, strict=False)]
    assert len(asked) == 40 and all(item and item["verb"] for item in asked)
    assert verbs is None or {item["verb"] for item in asked} <= verbs
