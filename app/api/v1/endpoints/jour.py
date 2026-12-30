"""«Le jour» — the daily session's practice, its answers and where the learner stands.

Words, rules and grading are all the app's own. Only the conversation (``/talk``) asks a model, and only
its answers are spoken by one; without them the session plays what is written. What the learner says aloud
(``/listen``) comes back as text; without it they type.
"""
from __future__ import annotations

from typing import Annotated, Any, Literal
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Query,
    Response,
    UploadFile,
    status,
)
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_db, get_llm_service
from app.api.v1.endpoints.atelier import get_atelier_user
from app.db.models.atelier import AtelierSession
from app.db.models.user import User
from app.services.llm_service import LLMService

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
    #: The story rests today: only what was learned before, nothing new.
    review: bool = False


class Answer(BaseModel):
    id: str = Field(..., min_length=1, max_length=120)
    format: Literal["card", "judge", "choose", "tiles", "type", "fix", "write", "line", "hear"]
    #: Empty when the learner did not know.
    answer: str = Field("", max_length=300)
    ms: int | None = Field(None, ge=0)


class AnswersRequest(BaseModel):
    answers: list[Answer] = Field(..., min_length=1, max_length=120)


class ExamAnswer(BaseModel):
    id: str = Field(..., min_length=1, max_length=120)
    #: Empty when the learner did not know.
    answer: str = Field("", max_length=300)


class ExamRequest(BaseModel):
    answers: list[ExamAnswer] = Field(..., min_length=1, max_length=20)


class TalkRequest(BaseModel):
    talk: str = Field(..., min_length=1, max_length=40)
    turn: int = Field(..., ge=0, le=9)
    text: str = Field(..., min_length=1, max_length=300)
    #: The second try at the same question.
    again: bool = False
    #: The words were on the table, or somebody had suggested the sentence.
    helped: bool = False
    #: It was said aloud: the spelling is the recogniser's. A phone that does not know says nothing.
    spoken: bool | None = None
    #: What the learner decided on earlier days (``secret`` → ``garder``).
    chosen: dict[str, str] = Field(default_factory=dict, max_length=60)


class Share(BaseModel):
    right: int = Field(0, ge=0, le=500)
    asked: int = Field(0, ge=0, le=500)


class EpisodeResult(BaseModel):
    """How an episode went, for the comparison at the end of the season."""

    day: int = Field(..., ge=1, le=500)
    version: Literal["A1", "A2", "B1"]
    #: What was understood by ear alone, and what was asked in all, at the first try.
    heard: Share = Field(default_factory=Share)
    first: Share = Field(default_factory=Share)
    said: int = Field(0, ge=0, le=500)
    aloud: int = Field(0, ge=0, le=500)
    #: The learner's own sentences.
    sentences: list[str] = Field(default_factory=list, max_length=20)


class FinishRequest(BaseModel):
    practice_id: UUID | None = None
    episode: EpisodeResult | None = None


class LevelRequest(BaseModel):
    """Where a learner begins, or begins again a little higher or lower."""

    level: Literal["A1", "A2", "B1", "B2", "C1"]
    #: The short check before the first episode, the learner's own choice, or what they said about an episode.
    how: Literal["check", "chosen", "felt"]
    #: The check: how many of its questions were right.
    result: Share | None = None
    #: After which episode, and how it was.
    day: int | None = Field(None, ge=1, le=500)
    felt: Literal["easy", "right", "hard"] | None = None


class SpeedRequest(BaseModel):
    """How fast somebody wants to go."""

    pace: Literal["ruhig", "normal", "schnell"]


class StateRequest(BaseModel):
    #: The revision this phone has seen; 0 for none.
    rev: int = Field(..., ge=0)
    #: Whose story it is, as the phone knows it: never written into another account.
    owner: str = Field(..., max_length=64)
    #: What the session remembers (``components/jour/carnet.ts``).
    etat: dict[str, Any]


class StateView(BaseModel):
    #: Whose story it is: a phone may be used by somebody else tomorrow.
    owner: str
    rev: int
    etat: dict[str, Any] | None


class Said(BaseModel):
    fr: str
    de: str
    en: str


class Neighbour(BaseModel):
    """What the others see of a learner who said yes, and nothing else."""

    id: str
    name: str
    avatar: dict[str, Any] | None


class NeighbourOnSlate(Neighbour):
    best: dict[str, int]


class NeighboursView(BaseModel):
    on: bool
    joined: bool
    #: The learner's own name in the house; before they move in, the one to suggest.
    name: str
    count: int
    people: list[NeighbourOnSlate]


class MoveIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=60)


class SentenceSaid(BaseModel):
    fr: str
    tr: str


class Told(BaseModel):
    kind: str
    id: str | None
    who: str
    face: str
    line: Said
    #: What the others would be told, where the learner is asked first.
    told: Said | None
    person: Neighbour | None
    sentence: SentenceSaid | None
    hat: bool


class EveningView(BaseModel):
    item: Told | None


class Permission(BaseModel):
    yes: bool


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
        review=payload.review,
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
    from app.services.jour.practice import gold_of, record_answers, round_of

    session = round_of(db, user=current_user, round_id=practice_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Practice round not found")
    before = gold_of(session, keys := [answer.id for answer in payload.answers])
    results = record_answers(
        db, user=current_user, session=session, answers=[answer.model_dump() for answer in payload.answers]
    )
    db.commit()
    # what was new in this request: sent twice, it pays (and says so) once
    return {"results": results, "gold": gold_of(session, keys) - before}


@router.post("/practice/{practice_id}/talk")
def talk(
    practice_id: UUID,
    payload: TalkRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """A character answers the learner's own sentence; ``reply: null`` when the written answer has to do."""

    from app.db.savepoint import run_best_effort
    from app.services.jour.cours import FRENCH
    from app.services.jour.maison import pay_reply
    from app.services.jour.niveau import note_sentence
    from app.services.jour.practice import language_of, round_of
    from app.services.jour.talk import respond

    reply = respond(
        db, user=current_user, round_id=practice_id, key=payload.talk, turn=payload.turn, text=payload.text, chosen=payload.chosen, again=payload.again,
        helped=payload.helped, spoken=payload.spoken,
    )
    if reply is not None:
        reply = {**reply, "gold": 0}
        # the second time anything is let be, so it proves nothing
        if reply["on"] and not payload.again:
            if not payload.helped:
                def note() -> list[int]:
                    session = round_of(db, user=current_user, round_id=practice_id, lock=False)
                    language = language_of(session) if session is not None else FRENCH
                    return note_sentence(db, user=current_user, text=payload.text, better=reply["better"], language=language)

                # what it proves must never cost the learner the answer
                run_best_effort(db, "jour: sentence", note, default=[])
            reply["gold"] = pay_reply(
                db, user=current_user, round_id=practice_id, key=payload.talk, turn=payload.turn, text=payload.text, helped=payload.helped
            )
            db.commit()
    return {"reply": reply}


@router.post("/practice/{practice_id}/listen")
def listen(
    practice_id: UUID,
    file: Annotated[UploadFile, File()],
    expected: Annotated[list[str] | None, Form()] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
    llm: LLMService = Depends(get_llm_service),
) -> dict[str, str]:
    """What the learner has just said, as text (empty when nobody spoke). ``expected``: the lines on the screen.

    The recording is not kept and nothing is said about how it was pronounced.
    """

    from app.services.jour.practice import round_of

    session = round_of(db, user=current_user, round_id=practice_id, lock=False)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Practice round not found")
    return _heard(db, user=current_user, session=session, file=file, expected=expected, llm=llm)


def _heard(db: Session, *, user: User, session: AtelierSession | None, file: UploadFile, expected: list[str] | None, llm: LLMService) -> dict[str, str]:
    from app.services.jour.ear import MAX_BYTES, NotHeard, hear
    from app.services.llm_service import LLMProviderError

    if not (file.content_type or "").startswith("audio/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Not a recording")
    try:
        text = hear(
            db, user=user, session=session, content=file.file.read(MAX_BYTES + 1), filename=file.filename,
            content_type=file.content_type, expected=expected or [], llm=llm,
        )
    except NotHeard as refused:
        raise HTTPException(status_code=refused.status_code, detail=refused.code) from refused
    except LLMProviderError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="jour_ear_failed") from exc
    return {"text": text}


@router.get("/practice/{practice_id}/voice/{clip_id}")
def talk_voice(
    practice_id: UUID,
    clip_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> Response:
    from app.services.jour.practice import round_of
    from app.services.jour.talk import voice

    session = round_of(db, user=current_user, round_id=practice_id, lock=False)
    try:
        clip = voice(db, user=current_user, session=session, clip_id=clip_id) if session is not None else None
    except KeyError:
        session = None
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Nobody said that")
    db.commit()
    if clip is None:  # speech is switched off or failed: the character is read, not heard
        return Response(status_code=status.HTTP_204_NO_CONTENT)
    return Response(content=bytes(clip.audio), media_type=clip.content_type or "audio/mpeg", headers={"Cache-Control": "private, max-age=86400"})


@router.post("/finish")
def finish_day(
    payload: FinishRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The session is over: the day counts, and here is where the learner stands and what the house holds."""

    from app.db.savepoint import run_best_effort
    from app.services.analytics import AnalyticsService
    from app.services.cefr_progress import measure_up
    from app.services.jour.cours import FRENCH
    from app.services.jour.etat import garder_bilan
    from app.services.jour.ligne import note
    from app.services.jour.maison import house
    from app.services.jour.practice import finish_round, language_of, round_of
    from app.services.jour.standing import standing
    from app.services.streak import local_today, record_practice_day

    session = None
    if payload.practice_id is not None:
        session = round_of(db, user=current_user, round_id=payload.practice_id)
        if session is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Practice round not found")
        finish_round(db, user=current_user, session=session)
    record_practice_day(db, current_user)
    # words and rules may have opened the exam: from now on it stays open
    run_best_effort(db, "jour: level", lambda: measure_up(db, current_user, source="jour"), default=None)
    db.commit()
    AnalyticsService(db).invalidate_user_cache(current_user.id)  # the Relevé's numbers are kept for 15 minutes
    stand = standing(db, user=current_user)
    if session is not None and language_of(session) == FRENCH:
        note(session, stand=stand, today=local_today(current_user))
        db.commit()
    if (played := payload.episode) is not None:
        garder_bilan(
            db, user=current_user, day=played.day, version=played.version, sentences=played.sentences, standing=stand,
            tally={"heard": played.heard.model_dump(), "first": played.first.model_dump(), "said": played.said, "aloud": played.aloud},
        )
        db.commit()
    return {**stand, "house": house(db, user=current_user)}


@router.post("/level")
def set_level(
    payload: LevelRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The level the exercises begin at. ``set`` is false where an exam has already said more than a short check can."""

    from app.api.v1.endpoints.users import _invalidate_user_cache
    from app.services.jour.entree import begin_at
    from app.services.jour.standing import standing

    said = payload.model_dump(exclude={"level", "how"}, exclude_none=True)
    kept = begin_at(db, user=current_user, level=payload.level, how=payload.how, said=said)
    db.commit()
    _invalidate_user_cache(current_user.id)
    return {"set": kept, "standing": standing(db, user=current_user)}


@router.post("/speed")
def set_speed(
    payload: SpeedRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The learner's speed, from the next round on; the answer says where they stand with it."""

    from app.api.v1.endpoints.users import _invalidate_user_cache
    from app.services.jour.allure import choose
    from app.services.jour.standing import standing

    choose(db, user=current_user, pace=payload.pace)
    db.commit()
    _invalidate_user_cache(current_user.id)
    return standing(db, user=current_user)


@router.get("/state", response_model=StateView)
def read_state(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """How far the story is; ``etat`` is null for somebody who has not begun."""

    from app.services.jour import etat

    return etat.view(current_user, etat.read(db, user=current_user))


@router.put("/state", response_model=StateView, responses={409: {"model": StateView, "description": "More was played elsewhere: here it is"}})
def write_state(
    payload: StateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> Any:
    from app.db.savepoint import run_best_effort
    from app.services.jour import etat, voisins

    try:
        state = etat.write(db, user=current_user, owner=payload.owner, rev=payload.rev, etat=payload.etat)
    except etat.TooMuch as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_413_CONTENT_TOO_LARGE, detail="jour_state_too_large") from exc
    except etat.Overtaken as newer:
        kept = etat.view(current_user, newer.state)
        db.rollback()
        return JSONResponse(kept, status_code=status.HTTP_409_CONFLICT)
    view = etat.view(current_user, state)
    run_best_effort(db, "jour: neighbours", lambda: voisins.notice(db, user=current_user, etat=payload.etat), default=None)
    db.commit()
    return view


@router.get("/season")
def read_season(current_user: User = Depends(get_atelier_user)) -> dict[str, Any]:
    """The episodes there are (``scripts/jour-saison.mjs`` in the front end writes the list)."""

    from app.services.jour.saison import season

    return season()


@router.get("/episodes/{n}/{version}")
def read_episode(n: int, version: str, current_user: User = Depends(get_atelier_user)) -> FileResponse:
    from app.services.jour.saison import script

    return _file(script(n, version), "application/json")


@router.get("/voices/{pack}")
def read_voices(pack: int, current_user: User = Depends(get_atelier_user)) -> FileResponse:
    from app.services.jour.saison import voices

    return _file(voices(pack), "audio/mpeg")


def _file(path: Any, kind: str) -> FileResponse:
    if path is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not written yet")
    return FileResponse(path, media_type=kind, headers={"Cache-Control": "private, max-age=3600"})


@router.get("/standing")
def read_standing(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    from app.services.jour.standing import standing

    return standing(db, user=current_user)


@router.get("/games")
def read_games(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """What the games are played with: this learner's own weak spots. Nothing is written."""

    from app.services.jour.ear import enabled
    from app.services.jour.jeux import play

    # as in the day: whoever switched «Laut antworten» off in the settings writes here too
    return {**play(db, user=current_user), "aloud": enabled() and current_user.voice_input_enabled is not False}


@router.post("/games/listen")
def listen_in_a_game(
    file: Annotated[UploadFile, File()],
    expected: Annotated[list[str] | None, Form()] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
    llm: LLMService = Depends(get_llm_service),
) -> dict[str, str]:
    """The same as ``listen`` for what is said in a game, which has no round."""

    return _heard(db, user=current_user, session=None, file=file, expected=expected, llm=llm)


@router.get("/collection/grammar")
def read_grammar(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The rules by topic, over every level, and how far this learner is with each."""

    from app.services.jour.collection import grammar

    return grammar(db, user=current_user)


@router.get("/collection/words")
def read_words(
    group: Literal["nailed", "understood", "shaky"] = "understood",
    q: str = Query(default="", max_length=60),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """A page of the learner's words, or what a search finds among all of them."""

    from app.services.jour.collection import words

    return words(db, user=current_user, group=group, q=q, offset=offset)


@router.post("/exam", responses={409: {"description": "Words and rules are not there yet, or the last try is less than a week ago"}})
def open_an_exam(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The exam at the end of the level; opened again before it is handed in, the same one."""

    from app.services.jour.examen import NotOpen, open_exam

    try:
        exam = open_exam(db, user=current_user)
    except NotOpen as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="jour_exam_not_open") from exc
    db.commit()
    return exam


@router.post("/exam/{exam_id}")
def hand_in_an_exam(
    exam_id: UUID,
    payload: ExamRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    from app.services.jour.examen import NotOpen, exam_of, hand_in

    session = exam_of(db, user=current_user, exam_id=exam_id)
    if session is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exam not found")
    try:
        result = hand_in(db, user=current_user, session=session, answers={answer.id: answer.answer for answer in payload.answers})
    except NotOpen as exc:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="jour_exam_not_open") from exc
    db.commit()
    return result


@router.get("/house")
def read_house(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    from app.services.jour.maison import house

    return house(db, user=current_user)


@router.post("/doors/{door}")
def open_a_door(
    door: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """A story of five evenings, for good; asked again, it is simply open."""

    from app.services.jour.maison import NotEnough, open_door

    try:
        opened = open_door(db, user=current_user, door=door)
    except KeyError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Nobody lives there yet") from exc
    except NotEnough as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="jour_not_enough_gold") from exc
    db.commit()
    return opened


# -- the neighbours (app/services/jour/voisins.py) -----------------------------


@router.get("/neighbours", response_model=NeighboursView)
def read_neighbours(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """Who else lives in the house, for whoever lives there; for anybody else only how many."""

    from app.services.jour import voisins

    return voisins.house(db, user=current_user)


@router.put("/neighbours", response_model=NeighboursView, responses={409: {"description": "Somebody in the house has this name"}})
def move_in(
    payload: MoveIn,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The learner wants to be seen under this name, and sees the others; or takes another name."""

    from app.services.jour import voisins

    if not voisins.enabled():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="neighbours_off")
    try:
        voisins.move_in(db, user=current_user, name=payload.name)
    except voisins.NameRefused as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail="neighbour_name_refused") from exc
    except voisins.NameTaken as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="neighbour_name_taken") from exc
    db.commit()
    return voisins.house(db, user=current_user)


@router.delete("/neighbours", response_model=NeighboursView)
def move_out(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """Nobody sees the learner any more; everything that was noted for the others is gone."""

    from app.services.jour import voisins

    voisins.move_out(db, user=current_user)
    db.commit()
    return voisins.house(db, user=current_user)


@router.post("/neighbours/evening", response_model=EveningView)
def tell_in_the_evening(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> dict[str, Any]:
    """The one thing somebody of the house tells at the end of a day; ``null`` when there is nothing good to tell."""

    from app.services.jour import voisins

    item = voisins.evening(db, user=current_user)
    db.commit()
    return {"item": item}


@router.post("/neighbours/news/{news_id}/permission", status_code=status.HTTP_204_NO_CONTENT)
def answer_the_question(
    news_id: UUID,
    payload: Permission,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> None:
    """«Je le raconte ?» Without a yes nobody is ever told."""

    from app.services.jour import voisins

    if not voisins.permit(db, user=current_user, news_id=news_id, yes=payload.yes):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Nothing was asked")
    db.commit()


@router.post("/neighbours/news/{news_id}/hat", status_code=status.HTTP_204_NO_CONTENT)
def raise_a_hat(
    news_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_atelier_user),
) -> None:
    """«Chapeau !» for something the learner has just been told."""

    from app.services.jour import voisins

    if not voisins.raise_hat(db, user=current_user, news_id=news_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Nothing was told")
    db.commit()
