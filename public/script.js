const TYPES = {deliverable:"Deliverables",feature:"Features",constraint:"Constraints",deadline:"Deadlines",responsibility:"Responsibilities"};
const VAGUE = ["modern","simple","attractive","asap","soon","user-friendly","nice","professional","clean","fast","etc"];
const $ = id => document.getElementById(id);
const norm = s => String(s).toLowerCase().replace(/\s+/g," ").trim();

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

function analyse(request){
  const d = {confirmed:[],unclear:[],missing:[],vague:[],questions:[]};
  request.split(/(?<=[.!?;])\s+|\n+|,?\s+but\s+/i).forEach(part => {
    const quote = part.trim().replace(/[.!?;,]+$/,"");
    if(!quote) return;
    const vague = VAGUE.filter(w => new RegExp(`\\b${w}\\b`,"i").test(quote));
    let types = Object.keys(RULES).filter(t => RULES[t].test(quote));
    if(NEGATIVE.test(quote)) types = ["constraint"];
    if(vague.length || UNSURE.test(quote) || !types.length){
      d.unclear.push({item:quote, reason:vague.length ? "vague wording (" + vague.join(", ") + ")" : "needs clarification"});
      d.questions.push({priority:"High", question:`Can you explain exactly what you mean by "${quote}"?`});
    } else types.forEach(type => d.confirmed.push({type, quote}));
  });
  TOPICS.forEach(([name,pattern,question]) => {
    if(!pattern.test(request)){ d.missing.push(name); d.questions.push({priority:"Medium", question}); }
  });
  return d;
}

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

function show(request, d){
  const source = norm(request);
  const confirmed = [], unclear = (d.unclear||[]).map(u => `${u.item}: ${u.reason}`);
  (d.confirmed||[]).forEach(c => {
    const q = norm(c.quote||"");
    if(q && TYPES[c.type] && source.includes(q) && !VAGUE.includes(q)) confirmed.push(c);
    else if(c.quote) unclear.push(`${c.quote}: could not be confirmed from the request`);
  });
  const vague = [...new Set([...(d.vague||[]).map(norm),
    ...VAGUE.filter(w => new RegExp(`\\b${w}\\b`,"i").test(request))])]
    .filter(w => w && source.includes(w));
  const rank = {High:0,Medium:1,Low:2};
  const questions = (d.questions||[]).sort((a,b) => (rank[a.priority]??3) - (rank[b.priority]??3));
  const of = type => confirmed.filter(c => c.type===type).map(c => c.quote);

  $("original").textContent = request;
  const a = $("analysis"); a.textContent = "";
  list(a,"Confirmed",confirmed.map(c => `${c.type}: “${c.quote}”`),"Confirmed");
  list(a,"Unclear",unclear,"Unclear");
  list(a,"Missing",d.missing||[],"Missing");
  list(a,"Vague terms",vague);

  $("brief").value = "PROJECT BRIEF\n\n" + Object.entries(TYPES).map(([type,title]) =>
    title + ":\n" + (of(type).length ? of(type).map(q => "- "+q).join("\n") : "- To be confirmed")).join("\n\n")
    + "\n\nOther missing details:\n" + ((d.missing||[]).map(m => `- ${m}: To be confirmed`).join("\n") || "- None identified");
  $("brief").readOnly = true; $("edit").textContent = "Edit";

  const total = confirmed.length + unclear.length + (d.missing||[]).length;
  const score = total ? Math.round(confirmed.length / total * 100) : 0;
  $("score").textContent = score + "%"; $("ring").style.setProperty("--p", score);
  $("nC").textContent = confirmed.length; $("nU").textContent = unclear.length; $("nM").textContent = (d.missing||[]).length;

  let x = $("questions"); x.textContent = "";
  list(x,"Questions for the client",questions.map(q => `[${q.priority}] ${q.question}`));
  x = $("checklist"); x.textContent = "";
  add(x,"h2","Deliverables checklist");
  if(!of("deliverable").length) add(x,"p","To be confirmed");
  of("deliverable").forEach(t => {
    const label = add(x,"label","");
    add(label,"input","").type = "checkbox";
    label.firstChild.style.width = "auto";
    label.append(" "+t);
    add(x,"br","");
  });
  ready = true;
  questionText = questions.map(q => `- [${q.priority}] ${q.question}`).join("\n") || "- None";
}

$("go").onclick = () => {
  const request = $("req").value.trim();
  if(request.length < 15) return $("status").textContent = "Paste a request of at least 15 characters.";
  show(request, analyse(request));
  openPage("analysisPage");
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
let ready = false, questionText = "";
function openPage(id){
  $("status").textContent = "";
  document.querySelectorAll(".page").forEach(p => p.hidden = p.id !== id);
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.page === id));
}
document.querySelectorAll("[data-page]").forEach(b => b.onclick = () => openPage(b.dataset.page));
openPage("home");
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
