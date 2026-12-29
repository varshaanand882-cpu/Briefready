(() => {
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const save = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch {} };

  const style = document.createElement("style");
  style.textContent = `
  :root[data-theme=dark]{color-scheme:dark;--bg:#0b1124;--card:#141d38;--ink:#eef2ff;--line:#6276b8;--ok:#5fe0bd;--warn:#ffc261;--bad:#ff8ea3}
  :root[data-theme=light]{color-scheme:light;--bg:#f3f6ff;--card:#fff;--ink:#101c3d;--line:#101c3d;--ok:#08735a;--warn:#955300;--bad:#c22a4a}
  nav .icon{width:42px;height:42px;padding:0;border-color:var(--line);font-size:1.1rem}
  dialog{background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:20px;padding:24px;width:min(92vw,340px)}
  dialog input{width:100%;font:inherit;padding:10px;border-radius:10px;border:2px solid var(--line);background:var(--bg);color:var(--ink)}`;
  document.head.appendChild(style);

  const box = document.createElement("dialog");
  document.body.appendChild(box);
  const nav = document.querySelector("nav");
  const icon = (symbol, label, action) => {
    const b = document.createElement("button");
    b.className = "icon";
    b.textContent = symbol;
    b.title = label;
    b.setAttribute("aria-label", label);
    b.onclick = () => action(b);
    nav.appendChild(b);
    return b;
  };

  const isDark = () => document.documentElement.dataset.theme
    ? document.documentElement.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  if (read("theme")) document.documentElement.dataset.theme = read("theme");

  icon("🔄", "Refresh", () => {
    if (confirm("Refresh? The current analysis will be lost.")) location.reload();
  });
  icon(isDark() ? "☀️" : "🌙", "Dark or light mode", b => {
    const theme = isDark() ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    save("theme", theme);
    b.textContent = theme === "dark" ? "☀️" : "🌙";
  });

  const open = html => {
    box.innerHTML = html + '<form method="dialog"><button>Close</button></form>';
    box.showModal();
  };
  const login = () => {
    open('<h2>Login</h2><input id="uname" placeholder="Your name"><button id="ok">Login</button>');
    box.querySelector("#ok").onclick = () => {
      const name = box.querySelector("#uname").value.trim();
      if (name) { save("user", name); box.close(); }
    };
  };

  icon("👤", "Profile", () => {
    if (!read("user")) return login();
    open('<h2>Profile</h2><p id="who"></p><button id="out">Logout</button>');
    box.querySelector("#who").textContent = read("user");
    box.querySelector("#out").onclick = () => { save("user", ""); box.close(); };
  });
  icon("🔑", "Login", login);
})();
