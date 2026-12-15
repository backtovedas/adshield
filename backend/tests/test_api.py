"""HTTP API, database and image upload."""
import io
import json

from PIL import Image, ImageDraw, ImageFont

from app.database.db import connect


def banner(*lines, size=(900, 320), fmt="PNG"):
    image = Image.new("RGB", size, "white")
    draw = ImageDraw.Draw(image)
    for index, line in enumerate(lines):
        draw.text((30, 30 + index * 80), line, fill="black", font=ImageFont.load_default(size=44))
    buffer = io.BytesIO()
    image.save(buffer, fmt)
    return buffer.getvalue()


def test_text_audit_is_stored_and_listed(client):
    created = client.post("/api/audit/text", json={"text": "Hurry! Only 2 left. 90% OFF"})
    assert created.status_code == 200
    body = created.json()
    assert body["id"] and body["score"]["risk_level"] in {"medium", "high"}
    assert body["ai"]["used"] is False

    assert client.get(f"/api/audit/{body['id']}").json()["text"] == "Hurry! Only 2 left. 90% OFF"
    history = client.get("/api/audit/history").json()
    assert history["total"] >= 1 and history["items"][0]["id"] == body["id"]
    stats = client.get("/api/dashboard/stats").json()
    assert stats["total"] == stats["low"] + stats["medium"] + stats["high"]

    assert client.delete(f"/api/audit/{body['id']}").status_code == 204
    assert client.get(f"/api/audit/{body['id']}").status_code == 404


def test_asking_for_ai_without_a_key_falls_back_to_rules(client):
    body = client.post("/api/audit/text", json={"text": "Limited time offer!", "use_ai": True}).json()
    assert body["ai"]["used"] is False and "rule engine" in body["ai"]["message"]
    assert body["findings"]


def test_advisory_separates_suspicious_patterns_from_unverified_claims(client):
    response = client.post(
        "/api/audit/text", json={"text": "Hurry! Rated 4.8 stars by 12,000 buyers."}
    )
    assert response.status_code == 200
    advisory = response.json()["advisory"]
    assert [item["title"] for item in advisory["suspicious_elements"]] == [
        "Pushy call to act immediately"
    ]
    assert [item["title"] for item in advisory["unverified_claims"]] == [
        "Popularity figures you can't check"
    ]
    assert "1 suspicious wording pattern" in advisory["overall_assessment"]
    assert "1 additional claim needs independent verification" in advisory["overall_assessment"]


def test_legacy_audit_history_is_split_by_finding_status(client):
    body = client.post(
        "/api/audit/text", json={"text": "Hurry! Rated 4.8 stars by 12,000 buyers."}
    ).json()
    legacy_advisory = body["advisory"]
    legacy_advisory["suspicious_elements"].extend(legacy_advisory.pop("unverified_claims"))
    with connect() as db:
        db.execute(
            "UPDATE audits SET result_json = ? WHERE id = ?",
            (json.dumps(body), body["id"]),
        )

    advisory = client.get(f"/api/audit/{body['id']}").json()["advisory"]
    assert [item["title"] for item in advisory["suspicious_elements"]] == [
        "Pushy call to act immediately"
    ]
    assert [item["title"] for item in advisory["unverified_claims"]] == [
        "Popularity figures you can't check"
    ]


def test_empty_text_is_rejected_with_a_readable_message(client):
    response = client.post("/api/audit/text", json={"text": "   "})
    assert response.status_code == 422
    assert "Paste at least" in response.json()["detail"]


def test_unknown_audit_and_bad_filter(client):
    assert client.get("/api/audit/999999").status_code == 404
    assert client.get("/api/audit/history?risk=extreme").status_code == 422


def test_all_samples_can_be_analysed(client):
    samples = client.get("/api/samples").json()
    assert len(samples) == 6
    for sample in samples:
        body = client.post("/api/audit/text", json={"text": sample["text"]}).json()
        assert body["score"]["risk_level"] == sample["expected_risk"], sample["id"]


def test_image_upload_runs_ocr_and_audit(client):
    data = banner("MEGA SALE 90% OFF", "Only 2 left in stock", "Offer ends in 5 minutes")
    response = client.post("/api/audit/image", files={"file": ("ad.png", data, "image/png")})
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["source_type"] == "image"
    assert {"urgency.stock_count", "urgency.deadline_minutes"} <= {f["rule_id"] for f in body["findings"]}
    assert any(line["level"] for line in body["ocr"]["lines"])
    picture = client.get(body["image_url"])
    assert picture.status_code == 200 and picture.headers["content-type"] == "image/jpeg"


def test_webp_and_jpeg_are_accepted(client):
    for name, fmt in (("a.webp", "WEBP"), ("a.jpg", "JPEG")):
        data = banner("Hurry! Last chance to buy", fmt=fmt)
        assert client.post("/api/audit/image", files={"file": (name, data)}).status_code == 200


def test_bad_uploads_are_refused(client):
    def upload(name, data):
        return client.post("/api/audit/image", files={"file": (name, data)}).status_code

    assert upload("ad.gif", banner("x", fmt="GIF")) == 415  # unsupported type
    assert upload("ad.png", banner("x", fmt="GIF")) == 415  # disguised type
    assert upload("ad.png", b"not an image") == 415
    assert upload("ad.png", b"") == 400
    assert upload("ad.png", b"0" * (9 * 1024 * 1024)) == 413
    assert upload("blank.png", banner()) == 422  # no text in the picture


def test_unreadable_script_is_refused_not_scored(client):
    before = client.get("/api/audit/history").json()["total"]
    response = client.post("/api/audit/text", json={"text": "आज ही खरीदें, सिर्फ दो बचे हैं, पक्का इलाज"})
    assert response.status_code == 422 and "cannot read" in response.json()["detail"]
    assert client.get("/api/audit/history").json()["total"] == before


def test_partly_readable_ad_is_scored_with_a_warning(client):
    text = "90% OFF! आज ही खरीदें, सिर्फ दो बचे हैं, पक्का इलाज, जल्दी करें"
    body = client.post("/api/audit/text", json={"text": text}).json()
    assert body["findings"] and "Only the English parts" in body["notice"]
