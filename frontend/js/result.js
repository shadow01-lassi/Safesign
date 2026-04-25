/**
 * SafeSign AI — Results Page Logic
 * Reads analysis from localStorage and populates the results UI.
 */

// Risk keyword → level mapping (for clause coloring)
const RISK_LEVELS = {
  high: [
    "penalty", "termination", "liability", "indemnify",
    "indemnification", "breach", "liquidated damages",
    "arbitration", "litigation", "negligence",
    "waiver of rights", "default", "forfeiture",
  ],
  medium: [
    "confidential", "confidentiality", "obligation",
    "auto-renewal", "non-compete", "non-solicitation",
    "exclusivity", "force majeure", "amendment",
    "jurisdiction", "governing law", "warranty",
  ],
  low: [
    "payment terms", "delivery", "invoice",
    "effective date", "term", "scope of work",
    "notice", "assignment", "severability",
  ],
};

function getClauseLevel(clause) {
  const c = clause.toLowerCase();
  if (RISK_LEVELS.high.includes(c)) return "high";
  if (RISK_LEVELS.medium.includes(c)) return "medium";
  return "low";
}

// ──────────────────────────────────────────────
// Initialize on page load
// ──────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  const raw = localStorage.getItem("analysisResult");

  if (!raw) {
    console.warn("[SafeSign] No analysis data found. Redirecting to upload.");
    window.location.href = "upload.html";
    return;
  }

  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.error("[SafeSign] Invalid analysis data:", e);
    window.location.href = "upload.html";
    return;
  }

  console.log("[SafeSign] Rendering results for:", data.filename);
  renderResults(data);
});

// ──────────────────────────────────────────────
// Render results
// ──────────────────────────────────────────────
function renderResults(data) {
  // Filename
  document.querySelector("#result-filename span").textContent = data.filename || "Unknown";

  // Risk level class
  const level = (data.risk_level || "Low").toLowerCase();
  const riskCard = document.getElementById("risk-card");
  riskCard.classList.add(`risk-${level}`);

  // Score ring animation
  const score = Math.min(data.risk_score || 0, 100);
  const circumference = 2 * Math.PI * 68; // r=68
  const offset = circumference - (score / 100) * circumference;
  const ringProgress = document.getElementById("ring-progress");
  ringProgress.classList.add(level);

  // Animate after a short delay
  setTimeout(() => {
    ringProgress.style.strokeDashoffset = offset;
  }, 200);

  // Animate score number
  animateNumber(document.getElementById("score-number"), score, 1200);

  // Risk badge
  const riskBadge = document.getElementById("risk-badge");
  riskBadge.classList.add(level);
  document.getElementById("risk-level-text").textContent = `${data.risk_level || "Low"} Risk`;

  // Issues
  const issuesList = document.getElementById("issues-list");
  issuesList.innerHTML = "";
  (data.issues || []).forEach((issue, index) => {
    const li = document.createElement("li");
    li.textContent = issue;
    li.style.animation = `fadeInUp 0.4s ease-out ${index * 0.08}s both`;
    issuesList.appendChild(li);
  });

  // Clauses
  const clausesGrid = document.getElementById("clauses-grid");
  clausesGrid.innerHTML = "";
  (data.clauses_found || []).forEach((clause, index) => {
    const level = getClauseLevel(clause);
    const tag = document.createElement("span");
    tag.className = `clause-tag ${level}`;
    tag.innerHTML = `<span>${levelIcon(level)}</span> ${clause}`;
    tag.style.animation = `fadeInUp 0.3s ease-out ${index * 0.05}s both`;
    clausesGrid.appendChild(tag);
  });

  if ((data.clauses_found || []).length === 0) {
    clausesGrid.innerHTML = '<span style="color: var(--text-muted); font-size: 0.9rem;">No specific clauses detected.</span>';
  }
}

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────
function animateNumber(element, target, duration) {
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(start + (target - start) * eased);

    element.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

function levelIcon(level) {
  if (level === "high") return "🔴";
  if (level === "medium") return "🟡";
  return "🟢";
}
