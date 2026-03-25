from fastapi import APIRouter, HTTPException
from models.analyse_request import AnalyseRequest
from models.analyse_response import AnalyseResponse
from services.ai_service import perform_analysis

router = APIRouter(
    prefix="/analyze",
    tags=["Analysis"]
)

@router.post("")
async def analyze_cgv(request: AnalyseRequest):
    try:
        analysis_result = perform_analysis(request.cgv_text, request.site_url)
        return analysis_result


    except Exception as e:
        print(f"Erreur détaillée : {e}")
        raise HTTPException(status_code=500, detail=f"Erreur d'analyse : {str(e)}")