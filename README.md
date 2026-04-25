# 🛡️ SafeSign AI — Smart Contract Risk Analyzer + AI Chat Assistant

A full-stack web application that analyzes PDF contracts for risk indicators and provides an AI-powered chat interface to ask questions about your documents.

![Dark Theme](https://img.shields.io/badge/Theme-Dark%20Glassmorphism-6c5ce7)
![Python](https://img.shields.io/badge/Backend-FastAPI-00b894)
![AI](https://img.shields.io/badge/AI-Ollama%20LLM-ff6b6b)

---

## ✨ Features

- **📄 PDF Upload & Analysis** — Upload any contract PDF for instant risk scoring
- **🔍 Keyword-Based Risk Detection** — Detects high/medium/low risk clauses
- **📊 Visual Risk Score** — Animated score ring with color-coded risk levels
- **🤖 AI Chat Assistant** — Chat with your document using Ollama (llama3)
- **🔒 100% Local & Private** — Nothing leaves your machine
- **🔐 Firebase Authentication** — Email/password sign-up & sign-in
- **🎨 Premium Dark UI** — Glassmorphism design with smooth animations

---

## 📁 Project Structure

```
Safesign/
├── backend/
│   ├── main.py              # FastAPI server (upload + chat endpoints)
│   ├── requirements.txt     # Python dependencies
│   ├── uploads/             # Uploaded PDFs (auto-created)
│   └── services/
│       ├── analyzer.py      # PDF extraction + risk analysis
│       └── chatbot.py       # Ollama LLM integration
│
└── frontend/
    ├── index.html           # Landing page
    ├── login.html           # Firebase auth (login/signup)
    ├── upload.html          # Upload page (drag & drop)
    ├── result.html          # Results + chat page
    ├── css/
    │   └── styles.css       # Complete design system
    └── js/
        ├── auth.js          # Firebase authentication
        ├── upload.js        # Upload logic
        ├── result.js        # Results rendering
        └── chat.js          # Chat functionality
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.10+**
- **Ollama** (for AI chat) — [Install Ollama](https://ollama.com)

### 1. Start Ollama

```bash
# Install and start Ollama
ollama serve

# Pull a model (in another terminal)
ollama pull llama3
```

### 2. Start the Backend

```bash
cd backend

# Create virtual environment (first time only)
python3 -m venv venv

# Activate it
source venv/bin/activate

# Install dependencies (first time only)
pip install -r requirements.txt

# Run the server
uvicorn main:app --reload --host 0.0.0.0 --port 8001
```

The API will be available at `http://localhost:8001`

### 3. Start the Frontend

```bash
cd frontend

# Simple HTTP server
python3 -m http.server 5500
```

Open `http://localhost:5500` in your browser.

---

## 🔌 API Endpoints

| Method | Endpoint  | Description                    |
|--------|-----------|--------------------------------|
| POST   | /upload   | Upload PDF + get risk analysis |
| POST   | /chat     | Chat with document via Ollama  |
| GET    | /health   | Health check                   |

### POST /upload
```bash
curl -X POST http://localhost:8001/upload \
  -F "file=@contract.pdf"
```

### POST /chat
```bash
curl -X POST http://localhost:8001/chat \
  -H "Content-Type: application/json" \
  -d '{"question": "What are the risks?", "document_text": "..."}'
```

---

## 🎯 Risk Scoring

| Keywords | Level  | Points |
|----------|--------|--------|
| penalty, termination, liability, indemnify, breach... | High   | +20 each |
| confidential, obligation, auto-renewal, warranty...   | Medium | +10 each |
| payment terms, delivery, invoice, notice...           | Low    | +5 each  |

| Score Range | Risk Level |
|-------------|------------|
| 0 – 30      | 🟢 Low     |
| 31 – 70     | 🟡 Medium  |
| 71+         | 🔴 High    |

---

## 💡 Notes

- The chatbot requires **Ollama** running locally with a model like `llama3` or `mistral`
- If Ollama is not running, the chat will show a helpful error message
- PDF analysis works independently without Ollama
- All document data stays in your browser's localStorage

---

Built with ❤️ using FastAPI, pdfplumber, Ollama, and vanilla JavaScript.
