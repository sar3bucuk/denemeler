from pydantic import BaseModel
from typing import Optional

class TextRequest(BaseModel):
    text: str

class RoutingResponse(BaseModel):
    category: str
    route_to: str
    sentiment: str
    confidence: Optional[float] = None  # AI modelinin güven skoru (0-1 arası)

