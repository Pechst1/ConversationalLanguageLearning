"""«Le jour» — the daily session's practice, its answers and where the learner stands.

No route here calls a model or costs money: words, rules and grading are all the app's own.
"""
from __future__ import annotations

from typing import Any, Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.api.v1.endpoints.atelier import get_atelier_user
from app.db.models.user import User

router = APIRouter(prefix="/jour", tags=["jour"])


class StoryWordIn(BaseModel):
    fr: str = Field(..., min_length=1, max_length=80)
    tr: str = Field(..., min_length=1, max_length=160)
    line: str = Field(..., min_length=1, max_length=300)
    line_tr: str = Field("", max_length=300)
    form: str | None = Field(None, max_length=80)


class PracticeRequest(BaseModel):
    day: int = Field(..., ge=1, le=999)
    #: Catalogue ids of the rules the story day turns on, in the order it wants them.
    rules: list[str] = Field(default_factory=list, max_length=6)
    words: list[StoryWordIn] = Field(default_factory=list, max_length=20)


class Answer(BaseModel):
    id: str = Field(..., min_length=1, max_length=120)
    format: Literal["choose", "tiles", "type", "fix", "write", "line", "hear"]
    #: Empty when the learner did not know.
    answer: str = Field("", max_length=300)
    ms: int | None = Field(None, ge=0)


class AnswersRequest(BaseModel):
    answers: list[Answer] = Field(..., min_length=1, max_length=120)


class FinishRequest(BaseModel):
    practice_id: UUID | None = None


@router.post("/practice")
def open_practice(
    payload: PracticeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """Today's round for this story day; asked again, the same round with its answers."""

    from app.services.jour.practice import StoryWord, open_round

    opened = open_round(
        db,
        user=current_user,
        day=payload.day,
        rules=payload.rules,
        words=[StoryWord(**word.model_dump()) for word in payload.words],
    )
    db.commit()
    return opened


@router.post("/practice/{practice_id}/answers")
def answer_practice(
    practice_id: UUID,
    payload: AnswersRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    from app.services.jour.practice import record_answers, round_of

    session = round_of(db, user=current_user, round_id=practice_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Practice round not found")
    results = record_answers(
        db, user=current_user, session=session, answers=[answer.model_dump() for answer in payload.answers]
    )
    db.commit()
    return {"results": results}


@router.post("/finish")
def finish_day(
    payload: FinishRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The session is over: the day counts, and here is where the learner stands."""

    from app.services.jour.practice import finish_round, round_of
    from app.services.jour.standing import standing
    from app.services.streak import record_practice_day

    if payload.practice_id is not None:
        session = round_of(db, user=current_user, round_id=payload.practice_id)
        if session is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Practice round not found")
        finish_round(db, user=current_user, session=session)
    record_practice_day(db, current_user)
    db.commit()
    return standing(db, user=current_user)


@router.get("/standing")
def read_standing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    from app.services.jour.standing import standing

    return standing(db, user=current_user)
