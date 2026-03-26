from enum import Enum
from typing import Optional, TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship

if TYPE_CHECKING:
    from .analyse import Analyse

class ClauseType(str, Enum):
    abusive = "abusive"
    third_party = "third_party"
    personal_data = "personal_data"
    retention = "retention"
    recourse = "recourse"

class Clause(SQLModel, table=True):
    __tablename__ = "clauses"
    id: Optional[int] = Field(default=None, primary_key=True)
    type: ClauseType
    content: str
    severity: str
    score_impact: int
    
    analyse_id: int = Field(foreign_key="analyses.id")
    
    analyse: Optional["Analyse"] = Relationship(back_populates="clauses")