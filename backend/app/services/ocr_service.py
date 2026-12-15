"""Image validation and OCR.

RapidOCR (pip only, models included in the package) is the main engine. Tesseract
is used only if RapidOCR cannot load and Tesseract happens to be installed.
"""
import io
import logging
import threading
from dataclasses import dataclass

from PIL import Image, ImageOps, UnidentifiedImageError

log = logging.getLogger(__name__)

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_FORMATS = {"PNG", "JPEG", "WEBP"}
MAX_PIXELS = 30_000_000


class InvalidImage(ValueError):
    pass


class OCRUnavailable(RuntimeError):
    pass


@dataclass
class TextBox:
    text: str
    confidence: float
    box: tuple[float, float, float, float]  # x0, y0, x1, y1


def load_image(data: bytes) -> Image.Image:
    """Decode an upload safely. The file name and content type are not trusted."""
    try:
        with Image.open(io.BytesIO(data)) as probe:
            if probe.format not in ALLOWED_FORMATS:
                raise InvalidImage("Only PNG, JPG, JPEG and WEBP images are supported.")
            if probe.width * probe.height > MAX_PIXELS:
                raise InvalidImage("The image is too large. Please use one under 30 megapixels.")
            image = ImageOps.exif_transpose(probe)
            image.load()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
        raise InvalidImage("This file is not a readable image.") from error
    if image.mode in ("RGBA", "LA", "P"):
        image = image.convert("RGBA")
        background = Image.new("RGB", image.size, "white")
        background.paste(image, mask=image.split()[-1])
        return background
    return image.convert("RGB")


_engine = None
_engine_lock = threading.Lock()


def _rapidocr(image: Image.Image) -> list[TextBox]:
    global _engine
    import numpy as np
    from rapidocr import RapidOCR

    with _engine_lock:
        if _engine is None:
            _engine = RapidOCR(params={"Global.log_level": "error"})
        # use_cls=False: the rotation classifier can wrongly flip short price lines upside down.
        result = _engine(np.array(image)[:, :, ::-1], use_cls=False)
    if result.boxes is None or result.txts is None:
        return []
    boxes = []
    for polygon, text, score in zip(result.boxes, result.txts, result.scores):
        xs, ys = [float(p[0]) for p in polygon], [float(p[1]) for p in polygon]
        boxes.append(TextBox(text, float(score), (min(xs), min(ys), max(xs), max(ys))))
    return boxes


def _tesseract(image: Image.Image) -> list[TextBox]:
    import pytesseract

    data = pytesseract.image_to_data(image, output_type=pytesseract.Output.DICT)
    lines: dict[tuple, list[int]] = {}
    for i, word in enumerate(data["text"]):
        if word.strip() and float(data["conf"][i]) > 0:
            lines.setdefault((data["block_num"][i], data["par_num"][i], data["line_num"][i]), []).append(i)
    boxes = []
    for ids in lines.values():
        boxes.append(TextBox(
            " ".join(data["text"][i] for i in ids),
            sum(float(data["conf"][i]) for i in ids) / len(ids) / 100,
            (min(data["left"][i] for i in ids), min(data["top"][i] for i in ids),
             max(data["left"][i] + data["width"][i] for i in ids),
             max(data["top"][i] + data["height"][i] for i in ids)),
        ))
    return boxes


ENGINES = (("rapidocr", _rapidocr), ("tesseract", _tesseract))


def _reading_order(boxes: list[TextBox]) -> list[list[TextBox]]:
    """Group boxes that sit on the same visual row, then read left to right."""
    rows: list[list[TextBox]] = []
    for box in sorted(boxes, key=lambda b: (b.box[1] + b.box[3]) / 2):
        centre = (box.box[1] + box.box[3]) / 2
        if rows:
            last = rows[-1][-1].box
            if abs(centre - (last[1] + last[3]) / 2) < 0.5 * min(box.box[3] - box.box[1], last[3] - last[1]):
                rows[-1].append(box)
                continue
        rows.append([box])
    return [sorted(row, key=lambda b: b.box[0]) for row in rows]


def extract_text(image: Image.Image) -> dict:
    """Return the recognised text plus each line's position in the image and in the text."""
    longest = max(image.size)
    scale = 2.0 if longest < 800 else 2200 / longest if longest > 2200 else 1.0
    work = image if scale == 1.0 else image.resize(
        (round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)

    for name, engine in ENGINES:
        try:
            boxes = engine(work)
            break
        except Exception as error:  # missing package, DLL or model: try the next engine
            log.warning("OCR engine %s unavailable: %s", name, error)
    else:
        raise OCRUnavailable("No OCR engine could be started. See 'Troubleshooting' in the README.")

    text, lines = "", []
    for row in _reading_order(boxes):
        if text:
            text += "\n"
        for index, box in enumerate(row):
            if index:
                text += " "
            start = len(text)
            text += box.text
            lines.append({
                "text": box.text, "confidence": round(box.confidence, 3),
                "box": tuple(round(v / scale, 1) for v in box.box), "start": start, "end": len(text),
            })
    confidence = sum(line["confidence"] for line in lines) / len(lines) if lines else 0.0
    return {"engine": name, "width": image.width, "height": image.height,
            "mean_confidence": round(confidence, 3), "lines": lines, "text": text}
