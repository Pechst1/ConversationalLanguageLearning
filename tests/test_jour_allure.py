"""«Le jour»: the three speeds beside each other, and the choice between them."""
from __future__ import annotations

from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from app.db.models.user import User
from app.services.daily_session import PACE_NAMES, PACES
from app.services.jour.allure import speeds
from app.services.jour.ligne import FAR_WEEKS
from app.services.jour.tempo import TEMPI, ready_seconds
from tests.test_atelier import _token
from tests.test_jour import catalog  # noqa: F401 - the fixture


def _plan(*, words=300, rules=0):
    return {"words": {"known": 0, "required": words}, "rules": {"to_go": rules}}


def _speeds(plan, weeks, pace="normal"):
    found = speeds(plan, user=SimpleNamespace(daily_pace=pace), weeks=weeks)
    assert found["now"] == pace and [option["pace"] for option in found["options"]] == list(PACE_NAMES)
    return {option["pace"]: option for option in found["options"]}


def test_a_faster_speed_is_longer_brings_more_words_and_an_earlier_level():
    said = _speeds(_plan(rules=10), [9, 14])
    quiet, normal, fast = (said[name] for name in PACE_NAMES)
    assert quiet["seconds"] < normal["seconds"] < fast["seconds"]
    assert quiet["words_week"] < normal["words_week"] < fast["words_week"]
    assert quiet["weeks"] > normal["weeks"] > fast["weeks"]
    assert [option["written"] for option in said.values()] == [TEMPI[name].asked for name in PACE_NAMES]
    for name in PACE_NAMES:
        assert said[name]["seconds"] == ready_seconds(SimpleNamespace(daily_pace=name)), "as the start button says it"


@pytest.mark.parametrize("pace", PACE_NAMES)
def test_the_speed_that_is_chosen_says_the_weeks_of_the_line(pace):
    assert _speeds(_plan(), [9, 14], pace)[pace]["weeks"] == [9, 14]


def test_what_is_too_far_away_is_not_said():
    far = _speeds(_plan(words=5000), None)
    assert far["normal"]["weeks"] is None and far["ruhig"]["weeks"] is None
    assert all(option["weeks"] is None or option["weeks"][0] <= FAR_WEEKS for option in far.values())
    # and at the end of a level nobody needs less than a week, or divides by nothing
    assert _speeds(_plan(words=0), [1, 1])["schnell"]["weeks"] == [1, 1]


def test_the_choice_is_kept_and_the_answer_says_where_one_stands_with_it(client: TestClient, catalog):  # noqa: F811
    headers = {"Authorization": f"Bearer {_token(client)}"}
    before = client.get("/api/v1/jour/standing", headers=headers).json()
    assert before["speeds"]["now"] == "normal"
    answer = client.post("/api/v1/jour/speed", json={"pace": "schnell"}, headers=headers)
    assert answer.status_code == 200, answer.text
    body = answer.json()
    assert body["speeds"]["now"] == "schnell" and body["ready_seconds"] > before["ready_seconds"]
    assert body["level"]["line"]["weeks"][0] <= before["level"]["line"]["weeks"][0]
    catalog.expire_all()
    user = catalog.query(User).filter(User.daily_pace == "schnell").one()
    assert user.new_words_per_day == PACES["schnell"].words
    assert client.post("/api/v1/jour/speed", json={"pace": "rasend"}, headers=headers).status_code == 422
    assert client.post("/api/v1/jour/speed", json={"pace": "ruhig"}).status_code in {401, 403}
