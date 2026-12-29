"""«Le jour»: where somebody begins, and that a short check never outweighs an exam."""
from __future__ import annotations

from datetime import UTC, datetime

import pytest
from fastapi.testclient import TestClient

from app.db.models.pilot_event import PilotEvent
from app.services import level_checkpoint
from app.services.cefr_progress import CEFRProgressService
from app.services.jour.entree import LEVELS, begin_at, settled
from app.services.jour.niveau import band_of
from tests.test_atelier import _token
from tests.test_jour import _learner, catalog  # noqa: F401 - the fixture


@pytest.mark.parametrize("level", LEVELS)
def test_a_learner_begins_at_the_level_the_check_found_whichever_way_it_goes(catalog, level):  # noqa: F811
    db, user = catalog, _learner(catalog)
    assert begin_at(db, user=user, level=level, how="check")
    db.commit()
    assert (user.proficiency_level, user.cefr_estimate) == (level, f"{level}.1")
    assert band_of(db, user) == f"{level}.1"
    # and it is still so once the app has worked its overview out again
    assert CEFRProgressService(db).recompute(user)["estimate"] == f"{level}.1"
    assert CEFRProgressService(db).recompute(user)["estimate_source"] != "measured"


def test_down_and_up_again_after_the_first_episodes(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    for level in ("B1", "A1", "A2"):
        assert begin_at(db, user=user, level=level, how="felt", said={"day": 1, "felt": "easy"})
        CEFRProgressService(db).recompute(user)
        assert user.cefr_estimate == f"{level}.1"


def test_an_exam_that_was_passed_has_seen_more_than_a_short_check(catalog):  # noqa: F811
    db, user = catalog, _learner(catalog)
    row = level_checkpoint.mark_ready(db, user.id, "A2.1", now=datetime.now(UTC))
    assert not settled(db, user)
    row.status = level_checkpoint.STATE_PASSED
    db.flush()
    assert settled(db, user)
    assert not begin_at(db, user=user, level="A1", how="felt")
    assert user.cefr_estimate == "A2.1"


def test_the_api_sets_the_level_and_says_where_one_stands(client: TestClient, catalog):  # noqa: F811
    db = catalog
    headers = {"Authorization": f"Bearer {_token(client)}"}
    answer = client.post("/api/v1/jour/level", json={"level": "B1", "how": "check", "result": {"right": 7, "asked": 9}}, headers=headers)
    assert answer.status_code == 200, answer.text
    body = answer.json()
    assert body["set"] is True and body["standing"]["level"]["band"] == "B1.1"
    assert client.get("/api/v1/jour/standing", headers=headers).json()["level"]["band"] == "B1.1"
    db.expire_all()
    event = db.query(PilotEvent).filter(PilotEvent.event_type == "jour_level").one()
    assert event.payload["to"] == "B1" and event.payload["result"] == {"right": 7, "asked": 9}
    assert client.post("/api/v1/jour/level", json={"level": "C2", "how": "check"}, headers=headers).status_code == 422


def test_another_level_in_the_settings_counts_whichever_way_it_goes(client: TestClient, catalog):  # noqa: F811
    headers = {"Authorization": f"Bearer {_token(client)}"}

    def choose(**changes):
        kept = client.patch("/api/v1/users/me/settings", headers=headers, json=changes).json()
        band = client.get("/api/v1/jour/standing", headers=headers).json()["level"]["band"]
        return kept["proficiency_level"], kept["cefr_target_level"], band

    assert choose(proficiency_level="B1") == ("B1", "B1.2", "B1.1")
    # the page sends the goal it has loaded along with everything else
    assert choose(proficiency_level="A1", cefr_target_level="B1.2") == ("A1", "A1.2", "A1.1")
    assert choose(proficiency_level="A2", cefr_target_level="B1.1") == ("A2", "B1.1", "A2.1"), "a goal chosen by hand stays"
    assert choose(proficiency_level="A2", theme="dark") == ("A2", "B1.1", "A2.1")
