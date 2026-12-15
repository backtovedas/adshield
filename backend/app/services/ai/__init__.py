"""Factory for the configured AI provider."""
from app.config import get_settings
from app.services.ai.base import AIProvider
from app.services.ai.gemini import GeminiProvider


def get_ai_provider() -> AIProvider | None:
    """None means "rules only": no key, or AI switched off."""
    settings = get_settings()
    if settings.ai_provider == "gemini" and settings.gemini_api_key:
        return GeminiProvider(settings.gemini_api_key, settings.gemini_model, settings.ai_timeout)
    return None
