from __future__ import annotations

import io
from pathlib import Path
from typing import Optional

from pdfminer.high_level import extract_text as pdf_extract_text
from PIL import Image
import pytesseract


TEXT_EXTENSIONS = {".txt", ".text"}
PDF_EXTENSIONS = {".pdf"}
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff", ".bmp"}


def _safe_suffix(filename: str) -> str:
	try:
		return Path(filename).suffix.lower()
	except Exception:
		return ""


def extract_text_from_upload(filename: str, content_bytes: bytes) -> str:
	"""Dispatch extraction based on file extension. Defaults to naive decode for unknowns."""
	suffix = _safe_suffix(filename)

	if suffix in TEXT_EXTENSIONS:
		return _extract_text_from_txt_bytes(content_bytes)
	if suffix in PDF_EXTENSIONS:
		return _extract_text_from_pdf_bytes(content_bytes)
	if suffix in IMAGE_EXTENSIONS:
		return _extract_text_from_image_bytes(content_bytes)

	# Fallback: try utf-8 decode
	try:
		return content_bytes.decode("utf-8", errors="replace")
	except Exception:
		return ""


def _extract_text_from_txt_bytes(content_bytes: bytes) -> str:
	return content_bytes.decode("utf-8", errors="replace")


def _extract_text_from_pdf_bytes(content_bytes: bytes) -> str:
	with io.BytesIO(content_bytes) as bio:
		try:
			text = pdf_extract_text(bio)
			return text or ""
		except Exception:
			return ""


def _extract_text_from_image_bytes(content_bytes: bytes) -> str:
	with io.BytesIO(content_bytes) as bio:
		try:
			image = Image.open(bio)
			image = image.convert("L")
			text = pytesseract.image_to_string(image)
			return text or ""
		except Exception:
			return ""