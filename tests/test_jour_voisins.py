"""The neighbours of «Le jour»: only who said yes is seen, only good things are told, and leaving takes everything along."""
from __future__ import annotations

import json
import re
from datetime import UTC, datetime, timedelta
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.db.models.atelier import AtelierSession
from app.db.models.jour import JourNeighbour, JourNews, JourNewsRead, JourState
from app.db.models.user import User
from app.services.gdpr_export import learner_records_json
from app.services.jour import voisins
from app.services.jour.practice import DONE, KEY
from app.services.jour.talk import book as talks
from tests.test_atelier import _token, _user

T0 = datetime(2026, 12, 29, 18, 0, tzinfo=UTC)
ROOT = Path(__file__).resolve().parents[1]


def day(n: int) -> datetime:
    return T0 + timedelta(days=n)


def _in(db, name: str, *, at: int = -30, best: dict | None = None) -> User:
    user = _user(db)
    voisins.move_in(db, user=user, name=name, now=day(at))
    if best:
        _play(db, user, best, at=at)
    # the moving in itself is old news
    db.query(JourNews).filter_by(user_id=user.id, kind="emmenage").delete()
    db.commit()
    return user


def _play(db, user: User, best: dict, *, pearls: int = 0, at: int = 0) -> None:
    etat = {"jeux": {"best": best, "perles": [], "total": pearls}}
    state = db.get(JourState, user.id)
    if state is None:
        db.add(JourState(user_id=user.id, etat=etat, bilans={}, rev=1))
    else:
        state.etat = etat
    db.flush()
    voisins.notice(db, user=user, etat=etat, now=day(at))
    db.commit()


def _round(db, user: User, *, at: int = 0, talks: dict | None = None, wrong: list[str] = (), right: list[str] = ()) -> None:
    items = [{"id": key, "concept_id": 1, "fr": f"Phrase {key}.", "tr": f"Satz {key}."} for key in [*wrong, *right]]
    answers = {key: {"result": "wrong"} for key in wrong} | {key: {"result": "right"} for key in right}
    db.add(AtelierSession(
        user_id=user.id, selected_concept_ids=[], recap_payload={}, status=DONE, started_at=day(at) - timedelta(hours=1),
        quote_payload={KEY: {"day": 1, "words": [], "rules": [{"items": items}], "answers": answers, "talks": talks or {}}},
    ))
    db.commit()


def _entry(turn: int, said: str, **more) -> dict:
    return {"turn": turn, "said": said, "better": None, "on": True, "fr": "Ah.", "clip": None, "helped": False, **more}


def _evening(db, user: User, *, at: int = 0) -> dict | None:
    told = voisins.evening(db, user=user, now=day(at))
    db.commit()
    return told


def _news(db, user: User) -> list[tuple[str, str]]:
    return sorted((one.key, one.state) for one in db.query(JourNews).filter_by(user_id=user.id))


# -- who is seen ---------------------------------------------------------------


def test_whoever_has_not_said_yes_is_seen_by_nobody_and_nothing_is_noted(db_session):
    mia = _in(db_session, "Mia")
    paul = _user(db_session)
    _play(db_session, paul, {"canal": 2000}, pearls=4)
    _round(db_session, paul, wrong=["r:1"])
    assert voisins.house(db_session, user=mia)["people"] == []
    seen = voisins.house(db_session, user=paul)
    assert seen["joined"] is False and seen["count"] == 1 and seen["people"] == [], "only how many, no name"
    assert _evening(db_session, paul) is None
    assert db_session.query(JourNews).filter_by(user_id=paul.id).count() == 0
    assert db_session.query(JourNeighbour).filter_by(user_id=paul.id).count() == 0


def test_the_others_see_a_name_a_figure_and_the_scores_and_nothing_else(db_session):
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon", best={"canal": 640, "valises": 10**9, "secret": 5})
    leon.avatar = {"v": 1, "hat": "beret"}
    db_session.commit()
    (seen,) = voisins.house(db_session, user=mia)["people"]
    assert seen == {"id": seen["id"], "name": "Leon", "avatar": {"v": 1, "hat": "beret"}, "best": {"canal": 640}}
    assert seen["id"] != str(leon.id), "the account stays unknown"
    assert leon.email not in json.dumps(voisins.house(db_session, user=mia), default=str)


@pytest.mark.parametrize("name", ["", "   ", "123", "a" * 21, "<b>Mia</b>", "mia@example.com", "mia.com", "Mia\u202e", "👻"])
def test_a_name_is_a_name(db_session, name):
    with pytest.raises(voisins.NameRefused):
        voisins.move_in(db_session, user=_user(db_session), name=name)


def test_nobody_has_a_name_twice_and_everybody_can_take_another(db_session):
    lea = _in(db_session, "Léa")
    other = _user(db_session)
    for same in ("Léa", " léa ", "LEA", "L ea"):
        with pytest.raises(voisins.NameTaken):
            voisins.move_in(db_session, user=other, name=same)
    voisins.move_in(db_session, user=other, name="Léa B.")
    voisins.move_in(db_session, user=lea, name="Jean-Luc d'Arc")
    db_session.commit()
    assert db_session.get(JourNeighbour, lea.id).name == "Jean-Luc d’Arc"
    assert db_session.query(JourNews).filter_by(user_id=lea.id).count() == 0, "a new name is no news"


def test_leaving_takes_everything_along(db_session):
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon")
    _play(db_session, leon, {"canal": 700})
    told = _evening(db_session, mia)
    voisins.raise_hat(db_session, user=mia, news_id=db_session.query(JourNews).one().id)
    assert told["person"]["name"] == "Leon"
    voisins.move_out(db_session, user=leon)
    db_session.commit()
    assert voisins.house(db_session, user=mia)["people"] == []
    for table in (JourNews, JourNewsRead):
        assert db_session.query(table).count() == 0
    assert db_session.get(JourNeighbour, leon.id) is None
    voisins.move_out(db_session, user=leon)


def test_the_switch_shows_and_notes_nothing(db_session, monkeypatch):
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon")
    monkeypatch.setattr("app.config.settings.JOUR_VOISINS_ENABLED", False)
    _play(db_session, leon, {"canal": 700})
    assert voisins.house(db_session, user=mia) == {"on": False, "joined": False, "name": "", "count": 0, "people": []}
    assert _evening(db_session, mia) is None and _news(db_session, leon) == []


# -- what is told --------------------------------------------------------------


def test_what_was_there_before_somebody_moved_in_is_no_news(db_session):
    leon = _user(db_session)
    _play(db_session, leon, {"canal": 1300}, pearls=5)
    voisins.move_in(db_session, user=leon, name="Leon", now=T0)
    _play(db_session, leon, {"canal": 1300}, pearls=5)
    assert _news(db_session, leon) == [("emmenage", "open")]


def test_only_the_highest_one_passed_is_told_and_only_once(db_session):
    leon = _in(db_session, "Leon")
    _play(db_session, leon, {"canal": 1000})
    assert _news(db_session, leon) == [("passe:canal:marchand", "open")]
    _play(db_session, leon, {"canal": 10}, at=1)
    _play(db_session, leon, {"canal": 1100}, at=2)
    assert _news(db_session, leon) == [("passe:canal:marchand", "open")]
    _play(db_session, leon, {"canal": 1250}, at=3)
    assert ("passe:canal:camille", "open") in _news(db_session, leon)


def test_pearls_are_told_now_and_then(db_session):
    leon = _in(db_session, "Leon")
    for at, pearls in ((0, 1), (1, 2), (2, 2), (4, 3)):
        _play(db_session, leon, {}, pearls=pearls, at=at)
    assert _news(db_session, leon) == [("perle:1", "open"), ("perle:3", "open")]


def test_one_thing_an_evening_and_nothing_twice(db_session):
    mia, leon, ana = _in(db_session, "Mia"), _in(db_session, "Leon"), _in(db_session, "Ana")
    assert _evening(db_session, mia) is None, "nothing to tell, so nobody says anything"
    _play(db_session, leon, {"canal": 700, "coquilles": 1100})
    _play(db_session, ana, {"valises": 300})
    first = _evening(db_session, mia)
    assert first and _evening(db_session, mia) is None
    second, third = _evening(db_session, mia, at=1), _evening(db_session, mia, at=2)
    assert {first["person"]["name"], second["person"]["name"]} == {"Leon", "Ana"}, "whoever one has heard least about comes first"
    assert len({one["id"] for one in (first, second, third)}) == 3
    assert _evening(db_session, mia, at=3) is None
    assert all("{" not in text for one in (first, second, third) for text in one["line"].values())


def test_old_news_and_ones_own_are_not_told(db_session):
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon")
    _play(db_session, leon, {"canal": 700}, at=-15)
    _play(db_session, mia, {"canal": 700})
    assert _evening(db_session, mia) is None
    assert _evening(db_session, leon)["person"]["name"] == "Mia"


def test_whoever_comes_later_is_not_told_that_the_others_moved_in(db_session):
    leon, mia = _user(db_session), _user(db_session)
    voisins.move_in(db_session, user=leon, name="Leon", now=day(-1))
    voisins.move_in(db_session, user=mia, name="Mia", now=T0)
    assert _evening(db_session, mia) is None
    told = _evening(db_session, leon)
    assert told["kind"] == "emmenage" and told["person"]["name"] == "Mia" and told["hat"] is False


def test_nobody_is_told_that_camille_has_passed_camille(db_session):
    mia, camille = _in(db_session, "Mia"), _in(db_session, "camille")
    _play(db_session, camille, {"canal": 1300})
    assert _evening(db_session, mia) is None
    _play(db_session, camille, {"canal": 1600}, at=1)
    assert _evening(db_session, mia, at=1)["person"]["name"] == "camille"


def test_a_long_conversation_is_told_without_a_word_of_it(db_session):
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon")
    key, talk = next((key, talk) for key, talk in talks()["talks"].items() if talk["who"] == "margaux")
    words = "je cherche une vieille lettre bleue dans le petit café parce que mon amie pense encore souvent à cette belle histoire triste"
    _round(db_session, leon, talks={key: [_entry(turn, words) for turn in range(max(2, len(talk["turns"])))]})
    _evening(db_session, leon)
    told = _evening(db_session, mia)
    assert told["kind"] == "causerie" and "lettre" not in json.dumps(told, ensure_ascii=False)
    assert "lettre" not in json.dumps([one.payload for one in db_session.query(JourNews)])


def test_a_long_conversation_from_before_is_not_told_when_the_scene_is_played_again_in_few_words(db_session):
    key, talk = next((key, talk) for key, talk in talks()["talks"].items() if talk["who"] == "margaux")
    turns = range(max(2, len(talk["turns"])))
    words = "je cherche une vieille lettre bleue dans le petit café parce que mon amie pense encore souvent à cette belle histoire triste"
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon")
    _round(db_session, leon, talks={key: [_entry(turn, words) for turn in turns]}, at=-5)
    _round(db_session, leon, talks={key: [_entry(turn, "Oui, merci.") for turn in turns]})
    _evening(db_session, leon)
    assert _evening(db_session, mia) is None


# -- «Je le raconte ?» ---------------------------------------------------------


@pytest.fixture
def slipped(db_session):
    mia, leon = _in(db_session, "Mia"), _in(db_session, "Leon")
    key = next(key for key, talk in talks()["talks"].items() if talk["who"] == "marchand")
    _round(db_session, leon, talks={key: [_entry(0, "Tu as la clé ?")]})
    return db_session, mia, leon


def test_an_embarrassing_thing_is_told_only_after_a_yes(slipped):
    db, mia, leon = slipped
    asked = _evening(db, leon)
    assert asked["kind"] == "ask" and asked["who"] == "margaux"
    assert asked["told"]["de"].startswith("Leon hat Monsieur Marchand geduzt."), "exactly what the others would read"
    assert _evening(db, mia) is None, "asked is not told"
    news = db.query(JourNews).one()
    assert voisins.permit(db, user=mia, news_id=news.id, yes=True, now=T0) is False, "nobody answers for somebody else"
    assert voisins.permit(db, user=leon, news_id=news.id, yes=True, now=T0) is True
    told = _evening(db, mia)
    assert told["line"] == asked["told"] and told["person"]["name"] == "Leon"


def test_a_no_stays_in_the_house_and_is_not_asked_again(slipped):
    db, mia, leon = slipped
    _evening(db, leon)
    assert voisins.permit(db, user=leon, news_id=db.query(JourNews).one().id, yes=False, now=T0)
    db.commit()
    assert _evening(db, mia) is None
    assert _evening(db, leon, at=1) is None and _evening(db, leon, at=9) is None
    assert voisins.permit(db, user=leon, news_id=db.query(JourNews).one().id, yes=True) is False, "a no is not turned round later"


def test_no_answer_is_asked_once_more_and_then_a_no(slipped):
    db, mia, leon = slipped
    assert _evening(db, leon)["kind"] == "ask"
    assert _evening(db, leon, at=1)["kind"] == "ask"
    assert _evening(db, leon, at=2) is None
    assert db.query(JourNews).one().state == "kept"
    assert _evening(db, mia, at=2) is None


@pytest.mark.parametrize("entry", [
    _entry(0, "Vous avez la clé ?"), _entry(0, "Odile m’a dit : « Tu es en retard. »"), _entry(0, "Tu as la clé ?", helped=True),
    _entry(0, "Tu as la clé ?", on=False), _entry(0, "Tu vois, vous avez raison."), _entry(0, "La statue est belle."),
])
def test_only_a_real_slip_is_asked_about(db_session, entry):
    leon = _in(db_session, "Leon")
    key = next(key for key, talk in talks()["talks"].items() if talk["who"] == "marchand")
    _round(db_session, leon, talks={key: [entry]})
    assert _evening(db_session, leon) is None


def test_whoever_is_said_tu_to_anyway_is_no_slip(db_session):
    leon = _in(db_session, "Leon")
    key = next(key for key, talk in talks()["talks"].items() if talk["who"] == "margaux")
    _round(db_session, leon, talks={key: [_entry(0, "Tu as la clé ?")]})
    assert _evening(db_session, leon) is None
    assert set(voisins.book()["tu"]) <= {who for who, card in talks()["characters"].items() if card["address"] == "vous"}


# -- the same mistake, and hats ------------------------------------------------


def test_the_same_mistake_is_a_number_that_names_nobody(db_session):
    people = [_in(db_session, name) for name in ("Mia", "Leon", "Ana", "Paul", "Ida")]
    for user in people[:3]:
        _round(db_session, user, wrong=["r:7"], right=["r:8"])
    for user in people[3:]:
        _round(db_session, user, wrong=["r:9"])
    for user in people[3:] + people[1:3]:
        assert _evening(db_session, user) is None, "one other is too few"
    told = _evening(db_session, people[0])
    assert told["kind"] == "pareil" and told["person"] is None and told["sentence"] == {"fr": "Phrase r:7.", "tr": "Satz r:7."}
    assert re.search(r"deux", told["line"]["fr"], re.IGNORECASE)
    assert not any(name in json.dumps(told, ensure_ascii=False) for name in ("Leon", "Ana", "Paul", "Ida"))
    assert _evening(db_session, people[0], at=1) is None, "the same sentence is not told twice"


def test_whoever_has_not_practised_does_not_hide_who_it_was(db_session):
    """Mia knows that Paul has only just moved in: «two others» would be Leon and Ana."""

    mia, leon, ana, _paul, _ida = (_in(db_session, name) for name in ("Mia", "Leon", "Ana", "Paul", "Ida"))
    for user in (mia, leon, ana):
        _round(db_session, user, wrong=["r:7"])
    assert [_evening(db_session, user) for user in (leon, ana, mia)] == [None, None, None]


@pytest.mark.parametrize("name", ["\u3164", "Mia\u3164", "Mi\u0430", "\U0001d40c\U0001d422\U0001d41a", "\ufdfa" * 6, "Mia\u202e", "Mia\u200b"])
def test_nobody_can_look_like_somebody_else_or_like_nobody(name):
    with pytest.raises(voisins.NameRefused):
        voisins.clean(name)


def test_letters_that_look_alike_are_one_name(db_session):
    _in(db_session, "Mia")
    for name in ("M\u0131a", "MÍA", "m i a"):
        with pytest.raises(voisins.NameTaken):
            _in(db_session, name)
    assert voisins.clean("Zoë Müller-Łuk") == "Zoë Müller-Łuk"


def test_the_people_come_by_name_not_by_who_was_here_last(db_session):
    mia, *_others = (_in(db_session, name) for name in ("Mia", "Zoé", "Ana", "Élie"))
    assert [one["name"] for one in voisins.house(db_session, user=mia)["people"]] == ["Ana", "Élie", "Zoé"]


def test_the_number_is_not_told_when_it_would_be_everybody(db_session):
    people = [_in(db_session, name) for name in ("Mia", "Leon", "Ana")]
    for user in people:
        _round(db_session, user, wrong=["r:7"])
    assert [_evening(db_session, user) for user in reversed(people)] == [None, None, None]


def test_a_hat_is_raised_once_and_told_once(db_session):
    mia, leon, ana = _in(db_session, "Mia"), _in(db_session, "Leon"), _in(db_session, "Ana")
    _play(db_session, leon, {"canal": 700})
    news = db_session.query(JourNews).one()
    assert voisins.raise_hat(db_session, user=mia, news_id=news.id) is False, "not told yet"
    for user in (mia, ana):
        assert _evening(db_session, user)["hat"] is True
        assert voisins.raise_hat(db_session, user=user, news_id=news.id) and voisins.raise_hat(db_session, user=user, news_id=news.id)
    db_session.commit()
    told = _evening(db_session, leon)
    assert told["kind"] == "chapeau" and "Ana und Mia" in told["line"]["de"] and "Ana et Mia" in told["line"]["fr"], "in the same moment: by their names"
    assert _evening(db_session, leon, at=1) is None


def test_many_names_are_put_together():
    assert voisins._together(["A"], "de") == "A"
    assert voisins._together(["A", "B", "C"], "fr") == "A, B et C"
    assert voisins._together(["A", "B", "C", "D"], "de") == "A, B und zwei andere"


# -- the book ------------------------------------------------------------------


def _lines(node):
    if isinstance(node, dict) and "fr" in node:
        yield node
    elif isinstance(node, dict | list):
        for one in node.values() if isinstance(node, dict) else node:
            yield from _lines(one)


def test_the_slate_here_is_the_slate_there():
    source = (ROOT / "web-frontend/components/jour/salle/tableau.ts").read_text(encoding="utf-8").split("TABLEAU: Record")[1]
    there = {game: tuple((who, int(points)) for who, points in re.findall(r"who: '(\w+)', points: (\d+)", part)) for game, part in re.findall(r"^  (\w+): \[(.*?)^  \]", source, re.M | re.S)}
    assert there == voisins.SLATE
    for passed in ({who for who, _ in row} for row in voisins.SLATE.values()):
        assert passed == set(voisins.book()["passe"])


def test_every_line_can_be_said_about_everybody():
    lines = list(_lines(voisins.book()))
    assert len(lines) > 25
    for line in lines:
        fr = line["fr"]
        assert all(line[lang].strip() for lang in ("fr", "de", "en")), fr
        assert {*re.findall(r"\{\w+\}", fr)} == {*re.findall(r"\{\w+\}", line["de"])} == {*re.findall(r"\{\w+\}", line["en"])}, fr
        assert not re.search(r"\b(de|que|le|la|du|au|à la) \{nom\}", fr), f"«{fr}»: d’Ana, qu’Ana"
        assert not re.search(r"\{nom\} (est|s’est) (?!devant)", fr), f"«{fr}»: a man or a woman?"
        # the hat of Monsieur Marchand is an «ihn», and so is he himself
        rest = re.sub(r"Hinter ihm|behind him|habe ich ihn", "", f"{line['de']} {line['en']}")
        assert "{nom}" not in fr or not re.search(r"\b(er|sie|ihm|ihn|ihr|ihre|sein|seine|he|she|his|him|her)\b", rest, re.IGNORECASE), fr
        assert "'" not in fr + line["de"] + line["en"], fr


# -- over the wire -------------------------------------------------------------


def test_the_house_over_the_wire(client: TestClient, db_session):
    def head() -> dict:
        return {"Authorization": f"Bearer {_token(client)}"}

    one, two = head(), head()
    base = "/api/v1/jour/neighbours"
    assert client.get(base, headers=one).json() == {"on": True, "joined": False, "name": "", "count": 0, "people": []}
    assert client.put(base, headers=one, json={"name": "Mia"}).json()["joined"] is True
    assert client.put(base, headers=two, json={"name": "mia"}).status_code == 409
    assert client.put(base, headers=two, json={"name": "@"}).status_code == 422
    assert [one["name"] for one in client.put(base, headers=two, json={"name": "Leon"}).json()["people"]] == ["Mia"]
    owner = client.get("/api/v1/jour/state", headers=two).json()["owner"]
    kept = client.put("/api/v1/jour/state", headers=two, json={"owner": owner, "rev": 0, "etat": {"jeux": {"best": {"canal": 700}}}})
    assert kept.status_code == 200
    told = client.post(f"{base}/evening", headers=one).json()["item"]
    assert told["person"]["name"] == "Leon" and told["hat"] == (told["kind"] != "emmenage")
    assert client.post(f"{base}/evening", headers=one).json() == {"item": None}
    assert client.post(f"{base}/news/{told['id']}/hat", headers=one).status_code == 204
    assert client.post(f"{base}/news/{told['id']}/hat", headers=two).status_code == 404
    assert client.post(f"{base}/news/{told['id']}/permission", headers=one, json={"yes": True}).status_code == 404
    assert client.delete(base, headers=two).json()["joined"] is False
    assert client.get(base, headers=one).json()["people"] == []


def test_what_is_kept_is_in_the_export(db_session):
    leon = _in(db_session, "Leon")
    _play(db_session, leon, {"canal": 700})
    export = "".join(learner_records_json(db_session, user_id=leon.id))
    assert "jour_neighbours" in export and "passe:canal:gus" in export
