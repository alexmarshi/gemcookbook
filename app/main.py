from __future__ import annotations

from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, File, Form, Request, UploadFile
from fastapi.responses import JSONResponse
from fastapi.templating import Jinja2Templates
from starlette.staticfiles import StaticFiles

from .extractors import extract_text_from_upload
from .parser import parse_conversation, Turn
from .analysis import analyze_conversation
from .recommendations import generate_recommendations


BASE_DIR = Path(__file__).parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"
TEMPLATES_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Conversation Dynamics Analyzer")

app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


@app.get("/")
async def index(request: Request):
	return templates.TemplateResponse("index.html", {"request": request})


@app.post("/analyze")
async def analyze(
	request: Request,
	files: Optional[List[UploadFile]] = File(default=None),
	raw_text: Optional[str] = Form(default=None),
	return_json: Optional[bool] = Form(default=False),
):
	extracted_texts: List[str] = []

	if files:
		for file in files:
			try:
				content_bytes = await file.read()
				text = extract_text_from_upload(filename=file.filename or "", content_bytes=content_bytes)
				if text and text.strip():
					extracted_texts.append(text)
			finally:
				await file.close()

	if raw_text and raw_text.strip():
		extracted_texts.append(raw_text)

	combined_text = "\n\n".join(extracted_texts).strip()

	if not combined_text:
		if return_json:
			return JSONResponse({"error": "No readable text found in uploads or form."}, status_code=400)
		return templates.TemplateResponse(
			"index.html",
			{"request": request, "error": "No readable text found. Please upload files or paste text."},
			status_code=400,
		)

	turns: List[Turn] = parse_conversation(combined_text)
	metrics = analyze_conversation(turns)
	recommendations = generate_recommendations(metrics)

	if return_json:
		return JSONResponse({
			"metrics": metrics,
			"recommendations": recommendations,
			"num_turns": len(turns),
		})

	return templates.TemplateResponse(
		"results.html",
		{
			"request": request,
			"metrics": metrics,
			"recommendations": recommendations,
			"turns": turns,
		},
	)


@app.post("/api/analyze")
async def api_analyze(
	files: Optional[List[UploadFile]] = File(default=None),
	raw_text: Optional[str] = Form(default=None),
):
	extracted_texts: List[str] = []

	if files:
		for file in files:
			try:
				content_bytes = await file.read()
				text = extract_text_from_upload(filename=file.filename or "", content_bytes=content_bytes)
				if text and text.strip():
					extracted_texts.append(text)
			finally:
				await file.close()

	if raw_text and raw_text.strip():
		extracted_texts.append(raw_text)

	combined_text = "\n\n".join(extracted_texts).strip()

	if not combined_text:
		return JSONResponse({"error": "No readable text found in uploads or form."}, status_code=400)

	turns: List[Turn] = parse_conversation(combined_text)
	metrics = analyze_conversation(turns)
	recommendations = generate_recommendations(metrics)

	return JSONResponse({
		"metrics": metrics,
		"recommendations": recommendations,
		"num_turns": len(turns),
	})