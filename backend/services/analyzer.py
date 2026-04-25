"""
SafeSign AI — Contract Analyzer Service
Extracts text from PDF and performs keyword-based risk analysis.
"""

import pdfplumber
import re


# ──────────────────────────────────────────────
# Risk keyword definitions
# ──────────────────────────────────────────────
RISK_KEYWORDS = {
    "high": [
        "penalty", "termination", "liability", "indemnify",
        "indemnification", "breach", "liquidated damages",
        "arbitration", "litigation", "negligence",
        "waiver of rights", "default", "forfeiture",
    ],
    "medium": [
        "confidential", "confidentiality", "obligation",
        "auto-renewal", "non-compete", "non-solicitation",
        "exclusivity", "force majeure", "amendment",
        "jurisdiction", "governing law", "warranty",
    ],
    "low": [
        "payment terms", "delivery", "invoice",
        "effective date", "term", "scope of work",
        "notice", "assignment", "severability",
    ],
}

RISK_SCORES = {
    "high": 20,
    "medium": 10,
    "low": 5,
}


def extract_text_from_pdf(filepath: str) -> str:
    """Extract up to the first 10 pages of text from a PDF file."""
    full_text = ""
    with pdfplumber.open(filepath) as pdf:
        # Process only up to the first 10 pages for speed
        for page in pdf.pages[:10]:
            page_text = page.extract_text()
            if page_text:
                full_text += page_text + "\n"
    return full_text.strip()


def analyze_contract(filepath: str, filename: str, file_id: str) -> dict:
    """
    Analyze a contract PDF for risk keywords.
    Returns structured risk analysis result.
    """
    full_text = extract_text_from_pdf(filepath)

    if not full_text:
        return {
            "id": file_id,
            "filename": filename,
            "risk_score": 0,
            "risk_level": "Low",
            "issues": ["Could not extract text from the PDF. It may be a scanned document."],
            "clauses_found": [],
            "full_text": "",
        }

    text_lower = full_text.lower()
    total_score = 0
    issues = []
    clauses_found = []

    for level, keywords in RISK_KEYWORDS.items():
        for keyword in keywords:
            # Use simple substring count for massive speed boost
            count = text_lower.count(keyword)
            if count > 0:
                points = RISK_SCORES[level] * count
                total_score += points
                clauses_found.append(keyword)

                severity = level.upper()
                if level == "high":
                    issues.append(
                        f"⚠️ HIGH RISK: '{keyword}' found {count}x — "
                        f"This clause may expose you to significant legal liability."
                    )
                elif level == "medium":
                    issues.append(
                        f"⚡ MEDIUM RISK: '{keyword}' found {count}x — "
                        f"Review this clause carefully before signing."
                    )
                else:
                    issues.append(
                        f"ℹ️ LOW RISK: '{keyword}' found {count}x — "
                        f"Standard clause detected."
                    )

    # Cap score at 100
    total_score = min(total_score, 100)

    # Determine risk level
    if total_score <= 30:
        risk_level = "Low"
    elif total_score <= 70:
        risk_level = "Medium"
    else:
        risk_level = "High"

    # Sort issues by severity (high first)
    issues.sort(key=lambda x: (
        0 if "HIGH RISK" in x else (1 if "MEDIUM RISK" in x else 2)
    ))

    if not issues:
        issues.append("✅ No significant risk indicators detected in this document.")

    return {
        "id": file_id,
        "filename": filename,
        "risk_score": total_score,
        "risk_level": risk_level,
        "issues": issues,
        "clauses_found": clauses_found,
        "full_text": full_text,
    }
