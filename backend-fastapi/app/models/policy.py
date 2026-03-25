from typing import Optional, TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship

if TYPE_CHECKING:
    from .analyse import Analyse

class Policy(SQLModel, table=True):
    __tablename__ = "policies"
    id: Optional[int] = Field(default=None, primary_key=True)
    raw_text: str
    
    # Contrainte unique=True pour transformer le lien en 1-1
    analyse_id: int = Field(foreign_key="analyses.id", unique=True)
    
    analyse: Optional["Analyse"] = Relationship(back_populates="policy")