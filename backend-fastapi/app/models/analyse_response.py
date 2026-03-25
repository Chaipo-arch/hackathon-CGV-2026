from sqlmodel import SQLModel, Field
from typing import List
from models.clause import Clause

class AnalyseResponse(SQLModel):
    """Objet principal renvoyé par l'API après analyse LLM"""
    site: str = Field(description="Nom ou URL du site analysé")
    analyzed_at: str = Field(description="Timestamp de l'analyse au format ISO8601")
    clauses: List[Clause] = Field(description="Liste des clauses importantes détectées")
    global_score: int = Field(description="Score final de 0 à 100")
    rating: str = Field(description="Couleur associée au score: red, orange, green")