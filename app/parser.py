from __future__ import annotations

import re
from dataclasses import dataclass
from typing import List


@dataclass
class Turn:
	speaker: str
	text: str


SPEAKER_LINE_RE = re.compile(r"^\s*([A-Z][A-Za-z0-9_\- ]{0,40}?):\s*(.*)$")


def parse_conversation(raw_text: str) -> List[Turn]:
	"""Parse raw text into conversation turns using simple heuristics.

	Heuristics:
	- Lines starting with `Name:` mark a new speaker turn
	- Otherwise, accumulate lines under the current speaker (Unknown if none yet)
	- Blank lines split paragraphs
	"""
	turns: List[Turn] = []
	current_speaker = "Unknown"
	current_lines: List[str] = []

	def flush():
		if current_lines:
			joined = " ".join([l.strip() for l in current_lines if l.strip()])
			if joined:
				turns.append(Turn(speaker=current_speaker, text=joined))

	for raw_line in raw_text.splitlines():
		line = raw_line.rstrip("\n")
		if not line.strip():
			flush()
			current_lines = []
			continue

		m = SPEAKER_LINE_RE.match(line)
		if m:
			# new speaker detected
			flush()
			current_lines = []
			current_speaker = m.group(1).strip()
			tail = m.group(2).strip()
			if tail:
				current_lines.append(tail)
			continue

		# continuation
		current_lines.append(line)

	# final flush
	flush()

	# Merge adjacent Unknowns to reduce noise
	merged: List[Turn] = []
	for t in turns:
		if merged and t.speaker == "Unknown" and merged[-1].speaker == "Unknown":
			merged[-1] = Turn(speaker="Unknown", text=f"{merged[-1].text} {t.text}")
		else:
			merged.append(t)

	return merged