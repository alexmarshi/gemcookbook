#!/usr/bin/env python3
"""
Quick Demo Script for XAI Chatbot
Run this to see the XAI chatbot in action with example questions.
"""

import os
import sys
from src.xai_chatbot import XAIChatbot

def main():
    print("🚀 XAI Chatbot Demo")
    print("=" * 60)
    print("This demo showcases Explainable AI features:")
    print("• Step-by-step reasoning chains")
    print("• Confidence scoring")
    print("• Source attribution")
    print("• Alternative perspectives")
    print("• Uncertainty analysis")
    print("=" * 60)
    
    # Check API key
    if not os.getenv('GOOGLE_API_KEY'):
        print("❌ Error: GOOGLE_API_KEY environment variable not set!")
        print("\n📝 To fix this:")
        print("1. Get an API key from: https://aistudio.google.com/app/apikey")
        print("2. Set it as an environment variable:")
        print("   export GOOGLE_API_KEY='your_api_key_here'")
        print("3. Run this demo again")
        return
    
    try:
        # Initialize chatbot
        print("🤖 Initializing XAI Chatbot...")
        chatbot = XAIChatbot()
        print("✅ Chatbot ready!\n")
        
        # Demo questions
        demo_questions = [
            "What causes climate change and how certain are we about it?",
            "How does machine learning work in simple terms?",
            "What should someone consider when buying their first home?"
        ]
        
        for i, question in enumerate(demo_questions, 1):
            print(f"\n{'=' * 80}")
            print(f"📝 DEMO {i}: {question}")
            print('=' * 80)
            
            # Get XAI response
            response = chatbot.ask(question)
            
            # Display formatted explanation
            explanation = chatbot.explain_response(response)
            print(explanation)
            
            # Wait for user input (except for last question)
            if i < len(demo_questions):
                input("\n⏵ Press Enter to continue to the next demo...")
        
        # Show conversation summary
        print("\n" + "=" * 80)
        print("📊 CONVERSATION SUMMARY")
        print("=" * 80)
        summary = chatbot.get_conversation_summary()
        
        print(f"Total Questions Asked: {summary['total_exchanges']}")
        print(f"Average Confidence: {summary['average_confidence']:.1f}%")
        
        if summary.get('common_uncertainty_factors'):
            print("\nMost Common Uncertainty Factors:")
            for factor, count in summary['common_uncertainty_factors'][:3]:
                print(f"  • {factor} (mentioned {count} times)")
        
        print("\n🎉 Demo completed!")
        print("\n💡 Next steps:")
        print("  • Run 'python app.py' for the web interface")
        print("  • Check out '../XAI_Chatbot_Demo.ipynb' for the Jupyter notebook")
        print("  • Integrate XAIChatbot into your own applications")
        
    except Exception as e:
        print(f"❌ Error running demo: {e}")
        print("\n🔧 Troubleshooting:")
        print("  • Make sure your API key is valid")
        print("  • Check your internet connection")
        print("  • Ensure all dependencies are installed: pip install -r requirements.txt")

if __name__ == "__main__":
    main()