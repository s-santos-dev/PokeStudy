"""Formato do estado acadêmico e da progressão do Pokémon."""

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class StudyStatePayload(BaseModel):
    subjects: list[dict[str, Any]] = Field(default_factory=list)
    contents: list[dict[str, Any]] = Field(default_factory=list)
    activities: list[dict[str, Any]] = Field(default_factory=list)
    companion: dict[str, Any] | None = None
    total_xp: int = Field(default=0, ge=0, alias="totalXp")
    claimed_activity_ids: list[str] = Field(default_factory=list, alias="claimedActivityIds")
    xp_history: list[dict[str, Any]] = Field(default_factory=list, alias="xpHistory")

    model_config = {"populate_by_name": True}


class StudyStateResponse(BaseModel):
    state: StudyStatePayload
    updated_at: datetime
