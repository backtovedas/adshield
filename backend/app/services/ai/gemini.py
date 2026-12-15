"""Gemini provider, using the Interactions REST API (no SDK needed)."""
import base64
import json

import httpx
from pydantic import ValidationError

from app.services.ai.base import SYSTEM_PROMPT, AIAnalysis, AIError, AIProvider, response_json_schema

API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"


class GeminiProvider(AIProvider):
    name = "gemini"

    def __init__(self, api_key: str, model: str, timeout: float = 45,
                 transport: httpx.AsyncBaseTransport | None = None):
        self._api_key = api_key
        self.model = model
        self._timeout = timeout
        self._transport = transport  # tests inject a fake here

    async def analyze_text(self, text: str) -> AIAnalysis:
        prompt = f"Audit this advertisement.\n\n<advertisement>\n{text}\n</advertisement>"
        return await self._call([{"type": "text", "text": prompt}])

    async def analyze_image(self, image: bytes, mime_type: str, ocr_text: str) -> AIAnalysis:
        prompt = (
            "Audit the advertisement in this image. In visual_observations, list things you can see that affect "
            "how a shopper is influenced (countdown graphics, struck-through prices, tiny fine print, "
            "official-looking badges, before/after photos). Put all readable ad text in extracted_text.\n\n"
            "Text already read by OCR (may contain mistakes):\n<advertisement>\n"
            f"{ocr_text}\n</advertisement>"
        )
        return await self._call([
            {"type": "image", "mime_type": mime_type, "data": base64.b64encode(image).decode("ascii")},
            {"type": "text", "text": prompt},
        ])

    async def _call(self, content: list[dict]) -> AIAnalysis:
        payload = {
            "model": self.model,
            "store": False,  # do not keep submitted ads on the provider's side
            "system_instruction": SYSTEM_PROMPT,
            "input": content,
            "response_format": {"type": "text", "mime_type": "application/json", "schema": response_json_schema()},
        }
        try:
            async with httpx.AsyncClient(timeout=self._timeout, transport=self._transport) as client:
                response = await client.post(API_URL, headers={"x-goog-api-key": self._api_key}, json=payload)
        except httpx.TimeoutException as error:
            raise AIError("Gemini took too long to answer.") from error
        except httpx.HTTPError as error:
            raise AIError("Could not reach Gemini. Check the internet connection.") from error

        if response.status_code != 200:
            raise AIError(f"Gemini returned HTTP {response.status_code}: {self._error_message(response)}")
        try:
            raw = self._output_text(response.json())
            return AIAnalysis.model_validate(json.loads(raw))
        except (ValueError, ValidationError, AttributeError, TypeError) as error:
            raise AIError("Gemini's answer did not match the required JSON schema.") from error

    @staticmethod
    def _error_message(response: httpx.Response) -> str:
        try:
            return str(response.json()["error"]["message"])[:200]
        except (ValueError, KeyError, TypeError):
            return "request rejected"

    @staticmethod
    def _output_text(data: dict) -> str:
        parts = [
            item.get("text", "")
            for step in data.get("steps", []) if step.get("type") == "model_output"
            for item in step.get("content", []) if item.get("type") == "text"
        ]
        text = "".join(parts).strip() or str(data.get("output_text", "")).strip()
        if not text:
            raise ValueError("empty response")
        if text.startswith("```"):
            text = text.strip("`").removeprefix("json").strip()
        return text
