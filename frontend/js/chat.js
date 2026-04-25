/**
 * SafeSign AI — Chat Logic
 * Sends user questions + document context to the /chat endpoint (Ollama).
 */

const CHAT_API = "http://127.0.0.1:8001/chat";

// DOM
const chatMessages = document.getElementById("chat-messages");
const chatInput = document.getElementById("chat-input");
const chatSend = document.getElementById("chat-send");
const typingIndicator = document.getElementById("typing-indicator");

// Get document text from localStorage
function getDocumentText() {
  try {
    const raw = localStorage.getItem("analysisResult");
    if (!raw) return "";
    const data = JSON.parse(raw);
    return data.full_text || "";
  } catch {
    return "";
  }
}

// ──────────────────────────────────────────────
// Send message
// ──────────────────────────────────────────────
async function sendMessage() {
  const question = chatInput.value.trim();
  if (!question) return;

  const documentText = getDocumentText();
  if (!documentText) {
    addMessage("system", "⚠️ No document text available. Please upload a contract first.");
    return;
  }

  // Add user message
  addMessage("user", question);
  chatInput.value = "";
  chatInput.disabled = true;
  chatSend.disabled = true;

  // Show typing
  typingIndicator.classList.add("active");
  scrollToBottom();

  console.log(`[SafeSign Chat] Sending question: "${question}"`);

  try {
    const response = await fetch(CHAT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: question,
        document_text: documentText,
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || `Chat failed (${response.status})`);
    }

    const data = await response.json();
    console.log("[SafeSign Chat] Response received");

    // Hide typing, show response
    typingIndicator.classList.remove("active");
    addMessage("ai", data.answer || "No response from AI.");

  } catch (error) {
    console.error("[SafeSign Chat] Error:", error);
    typingIndicator.classList.remove("active");
    addMessage("ai", `⚠️ ${error.message || "Failed to get AI response. Make sure Ollama is running."}`);
  } finally {
    chatInput.disabled = false;
    chatSend.disabled = false;
    chatInput.focus();
  }
}

// ──────────────────────────────────────────────
// Add message to chat
// ──────────────────────────────────────────────
function addMessage(type, text) {
  const msg = document.createElement("div");
  msg.className = `chat-message ${type}`;

  if (type === "ai") {
    // Format AI response with markdown-like rendering
    const label = document.createElement("div");
    label.className = "ai-label";
    label.textContent = "SafeSign AI";
    msg.appendChild(label);

    const content = document.createElement("div");
    content.innerHTML = formatAIResponse(text);
    msg.appendChild(content);
  } else {
    msg.textContent = text;
  }

  chatMessages.appendChild(msg);
  scrollToBottom();
}

// ──────────────────────────────────────────────
// Format AI response (basic markdown)
// ──────────────────────────────────────────────
function formatAIResponse(text) {
  return text
    // Bold
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    // Bullet points
    .replace(/^[-•]\s+(.+)$/gm, "<span style='display:block;padding-left:12px;margin:2px 0;'>• $1</span>")
    // Numbered lists
    .replace(/^\d+\.\s+(.+)$/gm, "<span style='display:block;padding-left:12px;margin:2px 0;'>$&</span>")
    // Line breaks
    .replace(/\n/g, "<br>");
}

// ──────────────────────────────────────────────
// Scroll chat to bottom
// ──────────────────────────────────────────────
function scrollToBottom() {
  requestAnimationFrame(() => {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });
}

// ──────────────────────────────────────────────
// Event listeners
// ──────────────────────────────────────────────
chatSend.addEventListener("click", sendMessage);

chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// Quick starter questions
const starterQuestions = [
  "What are the main risks in this contract?",
  "Summarize the key terms and conditions.",
  "Are there any auto-renewal or termination clauses?",
];

// Add starter suggestions after initial load
document.addEventListener("DOMContentLoaded", () => {
  const docText = getDocumentText();
  if (docText) {
    const suggestionsMsg = document.createElement("div");
    suggestionsMsg.className = "chat-message system";
    suggestionsMsg.innerHTML = `
      <div style="margin-bottom: 8px;">💡 Try asking:</div>
      ${starterQuestions.map(q => 
        `<div style="cursor:pointer;color:var(--accent-secondary);margin:4px 0;font-size:0.82rem;"
              onclick="chatInput.value='${q}';sendMessage();">→ ${q}</div>`
      ).join("")}
    `;
    chatMessages.appendChild(suggestionsMsg);
  }
});
