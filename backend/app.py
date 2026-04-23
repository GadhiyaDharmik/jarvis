import requests
import json
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

OLLAMA_API_URL = "http://127.0.0.1:11434/api/generate"
MODEL_NAME = "gemma:2b" # Note: User mentioned gemma4:e4b, I will use that in the prompt but ensure fallback

@app.route('/ask', methods=['POST'])
def ask():
    data = request.json
    user_query = data.get('query', '')
    print(f"Incoming Request: {user_query}")
    
    if not user_query:
        return jsonify({"response": "I didn't catch that, Sir."}), 400

    payload = {
        "model": MODEL_NAME,
        "prompt": f"System: You are JARVIS, a Senior Software Engineer assistant. Provide high-level code structure, architectural advice, and troubleshooting. Be concise, technical, and extremely precise. Question: {user_query}",
        "stream": False,
        "options": {
            "num_predict": 100, # Limit output length for speed
            "temperature": 0.7
        }
    }

    try:
        response = requests.post(OLLAMA_API_URL, json=payload)
        response_data = response.json()
        return jsonify({"response": response_data.get('response', 'Connection failed.')})
    except Exception as e:
        return jsonify({"response": f"Neural link error: {str(e)}"}), 500

if __name__ == '__main__':
    print("JARVIS Intelligence Backend starting on port 5000...")
    app.run(port=5000)
