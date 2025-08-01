"""
Flask Web Application for XAI Chatbot
Provides a modern web interface for the Explainable AI chatbot
"""

from flask import Flask, render_template, request, jsonify, session
from src.xai_chatbot import XAIChatbot, XAIResponse
import os
import json
from datetime import datetime
import uuid

app = Flask(__name__)
app.secret_key = os.urandom(24)

# Global chatbot instances (in production, use proper session management)
chatbot_instances = {}

def get_chatbot():
    """Get or create a chatbot instance for the current session"""
    session_id = session.get('session_id')
    if not session_id:
        session_id = str(uuid.uuid4())
        session['session_id'] = session_id
    
    if session_id not in chatbot_instances:
        try:
            chatbot_instances[session_id] = XAIChatbot()
        except Exception as e:
            return None, str(e)
    
    return chatbot_instances[session_id], None

@app.route('/')
def index():
    """Main chatbot interface"""
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    """Handle chat requests"""
    try:
        data = request.get_json()
        user_message = data.get('message', '').strip()
        
        if not user_message:
            return jsonify({'error': 'No message provided'}), 400
        
        chatbot, error = get_chatbot()
        if error:
            return jsonify({'error': f'Chatbot initialization failed: {error}'}), 500
        
        # Get XAI response
        xai_response = chatbot.ask(user_message)
        
        # Convert to JSON-serializable format
        response_data = {
            'answer': xai_response.answer,
            'confidence_score': xai_response.confidence_score,
            'reasoning_chain': [
                {
                    'step_number': step.step_number,
                    'description': step.description,
                    'evidence': step.evidence,
                    'confidence': step.confidence,
                    'reasoning': step.reasoning
                }
                for step in xai_response.reasoning_chain
            ],
            'sources': xai_response.sources,
            'alternatives': xai_response.alternatives,
            'uncertainty_factors': xai_response.uncertainty_factors,
            'timestamp': xai_response.timestamp.isoformat()
        }
        
        return jsonify(response_data)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/summary')
def get_summary():
    """Get conversation summary"""
    try:
        chatbot, error = get_chatbot()
        if error:
            return jsonify({'error': f'Chatbot not available: {error}'}), 500
        
        summary = chatbot.get_conversation_summary()
        return jsonify(summary)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/clear', methods=['POST'])
def clear_conversation():
    """Clear conversation history"""
    try:
        session_id = session.get('session_id')
        if session_id and session_id in chatbot_instances:
            del chatbot_instances[session_id]
        
        return jsonify({'success': True})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'api_key_configured': bool(os.getenv('GOOGLE_API_KEY'))
    })

if __name__ == '__main__':
    print("🚀 Starting XAI Chatbot Web Application")
    print("=" * 50)
    
    if not os.getenv('GOOGLE_API_KEY'):
        print("⚠️ Warning: GOOGLE_API_KEY environment variable not set!")
        print("Please set your Gemini API key before using the chatbot.")
    
    print("📱 Access the chatbot at: http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)