(function () {
  var C = window.GM_CONFIG, T = window.GM_TRANSLATIONS, P = window.GM_PROJECTS || [];
  var KEY = "gm-lang", lang = "en", filter = "all", nf;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return document.querySelectorAll(s); };
  var root = document.documentElement;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function L(v) { return v && typeof v === "object" ? (v[lang] || v.en || "") : (v || ""); }
  function t(k) { return T[lang][k] || T.en[k] || ""; }
  function store(v) { try { return v ? localStorage.setItem(KEY, v) : localStorage.getItem(KEY); } catch (e) { return null; } }

  /* ---- language ---- */
  function pickLang() {
    var s = store(); if (s && T[s]) return s;
    var l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < l.length; i++) { var c = String(l[i]).toLowerCase().split("-")[0]; if (T[c]) return c; }
    return T[C.defaultLanguage] ? C.defaultLanguage : "en";
  }
  function apply(l) {
    lang = l; var m = T[l]._; root.lang = m.html; root.dir = m.dir;
    nf = new Intl.NumberFormat(m.locale, { useGrouping: false });
    document.title = C.brandName + " — " + t("mission");
    $$("[data-i18n]").forEach(function (e) { e.textContent = t(e.dataset.i18n); });
    $$("[data-i18n-aria]").forEach(function (e) { e.setAttribute("aria-label", t(e.dataset.i18nAria)); });
    $$("[data-brand]").forEach(function (e) { e.textContent = C.brandName; });
    $("#lang").value = l;
    renderLeader(); renderStrips(); renderFilters(); renderProjects(); renderJoin(); tick();
  }

  /* ---- leader ---- */
  function renderLeader() {
    var d = C.leader || {}, any = false;
    $$("[data-leader]").forEach(function (e) { var v = L(d[e.dataset.leader]); e.textContent = v; if (v) any = true; });
    var img = $("#leader-photo"); img.hidden = !d.photo; if (d.photo) { img.src = d.photo; img.alt = L(d.name); any = true; }
    $("#leader-pending").hidden = any;
  }

  /* ---- moving strips ---- */
  function avatar(photo, name) { var a = el("div", "av" + (photo ? "" : " ph")); if (photo) { var i = el("img"); i.src = photo; i.alt = name || ""; i.loading = "lazy"; a.appendChild(i); } return a; }
  function strip(track, items, build) {
    var list = items.length ? items.slice() : [null, null, null, null, null, null];
    while (list.length < 8) list = list.concat(list);
    track.innerHTML = "";
    list.concat(list).forEach(function (it, i) { var n = build(it); if (i >= list.length) n.setAttribute("aria-hidden", "true"); track.appendChild(n); });
    track.style.setProperty("--dur", list.length * 6 + "s");
  }
  function renderStrips() {
    strip($("#voices-track"), C.voices || [], function (v) {
      var c = el("article", "vcard"), h = el("div", "vcard__head"), n = el("span", "vcard__name" + (v ? "" : " ph"), v ? L(v.name) : t("pending"));
      h.append(avatar(v && v.photo, v && L(v.name)), n); c.append(h, el("p", "vcard__q", v ? L(v.message) : "")); return c;
    });
    strip($("#sup-track"), C.supporters || [], function (s) {
      var c = el("article", "scard");
      c.append(avatar(s && s.photo, s && L(s.name)), el("span", "scard__name" + (s ? "" : " ph"), s ? L(s.name) : t("pending")), el("span", "scard__title", s ? L(s.title) : ""));
      return c;
    });
  }

  /* ---- projects ---- */
  var CATS = ["company", "project", "campaign", "venture"];
  function renderFilters() {
    var f = $("#filters"); f.innerHTML = "";
    ["all"].concat(CATS).forEach(function (k) {
      var b = el("button", "", k === "all" ? t("filterAll") : t("cat_" + k)); b.type = "button"; b.setAttribute("aria-pressed", k === filter);
      b.addEventListener("click", function () { filter = k; renderFilters(); renderProjects(); }); f.appendChild(b);
    });
  }
  function renderProjects() {
    var g = $("#grid"); g.innerHTML = ""; var n = 0;
    P.forEach(function (p) {
      if (filter !== "all" && p.category !== filter) return; n++;
      var c = el("article", "pcard");
      if (p.image) { var i = el("img"); i.src = p.image; i.alt = ""; i.loading = "lazy"; c.appendChild(i); }
      var b = el("div", "pcard__body"), m = el("div", "meta"), st = el("span", "st", t("status_" + p.status)); st.dataset.s = p.status;
      m.append(el("span", "tag", t("cat_" + p.category)), st);
      b.append(m, el("h3", "", L(p.name)), el("p", "", L(p.desc)));
      if (p.link) { var a = el("a", "", t("visit") + " "); a.href = p.link; a.target = "_blank"; a.rel = "noopener"; a.appendChild(el("i", "", "→")); b.appendChild(a); }
      c.appendChild(b); g.appendChild(c);
    });
    var none = !P.length; $("#filters").hidden = none;
    $("#empty").textContent = t(none ? "projectsEmpty" : "empty"); $("#empty").hidden = n > 0;
  }

  /* ---- join ---- */
  function renderJoin() {
    var ul = $("#roles"); ul.innerHTML = ""; t("roles").forEach(function (r) { ul.appendChild(el("li", "", r)); });
    var k = C.contact || {}, href = k.url || (k.email ? "mailto:" + k.email : "");
    var a = $("#cta"); a.hidden = !href; if (href) a.href = href; $("#cta-pending").hidden = !!href;
  }

  /* ---- countdown (calendar-accurate) ---- */
  function addMonths(d, m) { var r = new Date(d.getTime()), day = r.getDate(); r.setDate(1); r.setMonth(r.getMonth() + m); r.setDate(Math.min(day, new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate())); return r; }
  function remaining(now, to) {
    if (!(to > now)) return null;
    var m = (to.getFullYear() - now.getFullYear()) * 12 + to.getMonth() - now.getMonth(), c = addMonths(now, m);
    if (c > to) { m--; c = addMonths(now, m); }
    var ms = to - c; return { years: Math.floor(m / 12), months: m % 12, days: Math.floor(ms / 864e5), hours: Math.floor(ms % 864e5 / 36e5) };
  }
  var launch = C.launchDate ? new Date(C.launchDate) : null; if (launch && isNaN(launch)) launch = null;
  function tick() {
    var r = launch && remaining(new Date(), launch);
    ["years", "months", "days", "hours"].forEach(function (u) { $('[data-unit="' + u + '"]').textContent = r ? nf.format(r[u]) : "–"; });
    var n = $("#cd-note"); n.hidden = !!r; n.textContent = launch ? t("launched") : t("tba");
  }

  /* ---- header / menu / init ---- */
  var sel = $("#lang");
  Object.keys(T).forEach(function (k) { var o = el("option", "", T[k]._.name); o.value = k; o.lang = T[k]._.html; sel.appendChild(o); });
  sel.addEventListener("change", function () { store(sel.value); apply(sel.value); });
  var top = $("#top"), bur = $("#burger");
  function onScroll() { top.classList.toggle("top--solid", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function menu(open) { document.body.classList.toggle("nav-open", open); bur.setAttribute("aria-expanded", open); }
  bur.addEventListener("click", function () { menu(!document.body.classList.contains("nav-open")); });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });
  apply(pickLang()); setInterval(tick, 1000);
})();
