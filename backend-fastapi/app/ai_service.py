import os
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser

# Import de nos schémas
from schemas import AnalysisResponse

# On récupère la clé depuis l'environnement (A METTRE DANS UN .ENV)
# os.environ["ANTHROPIC_API_KEY"] = "ta_cle_api_ici"

# 1. Initialisation du modèle
llm = ChatAnthropic(
    model="claude-3-haiku-20240307", 
    temperature=0.1,
    max_tokens=4096
)

# 2. Le Prompt Système complet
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

# 3. Création de la chaîne
parser = JsonOutputParser(pydantic_object=AnalysisResponse)
prompt_template = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("user", "TEXTE DES CGV À ANALYSER :\n\n{text}")
])
analysis_chain = prompt_template | llm | parser

# 4. La fonction exposée au reste de l'application
def run_cgv_analysis(text: str, site_url: str) -> dict:
    """
    Fonction métier qui encapsule l'appel au LLM.
    Retourne un dictionnaire validé correspondant à AnalysisResponse.
    """
    return analysis_chain.invoke({
        "site_name": site_url,
        "text": text
    })