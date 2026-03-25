from fastapi import FastAPI, Request, HTTPException, Depends
from sqlmodel import Session
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List,Optional
import time
from database import create_db_and_tables,get_session
import os
from models.clause import ClauseType

# Imports LangChain pour Anthropic
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

# CRUDs
from crud.analyse_crud import (
    create_analyse, get_analyse_by_id,
    get_analyses_by_site, get_all_analyses, delete_analyse
)
from crud.site_crud import (
    create_site, get_site_by_id, get_site_by_url,
    get_all_sites, delete_site
)
from crud.clause_crud import (
    create_clause, get_clauses_by_analyse,
    get_clauses_by_severity,get_all_clauses, delete_clause
)
from crud.policy_crud import (
    create_policy, get_policy_by_id, get_policy_by_analyse,get_all_policies, delete_policy
)
from crud.category_crud import (
    create_category, get_all_categories,
    get_category_by_id, delete_category
)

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

class ClauseOut(BaseModel):
    type: ClauseType
    content: str = Field(description="Résumé de la clause en français")
    severity: str = Field(description="high|medium|low")
    score_impact: int = Field(description="-20|-10|-3")

class ClauseCreate(BaseModel):
    type: ClauseType
    content: str
    severity: str
    score_impact: int

class AnalysisResponse(BaseModel):
    site: str
    analyzed_at: str
    clauses: List[ClauseOut]
    global_score: int
    rating: str = Field(description="red|orange|green")

class SiteCreate(BaseModel):
    url_policies: str
    name: str
    category_id: int

class SiteOut(BaseModel):
    id: int
    name: str
    url_policies: str
    category_id: Optional[int]

class AnalyseCreate(BaseModel):
    site_id: int
    score: int

class AnalyseOut(BaseModel):
    id: int
    site_id: int
    score: int
    date_analyse: str

class CategoryCreate(BaseModel):
    name: str

class CategoryOut(BaseModel):
    id: int
    name: str

class PolicyCreate(BaseModel):
    raw_text: str
    analyse_id :int

class PolicyOut(BaseModel):
    id: int
    raw_text: str
    analyse_id :int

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

# --- CATEGORIES ---

@app.get("/categories", response_model=List[CategoryOut], tags=["Categories"])
def list_categories(session: Session = Depends(get_session)):
    return get_all_categories(session)

@app.get("/categories/{category_id}", response_model=CategoryOut, tags=["Categories"])
def get_category(category_id: int, session: Session = Depends(get_session)):
    category = get_category_by_id(session, category_id)
    if not category:
        raise HTTPException(status_code=404, detail="Categorie introuvable")
    return category

@app.post("/categories", response_model=CategoryOut, tags=["Categories"])
def add_category(body: CategoryCreate, session: Session = Depends(get_session)):
    return create_category(session, name=body.name)

@app.delete("/categories/{category_id}", tags=["Categories"])
def remove_category(category_id: int, session: Session = Depends(get_session)):
    if not delete_category(session, category_id):
        raise HTTPException(status_code=404, detail="Catégorie introuvable")
    return {"deleted": True, "category_id": category_id}

# --- SITES ---

@app.get("/sites", response_model=List[SiteOut], tags=["Sites"])
def list_sites(session: Session = Depends(get_session)):
    return [
        SiteOut(id=s.id, name=s.name, url_policies=s.url_policies, category_id=s.category_id)
        for s in get_all_sites(session)
    ]
    
@app.get("/sites/{site_id}", response_model=SiteOut, tags=["Sites"])
def get_site(site_id: int, session: Session = Depends(get_session)):
    site = get_site_by_id(session, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site introuvable")
    return site

@app.get("/sites/{url_policies}", response_model=SiteOut, tags=["Sites"])
def get_site(url_policies: int, session: Session = Depends(get_session)):
    site = get_site_by_url(session, url_policies)
    if not site:
        raise HTTPException(status_code=404, detail="Site introuvable")
    return site

@app.post("/sites", response_model=SiteOut, tags=["Sites"])
def add_site(body: SiteCreate, session: Session = Depends(get_session)):
    return create_site(
        session,
        url_policies=body.url_policies,
        name=body.name,
        category_id=body.category_id
    )

@app.delete("/sites/{site_id}", tags=["Sites"])
def remove_site(site_id: int, session: Session = Depends(get_session)):
    if not delete_site(session, site_id):
        raise HTTPException(status_code=404, detail="Site introuvable")
    return {"deleted": True, "site_id": site_id}

# --- ANALYSES ---

@app.get("/analyses", response_model=List[AnalyseOut], tags=["Analyses"])
def list_analyses(session: Session = Depends(get_session)):
    return [
        AnalyseOut(id=a.id, site_id=a.site_id, score=a.score, date_analyse=a.date_analyse.isoformat())
        for a in get_all_analyses(session)
    ]

@app.get("/analyses/{analyse_id}", response_model=AnalyseOut, tags=["Analyses"])
def get_analyse(analyse_id: int, session: Session = Depends(get_session)):
    analyse = get_analyse_by_id(session, analyse_id)
    if not analyse:
        raise HTTPException(status_code=404, detail="Analyse introuvable")
    return AnalyseOut(id=analyse.id, site_id=analyse.site_id, score=analyse.score, date_analyse=analyse.date_analyse.isoformat())

@app.get("/sites/{site_id}/analyses", response_model=List[AnalyseOut], tags=["Analyses"])
def list_analyses_by_site(site_id: int, session: Session = Depends(get_session)):
    return [
        AnalyseOut(id=a.id, site_id=a.site_id, score=a.score, date_analyse=a.date_analyse.isoformat())
        for a in get_analyses_by_site(session, site_id)
    ]

@app.post("/analyses", response_model=AnalyseOut, tags=["Analyses"])
def add_analyse(body: AnalyseCreate, session: Session = Depends(get_session)):
    analyse = create_analyse(session, site_id=body.site_id, score=body.score)
    return AnalyseOut(
        id=analyse.id,
        site_id=analyse.site_id,
        score=analyse.score,
        date_analyse=analyse.date_analyse.isoformat()
    )

@app.delete("/analyses/{analyse_id}", tags=["Analyses"])
def remove_analyse(analyse_id: int, session: Session = Depends(get_session)):
    if not delete_analyse(session, analyse_id):
        raise HTTPException(status_code=404, detail="Analyse introuvable")
    return {"deleted": True, "analyse_id": analyse_id}

# --- CLAUSES ---

@app.get("/clauses", response_model=List[ClauseOut], tags=["Clauses"])
def list_clauses(session: Session = Depends(get_session)):
    return [
        ClauseOut(id=a.id, type=a.type, content=a.content, severity=a.severity, score_impact=a.score_impact, analyse_id=a.analyse_id)
        for a in get_all_clauses(session)
    ]

@app.get("/analyses/{analyse_id}/clauses", response_model=List[ClauseOut], tags=["Clauses"])
def get_clauses(analyse_id: int, session: Session = Depends(get_session)):
    return get_clauses_by_analyse(session, analyse_id)

@app.get("/analyses/{analyse_id}/clauses/{severity}", response_model=List[ClauseOut], tags=["Clauses"])
def get_clauses_filtered(analyse_id: int, severity: str, session: Session = Depends(get_session)):
    if severity not in ("high", "medium", "low"):
        raise HTTPException(status_code=400, detail="Severity invalide : high | medium | low")
    return get_clauses_by_severity(session, analyse_id, severity)

@app.post("/analyses/{analyse_id}/clauses", response_model=ClauseOut, tags=["Clauses"])
def add_clause(analyse_id: int, body: ClauseCreate, session: Session = Depends(get_session)):
    return create_clause(
        session,
        analyse_id=analyse_id,
        type=body.type,
        content=body.content,
        severity=body.severity,
        score_impact=body.score_impact
    )

@app.delete("/clauses/{clause_id}", tags=["Clauses"])
def remove_clause(clause_id: int, session: Session = Depends(get_session)):
    if not delete_clause(session, clause_id):
        raise HTTPException(status_code=404, detail="Clause introuvable")
    return {"deleted": True, "clause_id": clause_id}

# --- POLICIES ---

@app.get("/policies", response_model=List[PolicyOut], tags=["Policies"])
def list_clauses(session: Session = Depends(get_session)):
    return [
        PolicyOut(id=a.id, analyse_id=a.analyse_id, raw_text=a.raw_text)
        for a in get_all_policies(session)
    ]

@app.get("/policies/{policy_id}", response_model=PolicyOut, tags=["Policies"])
def get_policy(policy_id: int, session: Session = Depends(get_session)):
    policy = get_policy_by_id(session, policy_id)
    if not policy:
        raise HTTPException(status_code=404, detail="Policy introuvable")
    return policy

@app.get("/analyses/{analyse_id}/policy", response_model=PolicyOut, tags=["Policies"])
def get_policy_from_analyse(analyse_id: int, session: Session = Depends(get_session)):
    policy = get_policy_by_analyse(session, analyse_id)
    if not policy:
        raise HTTPException(status_code=404, detail="Aucune policy trouvée pour cette analyse")
    return policy

@app.post("/policies", response_model=PolicyOut, tags=["Policies"])
def add_policy(body: PolicyCreate, session: Session = Depends(get_session)):
    return create_policy(
        session,
        analyse_id=body.analyse_id,
        raw_text=body.raw_text
    )

@app.delete("/policies/{policy_id}", tags=["Policies"])
def remove_policy(policy_id: int, session: Session = Depends(get_session)):
    if not delete_policy(session, policy_id):
        raise HTTPException(status_code=404, detail="Policy introuvable")
    return {"deleted": True, "policy_id": policy_id}

# Pour lancer le serveur localement : uvicorn main:app --reload