"""Splits the ad into segments for colour highlighting.

The text of each segment is sent to the browser, so it never has to slice by
character offset (Python and JavaScript count emoji differently).
"""
import re

from app.engines.text_utils import overlaps
from app.schemas.audit import Finding, Segment, Signal

# A digit starts a new sentence only after ! or ?, so that "Rs. 999" stays together.
_SENTENCE_BREAK = re.compile(r"(?<=[.!?])\s+(?=[A-Z\"'₹$€£*⚡])|(?<=[!?])\s+(?=\d)|\n+")


def _sentences(text: str) -> list[tuple[int, int]]:
    spans, start = [], 0
    for match in _SENTENCE_BREAK.finditer(text):
        spans.append((start, match.start()))
        start = match.end()
    spans.append((start, len(text)))
    return [(a, b) for a, b in spans if b > a]


def build_segments(text: str, findings: list[Finding], signals: list[Signal]) -> list[Segment]:
    marked = [(f.start, f.end, f.severity, f.id) for f in findings if f.start is not None]
    marked += [(s.start, s.end, "clear", s.id) for s in signals]
    marked.sort()
    flagged = [(f.start, f.end) for f in findings if f.start is not None]
    # Sentences in which nothing was found are shown as clear.
    clean = [(a, b) for a, b in _sentences(text) if not any(overlaps(a, b, x, y) for x, y in flagged)]

    segments: list[Segment] = []

    def add_plain(start: int, end: int) -> None:
        position = start
        for a, b in clean:
            if b <= position or a >= end:
                continue
            a, b = max(a, position), min(b, end)
            if a > position:
                segments.append(Segment(text=text[position:a]))
            segments.append(Segment(text=text[a:b], level="clear"))
            position = b
        if position < end:
            segments.append(Segment(text=text[position:end]))

    cursor = 0
    for start, end, level, ref in marked:
        if start < cursor:
            continue
        add_plain(cursor, start)
        segments.append(Segment(text=text[start:end], level=level, ref=ref))
        cursor = end
    add_plain(cursor, len(text))
    return segments
