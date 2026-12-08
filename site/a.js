// Analytics beacon, the same one sabhya.me uses. First-party, no cookies: a random
// id in localStorage, sent to my own server (stats.apps.sabhya.me), which files it
// under this site. Visit ?notrack=1 to stop counting yourself. Respects Do Not
// Track / Global Privacy Control.
(function () {
  try {
    var E = "https://stats.apps.sabhya.me/e";
    var ls = window.localStorage, ss = window.sessionStorage;
    var q = new URLSearchParams(location.search);
    if (q.has("notrack")) ls.setItem("sa_ignore", q.get("notrack") === "0" ? "" : "1");
    if (ls.getItem("sa_ignore") === "1" || navigator.webdriver || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) {
      window.sa = function () {};
      return;
    }
    var rid = function () { return Math.random().toString(36).slice(2) + Date.now().toString(36); };
    var vid = ls.getItem("sa_vid"), isNew = !vid;
    if (!vid) ls.setItem("sa_vid", (vid = rid()));
    var sid = ss.getItem("sa_sid");
    if (!sid || Date.now() - (+ss.getItem("sa_t") || 0) > 30 * 60e3) ss.setItem("sa_sid", (sid = rid()));
    var utm = ["utm_source", "utm_medium", "utm_campaign"].map(function (k) { return q.get(k); }).filter(Boolean).join(" / ");
    var tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}

    // the referrer belongs to the first page of a visit only
    var firstView = !ss.getItem("sa_seen");
    ss.setItem("sa_seen", "1");
    function send(t, n, extra) {
      ss.setItem("sa_t", Date.now());
      var body = JSON.stringify(Object.assign({
        t: t, n: n, p: location.pathname, r: firstView ? document.referrer : "", v: vid, s: sid, nw: isNew,
        l: navigator.language, z: tz, sc: screen.width + "x" + screen.height, u: utm,
      }, extra || {}));
      isNew = false;
      if (t === "pageview") firstView = false;
      if (!(navigator.sendBeacon && navigator.sendBeacon(E, new Blob([body], { type: "text/plain" }))))
        fetch(E, { method: "POST", body: body, keepalive: true, mode: "cors" }).catch(function () {});
    }

    // engaged time: only while the tab is visible
    var shown = document.visibilityState === "visible" ? Date.now() : 0, spent = 0;
    function flush() {
      if (shown) spent += Date.now() - shown;
      shown = 0;
      if (spent > 500) send("leave", null, { d: spent });
      spent = 0;
    }
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") flush(); else shown = Date.now();
    });
    window.addEventListener("pagehide", flush);

    // page views, including client-side navigation (Next.js links)
    var last = location.pathname;
    function view() { send("pageview"); }
    function nav() {
      if (location.pathname === last) return;
      flush(); shown = Date.now(); last = location.pathname; view();
    }
    var push = history.pushState;
    history.pushState = function () { push.apply(this, arguments); nav(); };
    window.addEventListener("popstate", nav);

    // clicks on links to other sites
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (a && a.host && a.host !== location.host) send("event", "outbound", { pr: { url: a.href.slice(0, 200) } });
    }, true);

    window.sa = function (name, props) { send("event", name, props ? { pr: props } : null); };
    view();
  } catch (e) {}
})();
