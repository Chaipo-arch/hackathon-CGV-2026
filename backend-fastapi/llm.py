from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List
import os

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

app = FastAPI()

# ==========================================
# 1. SCHÉMAS DE DONNÉES (PYDANTIC)
# ==========================================

class AnalyzeRequest(BaseModel):
    cgv_text: str = Field(..., description="Le texte brut des CGV à analyser")
    site_url: str = Field(default="unknown", description="L'URL ou le nom du site")

# Ces schémas reflètent exactement la structure JSON exigée par le prompt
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
# 2. CONFIGURATION LANGCHAIN & PROMPT
# ==========================================

# Initialisation du LLM (On force le format JSON pour respecter la contrainte)
llm = ChatOpenAI(
    model="gpt-4o-mini", # Modèle rapide pour viser le temps de réponse < 5s
    temperature=0.1,     # Température basse pour une analyse factuelle
    model_kwargs={"response_format": {"type": "json_object"}}
)

# Le prompt système issu de tes spécifications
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
- `orange` if 50 ≤ score < 75
- `green` if score ≥ 75

# OUTPUT FORMAT
ALWAYS return valid JSON. Do not add text before or after JSON.
Structure:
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

# Création du parser et du template
parser = JsonOutputParser(pydantic_object=AnalysisResponse)

prompt_template = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("user", "TEXTE DES CGV À ANALYSER :\n\n{text}")
])

# Chaîne LCEL
analysis_chain = prompt_template | llm | parser

# ==========================================
# 3. L'ENDPOINT
# ==========================================

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_cgv(request: AnalyzeRequest):
    """
    Reçoit le texte des CGV, l'envoie au LLM pour extraction NLP, 
    et retourne l'analyse structurée.
    """
    try:
        # Exécution de la chaîne LangChain
        result = analysis_chain.invoke({
            "site_name": request.site_url,
            "text": request.cgv_text
        })
        
        # Le résultat est déjà un dictionnaire validé correspondant à AnalysisResponse
        return result

    except Exception as e:
        # Gestion d'erreur basique, à enrichir selon tes logs
        raise HTTPException(status_code=500, detail=f"Erreur lors de l'analyse NLP: {str(e)}")