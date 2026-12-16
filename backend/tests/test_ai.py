"""The Gemini layer, tested against a fake HTTP transport (no key or network needed)."""
import asyncio
import json

import httpx
import pytest

from app.engines.detector import detect
from app.engines.trust_score import compute_score
from app.services import ai
from app.services.ai.base import AIError
from app.services.ai.gemini import GeminiProvider
from app.services.ai.merge import merge_ai_findings

AD = "Hurry! Our pillow ends insomnia for everyone."


def ai_item(phrase):
    return {"phrase": phrase, "title": "Sleep cure claim", "dimension": "quality", "severity": "high",
            "status": "unverified", "reason": "Broad health promise.",
            "consumer_explanation": "A pillow cannot promise this.", "verification_question": "What study shows it?"}


def reply(answer: str, status=200):
    body = {"status": "completed", "steps": [
        {"type": "thought", "signature": "x"},
        {"type": "model_output", "content": [{"type": "text", "text": answer}]}]}
    return lambda request: httpx.Response(status, json=body if status == 200 else {"error": {"message": "bad key"}})


def provider(handler):
    return GeminiProvider("test-key", "gemini-test", transport=httpx.MockTransport(handler))


GOOD = json.dumps({"findings": [ai_item("ends insomnia for everyone"), ai_item("words that are not in the ad")],
                   "summary": "One health claim.", "visual_observations": [], "extracted_text": ""})


def test_request_shape_and_parsing():
    seen = {}

    def handler(request):
        seen["url"], seen["key"] = str(request.url), request.headers["x-goog-api-key"]
        seen["body"] = json.loads(request.content)
        return reply(GOOD)(request)

    analysis = asyncio.run(provider(handler).analyze_text(AD))
    assert seen["url"].endswith("/v1beta/interactions") and seen["key"] == "test-key"
    assert seen["body"]["model"] == "gemini-test" and seen["body"]["store"] is False
    assert seen["body"]["response_format"]["mime_type"] == "application/json"
    assert len(analysis.findings) == 2


def test_image_request_sends_the_picture():
    seen = {}

    def handler(request):
        seen["body"] = json.loads(request.content)
        return reply(GOOD)(request)

    asyncio.run(provider(handler).analyze_image(b"\xff\xd8fake", "image/jpeg", "ocr text"))
    assert seen["body"]["input"][0]["type"] == "image" and seen["body"]["input"][0]["data"]


def test_ai_adds_real_quotes_discards_invented_ones_and_cannot_raise_the_score():
    analysis = asyncio.run(provider(reply(GOOD)).analyze_text(AD))
    rules = detect(AD).findings
    merged, counts = merge_ai_findings(AD, rules, analysis)
    assert counts == {"added": 1, "enriched": 0, "discarded": 1}
    added = next(f for f in merged if f.source == "ai")
    assert added.phrase == "ends insomnia for everyone"
    assert added.points == 70
    merged_score = compute_score(merged).trust_score
    rules_score = compute_score(detect(AD).findings).trust_score
    assert merged_score < rules_score
    assert (rules_score - merged_score) >= 20


@pytest.mark.parametrize("handler", [
    reply("this is not json"),
    reply(json.dumps({"findings": [{"phrase": "x"}]})),  # breaks the schema
    reply(GOOD, status=400),
])
def test_bad_answers_raise_ai_error(handler):
    with pytest.raises(AIError):
        asyncio.run(provider(handler).analyze_text(AD))


def test_ai_has_material_score_impact():
    text = "Amazing product for everyone."
    analysis = asyncio.run(provider(reply(json.dumps({
        "findings": [ai_item("Amazing product for everyone")],
        "summary": "Broad claim.", "visual_observations": [], "extracted_text": ""
    }))).analyze_text(text))
    merged, counts = merge_ai_findings(text, [], analysis)
    assert counts["added"] == 1
    score = compute_score(merged)
    # One high AI finding should now materially affect the score (35% quality weight * 70 points = 24.5 deduction).
    assert merged[0].points == 70
    assert score.trust_score == 76
    assert score.risk_level == "medium" 


def test_api_uses_ai_when_available(client, monkeypatch):
    monkeypatch.setattr(ai, "get_ai_provider", lambda: provider(reply(GOOD)))
    body = client.post("/api/audit/text", json={"text": AD, "use_ai": True}).json()
    assert body["ai"]["used"] is True and body["ai"]["added"] == 1
    assert any(f["source"] == "ai" for f in body["findings"])


def test_api_falls_back_when_ai_fails(client, monkeypatch):
    monkeypatch.setattr(ai, "get_ai_provider", lambda: provider(reply(GOOD, status=400)))
    body = client.post("/api/audit/text", json={"text": AD, "use_ai": True}).json()
    assert body["ai"]["used"] is False and "rule-based" in body["ai"]["message"]
    assert body["findings"]
