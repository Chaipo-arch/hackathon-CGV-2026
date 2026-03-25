from datetime import datetime, timezone
from typing import Optional, List, TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship

if TYPE_CHECKING:
    from .site import Site
    from .clause import Clause
    from .policy import Policy

class Analyse(SQLModel, table=True):
    __tablename__ = "analyses"
    id: Optional[int] = Field(default=None, primary_key=True)
    score: int
    date_analyse: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    site_id: int = Field(foreign_key="sites.id")
    
    site: Optional["Site"] = Relationship(back_populates="analyses")
    clauses: List["Clause"] = Relationship(back_populates="analyse")
    policy: Optional["Policy"] = Relationship(back_populates="analyse")