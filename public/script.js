const TYPES = {deliverable:"Deliverables",feature:"Features",constraint:"Constraints",deadline:"Deadlines",responsibility:"Responsibilities"};
const VAGUE = ["modern","simple","attractive","asap","soon","user-friendly","nice","professional","clean","fast","etc"];
const $ = id => document.getElementById(id);
const RULES = {
  deliverable:/\b(website|web ?site|app|logo|dashboard|pages?|portal|store|blog)\b/i,
  feature:/\b(form|log ?in|sign ?up|payments?|orders?|search|booking|cart|chat|gallery|contact|notifications?)\b/i,
  constraint:/(\b(budget|only|within|must|without)\b|₹|\$|\brs\.? ?\d)/i,
  deadline:/\b(deadline|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d)|within \d+ (days?|weeks?|months?)|in \d+ (days?|weeks?|months?)|before \w+ \d+)/i,
  responsibility:/\b(i|we|client)('ll| will| can)? (provide|send|share|give|supply|handle)\b/i
};
const UNSURE = /\b(maybe|might|may be|possibly|perhaps|not sure|something like|etc)\b/i;
const NEGATIVE = /\b(no|not|don't|dont|do not|without)\b/i;
const TOPICS = [
  ["Budget",/budget|₹|\$|\brs\b|price|cost/i,"What is your budget?"],
  ["Deadline",RULES.deadline,"What exact date do you need it by?"],
  ["Target users",/customers?|users?|students?|audience|visitors?/i,"Who will use it?"],
  ["Content and images",/content|photos?|images?|text/i,"Who will provide the text and images?"],
  ["Hosting and domain",/hosting|domain|server/i,"Do you already have a domain and hosting?"]
];
const hasWord = (text, word) => new RegExp(`\\b${word}\\b`,"i").test(text);

// Analysis
function analyse(request){
  const d = {confirmed:[],unclear:[],missing:[],questions:[]};
  request.split(/(?<=[.!?;])\s+|\n+|,?\s+but\s+/i).forEach(part => {
    const quote = part.trim().replace(/[.!?;,]+$/,"");
    if(!quote) return;
    const vague = VAGUE.filter(w => hasWord(quote, w));
    let types = Object.keys(RULES).filter(t => RULES[t].test(quote));
    if(NEGATIVE.test(quote)) types = ["constraint"];
    if(vague.length || UNSURE.test(quote) || !types.length){
      d.unclear.push(`${quote}: ${vague.length ? "vague wording (" + vague.join(", ") + ")" : "needs clarification"}`);
      d.questions.push({priority:"High", question:`Can you explain exactly what you mean by "${quote}"?`});
    } else types.forEach(type => d.confirmed.push({type, quote}));
  });
  TOPICS.forEach(([name,pattern,question]) => {
    if(!pattern.test(request)){ d.missing.push(name); d.questions.push({priority:"Medium", question}); }
  });
  return d;
}

// Display
function add(parent, tag, text, cls){
  const el = document.createElement(tag);
  el.textContent = text;
  if(cls) el.className = cls;
  parent.appendChild(el);
  return el;
}
function list(parent, title, items, cls){
  add(parent,"h2",title,cls);
  const ul = add(parent,"ul","");
  (items.length ? items : ["None"]).forEach(t => add(ul,"li",t));
}

let ready = false, questionText = "";

function show(request, {confirmed, unclear, missing, questions}){
  const of = type => confirmed.filter(c => c.type===type).map(c => c.quote);

  $("original").textContent = request;
  const a = $("analysis"); a.textContent = "";
  list(a,"Confirmed",confirmed.map(c => `${c.type}: “${c.quote}”`),"Confirmed");
  list(a,"Unclear",unclear,"Unclear");
  list(a,"Missing",missing,"Missing");
  list(a,"Vague terms",VAGUE.filter(w => hasWord(request, w)));

  $("brief").value = "PROJECT BRIEF\n\n" + Object.entries(TYPES).map(([type,title]) =>
    title + ":\n" + (of(type).length ? of(type).map(q => "- "+q).join("\n") : "- To be confirmed")).join("\n\n")
    + "\n\nOther missing details:\n" + (missing.map(m => `- ${m}: To be confirmed`).join("\n") || "- None identified");
  $("brief").readOnly = true; $("edit").textContent = "Edit";

  const total = confirmed.length + unclear.length + missing.length;
  const score = total ? Math.round(confirmed.length / total * 100) : 0;
  $("score").textContent = score + "%"; $("ring").style.setProperty("--p", score);
  $("nC").textContent = confirmed.length; $("nU").textContent = unclear.length; $("nM").textContent = missing.length;

  let x = $("questions"); x.textContent = "";
  list(x,"Questions for the client",questions.map(q => `[${q.priority}] ${q.question}`));
  x = $("checklist"); x.textContent = "";
  add(x,"h2","Deliverables checklist");
  if(!of("deliverable").length) add(x,"p","To be confirmed");
  of("deliverable").forEach(t => {
    const label = add(x,"label","");
    const check = add(label,"input","");
    check.type = "checkbox";
    check.style.width = "auto";
    label.append(" "+t);
    add(x,"br","");
  });
  ready = true;
  questionText = questions.map(q => `- [${q.priority}] ${q.question}`).join("\n") || "- None";
}

// Pages: analysis is shown inside the Analyze page
const results = $("analysisPage");
const oldTab = document.querySelector('nav [data-page="analysisPage"]');
if(oldTab) oldTab.remove();
results.classList.remove("page");
results.hidden = true;
$("analyze").appendChild(results);

function openPage(id){
  $("status").textContent = "";
  document.querySelectorAll(".page").forEach(p => p.hidden = p.id !== id);
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.page === id));
}
document.querySelectorAll("[data-page]").forEach(b => b.onclick = () => openPage(b.dataset.page));
openPage("home");

// Buttons
$("go").onclick = () => {
  const request = $("req").value.trim();
  if(request.length < 15) return $("status").textContent = "Paste a request of at least 15 characters.";
  show(request, analyse(request));
  results.hidden = false;
  results.scrollIntoView({behavior:"smooth"});
  $("status").textContent = "Done. Check each confirmed item against the request.";
};
$("edit").onclick = () => {
  const b = $("brief");
  b.readOnly = !b.readOnly;
  $("edit").textContent = b.readOnly ? "Edit" : "Save";
  if(!b.readOnly) b.focus();
};
$("copy").onclick = async () => {
  try{ await navigator.clipboard.writeText($("brief").value); $("status").textContent = "Brief copied."; }
  catch{ $("brief").select(); $("status").textContent = "Press Ctrl+C to copy the selected brief."; }
};
$("export").onclick = () => {
  if(!ready) return $("status").textContent = "Analyze a request first.";
  const checks = [...$("checklist").querySelectorAll("label")]
    .map(l => `[${l.firstChild.checked ? "x" : " "}]${l.textContent}`).join("\n") || "To be confirmed";
  const text = `${$("brief").value}\n\nCLIENT QUESTIONS\n${questionText}\n\nDELIVERABLES CHECKLIST\n${checks}`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text],{type:"text/plain"}));
  link.download = "project-brief.txt";
  link.click();
  URL.revokeObjectURL(link.href);
};

// Top-right icons: refresh, dark/light, profile, login
(() => {
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };
  const svg = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICONS = {
    refresh:"M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5",
    sun:"M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
    moon:"M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z",
    profile:"M20 21a8 8 0 0 0-16 0M12 3a4 4 0 1 0 0 8 4 4 0 1 0 0-8",
    login:"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
  };

  const style = document.createElement("style");
  style.textContent = `
  :root[data-theme=dark]{color-scheme:dark;--bg:#121024;--card:#1d1a36;--ink:#eceaff;--line:#38335e;--accent:#a996ff;--on:#17122f;--side:#0c0a1a;--ok:#5eead4;--warn:#fbbf5c;--bad:#ff8fb1}
  :root[data-theme=light]{color-scheme:light;--bg:#f1f0fb;--card:#fff;--ink:#1e1b3a;--line:#dcd9f0;--accent:#5b3fe0;--on:#fff;--side:#241a55;--ok:#0f766e;--warn:#9a5b00;--bad:#be2456}
  main{padding-top:72px}
  section{box-shadow:0 10px 30px rgba(60,40,160,.15)}
  .topbar{position:fixed;top:14px;right:18px;display:flex;gap:8px;z-index:10}
  .topbar button{width:42px;height:42px;margin:0;padding:0;display:grid;place-items:center;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px}
  dialog{background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:24px;width:min(92vw,340px)}`;
  document.head.appendChild(style);

  const bar = document.createElement("div");
  bar.className = "topbar";
  const box = document.createElement("dialog");
  document.body.append(bar, box);

  const icon = (name, label, action) => {
    const b = document.createElement("button");
    b.innerHTML = svg(ICONS[name]);
    b.title = label;
    b.setAttribute("aria-label", label);
    b.onclick = () => action(b);
    bar.appendChild(b);
  };

  const root = document.documentElement;
  const isDark = () => root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  if(read("theme")) root.dataset.theme = read("theme");

  icon("refresh", "Refresh", () => {
    if(confirm("Refresh? The current analysis will be lost.")) location.reload();
  });
  icon(isDark() ? "sun" : "moon", "Dark or light mode", b => {
    const theme = isDark() ? "light" : "dark";
    root.dataset.theme = theme;
    save("theme", theme);
    b.innerHTML = svg(ICONS[theme === "dark" ? "sun" : "moon"]);
  });

  const open = html => {
    box.innerHTML = html + '<form method="dialog"><button>Close</button></form>';
    box.showModal();
  };
  const login = () => {
    open('<h2>Login</h2><input id="uname" placeholder="Your name"><button id="ok">Login</button>');
    $("ok").onclick = () => {
      const name = $("uname").value.trim();
      if(name){ save("user", name); box.close(); }
    };
  };
  icon("profile", "Profile", () => {
    if(!read("user")) return login();
    open('<h2>Profile</h2><p id="who"></p><button id="out">Logout</button>');
    $("who").textContent = read("user");
    $("out").onclick = () => { save("user", ""); box.close(); };
  });
  icon("login", "Login", login);
})();
