"""Pydantic schemas for the Serial World spine."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field


class SerialStateRead(BaseModel):
    model_config = ConfigDict(extra="allow")


class ArcStage(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    summary: str
    sets: dict[str, Any] = Field(default_factory=dict)
    entry_requires: dict[str, Any] = Field(default_factory=dict)
    tentpole: bool = False


class SeasonArc(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    title: str
    characters: list[str] = Field(default_factory=list)
    stages: list[ArcStage] = Field(default_factory=list)
    min_episodes_between_stages: int = 3


class ArcStateEntry(BaseModel):
    model_config = ConfigDict(extra="allow")

    stage: str | None = None
    stage_index: int = -1
    advanced_at_episode: int = -1


class RelationshipEntry(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True, serialize_by_alias=True)

    closeness: int = Field(0, ge=0, le=5)
    register_value: str = Field("vous", alias="register")
    register_switch_episode: int | None = None
    last_summary: str = ""
    callbacks: list[str] = Field(default_factory=list, max_length=5)


class EpisodePlot(BaseModel):
    model_config = ConfigDict(extra="allow")

    arc_id: str | None = None
    stage_id: str | None = None
    stage_summary: str = ""
    characters: list[str] = Field(default_factory=list)


class EpisodeBPlot(BaseModel):
    model_config = ConfigDict(extra="allow")

    kind: str = "everyday"
    seed: str = ""


class EpisodeBrief(BaseModel):
    model_config = ConfigDict(extra="allow")

    episode_index: int
    beat: Literal["act", "see", "mission", "feuilleton"]
    mission_format: Literal["chat_message", "voicemail_reply", "email_formal", "admin_form", "phone_call"] = "chat_message"
    a_plot: EpisodePlot = Field(default_factory=EpisodePlot)
    b_plot: EpisodeBPlot = Field(default_factory=EpisodeBPlot)
    required_cast: list[str] = Field(default_factory=list)
    location_id: str | None = None
    structure: Literal["ensemble", "two_hander", "bottle", "callback_open", "news_edition"] = "ensemble"
    include_news_panel: bool = False
    include_choice_fork: bool = False
    stakes_level: int = 1
    hook_guidance: str = ""
    tentpole_reference: str | None = None
    next_beat_kind: Literal["mission", "feuilleton"] = "mission"




class SerialAvatarRequest(BaseModel):
    model_config = ConfigDict(extra="allow")

    mode: Literal["avatar", "pov"] = "avatar"
    description: str = Field(default="", max_length=500)
    reference_images: list[str] = Field(default_factory=list, max_length=3)
    avatar_builder: dict[str, Any] = Field(default_factory=dict)


__all__ = [
    "ArcStage",
    "ArcStateEntry",
    "EpisodeBPlot",
    "EpisodeBrief",
    "EpisodePlot",
    "RelationshipEntry",
    "SerialAvatarRequest",
    "SerialStateRead",
    "SeasonArc",
]
