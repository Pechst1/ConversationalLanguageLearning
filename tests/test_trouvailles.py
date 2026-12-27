"""The finds: what luck may bring on a day played in «Le jour»."""
from __future__ import annotations

from app.services.achievement import CATALOGUE, REWARD_SLOTS, AchievementService
from app.services.trouvailles import DRY, SURE, trouvailles
from tests.test_atelier import _user
from tests.test_jour_garderobe import _round

FINDS = {item.key: item.tier for item in CATALOGUE if item.measure == "luck"}
WHO = [f"learner-{n}" for n in range(1500)]


def _share(days: int, tier: str) -> float:
    keys = {key for key, t in FINDS.items() if t == tier}
    return sum(len(keys & set(trouvailles(who, days, FINDS))) for who in WHO) / len(WHO) / len(keys)


def test_a_day_is_drawn_once_and_what_was_found_stays_found():
    for who in WHO[:50]:
        so_far: list[str] = []
        for days in range(0, 60):
            now = trouvailles(who, days, FINDS)
            assert now == trouvailles(who, days, FINDS), "asked again, the same"
            assert now[: len(so_far)] == so_far and len(now) <= len(so_far) + 1, "one a day at most, and none is lost"
            so_far = now
    assert len({tuple(trouvailles(who, 40, FINDS)) for who in WHO[:50]}) > 5, "not the same luck for everybody"


def test_the_first_day_brings_no_find_and_nobody_waits_long_for_the_first():
    assert all(trouvailles(who, 1, FINDS) == [] for who in WHO)
    assert all(trouvailles(who, DRY + 2, FINDS) for who in WHO)
    assert all(set(trouvailles(who, SURE + len(FINDS), FINDS)) == set(FINDS) for who in WHO), "in the end nobody is left without"


def test_the_rarer_the_harder_to_find():
    month = {tier: _share(30, tier) for tier in ("rare", "epique", "legendaire")}
    assert month["rare"] > 0.9 > 0.6 > month["epique"] > month["legendaire"]
    assert 0.15 < month["legendaire"] < 0.35
    assert _share(7, "legendaire") < 0.1


def test_every_find_can_be_worn():
    assert sorted(FINDS.values()) == ["epique", "epique", "legendaire", "rare", "rare"]
    assert all(item.reward in REWARD_SLOTS for item in CATALOGUE if item.measure == "luck")


def test_days_played_bring_the_finds_and_nothing_else_does(db_session):
    user = _user(db_session)
    service = AchievementService(db_session)
    for day in range(1, 13):
        _round(db_session, user, day=day)
    service.check_and_unlock(user=user)
    held = {item.achievement_key for item in service.get_user_achievements(user.id)}
    assert held & set(FINDS) == set(trouvailles(str(user.id), 12, FINDS)) != set()

    other = _user(db_session)
    assert not {row.achievement_key for row in service.check_and_unlock(user=other)} & set(FINDS)
