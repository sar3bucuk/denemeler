from fastapi import APIRouter
from app.models.schemas import TextRequest, RoutingResponse
from app.services.router_service import RouterService

router = APIRouter()

# RouterService örneğini oluştur
router_service = RouterService()

@router.post("/analyze", response_model=RoutingResponse)
def analyze_feedback(request: TextRequest):
    """
    Gelen metni analiz eder ve yönlendirme bilgilerini döndürür.
    """
    result = router_service.analyze_text(request.text)
    
    return RoutingResponse(
        category=result["category"],
        route_to=result["route_to"],
        sentiment=result["sentiment"],
        confidence=result.get("confidence")
    )

