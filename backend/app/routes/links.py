"""Link authenticity/safety check endpoint."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.schemas.audit import LinkCheck
from app.services.link_service import check_url

router = APIRouter(prefix="/api/links", tags=["links"])


class LinkCheckRequest(BaseModel):
    url: str = Field(..., min_length=4, max_length=2048)
    inspect_content: bool = False


@router.post("/check", response_model=LinkCheck)
async def check_link(body: LinkCheckRequest):
    url = body.url.strip()
    if not url.lower().startswith(("http://", "https://", "www.")):
        url = "https://" + url
    try:
        # Explicit link-check endpoint always performs safe fetch/reputation checks.
        from app.config import get_settings
        from app.services.link_inspector import inspect_link
        from app.engines.link_analyzer import check_link_local
        from app.services.link_intel import get_link_intel_provider
        from app.services.link_service import _merge_check
        from app.schemas.audit import LinkSignal

        local = check_link_local(url)
        settings = get_settings()
        remote = None
        try:
            remote = await inspect_link(local.url, local.normalized_url, timeout=settings.link_check_timeout_seconds,
                                        do_content=bool(body.inspect_content and settings.link_content_inspection))
        except Exception:
            remote = None
        intel_signals = []
        provider = get_link_intel_provider()
        if provider:
            try:
                results = await provider.check_urls([local.normalized_url])
                r = results.get(local.normalized_url)
                if r:
                    for s in r.signals:
                        intel_signals.append(LinkSignal(**s))
                    if r.error:
                        intel_signals.append(LinkSignal(label="Reputation check error", detail=r.error, severity="verify", source=r.provider))
            except Exception as e:
                intel_signals.append(LinkSignal(label="Reputation check error", detail=str(e)[:160], severity="verify", source="link_intel"))
        return _merge_check(local, remote, intel_signals)
    except Exception as e:
        raise HTTPException(422, f"Could not check link: {type(e).__name__}") from e
