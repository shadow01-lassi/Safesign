"""
SafeSign AI — Chatbot Service
Integrates with local Ollama LLM for document-aware Q&A.
"""

import requests
import json

OLLAMA_API_URL = "http://localhost:11434/api/generate"

def ask_ollama(question: str, document_text: str) -> str:
    """
    Send a question + document context to Ollama and return the answer.
    """
    prompt = f"""You are a legal AI assistant.

Analyze the following contract:

---
{document_text}
---

Answer the user's question:
{question}

Rules:
* Only answer based on the document
* Be concise and clear
* Highlight risks if relevant
* If answer not found, say: 'Not found in document'"""

    payload = {
        "model": "llama3",
        "prompt": prompt,
        "stream": False
    }

    try:
        response = requests.post(
            OLLAMA_API_URL,
            json=payload,
            timeout=120,
        )
        response.raise_for_status()
        data = response.json()
        return data.get("response", "No response generated.").strip()

    except requests.exceptions.ConnectionError:
        return "⚠️ Could not connect to Ollama. Please make sure Ollama is running locally."
    except requests.exceptions.Timeout:
        return "⚠️ The AI took too long to respond. Please try a shorter question."
    except Exception as e:
        return f"⚠️ Chat error: {str(e)}"
