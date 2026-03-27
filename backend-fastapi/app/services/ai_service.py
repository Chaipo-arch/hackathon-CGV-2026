import os
import json
import re
from dotenv import load_dotenv
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from models.analyse_response import AnalyseResponse

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://ollama:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5:3b-instruct")

# Si ton modèle Pydantic est en v2, on peut envoyer le schéma à Ollama.
# Sinon on retombe sur "json".
try:
    OLLAMA_FORMAT = AnalyseResponse.model_json_schema()
except AttributeError:
    OLLAMA_FORMAT = "json"

llm = ChatOllama(
    model=OLLAMA_MODEL,
    base_url=OLLAMA_BASE_URL,
    temperature=0.1,
    format=OLLAMA_FORMAT,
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
Return ONLY a valid JSON object with this exact structure:
{{

  "site": "site_name",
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
- Do not include markdown
- Do not include any introductory or explanatory text
"""

prompt_template = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("user", "SITE: {site_name}\n\nTEXTE DES CGV À ANALYSER :\n\n{text}")
])


def _extract_json(content: str) -> dict:
    match = re.search(r"\{.*\}", content, re.DOTALL)
    if not match:
        raise ValueError(f"Le LLM n'a pas renvoyé de JSON valide. Réponse : {content}")
    return json.loads(match.group(0))


def perform_analysis(text: str, site_name: str) -> AnalyseResponse:
    chain = prompt_template | llm
    raw_output = chain.invoke({
        "site_name": site_name,
        "text": text
    })

    data = _extract_json(raw_output.content)
    return AnalyseResponse(**data)