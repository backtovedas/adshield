"""All SQL lives here."""
import json

from app.config import get_settings
from app.database.db import connect
from app.schemas.audit import AuditResult

_HISTORY_COLUMNS = "id, created_at, source_type, title, trust_score, risk_level, findings_count, ai_used"


def uploads_dir():
    path = get_settings().database_path.parent / "uploads"
    path.mkdir(parents=True, exist_ok=True)
    return path


def save_audit(result: AuditResult, image_file: str | None = None) -> AuditResult:
    """Insert the audit, fill in its id and image URL, and return it."""
    scores = {d.key: d for d in result.score.dimensions}
    with connect() as db:
        cursor = db.execute(
            "INSERT INTO audits (created_at, source_type, title, trust_score, risk_level, price_score, "
            "urgency_score, quality_score, price_issues, urgency_issues, quality_issues, findings_count, "
            "ai_used, image_file, result_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (result.created_at, result.source_type, result.title, result.score.trust_score,
             result.score.risk_level, scores["price"].score, scores["urgency"].score, scores["quality"].score,
             scores["price"].issues, scores["urgency"].issues, scores["quality"].issues, len(result.findings),
             int(result.ai.used), image_file, ""),
        )
        result.id = cursor.lastrowid
        if image_file:
            result.image_url = f"/api/audit/{result.id}/image"
        db.execute("UPDATE audits SET result_json = ? WHERE id = ?", (result.model_dump_json(), result.id))
    return result


def get_audit(audit_id: int) -> dict | None:
    with connect() as db:
        row = db.execute("SELECT result_json FROM audits WHERE id = ?", (audit_id,)).fetchone()
    if not row:
        return None

    result = json.loads(row["result_json"])
    advisory = result.get("advisory", {})
    if "unverified_claims" not in advisory:
        ranked = sorted(
            result.get("findings", []),
            key=lambda finding: (
                {"high": 3, "medium": 2, "verify": 1}.get(finding.get("severity"), 0),
                finding.get("points", 0),
            ),
            reverse=True,
        )

        def elements_for(status):
            return [
                {
                    "finding_id": finding["id"],
                    "phrase": finding["phrase"],
                    "title": finding["title"],
                    "explanation": finding["consumer_explanation"],
                    "severity": finding["severity"],
                }
                for finding in ranked if finding.get("status") == status
            ][:6]

        advisory["suspicious_elements"] = elements_for("suspicious")
        advisory["unverified_claims"] = elements_for("unverified")
    return result


def get_image_file(audit_id: int) -> str | None:
    with connect() as db:
        row = db.execute("SELECT image_file FROM audits WHERE id = ?", (audit_id,)).fetchone()
    return row["image_file"] if row else None


def delete_audit(audit_id: int) -> bool:
    image_file = get_image_file(audit_id)
    with connect() as db:
        deleted = db.execute("DELETE FROM audits WHERE id = ?", (audit_id,)).rowcount > 0
    if image_file:
        (uploads_dir() / image_file).unlink(missing_ok=True)
    return deleted


def list_audits(limit: int = 20, offset: int = 0, risk: str | None = None) -> tuple[int, list[dict]]:
    where, params = ("WHERE risk_level = ?", [risk]) if risk else ("", [])
    with connect() as db:
        total = db.execute(f"SELECT COUNT(*) FROM audits {where}", params).fetchone()[0]
        rows = db.execute(
            f"SELECT {_HISTORY_COLUMNS} FROM audits {where} ORDER BY id DESC LIMIT ? OFFSET ?",
            [*params, limit, offset]).fetchall()
    return total, [dict(row) for row in rows]


def stats() -> dict:
    with connect() as db:
        row = db.execute(
            "SELECT COUNT(*) AS total, "
            "COALESCE(SUM(risk_level = 'low'), 0) AS low, COALESCE(SUM(risk_level = 'medium'), 0) AS medium, "
            "COALESCE(SUM(risk_level = 'high'), 0) AS high, COALESCE(AVG(trust_score), 0) AS average, "
            "COALESCE(AVG(price_score), 0) AS price_avg, COALESCE(AVG(urgency_score), 0) AS urgency_avg, "
            "COALESCE(AVG(quality_score), 0) AS quality_avg, COALESCE(SUM(price_issues), 0) AS price_n, "
            "COALESCE(SUM(urgency_issues), 0) AS urgency_n, COALESCE(SUM(quality_issues), 0) AS quality_n "
            "FROM audits").fetchone()
        trend = db.execute(
            "SELECT id, created_at, trust_score FROM audits ORDER BY id DESC LIMIT 15").fetchall()
    return {
        "total": row["total"], "low": row["low"], "medium": row["medium"], "high": row["high"],
        "average_score": round(row["average"], 1),
        "dimension_average": {k: round(row[f"{k}_avg"], 1) for k in ("price", "urgency", "quality")},
        "issue_counts": {k: row[f"{k}_n"] for k in ("price", "urgency", "quality")},
        "recent": list_audits(limit=6)[1],
        "trend": [dict(r) for r in reversed(trend)],
    }


def list_samples() -> list[dict]:
    with connect() as db:
        return [dict(row) for row in db.execute("SELECT * FROM samples ORDER BY rowid").fetchall()]
