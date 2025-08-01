"""
XAI (Explainable AI) Chatbot using Gemini API

This chatbot provides transparent AI reasoning with:
- Step-by-step reasoning chains
- Confidence scores for responses
- Source attribution and evidence
- Uncertainty quantification
- Alternative response possibilities
"""

import google.generativeai as genai
import json
import re
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass
from datetime import datetime
import os
from pathlib import Path

@dataclass
class ExplanationStep:
    """Represents a single step in the reasoning chain"""
    step_number: int
    description: str
    evidence: str
    confidence: float
    reasoning: str

@dataclass
class XAIResponse:
    """Complete XAI response with explanations"""
    answer: str
    confidence_score: float
    reasoning_chain: List[ExplanationStep]
    sources: List[str]
    alternatives: List[str]
    uncertainty_factors: List[str]
    timestamp: datetime

class XAIChatbot:
    """Explainable AI Chatbot with transparent reasoning"""
    
    def __init__(self, api_key: Optional[str] = None):
        """Initialize the XAI chatbot"""
        if api_key:
            genai.configure(api_key=api_key)
        elif os.getenv('GOOGLE_API_KEY'):
            genai.configure(api_key=os.getenv('GOOGLE_API_KEY'))
        else:
            raise ValueError("Please provide an API key or set GOOGLE_API_KEY environment variable")
        
        # Configure the model for explanation-focused responses
        self.model = genai.GenerativeModel(
            model_name='gemini-1.5-flash',
            generation_config=genai.types.GenerationConfig(
                temperature=0.3,  # Lower temperature for more consistent explanations
                top_p=0.8,
                top_k=40,
                max_output_tokens=2048,
            )
        )
        
        self.conversation_history = []
    
    def _create_xai_prompt(self, user_question: str) -> str:
        """Create a prompt that encourages explainable AI responses"""
        return f"""
You are an Explainable AI assistant. For the user's question, provide a comprehensive response that includes:

1. **Direct Answer**: A clear, direct answer to the question
2. **Reasoning Chain**: Step-by-step explanation of your thinking process
3. **Confidence Assessment**: Rate your confidence (0-100%) and explain why
4. **Evidence Sources**: What information you're drawing from
5. **Alternative Perspectives**: Other possible answers or interpretations
6. **Uncertainty Factors**: What factors might affect the accuracy of your response

Format your response as JSON with the following structure:
{{
    "answer": "Your direct answer here",
    "confidence_score": 85,
    "reasoning_steps": [
        {{
            "step": 1,
            "description": "Brief description of this reasoning step",
            "evidence": "What evidence supports this step",
            "confidence": 90,
            "reasoning": "Detailed explanation of the reasoning"
        }}
    ],
    "sources": ["List of knowledge sources or reasoning basis"],
    "alternatives": ["Alternative answers or interpretations"],
    "uncertainty_factors": ["Factors that might affect accuracy"]
}}

User Question: {user_question}

Provide a thorough, transparent explanation of your reasoning process.
"""
    
    def _parse_xai_response(self, response_text: str) -> XAIResponse:
        """Parse the model's response into structured XAI format"""
        try:
            # Try to extract JSON from the response
            json_match = re.search(r'\{.*\}', response_text, re.DOTALL)
            if json_match:
                response_data = json.loads(json_match.group())
            else:
                # Fallback parsing if JSON is not properly formatted
                response_data = self._fallback_parse(response_text)
            
            # Convert reasoning steps to ExplanationStep objects
            reasoning_chain = []
            for step_data in response_data.get('reasoning_steps', []):
                step = ExplanationStep(
                    step_number=step_data.get('step', 0),
                    description=step_data.get('description', ''),
                    evidence=step_data.get('evidence', ''),
                    confidence=step_data.get('confidence', 0.0),
                    reasoning=step_data.get('reasoning', '')
                )
                reasoning_chain.append(step)
            
            return XAIResponse(
                answer=response_data.get('answer', 'No clear answer provided'),
                confidence_score=response_data.get('confidence_score', 0.0),
                reasoning_chain=reasoning_chain,
                sources=response_data.get('sources', []),
                alternatives=response_data.get('alternatives', []),
                uncertainty_factors=response_data.get('uncertainty_factors', []),
                timestamp=datetime.now()
            )
            
        except Exception as e:
            # Fallback for parsing errors
            return self._create_fallback_response(response_text, str(e))
    
    def _fallback_parse(self, response_text: str) -> Dict:
        """Fallback parsing when JSON extraction fails"""
        return {
            "answer": response_text[:500] + "..." if len(response_text) > 500 else response_text,
            "confidence_score": 70.0,
            "reasoning_steps": [{
                "step": 1,
                "description": "Direct response parsing",
                "evidence": "Full response text",
                "confidence": 70.0,
                "reasoning": "Fallback parsing due to JSON extraction failure"
            }],
            "sources": ["AI reasoning"],
            "alternatives": ["Response may have multiple interpretations"],
            "uncertainty_factors": ["JSON parsing failed, response structure unclear"]
        }
    
    def _create_fallback_response(self, original_text: str, error_msg: str) -> XAIResponse:
        """Create a fallback XAI response when parsing fails"""
        return XAIResponse(
            answer=f"Response parsing failed. Original response: {original_text[:200]}...",
            confidence_score=50.0,
            reasoning_chain=[ExplanationStep(
                step_number=1,
                description="Fallback response due to parsing error",
                evidence="Original model response",
                confidence=50.0,
                reasoning=f"Could not parse structured response: {error_msg}"
            )],
            sources=["AI model direct response"],
            alternatives=["Manual interpretation needed"],
            uncertainty_factors=["Response structure parsing failed"],
            timestamp=datetime.now()
        )
    
    def ask(self, question: str) -> XAIResponse:
        """Ask a question and get an explainable AI response"""
        # Create XAI-focused prompt
        xai_prompt = self._create_xai_prompt(question)
        
        # Add conversation context if available
        context = ""
        if self.conversation_history:
            context = "\n\nConversation History:\n"
            for i, (q, r) in enumerate(self.conversation_history[-3:]):  # Last 3 exchanges
                context += f"Q{i+1}: {q}\nA{i+1}: {r.answer}\n"
            xai_prompt = context + "\n" + xai_prompt
        
        try:
            # Generate response
            response = self.model.generate_content(xai_prompt)
            
            # Parse into XAI format
            xai_response = self._parse_xai_response(response.text)
            
            # Add to conversation history
            self.conversation_history.append((question, xai_response))
            
            return xai_response
            
        except Exception as e:
            # Create error response with explanation
            error_response = XAIResponse(
                answer=f"I encountered an error: {str(e)}",
                confidence_score=0.0,
                reasoning_chain=[ExplanationStep(
                    step_number=1,
                    description="Error occurred during processing",
                    evidence="Exception details",
                    confidence=0.0,
                    reasoning=f"Technical error: {str(e)}"
                )],
                sources=["Error handling system"],
                alternatives=["Try rephrasing the question"],
                uncertainty_factors=["Technical malfunction", "API connectivity issues"],
                timestamp=datetime.now()
            )
            return error_response
    
    def get_conversation_summary(self) -> Dict:
        """Get a summary of the conversation with explanations"""
        if not self.conversation_history:
            return {"message": "No conversation history available"}
        
        summary = {
            "total_exchanges": len(self.conversation_history),
            "average_confidence": sum(r.confidence_score for _, r in self.conversation_history) / len(self.conversation_history),
            "topics_discussed": [],
            "common_uncertainty_factors": [],
            "reasoning_patterns": []
        }
        
        # Analyze conversation patterns
        all_uncertainties = []
        for _, response in self.conversation_history:
            all_uncertainties.extend(response.uncertainty_factors)
        
        # Find most common uncertainty factors
        uncertainty_counts = {}
        for factor in all_uncertainties:
            uncertainty_counts[factor] = uncertainty_counts.get(factor, 0) + 1
        
        summary["common_uncertainty_factors"] = sorted(
            uncertainty_counts.items(), 
            key=lambda x: x[1], 
            reverse=True
        )[:5]
        
        return summary
    
    def explain_response(self, response: XAIResponse) -> str:
        """Generate a human-readable explanation of the XAI response"""
        explanation = f"""
=== XAI Response Explanation ===

🎯 **Answer**: {response.answer}

📊 **Confidence**: {response.confidence_score:.1f}%

🔍 **Reasoning Process**:
"""
        
        for step in response.reasoning_chain:
            explanation += f"""
   Step {step.step_number}: {step.description}
   📋 Evidence: {step.evidence}
   🎯 Confidence: {step.confidence:.1f}%
   💭 Reasoning: {step.reasoning}
"""
        
        if response.sources:
            explanation += f"\n📚 **Sources**: {', '.join(response.sources)}"
        
        if response.alternatives:
            explanation += f"\n🔀 **Alternative Perspectives**:\n"
            for alt in response.alternatives:
                explanation += f"   • {alt}\n"
        
        if response.uncertainty_factors:
            explanation += f"\n⚠️ **Uncertainty Factors**:\n"
            for factor in response.uncertainty_factors:
                explanation += f"   • {factor}\n"
        
        explanation += f"\n⏰ **Generated**: {response.timestamp.strftime('%Y-%m-%d %H:%M:%S')}"
        
        return explanation

def main():
    """Example usage of the XAI Chatbot"""
    print("🤖 XAI Chatbot - Explainable AI Assistant")
    print("=" * 50)
    
    try:
        # Initialize chatbot
        chatbot = XAIChatbot()
        
        # Example questions to demonstrate XAI capabilities
        example_questions = [
            "What are the main causes of climate change?",
            "How does machine learning work?",
            "What should I consider when buying a house?"
        ]
        
        print("Running example questions to demonstrate XAI capabilities...\n")
        
        for i, question in enumerate(example_questions, 1):
            print(f"📝 Example {i}: {question}")
            response = chatbot.ask(question)
            print(chatbot.explain_response(response))
            print("\n" + "="*80 + "\n")
        
        # Interactive mode
        print("💬 Interactive Mode - Ask me anything! (type 'quit' to exit)")
        while True:
            user_input = input("\n🤔 Your question: ").strip()
            
            if user_input.lower() in ['quit', 'exit', 'bye']:
                break
            
            if user_input.lower() == 'summary':
                summary = chatbot.get_conversation_summary()
                print(f"\n📊 Conversation Summary: {json.dumps(summary, indent=2)}")
                continue
            
            if user_input:
                response = chatbot.ask(user_input)
                print(chatbot.explain_response(response))
        
        print("\n👋 Thank you for using XAI Chatbot!")
        
    except Exception as e:
        print(f"❌ Error initializing chatbot: {e}")
        print("Please ensure you have set your GOOGLE_API_KEY environment variable.")

if __name__ == "__main__":
    main()