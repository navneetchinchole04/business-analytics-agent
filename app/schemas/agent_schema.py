from pydantic import BaseModel


class AgentQuestion(BaseModel):
    question: str