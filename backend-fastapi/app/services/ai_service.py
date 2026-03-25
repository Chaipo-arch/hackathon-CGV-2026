import os
from langchain_anthropic import ChatAnthropic
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import JsonOutputParser
from dotenv import load_dotenv
import re
import json

# Import de nos schémas
from models.analyse_response import AnalyseResponse

load_dotenv()
print(f"DEBUG: Ma clé commence par : {os.getenv('ANTHROPIC_API_KEY')[:10] if os.getenv('ANTHROPIC_API_KEY') else 'INTROUVABLE'}")

llm = ChatAnthropic(
    model="claude-sonnet-4-6", 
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
- Return ONLY the JSON object.
- DO NOT include any introductory or explanatory text.
- DO NOT include conversational filler.
- Your response must start with '{{' and end with '}}'.
"""

parser = JsonOutputParser(pydantic_object=AnalyseResponse)

prompt_template = ChatPromptTemplate.from_messages([
    ("system", SYSTEM_PROMPT),
    ("user", "TEXTE DES CGV À ANALYSER :\n\n{text}")
])


def perform_analysis(text: str, site_name: str) -> AnalyseResponse:
    """
    Analyse le texte et retourne un objet AnalysisResponse validé.
    """
    # 1. Invocation du LLM
    chain = prompt_template | llm
    raw_output = chain.invoke({
        "site_name": site_name,
        "text": text
    })
    
    content = raw_output.content
    
    # 2. Extraction du JSON via Regex (ton "hack" de sécurité)
    match = re.search(r'(\{.*\})', content, re.DOTALL)
    if not match:
        raise ValueError(f"Le LLM n'a pas renvoyé de JSON valide. Réponse : {content}")
    
    json_data = json.loads(match.group(1))
    
    # 3. VALIDATION ET CONVERSION
    # Ici, on transforme le dictionnaire en objet AnalysisResponse.
    # Si des champs manquent, Pydantic lèvera une erreur ici.
    return AnalyseResponse(**json_data)
