"""
SafeSign AI – Smart Contract Risk Analyzer + AI Chat Assistant
FastAPI Backend
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uuid
import os
import shutil
import asyncio

from services.analyzer import analyze_contract
from services.chatbot import ask_ollama

app = FastAPI(
    title="SafeSign AI",
    description="Smart Contract Risk Analyzer + AI Chat Assistant",
    version="1.0.0",
)

# CORS — allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


class ChatRequest(BaseModel):
    question: str
    document_text: str


class ChatResponse(BaseModel):
    answer: str


# ──────────────────────────────────────────────
# POST /upload — PDF upload + analysis
# ──────────────────────────────────────────────
@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    file_id = str(uuid.uuid4())
    save_path = os.path.join(UPLOAD_DIR, f"{file_id}.pdf")

    try:
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    # Run analysis asynchronously
    try:
        result = await asyncio.to_thread(analyze_contract, save_path, file.filename, file_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    return result


# ──────────────────────────────────────────────
# POST /chat — AI chat with document via Ollama
# ──────────────────────────────────────────────
@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(req: ChatRequest):
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    if not req.document_text.strip():
        raise HTTPException(status_code=400, detail="Document text is required.")

    try:
        answer = ask_ollama(req.question, req.document_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")

    return ChatResponse(answer=answer)


# ──────────────────────────────────────────────
# Health check
# ──────────────────────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok", "service": "SafeSign AI"}
