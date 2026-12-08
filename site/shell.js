(() => {
  const D = window.SABHYA;
  const $ = (s) => document.querySelector(s);
  const out = $("#out"), screen = $("#screen"), form = $("#line"), input = $("#cmd"), promptEl = $("#prompt");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bootedAt = Date.now();
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  if (!reduce) document.body.classList.add("flicker");
  const theme = store.get("host-theme"); if (theme) document.body.classList.add(theme);

  // ---------- filesystem ----------
  const HOME = "/home/guest";
  const fs = { type: "dir", kids: {} };
  function put(path, content) {
    const parts = path.split("/").filter(Boolean);
    let node = fs;
    for (let i = 0; i < parts.length - 1; i++) node = node.kids[parts[i]] ||= { type: "dir", kids: {} };
    node.kids[parts.at(-1)] = typeof content === "string" ? { type: "file", content } : content;
  }
  const md = (p) => [
    `# ${p.title}${p.role ? `  (${p.role})` : ""}`, "",
    p.blurb, "",
    `stack: ${p.tags.join(", ")}`,
    ...p.links.map((l) => `link:  [${l.label}](${l.href})`),
  ].join("\n");

  put(HOME + "/README.txt", [
    `${D.profile.name}, ${D.profile.location}`,
    D.profile.tagline, "",
    ...D.profile.about.flatMap((p) => [p, ""]),
    "Try: ls projects, cat projects/pancake.md, open pancake, neofetch",
  ].join("\n"));
  for (const p of D.projects) put(`${HOME}/projects/${p.id}.md`, md(p));
  for (const m of D.more) put(`${HOME}/bench/${m.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`, `${m.title} [${m.tag}]\n${m.blurb}\n[${m.href.replace("https://", "")}](${m.href})`);
  put(HOME + "/links.txt", [
    `github   [github.com/SabhyaAggarwal](${D.GH})`,
    "main     [sabhya.me](https://sabhya.me)   drive a car round a PCB",
    "ai       [sabhya.ai](https://sabhya.ai)   a language model with one parameter",
    "cfd      [sabhya.cfd](https://sabhya.cfd)  a wind tunnel with SABHYA in it",
    "vip      [sabhya.vip](https://sabhya.vip)  you're on the list",
    "host     you are here",
  ].join("\n"));
  put(HOME + "/.plan", "Finish the current PCB. Merge the next PancakeSlicer PR. Sleep (optional).");
  put(HOME + "/.secret", "There's nothing secret here.\nBut since you looked: try `sudo make me a sandwich`.");
  put("/etc/motd", "Welcome to sabhya.host. Be nice to the hardware.");
  put("/etc/hostname", "sabhya.host");
  put("/etc/os-release", 'NAME="Arch Linux"\nPRETTY_NAME="Arch Linux (btw)"\nHOME_URL="https://archlinux.org/"');
  put("/var/log/boot.log", "(see the top of this screen)");
  put("/tmp", { type: "dir", kids: {} });

  let cwd = HOME;
  const pretty = (p) => (p === HOME ? "~" : p.startsWith(HOME + "/") ? "~" + p.slice(HOME.length) : p);
  function resolve(path) {
    if (!path || path === "~") return HOME;
    let base = path.startsWith("/") ? [] : path.startsWith("~") ? HOME.split("/").filter(Boolean) : cwd.split("/").filter(Boolean);
    const rest = path.replace(/^~\/?/, "").split("/").filter(Boolean);
    for (const seg of rest) { if (seg === ".") continue; if (seg === "..") base.pop(); else base.push(seg); }
    return "/" + base.join("/");
  }
  function lookup(path) {
    let node = fs;
    for (const seg of path.split("/").filter(Boolean)) { if (node.type !== "dir" || !node.kids[seg]) return null; node = node.kids[seg]; }
    return node;
  }

  // ---------- output ----------
  function scroll() { screen.scrollTop = screen.scrollHeight; }
  function rich(parent, text) {
    const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.append(text.slice(last, m.index));
      const a = document.createElement("a"); a.href = m[2]; a.textContent = m[1]; a.target = "_blank"; a.rel = "noopener"; parent.append(a);
      last = re.lastIndex;
    }
    if (last < text.length) parent.append(text.slice(last));
  }
  function print(text = "", cls) {
    for (const line of String(text).split("\n")) {
      const d = document.createElement("div"); d.className = "l" + (cls ? " " + cls : "");
      rich(d, line); out.append(d);
    }
    scroll();
  }
  function node(el) { out.append(el); scroll(); return el; }
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const setPrompt = () => { promptEl.textContent = `guest@sabhya.host:${pretty(cwd)}$`; };

  // ---------- commands ----------
  const projectIds = D.projects.map((p) => p.id);
  const uptime = () => {
    const s = Math.floor((Date.now() - bootedAt) / 1000);
    const days = Math.floor((Date.now() - new Date("2025-05-01").getTime()) / 864e5);
    return `up ${Math.floor(s / 60)}m ${s % 60}s this session, ${days} days building on GitHub, 1 user, load average: 0.42, 0.37, 0.31`;
  };

  const C = {
    help() {
      print("Commands:", "hi");
      const g = h("div", "grid2");
      const rows = [
        ["ls [-a] [dir]", "list files"], ["cd <dir>", "change directory"], ["cat <file>", "print a file"],
        ["open <project|url>", "open a project's page in a new tab"], ["projects", "short list of everything"],
        ["neofetch", "system info, the usual way"], ["status", "check which of the sites are up"],
        ["whoami · uname -a · uptime · date", "the classics"], ["theme amber|green|white", "change phosphor"],
        ["history · clear · echo", ""], ["man <cmd>", "a bit more detail"],
      ];
      for (const [a, b] of rows) g.append(h("span", "hi", a), h("span", "dim", b));
      node(g);
      print("Tab completes. ↑/↓ for history. Links are clickable.", "dim");
    },
    ls(args) {
      const all = args.includes("-a") || args.includes("-la") || args.includes("-al");
      const long = args.includes("-l") || args.includes("-la") || args.includes("-al");
      const target = resolve(args.find((a) => !a.startsWith("-")) || ".");
      const n = lookup(target);
      if (!n) return print(`ls: cannot access '${args.find((a) => !a.startsWith("-"))}': No such file or directory`, "bad");
      if (n.type === "file") return print(target.split("/").pop());
      const names = Object.keys(n.kids).filter((k) => all || !k.startsWith(".")).sort();
      if (long) {
        const now = new Date(), stamp = now.toLocaleString("en-US", { month: "short" }) + " " + String(now.getDate()).padStart(2);
        for (const k of names) {
          const c = n.kids[k];
          const size = c.type === "dir" ? 4096 : c.content.length;
          print(`${c.type === "dir" ? "drwxr-xr-x" : "-rw-r--r--"} guest guest ${String(size).padStart(5)} ${stamp} ${k}${c.type === "dir" ? "/" : ""}`);
        }
        return;
      }
      const d = h("div");
      d.style.display = "flex"; d.style.flexWrap = "wrap"; d.style.columnGap = "2.5ch";
      for (const k of names) d.append(h("span", n.kids[k].type === "dir" ? "hi" : "", k + (n.kids[k].type === "dir" ? "/" : "")));
      node(d);
    },
    cd([p]) {
      const t = resolve(p || "~"), n = lookup(t);
      if (!n) return print(`cd: ${p}: No such file or directory`, "bad");
      if (n.type !== "dir") return print(`cd: ${p}: Not a directory`, "bad");
      cwd = t === "/" ? "/" : t; setPrompt();
    },
    pwd() { print(cwd); },
    cat(args) {
      if (!args.length) return print("cat: missing file operand", "bad");
      for (const p of args) {
        const n = lookup(resolve(p));
        if (!n) { print(`cat: ${p}: No such file or directory`, "bad"); continue; }
        if (n.type === "dir") { print(`cat: ${p}: Is a directory`, "bad"); continue; }
        print(n.content);
      }
    },
    less(a) { C.cat(a); }, more(a) { C.cat(a); }, head(a) { C.cat(a); },
    projects() {
      const g = h("div", "grid2");
      for (const p of D.projects) g.append(h("span", "hi", p.id), h("span", null, p.title + (p.role ? ` (${p.role.toLowerCase()})` : "")));
      node(g);
      print("open <id> to visit, cat ~/projects/<id>.md to read.", "dim");
    },
    open([what]) {
      if (!what) return print("usage: open <project|url>", "bad");
      const p = D.projects.find((x) => x.id === what || x.title.toLowerCase() === what.toLowerCase());
      let url = p ? p.links[0].href : /^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(what) ? "https://" + what : /^https?:\/\//.test(what) ? what : null;
      if (!url) return print(`open: '${what}': not a project or URL. Try 'projects'.`, "bad");
      print(`Opening [${url}](${url}) …`);
      window.open(url, "_blank", "noopener");
    },
    whoami() { print("guest"); print("(the owner is sabhya. you're visiting.)", "dim"); },
    hostname() { print("sabhya.host"); },
    id() { print("uid=1000(guest) gid=1000(guest) groups=1000(guest),42(visitors)"); },
    uname(a) { print(a.includes("-a") ? "Linux sabhya.host 6.12.0-arch1-1 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux" : "Linux"); },
    uptime() { print(uptime()); },
    date() { print(new Date().toString()); },
    echo(a) { print(a.join(" ")); },
    history() { hist.forEach((c, i) => print(`${String(i + 1).padStart(4)}  ${c}`)); },
    clear() { out.replaceChildren(); },
    theme([t]) {
      const ok = ["amber", "green", "white"];
      if (!ok.includes(t)) return print("usage: theme amber|green|white", "bad");
      document.body.classList.remove(...ok); if (t !== "amber") document.body.classList.add(t);
      store.set("host-theme", t === "amber" ? "" : t);
      print(`phosphor set to ${t}.`);
    },
    neofetch() {
      const wrap = h("div", "neo");
      const art = h("pre", "ascii hi",
`   ███████╗
   ██╔════╝
   ███████╗
   ╚════██║
   ███████║
   ╚══════╝`);
      const info = h("div");
      const rows = [
        ["", "guest@sabhya.host", "hi"], ["", "-----------------", "dim"],
        ["OS", "Arch Linux (btw)"], ["Host", D.profile.name], ["Location", D.profile.location],
        ["Uptime", uptime().split(",")[1].trim()], ["Shell", "sabhya-sh 1.0"],
        ["Languages", D.profile.stack.slice(0, 5).join(", ")], ["Hardware", "KiCad, QMK, RP2040, Onshape, Fusion"],
        ["Projects", `${D.projects.length} main, ${D.more.length} on the bench`],
        ["Main gig", "PancakeSlicer core contributor"],
      ];
      for (const [k, v, cls] of rows) {
        const d = h("div", cls || "");
        if (k) d.append(h("span", "hi", k + ": "));
        d.append(v); info.append(d);
      }
      const sw = h("div"); sw.style.marginTop = "6px";
      for (const c of ["var(--bg)", "var(--dim)", "var(--fg)", "var(--hi)", "#ff5c3a", "#33ff66", "#e8e8e8"]) { const s = h("span", null, "███"); s.style.color = c; sw.append(s); }
      info.append(sw);
      wrap.append(art, info);
      node(wrap);
    },
    async status() {
      const sites = ["sabhya.me", "sabhya.ai", "sabhya.cfd", "sabhya.vip", "sabhya.host", "pancake.cooking", "github.com"];
      print("Checking services (from your browser) …", "dim");
      const rows = sites.map((s) => { const d = h("div"); d.append(h("span", "dim", "[ .... ] "), s); node(d); return d; });
      await Promise.all(sites.map(async (s, i) => {
        const t0 = performance.now();
        const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 6000);
        let ok = false;
        try { await fetch(`https://${s}/`, { mode: "no-cors", cache: "no-store", signal: ctl.signal }); ok = true; } catch {}
        clearTimeout(to);
        const ms = Math.round(performance.now() - t0);
        rows[i].replaceChildren(h("span", ok ? "ok" : "bad", ok ? "[  OK  ] " : "[ FAIL ] "), s, h("span", "dim", ok ? `  ${ms} ms` : "  no response"));
      }));
    },
    ping([host]) {
      if (!host) return print("usage: ping <host>", "bad");
      print(`PING ${host}: browsers can't send ICMP. Try 'status' instead.`, "dim");
    },
    man([c]) {
      const pages = {
        open: "open <project-id | domain | url>\n  Opens it in a new tab. Project ids come from 'projects'.",
        status: "status\n  Your browser requests each site's front page and reports whether it answered.\n  Nothing is sent to sabhya.host; it's all from your machine.",
        theme: "theme amber|green|white\n  Swaps the phosphor. Remembered for next time.",
        neofetch: "neofetch\n  Prints a summary. Mandatory on any Arch install.",
      };
      print(pages[c] || (c ? `No manual entry for ${c}` : "What manual page do you want?"), pages[c] ? "" : "bad");
    },
    sudo(a) {
      if (a.join(" ") === "make me a sandwich") return print("Okay. 🥪", "hi");
      print("guest is not in the sudoers file. This incident will be reported.", "bad");
      print("(to Sabhya, who will find it funny)", "dim");
    },
    rm(a) { if (a.join(" ").includes("-rf")) print("rm: nice try. Everything here is read-only and also imaginary.", "bad"); else print("rm: read-only file system", "bad"); },
    vim() { print("You're now stuck in vim. Just kidding. Type :q anyway if it helps.", "dim"); },
    ":q"() { print("See? Easy."); },
    emacs() { print("emacs: command not found. (This is a vim household.)", "dim"); },
    ssh([t]) { print(t ? `ssh: you're already on the most interesting host, ${t} will have to wait.` : "usage: ssh <host>", "dim"); },
    exit() { print("logout", "dim"); print("There's nowhere to go. You're in a browser tab.", "dim"); },
    logout() { C.exit(); },
    pacman(a) { print(a[0] === "-Syu" ? ":: Synchronizing package databases...\n core is up to date\n there is nothing to do" : "error: you cannot perform this operation unless you are root.", a[0] === "-Syu" ? "" : "bad"); },
    reboot() { boot(true); },
  };
  C.ll = (a) => C.ls(["-la", ...a]);
  C.dir = C.ls;

  // ---------- input ----------
  const hist = [];
  let hpos = 0;
  async function run(raw) {
    const line = raw.trim();
    const echo = h("div", "l");
    echo.append(h("span", "prompt", promptEl.textContent + " "), h("span", "cmdecho", raw));
    node(echo);
    if (!line) return;
    hist.push(line); hpos = hist.length;
    const [cmd, ...args] = line.match(/"[^"]*"|\S+/g).map((s) => s.replace(/^"|"$/g, ""));
    const fn = Object.prototype.hasOwnProperty.call(C, cmd) ? C[cmd] : null;
    window.sa && sa("cmd", { c: fn || projectIds.includes(cmd) ? cmd : "(unknown)" });
    if (fn) await fn(args);
    else if (projectIds.includes(cmd)) { print(`'${cmd}' is a project. Try: open ${cmd}`, "dim"); }
    else print(`sabhya-sh: command not found: ${cmd}. Type 'help'.`, "bad");
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = input.value; input.value = "";
    form.hidden = true;
    await run(v);
    form.hidden = false; setPrompt(); scroll(); input.focus({ preventScroll: true });
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); if (hpos > 0) input.value = hist[--hpos]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hpos = Math.min(hist.length, hpos + 1); input.value = hist[hpos] || ""; }
    else if (e.key === "Tab") { e.preventDefault(); complete(); }
    else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); C.clear(); }
    else if (e.key === "c" && e.ctrlKey && !getSelection().toString()) { e.preventDefault(); const d = h("div", "l"); d.append(h("span", "prompt", promptEl.textContent + " "), input.value + "^C"); node(d); input.value = ""; }
  });
  function complete() {
    const v = input.value, parts = v.split(/\s+/);
    if (parts.length <= 1) {
      const m = Object.keys(C).filter((k) => k.startsWith(parts[0]));
      if (m.length === 1) input.value = m[0] + " ";
      else if (m.length) print(m.join("  "), "dim");
      return;
    }
    const word = parts.at(-1);
    if (parts[0] === "open") {
      const m = projectIds.filter((k) => k.startsWith(word));
      if (m.length === 1) { parts[parts.length - 1] = m[0]; input.value = parts.join(" "); } else if (m.length) print(m.join("  "), "dim");
      return;
    }
    const slash = word.lastIndexOf("/");
    const dirPart = slash >= 0 ? word.slice(0, slash + 1) : "";
    const base = word.slice(slash + 1);
    const n = lookup(resolve(dirPart || "."));
    if (!n || n.type !== "dir") return;
    const m = Object.keys(n.kids).filter((k) => k.startsWith(base) && (base.startsWith(".") || !k.startsWith(".")));
    if (m.length === 1) { parts[parts.length - 1] = dirPart + m[0] + (n.kids[m[0]].type === "dir" ? "/" : ""); input.value = parts.join(" "); }
    else if (m.length) print(m.join("  "), "dim");
  }
  screen.addEventListener("click", () => { if (!getSelection().toString() && !form.hidden) input.focus({ preventScroll: true }); });

  // quick buttons for phones
  for (const q of ["help", "ls", "projects", "cat README.txt", "neofetch", "status", "cat links.txt", "clear"]) {
    const b = h("button", null, q); b.type = "button";
    b.addEventListener("click", async () => { if (form.hidden) return; input.value = q; form.requestSubmit(); });
    $("#quick").append(b);
  }

  // ---------- boot ----------
  async function boot(again) {
    form.hidden = true;
    out.replaceChildren();
    let seen = null; try { seen = sessionStorage.getItem("booted"); } catch {}
    const fast = reduce || (!again && seen);
    let skip = false;
    const skipper = () => { skip = true; };
    addEventListener("keydown", skipper, { once: true });
    screen.addEventListener("pointerdown", skipper, { once: true });
    const wait = (ms) => (fast || skip ? Promise.resolve() : new Promise((r) => setTimeout(r, ms)));
    const log = [
      ["SH-01 BIOS v2.07  (c) sabhya.host", "hi"],
      ["Memory test: 640K ought to be enough … OK", ""],
      ["", ""],
      ["[    0.000000] Linux version 6.12.0-arch1-1 (btw)", "dim"],
      ["[    0.041337] Detected 1 human, 0 interns", "dim"],
      ["[    0.120004] usb 1-1: new device: Polyglot keyboard (steno/qwerty)", "dim"],
      ["[    0.120911] usb 1-2: new device: SabhyaPad (6 keys)", "dim"],
      ["[    0.188120] rp2040: 3 cores found on DuinoMiner, mining nothing much", "dim"],
      ["[    0.240555] kicad: routing traces … done", "dim"],
      ["[    0.301999] pancakeslicer: slicing in non-planar layers", "dim"],
      ["[  OK  ] Started Hack Club Slack listener.", ""],
      ["[  OK  ] Mounted /home/guest/projects.", ""],
      ["[  OK  ] Reached target Guest Login.", ""],
      ["", ""],
    ];
    for (const [t, c] of log) {
      if (t.startsWith("[  OK  ]")) { const d = h("div", "l"); d.append(h("span", "ok", "[  OK  ]"), t.slice(8)); node(d); }
      else print(t, c);
      await wait(t ? 70 + Math.random() * 90 : 160);
    }
    removeEventListener("keydown", skipper); screen.removeEventListener("pointerdown", skipper);
    try { sessionStorage.setItem("booted", "1"); } catch {}
    print("sabhya.host login: guest");
    print("Last login: " + new Date(Date.now() - 864e5 * 3).toDateString() + " from somewhere on the internet", "dim");
    print("");
    print(` Welcome to sabhya.host, ${D.profile.name}'s machine.`, "hi");
    print(" Type 'help' to look around, or start with 'cat README.txt'.");
    print("");
    cwd = HOME; setPrompt();
    form.hidden = false;
    if (matchMedia("(hover: hover)").matches) input.focus({ preventScroll: true });
    scroll();
  }
  boot(false);
})();
