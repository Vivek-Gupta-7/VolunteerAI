from pydantic import BaseModel
from typing import List, Optional

class NeedRequest(BaseModel):
    text: str

class Need(BaseModel):
    need_id: Optional[str] = None
    title: str
    category: str
    location: str
    affected_count: int
    description: str
    urgency_score: Optional[int] = None
    urgency_reason: Optional[str] = None

class PrioritizeRequest(BaseModel):
    needs: List[Need]

class Volunteer(BaseModel):
    name: str
    skills: str
    location: str

class MatchRequest(BaseModel):
    needs: List[Need]
    volunteers: List[Volunteer]
