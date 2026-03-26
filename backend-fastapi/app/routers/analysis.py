from fastapi import APIRouter, HTTPException
from models.analyse_request import AnalyseRequest
from models.analyse_response import AnalyseResponse
from models.clause import ClauseType, Clause
from services.ai_service import perform_analysis
from crud.site_crud import create_site, get_site_by_url
from crud.analyse_crud import create_analyse
from crud.clause_crud import create_clause
from crud.policy_crud import create_policy
from database import get_session
from services.url_service import extract_domain, get_site_name
from datetime import datetime

router = APIRouter(
    prefix="/analyze",
    tags=["Analysis"]
)

@router.post("")
async def analyze_cgv(request: AnalyseRequest):
    try:
        domain = extract_domain(request.site_url)
        domain_name = get_site_name(domain)
        create_site(session=next(get_session()), url_policies=request.site_url, name=request.site_url, category_id=1)

        analysis_result = perform_analysis(request.cgv_text, request.site_url)
        # Appels CRUD
        analysis_data = create_analyse(session=next(get_session()), site_id=get_site_by_url(session=next(get_session()), url=request.site_url).id, score=analysis_result.global_score)
        for clause in analysis_result.clauses:
            create_clause(session=next(get_session()), analyse_id=analysis_data.id,type=clause.type, content=clause.content, severity=clause.severity, score_impact=clause.score_impact)
        create_policy(session=next(get_session()), analyse_id=analysis_data.id, raw_text=request.cgv_text)
        return analysis_result


    except Exception as e:
        print(f"Erreur détaillée : {e}")
        raise HTTPException(status_code=500, detail=f"Erreur d'analyse : {str(e)}")