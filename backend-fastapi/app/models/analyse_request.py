from sqlmodel import SQLModel, Field

class AnalyseRequest(SQLModel):
    cgv_text: str = Field(..., description="Le texte brut des CGV à analyser")
    site_url: str = Field(default="unknown", description="L'URL ou le nom du site")