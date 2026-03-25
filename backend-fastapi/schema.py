from pydantic import BaseModel, Field
from typing import List

class AnalyzeRequest(BaseModel):
    cgv_text: str = Field(..., description="Le texte brut des CGV à analyser")
    site_url: str = Field(default="unknown", description="L'URL ou le nom du site")

class Clause(BaseModel):
    type: str = Field(description="personal_data|third_party|abusive|retention|recourse")
    content: str = Field(description="Résumé de la clause en français")
    severity: str = Field(description="high|medium|low")
    score_impact: int = Field(description="-20|-10|-3")

class AnalysisResponse(BaseModel):
    site: str
    analyzed_at: str
    clauses: List[Clause]
    global_score: int
    rating: str = Field(description="red|orange|green")