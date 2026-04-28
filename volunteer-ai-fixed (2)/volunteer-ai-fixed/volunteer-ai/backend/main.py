from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import NeedRequest, PrioritizeRequest, MatchRequest
import gemini_logic as ai

app = FastAPI(title="VolunteerAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/structure")
async def get_structure(data: NeedRequest):
    result = await ai.structure_needs(data.text)
    if result.get("status") == "failed":
        raise HTTPException(status_code=500, detail=result.get("error", "AI processing failed"))
    return result

@app.post("/api/prioritise")
async def get_priorities(data: PrioritizeRequest):
    needs_dicts = [n.dict() for n in data.needs]
    result = await ai.prioritise_needs(needs_dicts)
    if result.get("status") == "failed":
        raise HTTPException(status_code=500, detail=result.get("error", "AI processing failed"))
    return result

@app.post("/api/match")
async def get_matches(data: MatchRequest):
    needs_dicts = [n.dict() for n in data.needs]
    vols_dicts = [v.dict() for v in data.volunteers]
    result = await ai.match_volunteers(needs_dicts, vols_dicts)
    if result.get("status") == "failed":
        raise HTTPException(status_code=500, detail=result.get("error", "AI processing failed"))
    return result

@app.get("/health")
def health():
    return {"status": "ok", "ai_ready": ai.model is not None}
