/**
 * SafeSign AI — Upload Page Logic
 * Handles drag & drop, file selection, upload to backend, and redirect.
 */

const API_BASE = "http://127.0.0.1:8001";

// DOM Elements
const uploadZone = document.getElementById("upload-zone");
const fileInput = document.getElementById("file-input");
const selectedFile = document.getElementById("selected-file");
const fileName = document.getElementById("file-name");
const fileSize = document.getElementById("file-size");
const removeFile = document.getElementById("remove-file");
const uploadBtnWrap = document.getElementById("upload-btn-wrap");
const uploadBtn = document.getElementById("upload-btn");
const loadingOverlay = document.getElementById("loading-overlay");

let currentFile = null;

// ──────────────────────────────────────────────
// Drag & Drop handlers
// ──────────────────────────────────────────────
uploadZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  e.stopPropagation();
  uploadZone.classList.add("dragover");
});

uploadZone.addEventListener("dragleave", (e) => {
  e.preventDefault();
  e.stopPropagation();
  uploadZone.classList.remove("dragover");
});

uploadZone.addEventListener("drop", (e) => {
  e.preventDefault();
  e.stopPropagation();
  uploadZone.classList.remove("dragover");

  const files = e.dataTransfer.files;
  if (files.length > 0) {
    handleFileSelect(files[0]);
  }
});

// Click to browse
uploadZone.addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", (e) => {
  if (e.target.files.length > 0) {
    handleFileSelect(e.target.files[0]);
  }
});

// ──────────────────────────────────────────────
// File selection
// ──────────────────────────────────────────────
function handleFileSelect(file) {
  // Validate PDF
  if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
    showError("Please select a PDF file.");
    return;
  }

  // Validate size (25MB)
  if (file.size > 25 * 1024 * 1024) {
    showError("File is too large. Maximum size is 25MB.");
    return;
  }

  currentFile = file;

  // Update UI
  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  selectedFile.classList.add("visible");
  uploadBtnWrap.classList.add("visible");

  // Hide the drop zone text slightly
  uploadZone.style.padding = "var(--space-xl)";

  console.log(`[SafeSign] File selected: ${file.name} (${formatFileSize(file.size)})`);
}

// Remove file
removeFile.addEventListener("click", (e) => {
  e.stopPropagation();
  currentFile = null;
  fileInput.value = "";
  selectedFile.classList.remove("visible");
  uploadBtnWrap.classList.remove("visible");
  uploadZone.style.padding = "";
  console.log("[SafeSign] File removed");
});

// ──────────────────────────────────────────────
// Upload handler
// ──────────────────────────────────────────────
uploadBtn.addEventListener("click", async () => {
  if (!currentFile) {
    showError("Please select a file first.");
    return;
  }

  // Show loading strictly
  loadingOverlay.classList.add("active");
  uploadBtn.disabled = true;
  uploadBtn.textContent = "Uploading...";

  const loadingText = document.getElementById("loading-text");
  const loadingSubtext = document.getElementById("loading-subtext");
  
  if (loadingText) loadingText.textContent = "Analyzing your contract...";
  if (loadingSubtext) loadingSubtext.textContent = "Please wait.";

  // Render a fallback button after 3 seconds in case fetch gets stuck
  setTimeout(() => {
    let fallbackBtn = document.getElementById("fallback-btn");
    if (!fallbackBtn) {
      fallbackBtn = document.createElement("button");
      fallbackBtn.id = "fallback-btn";
      fallbackBtn.textContent = "Go to Results (Fallback)";
      fallbackBtn.style = "margin-top: 15px; padding: 10px 20px; background: var(--gradient-primary); border-radius: var(--radius-md); border: none; color: white; cursor: pointer; z-index: 9999; position: relative;";
      fallbackBtn.onclick = () => { window.location.href = "result.html"; };
      loadingOverlay.appendChild(fallbackBtn);
    }
    fallbackBtn.style.display = "block";
  }, 3000);

  console.log("Uploading file...");

  try {
    const formData = new FormData();
    formData.append("file", currentFile);

    const response = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      body: formData
    });

    console.log("Response status:", response.status);

    const data = await response.json();
    console.log("Data:", data);

    if (!response.ok) {
        throw new Error("Server error: " + (data.detail || response.status));
    }

    localStorage.setItem("analysisResult", JSON.stringify(data));
    console.log("Saved to localStorage");

    // FORCE redirect (no animation)
    window.location.href = "result.html";

  } catch (error) {
    console.error("ERROR:", error);
    loadingOverlay.classList.remove("active");
    uploadBtn.disabled = false;
    uploadBtn.textContent = "🔍 Analyze Contract";
    alert("Upload failed. Check console.");
  }
});

// ──────────────────────────────────────────────
// Utility functions
// ──────────────────────────────────────────────
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

function showError(message) {
  // Create toast notification
  const toast = document.createElement("div");
  toast.style.cssText = `
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%) translateY(20px);
    background: rgba(255, 107, 107, 0.15);
    border: 1px solid rgba(255, 107, 107, 0.3);
    backdrop-filter: blur(12px);
    color: #ff6b6b;
    padding: 12px 24px;
    border-radius: 12px;
    font-size: 0.9rem;
    font-weight: 500;
    z-index: 2000;
    opacity: 0;
    transition: all 0.3s ease;
    font-family: var(--font-sans);
    max-width: 90%;
    text-align: center;
  `;
  toast.textContent = `⚠️ ${message}`;
  document.body.appendChild(toast);

  // Animate in
  requestAnimationFrame(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateX(-50%) translateY(0)";
  });

  // Remove after 4s
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(-50%) translateY(20px)";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
