
/* =====================================
   BRIEFREADY - FRONTEND JAVASCRIPT
===================================== */

// IMPORTANT:
// Replace this with your actual Render backend URL.
const API_URL = "/api/generate-brief";
let currentUser = "";
let latestResult = null;
let latestRequest = "";

// Restore previous analysis history
let analysisHistory = [];

try {
  analysisHistory = JSON.parse(
    localStorage.getItem("briefready_history") || "[]"
  );
} catch {
  analysisHistory = [];
}

/* ELEMENT HELPER */

const $ = (id) => document.getElementById(id);

/* LOGIN */

function showApp(userEmail) {
  currentUser = userEmail;

  $("loginPage").hidden = true;
  $("app").hidden = false;

  const displayName = userEmail.split("@")[0];

  $("sidebarName").textContent = displayName;
  $("topbarUser").textContent = displayName;
  $("sidebarAvatar").textContent =
    displayName.charAt(0).toUpperCase();
  $("topAvatar").textContent =
    displayName.charAt(0).toUpperCase();

  showPage("dashboard");
  updateDashboard();
}

$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;

  if (!email || !password) {
    $("loginError").textContent =
      "Please enter your email and password.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    $("loginError").textContent =
      "Enter a valid email address.";
    return;
  }

  // Demo login only
  localStorage.setItem("briefready_demo_user", email);
  $("loginError").textContent = "";

  showApp(email);
});

/* PASSWORD VISIBILITY */

$("togglePassword").addEventListener("click", () => {
  const passwordInput = $("loginPassword");

  const isPassword = passwordInput.type === "password";

  passwordInput.type = isPassword ? "text" : "password";

  $("togglePassword").textContent =
    isPassword ? "Hide" : "Show";
});

/* LOGOUT */

$("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("briefready_demo_user");

  currentUser = "";
  latestResult = null;
  latestRequest = "";

  $("app").hidden = true;
  $("loginPage").hidden = false;

  $("loginForm").reset();
});

/* PAGE NAVIGATION */

const pageNames = {
  dashboard: "Dashboard",
  analyze: "Analyze request",
  analysis: "Requirement analysis",
  brief: "Project brief",
  questions: "Client questions",
  checklist: "Checklist",
  export: "Export"
};

function showPage(pageName) {
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.remove("active-page");
  });

  document.querySelectorAll(".nav-item").forEach((button) => {
    button.classList.remove("active");
  });

  const page = $(pageName + "Page");

  if (!page) return;

  page.classList.add("active-page");

  $("pageHeading").textContent =
    pageNames[pageName] || "Dashboard";

  const activeButton = document.querySelector(
    `.nav-item[data-page="${pageName}"]`
  );

  if (activeButton) {
    activeButton.classList.add("active");
  }
}

document.querySelectorAll("[data-page]").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(button.dataset.page);
  });
});

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(button.dataset.go);
  });
});

/* CHARACTER COUNTER */

$("clientRequest").addEventListener("input", () => {
  $("charCount").textContent =
    `${$("clientRequest").value.length} characters`;
});

/* DATA HELPERS */

function getArray(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === "string" && value.trim()) {
    return [value];
  }

  return [];
}

function getText(value) {
  if (typeof value === "string") return value;

  if (typeof value === "number") return String(value);

  if (value && typeof value === "object") {
    return (
      value.text ||
      value.description ||
      value.question ||
      value.requirement ||
      value.title ||
      JSON.stringify(value)
    );
  }

  return "";
}

function getFirstValue(object, keys, fallback = []) {
  for (const key of keys) {
    if (
      object &&
      object[key] !== undefined &&
      object[key] !== null
    ) {
      return object[key];
    }
  }

  return fallback;
}

/* NORMALIZE API RESPONSE */


function normalizeResult(response) {
    const root = response.result || response.data || response;

    // Your backend stores results inside root.brief
    const analysis = root.brief || root.analysis || root;

    const confirmed = getArray(
        getFirstValue(analysis, [
            "confirmedInformation",
            "confirmed",
            "confirmedItems",
            "confirmed_requirements"
        ])
    );

    const unclear = getArray(
        getFirstValue(analysis, [
            "unclearInformation",
            "unclear",
            "unclearItems",
            "unclear_requirements"
        ])
    );

    const missing = getArray(
        getFirstValue(analysis, [
            "missingInformation",
            "missing",
            "missingItems",
            "missing_requirements"
        ])
    );

    const questions = getArray(
        getFirstValue(analysis, [
            "questionsForClient",
            "questions",
            "clientQuestions"
        ])
    );

    const checklist = getArray(
        getFirstValue(analysis, [
            "projectChecklist",
            "checklist",
            "tasks"
        ])
    );

    const briefText = [
        "PROJECT BRIEF",
        "",
        "CONFIRMED INFORMATION",
        ...confirmed.map(getText),
        "",
        "UNCLEAR INFORMATION",
        ...unclear.map(getText),
        "",
        "MISSING INFORMATION",
        ...missing.map(getText),
        "",
        "PROJECT CHECKLIST",
        ...checklist.map(getText),
        "",
        "QUESTIONS FOR CLIENT",
        ...questions.map(getText)
    ].join("\n");

    const total = confirmed.length + unclear.length + missing.length;

    const score = total > 0
        ? Math.round((confirmed.length / total) * 100)
        : null;

    return {
        confirmed,
        unclear,
        missing,
        brief: briefText,
        questions,
        checklist,
        score
    };
}

/* RENDER LIST */

function renderList(elementId, items, emptyMessage) {
  const list = $(elementId);

  list.replaceChildren();

  if (!items.length) {
    const li = document.createElement("li");
    li.textContent = emptyMessage;
    list.appendChild(li);
    return;
  }

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = getText(item);
    list.appendChild(li);
  });
}

/* API ANALYSIS */

$("analyzeBtn").addEventListener("click", analyzeRequest);

async function analyzeRequest() {
  const request = $("clientRequest").value.trim();
  const button = $("analyzeBtn");
  const status = $("analysisStatus");

  if (!request) {
    status.textContent =
      "Please paste a client request first.";

    status.classList.add("error");
    return;
  }

  if (button.disabled) return;

  button.disabled = true;
  button.textContent = "Analyzing...";

  status.classList.remove("error");
  status.textContent = "Connecting to BriefReady AI...";

  try {
    console.log("API URL:", API_URL);
    console.log("Sending request:", request);

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
    clientRequest: request
})
    });

    const responseText = await response.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error(
        "Backend returned an invalid response. Check server.js."
      );
    }

    if (!response.ok) {
      throw new Error(
        result.message ||
        result.error ||
        `Server returned error ${response.status}`
      );
    }

    if (result.success === false) {
      throw new Error(
        result.message || result.error || "Analysis failed."
      );
    }

    console.log("API response:", result);

    const normalized = normalizeResult(result);

    latestRequest = request;
    latestResult = normalized;

    renderResults(normalized);
    saveAnalysis(request, normalized);

    status.classList.remove("error");
    status.textContent =
      "Analysis completed successfully!";

    showPage("analysis");

  } catch (error) {
    console.error("Analysis error:", error);

    status.classList.add("error");

    if (error instanceof TypeError) {
      status.textContent =
        "Cannot connect to backend. Check your Render URL, server status and CORS settings.";
    } else {
      status.textContent = error.message;
    }

  } finally {
    button.disabled = false;
    button.textContent = "✦ Analyze request";
  }
}

/* DISPLAY RESULTS */

function renderResults(data) {
  $("originalRequest").textContent = latestRequest;

  $("confirmedCount").textContent =
    data.confirmed.length;

  $("unclearCount").textContent =
    data.unclear.length;

  $("missingCount").textContent =
    data.missing.length;

  $("clarityScore").textContent =
    data.score === null ? "—" : `${data.score}%`;

  renderList(
    "confirmedList",
    data.confirmed,
    "No confirmed requirements returned."
  );

  renderList(
    "unclearList",
    data.unclear,
    "No unclear requirements returned."
  );

  renderList(
    "missingList",
    data.missing,
    "No missing requirements returned."
  );

  $("projectBrief").value = data.brief;

  renderList(
    "clientQuestions",
    data.questions,
    "No client questions returned."
  );

  renderChecklist(data.checklist);

  updateDashboard();
}

/* CHECKLIST */

function renderChecklist(items) {
  const container = $("projectChecklist");

  container.replaceChildren();

  if (!items.length) {
    const message = document.createElement("p");

    message.className = "muted";
    message.textContent = "No checklist items returned.";

    container.appendChild(message);
    return;
  }

  items.forEach((item, index) => {
    const label = document.createElement("label");

    label.className = "checklist-item";

    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.id = `task-${index}`;

    const text = document.createElement("span");

    text.textContent = getText(item);

    label.append(checkbox, text);

    container.appendChild(label);
  });
}

/* SAVE HISTORY */

function saveAnalysis(request, result) {
  const item = {
    request,
    result,
    date: new Date().toLocaleString()
  };

  analysisHistory.unshift(item);

  analysisHistory = analysisHistory.slice(0, 10);

  try {
    localStorage.setItem(
      "briefready_history",
      JSON.stringify(analysisHistory)
    );
  } catch (error) {
    console.error("Could not save history:", error);
  }

  updateDashboard();
}

/* DASHBOARD */

function updateDashboard() {
  $("totalAnalyses").textContent =
    analysisHistory.length;

  const confirmedTotal = analysisHistory.reduce(
    (sum, item) =>
      sum + item.result.confirmed.length,
    0
  );

  const questionTotal = analysisHistory.reduce(
    (sum, item) =>
      sum +
      item.result.unclear.length +
      item.result.missing.length,
    0
  );

  $("totalConfirmed").textContent = confirmedTotal;
  $("totalQuestions").textContent = questionTotal;

  const recent = $("recentActivity");

  recent.replaceChildren();

  if (!analysisHistory.length) {
    const empty = document.createElement("div");

    empty.className = "empty-state";

    const icon = document.createElement("div");

    icon.className = "empty-icon";
    icon.textContent = "▤";

    const title = document.createElement("h3");

    title.textContent = "No projects yet";

    const message = document.createElement("p");

    message.textContent =
      "Your analyzed requests will appear here.";

    const button = document.createElement("button");

    button.className = "secondary-btn";
    button.textContent = "Start your first analysis";

    button.addEventListener("click", () => {
      showPage("analyze");
    });

    empty.append(icon, title, message, button);

    recent.appendChild(empty);

    return;
  }

  analysisHistory.forEach((item, index) => {
    const row = document.createElement("div");

    row.className = "activity-item";

    const details = document.createElement("div");

    const title = document.createElement("strong");

    title.textContent = item.request;

    const date = document.createElement("small");

    date.textContent = item.date;

    details.append(title, date);

    const openButton = document.createElement("button");

    openButton.textContent = "View results";

    openButton.addEventListener("click", () => {
      latestRequest = item.request;
      latestResult = item.result;

      renderResults(item.result);
      showPage("analysis");
    });

    row.append(details, openButton);

    recent.appendChild(row);
  });
}

/* COPY TEXT */

async function copyText(text, button) {
  if (!text.trim()) {
    alert("There is no content to copy yet.");
    return;
  }

  try {
    await navigator.clipboard.writeText(text);

    const original = button.textContent;

    button.textContent = "Copied!";

    setTimeout(() => {
      button.textContent = original;
    }, 1500);

  } catch (error) {
    console.error("Copy error:", error);

    alert(
      "Copy failed. Please select and copy manually."
    );
  }
}

$("copyBriefBtn").addEventListener("click", () => {
  copyText(
    $("projectBrief").value,
    $("copyBriefBtn")
  );
});

$("copyQuestionsBtn").addEventListener("click", () => {
  const questions = latestResult
    ? latestResult.questions.map(getText).join("\n")
    : "";

  copyText(
    questions,
    $("copyQuestionsBtn")
  );
});

/* EXPORT REPORT */

$("downloadBtn").addEventListener("click", () => {
  if (!latestResult) {
    alert("Analyze a request before exporting.");
    return;
  }

  const report = `
BRIEFREADY - PROJECT REPORT

ORIGINAL CLIENT REQUEST
${latestRequest}

CONFIRMED REQUIREMENTS
${latestResult.confirmed.map(getText).join("\n")}

UNCLEAR REQUIREMENTS
${latestResult.unclear.map(getText).join("\n")}

MISSING REQUIREMENTS
${latestResult.missing.map(getText).join("\n")}

PROJECT BRIEF
${$("projectBrief").value}

CLIENT QUESTIONS
${latestResult.questions.map(getText).join("\n")}

CHECKLIST
${latestResult.checklist.map(getText).join("\n")}

CLARITY SCORE
${latestResult.score === null ? "Not provided" : latestResult.score + "%"}
`;

  const blob = new Blob([report], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "BriefReady_Project_Report.txt";

  document.body.appendChild(link);

  link.click();

  link.remove();

  URL.revokeObjectURL(url);
});

/* RESTORE SESSION */

const savedUser = localStorage.getItem(
  "briefready_demo_user"
);

if (savedUser) {
  showApp(savedUser);
}
