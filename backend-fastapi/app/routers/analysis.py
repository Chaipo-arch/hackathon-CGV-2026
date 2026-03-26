from fastapi import APIRouter, HTTPException
from models.analyse_request import AnalyseRequest
from models.analyse_response import AnalyseResponse
from services.ai_service import perform_analysis
from crud.site_crud import create_site, get_site_by_url
from crud.analyse_crud import create_analyse
from crud.clause_crud import create_clause
from crud.policy_crud import create_policy
from database import get_session

router = APIRouter(
    prefix="/analyze",
    tags=["Analysis"]
)

@router.post("")
async def analyze_cgv(request: AnalyseRequest):
    try:
        create_site(session=next(get_session()), url_policies=request.site_url, name=request.site_url, category_id=1)
        analysis_result = perform_analysis(request.cgv_text, request.site_url)
        create_analyse(session=next(get_session()), site_url=request.get_site_by_url(request.site_url), analyzed_at=datetime.utcnow(), global_score=analysis_result.global_score, rating=analysis_result.rating)
        return analysis_result


    except Exception as e:
        print(f"Erreur détaillée : {e}")
        raise HTTPException(status_code=500, detail=f"Erreur d'analyse : {str(e)}")