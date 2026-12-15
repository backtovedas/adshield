"""Transparent, weighted Compliance Trust Score.

score = 100 - (0.35 x price penalty) - (0.30 x urgency penalty) - (0.35 x quality penalty)

Each dimension penalty is the sum of its findings' points, capped at 100. One extra
rule, always shown to the user when it applies: a critical claim (cure, extreme weight
loss, timed body change, assured earnings) limits the score to 45, and two or more limit it to 25.
"""
from app.models.rule import DIMENSION_LABELS
from app.schemas.audit import Ceiling, DimensionScore, Finding, Reason, ScoreBreakdown

WEIGHTS = {"price": 0.35, "urgency": 0.30, "quality": 0.35}
CRITICAL_LIMITS = {1: 45, 2: 25}
RISK_LABELS = {"low": "Low Risk", "medium": "Medium Risk", "high": "High Risk"}


def round_half_up(value: float) -> int:
    return int(round(value, 6) + 0.5)


def risk_level(score: int) -> str:
    if score >= 80:
        return "low"
    if score >= 50:
        return "medium"
    return "high"


def compute_score(findings: list[Finding]) -> ScoreBreakdown:
    dimensions = []
    score = 100.0
    for key, weight in WEIGHTS.items():
        items = [f for f in findings if f.dimension == key]
        raw = sum(f.points for f in items)
        capped = min(raw, 100)
        deduction = weight * capped
        score -= deduction
        dimensions.append(DimensionScore(
            key=key, label=DIMENSION_LABELS[key], weight=weight, score=round_half_up(100 - capped),
            penalty_points=round(raw, 1), capped_penalty=round(capped, 1), deduction=round(deduction, 2),
            issues=len(items),
            reasons=[Reason(finding_id=f.id, title=f.title, phrase=f.phrase, severity=f.severity, points=f.points)
                     for f in sorted(items, key=lambda f: -f.points)],
        ))

    ceiling = None
    critical = len({f.rule_id for f in findings if f.critical})
    if critical:
        limit = CRITICAL_LIMITS[min(critical, 2)]
        if score > limit:
            ceiling = Ceiling(
                limit=limit, deduction=round(score - limit, 2),
                reason=(f"{'A critical claim is' if critical == 1 else f'{critical} kinds of critical claim are'} "
                        f"present, so the score cannot be higher than {limit}."))
            score = limit

    final = max(0, round_half_up(score))
    level = risk_level(final)
    return ScoreBreakdown(
        trust_score=final, risk_level=level, risk_label=RISK_LABELS[level], dimensions=dimensions, ceiling=ceiling)
