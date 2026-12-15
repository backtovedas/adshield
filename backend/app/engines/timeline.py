"""Ad Reality Check Timeline: the tactics in the order a reader meets them.

Each step records how many trust points that tactic cost and the score left after
it, so the reader can watch the ad's credibility change sentence by sentence.
"""
from app.engines.trust_score import compute_score
from app.schemas.audit import Finding, TimelineStep


def build_timeline(findings: list[Finding]) -> list[TimelineStep]:
    ordered = sorted(findings, key=lambda f: (f.start is None, f.start or 0))
    steps, previous = [], 100
    for number, finding in enumerate(ordered, 1):
        score = compute_score(ordered[:number]).trust_score
        steps.append(TimelineStep(
            step=number, finding_id=finding.id, scope="ad" if finding.start is None else "phrase",
            phrase=finding.phrase, title=finding.title, tactic=finding.tactic, severity=finding.severity,
            status=finding.status, explanation=finding.consumer_explanation,
            points_lost=previous - score, score_after=score,
        ))
        previous = score
    return steps
