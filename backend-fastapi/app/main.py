from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List
import time
from database import create_db_and_tables
import os

# Imports LangChain pour Anthropic
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

# ⚠️ À METTRE DANS UN FICHIER .ENV DÈS QUE POSSIBLE
os.environ["ANTHROPIC_API_KEY"] = "***CLE_ANTHROPIC_SUPPRIMEE***"

app = FastAPI(
    title="ScanSafe API",
    description="Interface Backend pour l'analyse de CGV",
    version="0.1.0"
)

# SETUP DES CORS (Essentiel pour ton extension Chrome)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre en prod, mais parfait pour le hackathon
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MIDDLEWARE DE LOGGING
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response

# ==========================================
# SCHÉMAS DE DONNÉES (PYDANTIC)
# ==========================================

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

# ==========================================
# CONFIGURATION LANGCHAIN & PROMPT
# ==========================================

# Initialisation du LLM Claude (Haiku pour la vitesse)
llm = ChatAnthropic(
    model="claude-3-haiku-20240307", 
    temperature=0.1,
    max_tokens=4096
)

SYSTEM_PROMPT = """
# ROLE
Legal expert specialized in Terms of Service (ToS) analysis and personal data protection.

# TASK
Analyze the provided ToS text and extract ALL important clauses, categorized with severity scoring.

# CATEGORIES
## personal_data
Personal data collection and usage
- Data collected
- Usage methods
- User rights on data

## third_party
Data sharing or resale to third parties
- Partner sharing
- Third-party resale
- International transfers

## abusive
Potentially abusive or unbalanced clauses
- Limited recourse rights
- Unilateral modifications
- Excessive liability limitations

## retention
Data retention duration
- Storage duration
- Deletion conditions

## recourse
Rights of recourse and withdrawal
- Right of withdrawal
- Mediation and disputes
- Competent jurisdiction

# SEVERITY LEVELS
## high (impact: -20)
Concerning clause for user (strong negative impact)
## medium (impact: -10)
Clause to monitor (moderate impact)
## low (impact: -3)
Standard acceptable clause

# SCORING
Calculation: 100 + sum(score_impact of all clauses) Minimum: 0 Maximum: 100
Rating:
- `red` if score < 50
- `orange` if 50 <= score < 75
- `green` if score >= 75

# OUTPUT FORMAT
ALWAYS return valid JSON with this EXACT structure:
{{
  "site": "{site_name}",
  "analyzed_at": "ISO8601_timestamp",
  "clauses": [
    {{
      "type": "personal_data|third_party|abusive|retention|recourse",
      "content": "clause_summary_in_french",
      "severity": "high|medium|low",
      "score_impact": -20|-10|-3
    }}
  ],
  "global_score": 0-100,
  "rating": "red|orange|green"
}}

# CONSTRAINTS
- Minimum 3 clauses extracted
- Output ALWAYS in French
- If invalid or too short text: score=50, rating=orange, 1 explanatory clause
"""

parser = JsonOutputParser(pydantic_object=AnalysisResponse)

prompt_template = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("user", "TEXTE DES CGV À ANALYSER :\n\n{text}")
])

# Chaîne LangChain
analysis_chain = prompt_template | llm | parser

# ==========================================
# ROUTES
# ==========================================

@app.get("/health")
async def health_check():
    return {"status": "ok", "timestamp": time.time()}

@app.on_event("startup")
def on_startup():
    create_db_and_tables()

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_cgv(request: AnalyzeRequest):
    try:
        # Exécution de l'analyse avec Claude
        result = analysis_chain.invoke({
            "site_name": request.site_url,
            "text": request.cgv_text
        })
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur d'analyse LLM: {str(e)}")

# Pour lancer le serveur localement : uvicorn main:app --reload