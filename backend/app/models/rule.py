"""Core domain model: a detection rule and the constants shared by the engines."""
import re
from dataclasses import dataclass, field

DIMENSION_LABELS = {
    "price": "Price & Discount Validity",
    "urgency": "Scarcity & Urgency Authenticity",
    "quality": "Quality & Guarantee Assertions",
}
SEVERITY_RANK = {"high": 3, "medium": 2, "verify": 1}
# Penalty points inside a dimension (a dimension is capped at 100 points).
BASE_POINTS = {"high": 60, "medium": 35, "verify": 12}


@dataclass(frozen=True)
class Rule:
    id: str
    dimension: str
    severity: str
    title: str
    tactic: str
    why: str
    consumer: str
    question: str
    patterns: tuple[str, ...]
    status: str = "suspicious"  # "suspicious" or "unverified"
    points: int | None = None
    critical: bool = False  # limits the overall score, see trust_score.py
    negatable: bool = True  # skip the match when written as "no ..." / "not ..."
    generic: bool = False  # loses to any more specific rule on the same words
    compiled: tuple = field(default=(), compare=False)

    def __post_init__(self):
        compiled = tuple(re.compile(p, re.IGNORECASE) for p in self.patterns)
        object.__setattr__(self, "compiled", compiled)

    @property
    def weight(self) -> int:
        return self.points if self.points is not None else BASE_POINTS[self.severity]
