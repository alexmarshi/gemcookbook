from __future__ import annotations

from collections import defaultdict
from typing import Dict, List, Any

from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

from .parser import Turn


analyzer = SentimentIntensityAnalyzer()


def _count_questions(text: str) -> int:
	return text.count("?")


def _estimate_words(text: str) -> int:
	return max(1, len(text.split()))


def analyze_conversation(turns: List[Turn]) -> Dict[str, Any]:
	"""Compute conversation metrics from turns.

	Returns a dict with:
	- overall: sentiment
	- speakers: {speaker: {turns, words, talk_share, avg_sentiment, questions, question_rate}}
	- flow: interruptions_heuristic, turn_switch_rate
	"""
	if not turns:
		return {"overall": {}, "speakers": {}, "flow": {}}

	speaker_stats: Dict[str, Dict[str, float]] = defaultdict(lambda: {
		"turns": 0,
		"words": 0,
		"sent_sum": 0.0,
		"questions": 0,
	})

	compound_sum = 0.0
	for turn in turns:
		compound = analyzer.polarity_scores(turn.text)["compound"]
		compound_sum += compound
		s = speaker_stats[turn.speaker]
		s["turns"] += 1
		w = _estimate_words(turn.text)
		s["words"] += w
		s["sent_sum"] += compound
		s["questions"] += _count_questions(turn.text)

	total_words = sum(s["words"] for s in speaker_stats.values()) or 1

	# Compute interruptions heuristic: count very short turns (<4 words) that follow a different speaker
	interruptions = 0
	for i in range(1, len(turns)):
		prev = turns[i - 1]
		curr = turns[i]
		if curr.speaker != prev.speaker and _estimate_words(curr.text) <= 4:
			interruptions += 1

	turn_switches = sum(1 for i in range(1, len(turns)) if turns[i].speaker != turns[i - 1].speaker)
	turn_switch_rate = turn_switches / max(1, len(turns) - 1)

	speakers_out: Dict[str, Dict[str, float]] = {}
	for speaker, s in speaker_stats.items():
		words = s["words"]
		speakers_out[speaker] = {
			"turns": int(s["turns"]),
			"words": int(words),
			"talk_share": round(words / total_words, 4),
			"avg_sentiment": round((s["sent_sum"] / max(1, s["turns"])) if s["turns"] else 0.0, 4),
			"questions": int(s["questions"]),
			"question_rate": round(s["questions"] / max(1, s["turns"]), 4),
		}

	metrics: Dict[str, Any] = {
		"overall": {
			"avg_sentiment": round(compound_sum / max(1, len(turns)), 4),
			"total_turns": len(turns),
		},
		"speakers": speakers_out,
		"flow": {
			"interruptions_heuristic": interruptions,
			"turn_switch_rate": round(turn_switch_rate, 4),
		},
	}

	return metrics