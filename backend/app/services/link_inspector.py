"""SSRF-safe link resolution and lightweight content inspection.

This inspects public URLs for risk signals. It does NOT prove authenticity/ownership.
"""
from __future__ import annotations

import asyncio
import ipaddress
import re
import socket
from datetime import datetime, timezone
from html import unescape
from urllib.parse import urljoin, urlsplit, urlunsplit

import httpx

from app.schemas.audit import LinkCheck, LinkContentInspection, LinkSignal

MAX_BYTES = 1_000_000
MAX_REDIRECTS = 5
USER_AGENT = "AdShieldLinkChecker/1.0 (+local-audit)"
BRAND_WORDS = ["amazon", "flipkart", "meesho", "myntra", "google", "paypal", "sbi", "hdfc", "icici", "axis", "paytm", "phonepe", "apple", "microsoft"]


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _host_port(url: str) -> tuple[str, int, str]:
    parts = urlsplit(url)
    scheme = (parts.scheme or "https").lower()
    host = (parts.hostname or "").lower()
    if not host:
        raise ValueError("URL has no host")
    port = parts.port or (443 if scheme == "https" else 80)
    return host, port, scheme


def _is_blocked_ip(ip: str) -> bool:
    addr = ipaddress.ip_address(ip)
    return (
        addr.is_private or addr.is_loopback or addr.is_link_local or addr.is_multicast
        or addr.is_reserved or addr.is_unspecified
        or (isinstance(addr, ipaddress.IPv4Address) and addr.packed[:2] == b"\xa9\xfe")  # 169.254/16
    )


async def _resolve_public(host: str, port: int) -> list[str]:
    infos = await asyncio.get_running_loop().getaddrinfo(host, port, type=socket.SOCK_STREAM)
    ips = []
    for info in infos:
        ip = info[4][0]
        if _is_blocked_ip(ip):
            raise ValueError(f"Blocked internal/reserved IP for host: {host}")
        ips.append(ip)
    if not ips:
        raise ValueError("Host did not resolve")
    # keep stable unique order
    return list(dict.fromkeys(ips))


async def _validated_url(url: str) -> str:
    host, port, scheme = _host_port(url)
    if scheme not in {"http", "https"}:
        raise ValueError("Only http/https links are supported")
    if host in {"localhost"} or host.endswith(".localhost") or host.endswith(".local"):
        raise ValueError("Localhost/local domains are blocked")
    # Literal IP
    try:
        ipaddress.ip_address(host)
        if _is_blocked_ip(host):
            raise ValueError("Internal/reserved IPs are blocked")
        return url
    except ValueError as e:
        if "blocked" in str(e).lower() or "Internal" in str(e):
            raise
    await _resolve_public(host, port)
    return url


async def _safe_request(client: httpx.AsyncClient, url: str) -> tuple[int, dict[str, str], str, str | None, bytes]:
    """Return (status, headers, final_url, encoding, body_bytes) safely."""
    safe = await _validated_url(url)
    async with client.stream("GET", safe, follow_redirects=False) as resp:
        body = b""
        async for chunk in resp.aiter_bytes():
            body += chunk
            if len(body) > MAX_BYTES + 1:
                break
        status = resp.status_code
        headers = {k.lower(): v for k, v in resp.headers.items()}
        final_url = str(resp.url)
        encoding = resp.encoding
        return status, headers, final_url, encoding, body[:MAX_BYTES + 1]


def _extract_title(html: str) -> str:
    m = re.search(r"<title[^>]*>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
    if not m:
        return ""
    return re.sub(r"\s+", " ", unescape(m.group(1))).strip()[:200]


def _visible_text_excerpt(html: str) -> str:
    text = re.sub(r"(?is)<(script|style|noscript).*?>.*?</\1>", " ", html)
    text = re.sub(r"(?s)<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", unescape(text)).strip()
    return text[:500]


def inspect_html(final_url: str, html: str) -> tuple[LinkContentInspection, list[LinkSignal]]:
    lower = html.lower()
    text = _visible_text_excerpt(html)
    title = _extract_title(html)
    host = (urlsplit(final_url).hostname or "").lower()
    login = bool(re.search(r'type=["\']password["\']|name=["\']?(password|otp|pin)["\']?', lower)) or bool(re.search(r"\b(login|sign in|verify account|one time password|otp)\b", lower))
    payment = bool(re.search(r"\b(card number|cvv|upi|payment|bank details|net banking|wallet pin)\b", lower))
    download = bool(re.search(r"\b(download|install app|apk)\b", lower))
    brands = sorted({b for b in BRAND_WORDS if b in lower})
    notes = []
    signals: list[LinkSignal] = []
    if login:
        notes.append("Page contains login/OTP/password cues.")
        signals.append(LinkSignal(label="Login/OTP cues", detail="The destination page appears to ask for login or OTP/password information.", severity="high", source="content"))
    if payment:
        notes.append("Page contains payment/card/UPI cues.")
        signals.append(LinkSignal(label="Payment/UPI cues", detail="The destination page appears to request payment or sensitive financial details.", severity="high", source="content"))
    if download:
        notes.append("Page contains download/install cues.")
        signals.append(LinkSignal(label="Download/install prompt", detail="The destination page asks the user to download or install something.", severity="medium", source="content"))
    if brands and not any(b in host for b in brands):
        notes.append("Brand names appear but domain does not match.")
        signals.append(LinkSignal(label="Brand/domain mismatch", detail=f"Page mentions {', '.join(brands[:3])} but the domain is {host or 'unknown'}.", severity="medium", source="content"))
    inspection = LinkContentInspection(final_url=final_url, title=title, text_excerpt=text, login_form_detected=login,
                                       payment_form_detected=payment, download_prompt_detected=download,
                                       brand_mentions=brands[:5], notes=notes)
    return inspection, signals


async def inspect_link(url: str, normalized: str, timeout: float = 8.0, do_content: bool = False) -> LinkCheck:
    checked_at = _now()
    domain = (urlsplit(normalized).hostname or url).lower()
    chain: list[str] = []
    current = normalized
    status = None
    final_url = normalized
    signals: list[LinkSignal] = []
    content = None
    try:
        async with httpx.AsyncClient(timeout=timeout, headers={"User-Agent": USER_AGENT}, follow_redirects=False) as client:
            for _ in range(MAX_REDIRECTS + 1):
                await _validated_url(current)
                chain.append(current)
                status, headers, final_url, encoding, body = await _safe_request(client, current)
                loc = headers.get("location")
                if loc and 300 <= status < 400:
                    nxt = urljoin(final_url, loc)
                    await _validated_url(nxt)
                    current = nxt
                    final_url = current
                    continue
                if len(body) > MAX_BYTES:
                    signals.append(LinkSignal(label="Large response", detail="Destination response was too large; content inspection limited.", severity="verify", source="fetch"))
                    body = body[:MAX_BYTES]
                if do_content and status < 400:
                    ctype = (headers.get("content-type") or "").lower()
                    if "text/html" in ctype or "text/plain" in ctype or ctype == "":
                        try:
                            html = body.decode(encoding or "utf-8", errors="ignore")
                        except Exception:
                            html = body.decode("utf-8", errors="ignore")
                        content, content_signals = inspect_html(final_url, html)
                        signals.extend(content_signals)
                    else:
                        signals.append(LinkSignal(label="Non-HTML content", detail=f"Destination returned content type '{ctype.split(';')[0]}'; content inspection skipped.", severity="verify", source="fetch"))
                break
            else:
                signals.append(LinkSignal(label="Too many redirects", detail="The link redirected too many times.", severity="medium", source="fetch"))
    except Exception as e:
        return LinkCheck(url=url, normalized_url=normalized, domain=domain, final_url=final_url,
                         verdict="unverified", title="Link could not be verified",
                         summary=f"Link check failed safely ({type(e).__name__}: {str(e)[:120]}). Authenticity not verified.",
                         redirect_chain=chain, http_status=status, checked_at=checked_at,
                         signals=[LinkSignal(label="Check failed safely", detail="The link could not be fetched/verified safely. Do not trust it.", severity="verify", source="fetch")],
                         content_inspection=content)

    # Redirect-based signal
    if len(chain) > 1:
        signals.insert(0, LinkSignal(label="Redirects", detail=f"The link redirects {len(chain)-1} time(s) before the final page.", severity="verify", source="fetch"))
    final_domain = (urlsplit(final_url).hostname or domain).lower()
    if final_domain and domain and final_domain != domain and not final_domain.endswith("." + domain):
        signals.insert(0, LinkSignal(label="Domain changed", detail=f"Link ends on a different domain: {final_domain}", severity="medium", source="fetch"))

    verdict = "unverified"
    title = "Link checked (not authenticity-verified)"
    summary = "The link was checked for basic safety signals. No proof of authenticity/ownership was established."
    if any(s.severity == "high" for s in signals):
        verdict, title = "suspicious", "Suspicious link destination"
        summary = "The destination shows suspicious signals. Do not trust this link."
    elif any(s.severity == "medium" for s in signals):
        verdict, title = "suspicious", "Link has suspicious signals"
        summary = "The destination/redirect behavior shows risk signals. Verify the official domain manually."
    elif status and status >= 400:
        verdict, title = "unverified", "Link returned an error"
        summary = f"Destination returned HTTP {status}. Authenticity not verified."

    return LinkCheck(url=url, normalized_url=normalized, domain=domain, final_url=final_url,
                     verdict=verdict, title=title, summary=summary, redirect_chain=chain,
                     http_status=status, checked_at=checked_at, signals=signals, content_inspection=content)
