# Conversation Dynamics Analyzer (FastAPI)

A small FastAPI app that accepts PDF/TXT/image files or pasted text, extracts the conversation, analyzes conversation dynamics (sentiment, balance, interruptions heuristic), and returns metrics and actionable recommendations. Includes a simple HTML UI and a JSON API.

## Features

- Upload PDF, TXT, PNG/JPG/WebP/TIFF screenshots
- OCR for images via Tesseract
- Text extraction for PDFs and TXTs
- Conversation parsing (speaker/turn detection heuristics)
- Sentiment analysis with VADER
- Metrics: per-speaker talk share, sentiment, question rate, interruptions heuristic
- Actionable recommendations
- HTML results and JSON API

## Setup

1. System dependencies (for OCR):

```bash
sudo apt-get update && sudo apt-get install -y tesseract-ocr libtesseract-dev
```

2. Python dependencies:

```bash
python3 -m pip install -r requirements.txt
```

3. Run the server:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Then open `http://localhost:8000` in your browser.

## JSON API

- Endpoint: `POST /api/analyze`
- Body: `multipart/form-data` with `files` (one or more) and/or `raw_text`
- Response: JSON object with metrics, per-speaker stats, and recommendations

## Notes

- PDF text extraction uses `pdfminer.six`. If a PDF contains only scanned images, OCR is not automatically applied to the PDF pages. For best results, upload the screenshots directly or provide the text.
- Image OCR requires the Tesseract binary installed on your system.
- VADER sentiment analysis (`vaderSentiment`) ships with its own lexicon (no extra downloads needed).
