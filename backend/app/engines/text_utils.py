"""Small text helpers shared by the engines."""
import re

# Length-preserving, so character offsets stay valid for highlighting.
_TRANSLATE = str.maketrans({
    "’": "'", "‘": "'", "“": '"', "”": '"', " ": " ",
})
_CLAUSE_BREAK = re.compile(r"[.!?;:,\n•|()\[\]—–]|\s-\s")
_NEGATORS = {"no", "not", "never", "zero", "without", "nil"}
_NEGATED_VERB = re.compile(
    r"\b(?:don't|do not|doesn't|does not|won't|will not|never)\s+(?:\w+\s+)?"
    r"(?:charge|guarantee|promise|claim|use|offer|sell|run)s?\s*(?:any\s+|a\s+)?$",
    re.IGNORECASE,
)


def normalize(text: str) -> str:
    return text.translate(_TRANSLATE)


def is_negated(text: str, start: int) -> bool:
    """True when the words just before `start`, in the same clause, deny the claim."""
    before = text[max(0, start - 60):start]
    clause = _CLAUSE_BREAK.split(before)[-1]
    words = re.findall(r"[a-z']+", clause.lower())
    if words[-2:] == ["not", "only"]:
        return False
    if words and words[-1] in _NEGATORS:
        return True
    if len(words) >= 2 and words[-2] in _NEGATORS and words[-1] in {"a", "an", "any", "the"}:
        return True
    return bool(_NEGATED_VERB.search(clause))


def trim_span(text: str, start: int, end: int) -> tuple[int, int]:
    while start < end and text[start].isspace():
        start += 1
    while end > start and text[end - 1].isspace():
        end -= 1
    return start, end


def overlaps(a_start: int, a_end: int, b_start: int, b_end: int) -> bool:
    return a_start < b_end and b_start < a_end


def mostly_unreadable(text: str) -> bool:
    """True when most letters are outside the Latin script, which the rules cannot read."""
    letters = [c for c in text if c.isalpha()]
    foreign = sum(ord(c) > 0x024F for c in letters)
    return len(letters) >= 10 and foreign > len(letters) / 2
