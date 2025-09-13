from __future__ import annotations

from typing import Any, Dict, List


def generate_recommendations(metrics: Dict[str, Any]) -> List[str]:
	if not metrics:
		return ["Provide more input to analyze."]

	recs: List[str] = []
	flow = metrics.get("flow", {})
	speakers = metrics.get("speakers", {})
	overall = metrics.get("overall", {})

	# Balance talk share
	if speakers:
		shares = sorted(((s, d.get("talk_share", 0.0)) for s, d in speakers.items()), key=lambda x: x[1], reverse=True)
		if shares and shares[0][1] >= 0.6 and len(shares) > 1:
			recs.append(f"Talk-time is concentrated: {shares[0][0]} speaks {int(shares[0][1]*100)}%. Invite others to contribute.")
		low_participants = [s for s, d in speakers.items() if d.get("talk_share", 0.0) <= 0.1]
		if low_participants:
			recs.append("Encourage quieter participants (" + ", ".join(low_participants) + ") with direct questions.")

	# Sentiment
	avg_sent = overall.get("avg_sentiment", 0.0)
	if avg_sent < -0.3:
		recs.append("Tone trends negative. Acknowledge concerns and pivot to solutions.")
	elif avg_sent > 0.4:
		recs.append("Positive tone. Maintain momentum and capture decisions in writing.")

	# Questions rate
	low_questions = [s for s, d in speakers.items() if d.get("question_rate", 0.0) < 0.2 and d.get("turns", 0) >= 3]
	if low_questions:
		recs.append("Increase inquiry over advocacy for " + ", ".join(low_questions) + ". Use open-ended prompts.")

	# Interruptions heuristic
	if flow.get("interruptions_heuristic", 0) >= 4:
		recs.append("Frequent short interjections detected. Facilitate turn-taking; use hand-raise or queue.")

	# Turn switch rate
	if flow.get("turn_switch_rate", 0.0) < 0.2 and len(speakers) >= 2:
		recs.append("Low turn-taking cadence. Round-robin to hear multiple perspectives.")

	# General actionable tips
	if not recs:
		recs.append("Overall balanced. Consider ending with clear next steps and owners.")

	return recs