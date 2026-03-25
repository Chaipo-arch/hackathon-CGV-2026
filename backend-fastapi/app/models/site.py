from typing import Optional, List, TYPE_CHECKING
from sqlmodel import SQLModel, Field, Relationship

if TYPE_CHECKING:
    from .category import Category
    from .analyse import Analyse

class Site(SQLModel, table=True):
    __tablename__ = "sites"
    id: Optional[int] = Field(default=None, primary_key=True)
    url_policies: str
    name: str
    
    category_id: int = Field(foreign_key="categories.id")
    
    category: Optional["Category"] = Relationship(back_populates="sites")
    analyses: List["Analyse"] = Relationship(back_populates="site")