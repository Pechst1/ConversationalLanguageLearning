"""#1151: the Journal's «One week later» answer was read by the basic check only.

Live walk 30 Nov 2026 (production, day 48), Cahier → Journal. The week-later line asked
«Et la semaine dernière, avec Augustin « Gus » de Roncourt ?» and the answer «La semaine
derniere, Gus a parle de la regle numero un, et je suis reste au Mistral.» came back with
«derniere → dernière» and «Some slips may be missing: only the basic check ran.» The retell
sent a minute later got the full check. The Journal had two inputs of written French and
two checks: the retell went to the model (``_settle_correction``), the week-later answer to
the rules only (``answer_followup``, #775), and the rules did not know «regle».

Done when: that answer is reported with at least «derniere → dernière», «regle → règle»,
«numero → numéro», and a test shows the week-later answer and the retell call the same
checker.
"""

from __future__ import annotations

import json
from datetime import timedelta

import pytest

from app.db.models.journal import JournalEntry
from app.services import correction_contract
from tests.test_journal import NOW, TODAY, _concept, _FakeCorrector, _journey, _service, _user

WEEK_LATER = "La semaine derniere, Gus a parle de la regle numero un, et je suis reste au Mistral."
MUST_FIX = {("derniere", "dernière"), ("regle", "règle"), ("numero", "numéro")}


@pytest.fixture(autouse=True)
def journal_table(db_engine):
    JournalEntry.__table__.create(bind=db_engine, checkfirst=True)
    yield


class _Recorder(_FakeCorrector):
    """The model, answering every text it is sent, and noting which texts those were."""

    def __init__(self, **kwargs) -> None:
        super().__init__(**kwargs)
        self.answers: list[str] = []

    def generate_error_detection(self, messages, **kwargs):
        payload = json.loads(messages[0]["content"])
        self.answers.append(str((payload.get("answer") or {}).get("text") or ""))
        return super().generate_error_detection(messages, **kwargs)


def _written(db_session, checker):
    user = _user(db_session)
    _journey(db_session, user, local_date=TODAY - timedelta(days=1), concept=_concept(db_session))
    service = _service(db_session, checker)
    entry = service.offer(user, now=NOW)
    entry = service.write(user, entry, text="J’ai promis à Romy de rapporter le livre mardi.")
    return user, service, entry


def _fixes(entry) -> set[tuple[str, str]]:
    return {
        (str(item.get("learner_text") or ""), str(item.get("corrected_target") or ""))
        for item in (entry.followup_recall or {}).get("errata") or []
    }


def test_the_week_later_answer_goes_to_the_checker_the_retell_went_to(db_session):
    checker = _Recorder()
    user, service, entry = _written(db_session, checker)
    assert checker.calls == 1, "the retell is read by the model"

    service.answer_followup(user, entry, text=WEEK_LATER)
    db_session.refresh(entry)

    assert checker.answers[1:] == [WEEK_LATER], (
        f"the week-later answer never reached the checker the retell went to: {checker.answers}"
    )
    assert entry.followup_recall.get("checked_by") == "model", entry.followup_recall
    assert MUST_FIX <= _fixes(entry), _fixes(entry)


def test_when_the_model_fails_the_basic_check_still_names_every_missing_accent(db_session):
    checker = _Recorder()
    user, service, entry = _written(db_session, checker)
    checker.fail = True

    service.answer_followup(user, entry, text=WEEK_LATER)
    db_session.refresh(entry)

    assert entry.followup_recall.get("checked_by") == "rules", entry.followup_recall
    assert MUST_FIX <= _fixes(entry), f"the basic check missed an accent: {_fixes(entry)}"


def test_the_basic_check_knows_regle_and_numero():
    edits = {(edit.span, edit.replacement) for edit in correction_contract.deterministic_edits(WEEK_LATER)}
    assert MUST_FIX <= edits, edits
