"""Reads the prices and percentages in an ad and checks the arithmetic.

This is the only part of the app that can call something "consistent": it compares
numbers the ad itself supplies. It can never confirm that an original price was
ever really charged.
"""
import re
from dataclasses import dataclass

from app.engines.text_utils import is_negated
from app.models.rule import BASE_POINTS, DIMENSION_LABELS
from app.schemas.audit import Finding, Signal

_AMOUNT = r"\d+(?:,\d{2,3})*(?:\.\d{1,2})?"
MONEY = re.compile(
    r"(?:(?:₹|(?<![a-z])rs\.?|(?<![a-z])inr|us\$|\$|€|£)\s?(?P<a1>" + _AMOUNT + r")"
    r"(?:\s?(?P<mult>lakhs?|crores?|k)\b)?(?:\s?/-)?)"
    r"|(?:(?<![\w.,])(?P<a2>" + _AMOUNT + r")(?:\s?/-|\s?(?:rupees|rs)\b))"
    r"|(?:\bm\.?r\.?p\.?\s*:?\s*(?P<a3>" + _AMOUNT + r")(?:\s?/-)?)"
    r"|(?:(?<![\w.])@\s?(?P<a4>" + _AMOUNT + r")(?![\w.@]))",
    re.IGNORECASE,
)
_ORIGINAL_CUE = re.compile(
    r"\b(?:m\.?r\.?p|was|worth|original(?:ly)?(?:\s+price)?|regular(?:\s+price)?|market\s+price|list\s+price|"
    r"retail\s+price|actual(?:\s+price)?|valued\s+at|earlier|before)\b[\s:.\-@]*$",
    re.IGNORECASE,
)
_SALE_CUE = re.compile(
    r"(?:\b(?:now(?:\s+(?:at|only|just))?|only|just|offer(?:\s+price)?|sale(?:\s+price)?|deal(?:\s+price)?|"
    r"special\s+price|price\s+today|today|yours\s+for|get\s+it\s+(?:at|for)|at)\b|@|→|=>|->)[\s:.\-@]*$",
    re.IGNORECASE,
)
_NOT_PRICE_BEFORE = re.compile(
    r"(?:\b(?:save|saving|savings\s+of|cashback(?:\s+of)?|delivery(?:\s+charges?|\s+fee)?|shipping(?:\s+charges?|\s+fee)?|"
    r"handling(?:\s+charges?|\s+fee)?|(?:processing|convenience|registration|activation|platform)\s+(?:charges?|fee)|"
    r"installation(?:\s+charges?)?|emi(?:\s+of)?|deposit|booking(?:\s+amount)?|earn|win|voucher(?:\s+worth)?|gift\s+worth|"
    r"(?:orders?|purchases?|shopping)\s+(?:above|over|of)|above|over|min(?:imum)?\.?\s+(?:order|purchase)(?:\s+of)?|"
    r"get|flat|extra))[\s:.\-]*(?:of\s+|just\s+|only\s+)?$",
    re.IGNORECASE,
)
_NOT_PRICE_AFTER = re.compile(
    r"^\s*\*?\s*(?:off\b|cashback|discount\b|(?:for\s+)?(?:delivery|shipping|handling)|"
    r"(?:delivery|shipping|handling|processing|installation)?\s*(?:charges?|fees?)|/\s*(?:month|mo)\b|per\s+month|"
    r"(?:voucher|coupon|gift)\b|savings?\b)",
    re.IGNORECASE,
)
_CONNECTOR = re.compile(
    r"\s*(?:~~)?\s*(?:,|-|–|—|to|→|->|=>|\||/)?\s*(?:(?:now|offer\s+price|today)\s*:?)?\s*(?:(?:only|just|at|@)\s*)?",
    re.IGNORECASE,
)
PERCENT = re.compile(
    r"(?P<upto1>\b(?:up\s?to|upto)\s+)?(?:\bflat\s+)?(?<![\d.])(?P<pct1>\d{1,3}(?:\.\d+)?)\s?(?:%|per\s?cent\b)\s*"
    r"(?:off\b|discounts?\b|savings?\b|cheaper\b|less\b)"
    r"|\b(?:save|flat|discount\s+of)\s+(?P<upto2>(?:up\s?to|upto)\s+)?(?P<pct2>\d{1,3}(?:\.\d+)?)\s?%(?:\s*(?:off\b|discount\b))?",
    re.IGNORECASE,
)
_SAVE_AMOUNT = re.compile(r"\bsave\s+(?:flat\s+)?(?:₹|rs\.?|inr|\$|€|£)\s?(" + _AMOUNT + r")", re.IGNORECASE)


@dataclass(eq=False)
class Price:
    value: float
    start: int
    end: int
    role: str  # original | sale | unknown | other
    cue_start: int  # start of the word ("Was", "MRP") that marked it as original
    text: str


def _to_float(raw: str, multiplier: str | None) -> float:
    value = float(raw.replace(",", ""))
    if multiplier:
        key = multiplier.lower()
        value *= 1_000 if key == "k" else 100_000 if key.startswith("lakh") else 10_000_000
    return value


def find_prices(norm: str) -> list[Price]:
    prices = []
    for match in MONEY.finditer(norm):
        raw = next(g for g in (match["a1"], match["a2"], match["a3"], match["a4"]) if g)
        start, end = match.start(), match.end()
        before = norm[max(0, start - 40):start]
        after = norm[end:end + 30]
        role, cue_start = "unknown", start
        original_cue = _ORIGINAL_CUE.search(before)
        struck = after.startswith("~~") and before.rstrip().endswith("~~")
        if _NOT_PRICE_BEFORE.search(before) or _NOT_PRICE_AFTER.search(after):
            role = "other"
        elif match["a3"] or original_cue or struck:
            role = "original"
            if original_cue:
                cue_start = max(0, start - 40) + original_cue.start()
        elif match["a4"] or _SALE_CUE.search(before):
            role = "sale"
        prices.append(Price(_to_float(raw, match["mult"]), start, end, role, cue_start, norm[start:end]))
    return prices


def pair_prices(norm: str, prices: list[Price]) -> list[tuple[Price, Price]]:
    """Return (original, offer) pairs."""
    usable = [p for p in prices if p.role != "other"]
    pairs: list[tuple[Price, Price]] = []
    used: set[int] = set()

    def distance(a: Price, b: Price) -> int:
        return max(b.start - a.end, a.start - b.end)

    def add(original: Price, offer: Price) -> None:
        pairs.append((original, offer))
        used.update({id(original), id(offer)})

    for original in (p for p in usable if p.role == "original"):
        options = [p for p in usable if p.role != "original" and id(p) not in used and distance(original, p) <= 90]
        if options:
            add(original, min(options, key=lambda p: (p.role != "sale", distance(original, p))))

    for first, second in zip(usable, usable[1:]):
        if id(first) in used or id(second) in used or first.value <= second.value:
            continue
        if _CONNECTOR.fullmatch(norm[first.end:second.start]):
            add(first, second)

    has_discount_words = re.search(r"\b(?:off|discount|sale|save)\b", norm, re.IGNORECASE)
    if not pairs and len(usable) == 2 and has_discount_words:
        high, low = sorted(usable, key=lambda p: p.value, reverse=True)
        if low.role == "sale" and high.value > low.value and distance(high, low) <= 60:
            add(high, low)
    return pairs


def _finding(rule_id, severity, status, title, tactic, why, consumer, question, text, start, end, points=None) -> Finding:
    return Finding(
        rule_id=rule_id, dimension="price", category=DIMENSION_LABELS["price"], severity=severity, status=status,
        title=title, tactic=tactic, why=why, consumer_explanation=consumer, question=question,
        phrase=text[start:end], start=start, end=end, points=points or BASE_POINTS[severity],
    )


def _money(value: float) -> str:
    return f"{value:,.0f}" if value == int(value) else f"{value:,.2f}"


def _severity_for(percent: float, up_to: bool) -> str | None:
    if percent >= 80:
        return "medium" if up_to else "high"
    if percent >= 60:
        return "verify" if up_to else "medium"
    if percent >= 40:
        return "verify"
    return None


def analyze_prices(norm: str, text: str) -> tuple[list[Finding], list[Signal]]:
    findings: list[Finding] = []
    signals: list[Signal] = []
    prices = find_prices(norm)
    pairs = pair_prices(norm, prices)
    claims = []
    for match in PERCENT.finditer(norm):
        if is_negated(norm, match.start()):
            continue
        percent = float(match["pct1"] or match["pct2"])
        claims.append((match, percent, bool(match["upto1"] or match["upto2"])))

    claimed_pairs: set[int] = set()
    for match, percent, up_to in claims:
        start, end = match.start(), match.end()
        # Compare the claim with the closest price pair.
        index = min(range(len(pairs)), key=lambda i: abs(pairs[i][0].start - start)) if pairs else None
        actual = None
        if index is not None:
            original, offer = pairs[index]
            actual = (original.value - offer.value) / original.value * 100 if original.value else 0
            mismatch = (actual > percent + 3) if up_to else (abs(actual - percent) > 3)
            if mismatch and len(claims) == 1:
                claimed_pairs.add(index)
                findings.append(_finding(
                    "price.math_mismatch", "high", "suspicious", "Discount arithmetic does not add up",
                    "Price anchoring",
                    f"The ad says {percent:g}% off, but {_money(original.value)} to {_money(offer.value)} "
                    f"is a change of {actual:.0f}%.",
                    "The numbers in the ad disagree with each other. Ask which one is right before paying.",
                    "Which is correct, the percentage or the two prices?", text, start, end))
                continue
            if not mismatch:
                claimed_pairs.add(index)

        if percent > 100:
            findings.append(_finding(
                "price.impossible_discount", "high", "suspicious", "Impossible discount", "Price anchoring",
                "A discount cannot be larger than the whole price.", "This number cannot be right.",
                "What is the real price and discount?", text, start, end))
            continue
        severity = _severity_for(percent, up_to)
        arithmetic = (f" The two prices shown do work out to about {actual:.0f}%, but nothing proves the "
                      "original price was ever charged." if actual is not None and not up_to
                      and abs(actual - percent) <= 3 else "")
        no_reference = " No original price is shown, so the discount cannot be checked." if actual is None else ""
        if severity:
            title = {"high": "Unusually deep discount", "medium": "Very large discount",
                     "verify": "Large discount to check"}[severity]
            if up_to:
                title = "'Up to' discount headline"
            why = f"A {percent:g}% discount is far from normal pricing." if percent >= 60 else \
                f"{percent:g}% off is possible but worth checking against past prices."
            if up_to:
                why = "'Up to' means only some items, possibly very few, get the headline discount."
            findings.append(_finding(
                "price.up_to" if up_to else "price.discount_size", severity,
                "suspicious" if severity == "high" else "unverified", title, "Price anchoring",
                why + arithmetic + no_reference,
                "A big percentage grabs attention. Judge the deal by the final price compared with other shops.",
                "What was the selling price over the last 30 days?", text, start, end))
        elif actual is None:
            findings.append(_finding(
                "price.no_reference", "verify", "unverified", "Discount with no original price", "Price anchoring",
                "The ad gives a percentage but no price it is taken from." if not up_to else
                "'Up to' with no prices means the real saving on your item could be very small.",
                "Ask what the item costs before the discount.", "What price is this discount calculated from?",
                text, start, end, points=6))

    for index, (original, offer) in enumerate(pairs):
        span_start = min(original.cue_start, offer.start)
        span_end = max(original.end, offer.end)
        actual = (original.value - offer.value) / original.value * 100 if original.value else 0
        together = span_end - span_start <= 45
        if actual < 0:
            findings.append(_finding(
                "price.higher_than_original", "high", "suspicious", "Offer price is higher than the 'original'",
                "Price anchoring", "The so-called offer costs more than the earlier price.",
                "This is not a discount.", "Why is the offer price higher than the earlier price?",
                text, offer.start, offer.end))
            continue
        severity = _severity_for(actual, False)
        claim_matches = index in claimed_pairs
        if severity and claim_matches:
            findings.append(_finding(
                "price.anchor", "verify", "unverified", "Original price can't be checked from the ad",
                "Price anchoring",
                "An inflated 'original' price makes any offer look generous.",
                "Search for the product elsewhere to see its usual price.",
                "When, and for how long, did you sell it at the original price?",
                text, original.cue_start, original.end, points=8))
            continue
        if severity:
            start, end = (span_start, span_end) if together else (offer.start, offer.end)
            findings.append(_finding(
                "price.deep_markdown", severity, "suspicious" if severity == "high" else "unverified",
                "Extreme price drop" if severity == "high" else "Large markdown to check", "Price anchoring",
                f"{_money(original.value)} to {_money(offer.value)} is a {actual:.0f}% cut. "
                "Nothing proves the original price was ever charged.",
                "Compare the final price with other shops rather than with the crossed-out number.",
                "What was the selling price over the last 30 days?", text, start, end))
            continue
        start, end = (span_start, span_end) if together else (original.cue_start, original.end)
        signals.append(Signal(
            kind="consistent", title="Discount arithmetic checks out",
            note=f"{_money(original.value)} to {_money(offer.value)} is {actual:.0f}% lower. "
                 "Only the sum is checked, not whether the original price was really charged.",
            phrase=text[start:end], start=start, end=end))

    saved = _SAVE_AMOUNT.search(norm)
    if saved and len(pairs) == 1:
        original, offer = pairs[0]
        claimed = float(saved[1].replace(",", ""))
        if abs((original.value - offer.value) - claimed) > 1:
            findings.append(_finding(
                "price.math_mismatch", "high", "suspicious", "'You save' amount does not add up", "Price anchoring",
                f"The ad says you save {_money(claimed)}, but the prices differ by "
                f"{_money(original.value - offer.value)}.",
                "The numbers disagree with each other.", "Which amount is correct?",
                text, saved.start(), saved.end()))
    return findings, signals
