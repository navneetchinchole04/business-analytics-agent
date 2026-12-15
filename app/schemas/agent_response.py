from pydantic import BaseModel
from typing import Any


class AgentResponse(BaseModel):
    question: str
    answer: str
    key_findings: list[str]
    recommendations: list[str]
    data: dict[str, Any]
    business_health: dict[str, Any] | None = None