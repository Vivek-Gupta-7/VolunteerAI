import os
import json
import uuid
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
model = None

if api_key:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-flash-latest')

async def call_gemini_json(prompt: str):
    if model is None:
        return {"error": "GEMINI_API_KEY not set in .env file", "status": "failed"}
    try:
        response = model.generate_content(
            f"{prompt}\n\nReturn ONLY a valid JSON object. No markdown fences, no backticks, no extra text."
        )
        text = response.text.strip()
        # Strip markdown fences if present
        if text.startswith("```"):
            text = text.split("\n", 1)[1] if "\n" in text else text
            text = text.rsplit("```", 1)[0].strip()
        return json.loads(text)
    except json.JSONDecodeError as e:
        return {"error": f"JSON parse error: {str(e)}", "status": "failed", "raw": response.text[:500]}
    except Exception as e:
        return {"error": str(e), "status": "failed"}

async def structure_needs(text: str):
    prompt = f"""Extract all community needs from the following report text.

Text: "{text}"

Return a JSON object with this exact structure:
{{
  "needs": [
    {{
      "need_id": "unique-id",
      "title": "Short title",
      "category": "Healthcare|Infrastructure|Water|Food|Education|Shelter|Other",
      "location": "Location name",
      "affected_count": 0,
      "description": "Full description of the need"
    }}
  ]
}}

Generate a unique need_id for each need (e.g. "need-1", "need-2"). Be thorough and extract every need mentioned."""
    result = await call_gemini_json(prompt)
    # Ensure each need has a need_id
    if "needs" in result:
        for i, need in enumerate(result["needs"]):
            if not need.get("need_id"):
                need["need_id"] = f"need-{i+1}"
    return result

async def prioritise_needs(needs_list: list):
    prompt = f"""You are a humanitarian aid coordinator. Score the urgency of each need below on a scale of 1-10.

Needs: {json.dumps(needs_list, indent=2)}

Return a JSON object with this exact structure:
{{
  "needs": [
    {{
      "need_id": "...",
      "title": "...",
      "category": "...",
      "location": "...",
      "affected_count": 0,
      "description": "...",
      "urgency_score": 8,
      "urgency_reason": "Explanation of why this urgency score was assigned"
    }}
  ]
}}

Include ALL fields from the input, plus add urgency_score (integer 1-10) and urgency_reason (string). Sort by urgency_score descending."""
    return await call_gemini_json(prompt)

async def match_volunteers(needs: list, volunteers: list):
    prompt = f"""Match each community need to the most suitable volunteer based on skills and location.

Needs: {json.dumps(needs, indent=2)}

Volunteers: {json.dumps(volunteers, indent=2)}

Return a JSON object with this exact structure:
{{
  "matches": [
    {{
      "need_id": "...",
      "need_title": "...",
      "volunteer_name": "...",
      "match_score": 85,
      "match_reason": "Explanation of why this volunteer is the best match"
    }}
  ]
}}

match_score is an integer 0-100 representing match quality. Every need should have a match."""
    return await call_gemini_json(prompt)
