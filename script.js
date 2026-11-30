(function () {
  "use strict";
  var S = window.SITE;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function link(href, text, cls) {
    var a = el("a", cls, text);
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    return a;
  }

  /* ---------- Text content ---------- */
  $("[data-status]").textContent = S.status;
  $("[data-hero-before]").textContent = S.hero.before + " ";
  $("[data-hero-after]").textContent = " " + S.hero.after;
  $("[data-hero-sub]").textContent = S.hero.sub;
  $("[data-hero-words-sr]").textContent = S.hero.words.join(", ");
  $("[data-meta]").textContent = S.location + " · Thammasat University · GPA 3.85";
  $("[data-location]").textContent = S.location;
  $("[data-year]").textContent = new Date().getFullYear();
  $all("[data-mark]").forEach(function (n) { n.textContent = S.mark; });
  $all("[data-cv]").forEach(function (n) { n.href = S.cv; });

  /* ---------- Photo (falls back to the "Its" mark if missing) ---------- */
  var img = $("[data-photo]");
  img.onerror = function () { img.remove(); };
  img.src = S.photo;

  /* ---------- Links (email is assembled here to keep it away from spam bots) ---------- */
  var email = S.emailUser + "@" + S.emailDomain;
  $all("[data-email]").forEach(function (n) { n.href = "mailto:" + email; n.title = email; });
  $("[data-github]").href = S.github;
  if (S.linkedin) $("[data-linkedin]").href = S.linkedin;
  else $("[data-linkedin]").remove();

  /* ---------- Stats ---------- */
  var stats = $("[data-stats]");
  S.stats.forEach(function (s) {
    var d = el("div", "stat reveal");
    d.appendChild(el("div", "stat-value", s.value));
    d.appendChild(el("div", "stat-label", s.label));
    stats.appendChild(d);
  });

  /* ---------- Project covers (line drawings in the site palette) ---------- */
  var PAL = {
    pink:     { bg: "#DFC4D2", ink: "#3A3A38", a: "#F4F0E6", b: "#D3DCE6", c: "#B98AA3" },
    blue:     { bg: "#D3DCE6", ink: "#3A3A38", a: "#F4F0E6", b: "#DFC4D2", c: "#8FA3B8" },
    cream:    { bg: "#EAE3D3", ink: "#3A3A38", a: "#FAF8F2", b: "#D3DCE6", c: "#DFC4D2" },
    charcoal: { bg: "#666664", ink: "#F4F0E6", a: "#7A7A77", b: "#D3DCE6", c: "#DFC4D2" }
  };
  function cover(type, color) {
    var k = PAL[color] || PAL.cream, I = k.ink, A = k.a, B = k.b, C = k.c;
    var st = ' stroke="' + I + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    var g = {
      line:
        '<rect x="70" y="50" width="260" height="160" rx="12" fill="' + A + '"' + st + '/>' +
        '<path d="M95 80v105h210"' + st + ' fill="none"/>' +
        '<path d="M100 95 140 105 175 100 210 130 245 140 285 160" fill="none" stroke="' + C + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M100 150h195" stroke="' + I + '" stroke-width="1.6" stroke-dasharray="5 6"/>' +
        '<circle cx="285" cy="160" r="7" fill="' + B + '"' + st + '/>' +
        '<rect x="232" y="64" width="76" height="26" rx="13" fill="' + B + '"' + st + '/><text x="270" y="82" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="12" fill="#3A3A38">−13%</text>',
      candles:
        '<rect x="60" y="40" width="280" height="180" rx="12" fill="' + A + '"' + st + '/>' +
        [[95,120,150,100,165,1],[125,110,135,95,150,0],[155,95,125,85,140,1],[185,80,110,70,120,1],[215,90,105,78,118,0],[245,70,95,60,105,1],[275,55,80,45,90,1],[305,48,65,40,74,1]].map(function (c) {
          return '<path d="M' + c[0] + ' ' + c[3] + 'V' + c[4] + '"' + st + '/>' +
            '<rect x="' + (c[0] - 8) + '" y="' + c[1] + '" width="16" height="' + Math.max(8, c[2] - c[1]) + '" rx="3" fill="' + (c[5] ? B : C) + '"' + st + '/>';
        }).join("") +
        '<path d="M80 200h250"' + st + '/>' +
        '<rect x="84" y="150" width="96" height="28" rx="14" fill="' + C + '"' + st + '/><text x="132" y="169" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="12" fill="#3A3A38">WIN 100%</text>',
      dashboard:
        '<rect x="55" y="45" width="290" height="175" rx="12" fill="' + A + '"' + st + '/>' +
        '<path d="M55 70h290"' + st + '/><circle cx="72" cy="58" r="3.5" fill="' + I + '"/><circle cx="84" cy="58" r="3.5" fill="' + I + '"/>' +
        '<rect x="70" y="84" width="76" height="40" rx="6" fill="' + B + '"' + st + '/><rect x="158" y="84" width="76" height="40" rx="6" fill="' + C + '"' + st + '/><rect x="246" y="84" width="84" height="40" rx="6" fill="' + B + '"' + st + '/>' +
        '<rect x="70" y="136" width="164" height="70" rx="6" fill="none"' + st + '/>' +
        '<path d="M88 196v-22M108 196v-36M128 196v-28M148 196v-44M168 196v-30M188 196v-38M208 196v-18" stroke="' + I + '" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="288" cy="171" r="26" fill="' + B + '"' + st + '/><path d="M288 145a26 26 0 0 1 24 35l-24-9Z" fill="' + C + '"' + st + '/>',
      tablet:
        '<rect x="115" y="30" width="170" height="205" rx="18" fill="' + A + '"' + st + '/>' +
        '<rect x="130" y="48" width="140" height="170" rx="8" fill="none"' + st + '/>' +
        [0, 1, 2, 3].map(function (i) {
          var y = 66 + i * 36, warn = i === 2;
          return '<rect x="142" y="' + y + '" width="18" height="18" rx="4" fill="' + (warn ? C : B) + '"' + st + '/>' +
            (warn ? '<path d="M151 ' + (y + 5) + 'v5M151 ' + (y + 13) + 'v.5"' + st + '/>' : '<path d="M146 ' + (y + 9) + 'l4 4 7-8"' + st + ' fill="none"/>') +
            '<path d="M170 ' + (y + 9) + 'h' + (70 - i * 8) + '"' + st + '/>';
        }).join(""),
      schema:
        '<path d="M140 90 200 130 260 90M200 130v50" fill="none"' + st + '/>' +
        '<rect x="85" y="60" width="110" height="56" rx="8" fill="' + A + '"' + st + '/><path d="M85 78h110M97 92h60M97 104h44"' + st + '/>' +
        '<rect x="215" y="60" width="110" height="56" rx="8" fill="' + A + '"' + st + '/><path d="M215 78h110M227 92h60M227 104h44"' + st + '/>' +
        '<rect x="145" y="160" width="110" height="56" rx="8" fill="' + A + '"' + st + '/><path d="M145 178h110M157 192h60M157 204h44"' + st + '/>' +
        '<path d="M300 150l26 9v18c0 16-11 25-26 31-15-6-26-15-26-31v-18Z" fill="' + B + '"' + st + '/><path d="M290 178l7 7 13-14" fill="none" stroke="#3A3A38" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
      gauge:
        '<path d="M90 190a110 110 0 0 1 220 0" fill="' + A + '"' + st + '/>' +
        '<path d="M112 190a88 88 0 0 1 44-76" fill="none" stroke="' + C + '" stroke-width="14"/>' +
        '<path d="M160 112a88 88 0 0 1 80 0" fill="none" stroke="' + B + '" stroke-width="14"/>' +
        '<path d="M200 190 250 128"' + st + '/><circle cx="200" cy="190" r="9" fill="' + I + '"/>' +
        '<rect x="70" y="190" width="260" height="2" fill="' + I + '"/>' +
        '<rect x="176" y="205" width="48" height="30" rx="6" fill="' + A + '"' + st + '/><path d="M200 211v18M191 220h18" stroke="' + C + '" stroke-width="4" stroke-linecap="round"/>',
      map:
        '<path d="M70 70l80-20 100 20 80-20v150l-80 20-100-20-80 20Z" fill="' + A + '"' + st + '/>' +
        '<path d="M150 50v150M250 70v150"' + st + ' stroke-dasharray="4 6"/>' +
        '<path d="M80 150c40-20 70 10 110-15s70-5 130-35" fill="none" stroke="' + B + '" stroke-width="9" stroke-linecap="round"/>' +
        ['120,110', '205,95', '265,150'].map(function (p, i) {
          var xy = p.split(","), x = +xy[0], y = +xy[1];
          return '<path d="M' + x + ' ' + (y + 22) + 'c-12-14-18-22-18-30a18 18 0 0 1 36 0c0 8-6 16-18 30Z" fill="' + (i === 1 ? C : B) + '"' + st + '/><circle cx="' + x + '" cy="' + (y - 8) + '" r="5" fill="' + A + '"' + st + '/>';
        }).join(""),
      web:
        '<rect x="60" y="42" width="280" height="180" rx="12" fill="' + A + '"' + st + '/><path d="M60 66h280"' + st + '/>' +
        '<rect x="96" y="52" width="150" height="6" rx="3" fill="' + I + '" opacity=".35"/>' +
        [0, 1, 2].map(function (i) {
          var x = 82 + i * 82;
          return '<path d="M' + x + ' 110l32-14 32 14v52l-32 14-32-14Z" fill="' + (i === 1 ? C : B) + '"' + st + '/><path d="M' + x + ' 110l32 14 32-14M' + (x + 32) + ' 124v52"' + st + '/>' +
            '<text x="' + (x + 50) + '" y="152" text-anchor="middle" font-family="Instrument Serif,Georgia,serif" font-style="italic" font-size="22" fill="#3A3A38">?</text>';
        }).join("") +
        '<rect x="82" y="190" width="70" height="18" rx="9" fill="' + I + '"/>',
      people:
        '<circle cx="140" cy="112" r="30" fill="' + B + '"' + st + '/><path d="M95 200c4-30 22-46 45-46s41 16 45 46"' + st + ' fill="' + B + '"/>' +
        '<circle cx="260" cy="112" r="30" fill="' + A + '"' + st + '/><path d="M215 200c4-30 22-46 45-46s41 16 45 46"' + st + ' fill="' + A + '"/>' +
        '<path d="M170 52h60a14 14 0 0 1 14 14v18a14 14 0 0 1-14 14h-22l-14 14v-14h-24a14 14 0 0 1-14-14V66a14 14 0 0 1 14-14Z" fill="' + C + '"' + st + '/>' +
        '<path d="M188 74c0-6 9-8 12-2 3-6 12-4 12 2 0 8-12 13-12 13s-12-5-12-13Z" fill="' + A + '"' + st + '/>',
      device:
        '<rect x="80" y="70" width="120" height="140" rx="22" fill="' + A + '"' + st + '/>' +
        '<circle cx="140" cy="125" r="30" fill="' + B + '"' + st + '/><path d="M140 108c10 12 12 18 12 23a12 12 0 0 1-24 0c0-4 3-8 6-11 1 5 3 7 6 7-2-6 0-13 0-19Z" fill="' + C + '"' + st + '/>' +
        '<rect x="110" y="178" width="60" height="14" rx="7" fill="' + I + '"/>' +
        '<rect x="235" y="45" width="90" height="170" rx="16" fill="' + A + '"' + st + '/>' +
        '<rect x="252" y="80" width="56" height="28" rx="14" fill="' + C + '"' + st + '/><circle cx="294" cy="94" r="9" fill="' + A + '"' + st + '/>' +
        '<path d="M252 130h56M252 146h40M252 162h48"' + st + '/>',
      chat:
        '<rect x="140" y="28" width="120" height="210" rx="20" fill="' + A + '"' + st + '/>' +
        '<rect x="154" y="58" width="74" height="28" rx="12" fill="' + B + '"' + st + '/>' +
        '<rect x="174" y="96" width="72" height="28" rx="12" fill="' + C + '"' + st + '/>' +
        '<rect x="154" y="134" width="84" height="40" rx="12" fill="' + B + '"' + st + '/>' +
        '<path d="M70 160c0-40 30-60 60-60-4 34-26 58-60 60Z" fill="' + B + '"' + st + '/><path d="M74 156c16-16 30-30 50-50"' + st + '/>' +
        '<rect x="282" y="120" width="56" height="74" rx="8" fill="' + A + '"' + st + '/><path d="M292 140h36M292 154h28M292 168h32"' + st + '/>' +
        '<path d="M276 114h12M276 114v12M344 200h-12M344 200v-12" stroke="' + C + '" stroke-width="3" stroke-linecap="round"/>',
      chain:
        [0, 1, 2].map(function (i) {
          var x = 70 + i * 95, y = 70 + (i % 2) * 20;
          return '<rect x="' + x + '" y="' + y + '" width="70" height="70" rx="10" fill="' + (i === 1 ? C : A) + '"' + st + '/>' +
            '<path d="M' + (x + 14) + ' ' + (y + 22) + 'h42M' + (x + 14) + ' ' + (y + 36) + 'h30M' + (x + 14) + ' ' + (y + 50) + 'h36"' + st + '/>' +
            (i < 2 ? '<path d="M' + (x + 70) + ' ' + (y + 35 + (i % 2 ? -10 : 10)) + 'h25"' + st + '/>' : '');
        }).join("") +
        '<rect x="110" y="182" width="120" height="36" rx="6" fill="' + B + '"' + st + '/><path d="M230 192h30l14 14v12h-44Z" fill="' + B + '"' + st + '/>' +
        '<circle cx="138" cy="222" r="9" fill="' + A + '"' + st + '/><circle cx="250" cy="222" r="9" fill="' + A + '"' + st + '/>' +
        '<path d="M96 230h200" stroke="' + I + '" stroke-width="2.2"/>'
    };
    return '<svg viewBox="0 0 400 260" role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
      '<rect width="400" height="260" fill="' + k.bg + '"/>' + (g[type] || g.line) + '</svg>';
  }
  function coverEl(p) {
    var d = el("div", "cover");
    if (p.image) {
      var im = new Image(); im.src = p.image; im.alt = ""; im.loading = "lazy";
      d.appendChild(im);
    } else {
      d.innerHTML = cover(p.cover.type, p.cover.color);
      d.style.background = (PAL[p.cover.color] || PAL.cream).bg;
    }
    return d;
  }

  /* ---------- Work: featured cards + grid with filters ---------- */
  var catLabel = {};
  S.categories.forEach(function (c) { catLabel[c.id] = c.label; });

  function card(p, big) {
    var a = el("a", "card reveal" + (big ? " card-big" : ""));
    a.href = "#work/" + p.slug;
    a.dataset.cat = p.category;
    a.appendChild(coverEl(p));
    var meta = el("div", "card-meta");
    var top = el("div", "card-top");
    top.appendChild(el("span", "mono", (catLabel[p.category] || "") + " · " + p.date));
    if (p.badge) top.appendChild(el("span", "award-badge", p.badge));
    meta.appendChild(top);
    var h = el("h3", null, p.title);
    h.appendChild(el("span", "card-arrow", "↗"));
    meta.appendChild(h);
    meta.appendChild(el("p", null, p.summary));
    if (big && p.stats && p.stats.length) {
      var st = el("div", "card-stats");
      p.stats.slice(0, 4).forEach(function (s) {
        var d = el("div");
        d.appendChild(el("b", null, s.value));
        d.appendChild(el("span", null, s.label));
        st.appendChild(d);
      });
      meta.appendChild(st);
    }
    a.appendChild(meta);
    return a;
  }
  var featured = S.work.filter(function (p) { return p.featured; });
  featured.forEach(function (p, i) { $("[data-featured]").appendChild(card(p, i === 0)); });
  var grid = $("[data-grid]");
  S.work.forEach(function (p) {
    var c = card(p, false);
    if (p.featured) { c.classList.add("dup"); c.hidden = true; }
    grid.appendChild(c);
  });

  var filters = $("[data-filters]");
  [{ id: "all", label: "All" }].concat(S.categories).forEach(function (c, i) {
    var b = el("button", "chip filter" + (i === 0 ? " on" : ""), c.label);
    b.type = "button";
    b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", function () {
      $all(".filter").forEach(function (f) { f.classList.remove("on"); f.setAttribute("aria-pressed", "false"); });
      b.classList.add("on"); b.setAttribute("aria-pressed", "true");
      var all = c.id === "all";
      $("[data-featured]").hidden = !all;
      $all("[data-grid] .card").forEach(function (n) {
        n.hidden = all ? n.classList.contains("dup") : n.dataset.cat !== c.id;
        n.classList.add("in");
      });
    });
    filters.appendChild(b);
  });

  var more = $("[data-more]");
  S.moreAwards.forEach(function (m) {
    var li = el("li", "reveal");
    var head = el("div");
    head.appendChild(el("b", null, m.event));
    if (m.award) head.appendChild(document.createTextNode(" · " + m.award));
    li.appendChild(head);
    li.appendChild(m.link ? link(m.link, "Pitch deck ↗", "when") : el("span", "when"));
    li.appendChild(el("span", "sub", m.text));
    more.appendChild(li);
  });

  /* ---------- Case-study page ---------- */
  var detail = $("#detail"), body = $("[data-detail]"), lastFocus = null;
  function openDetail(slug) {
    var idx = -1;
    S.work.forEach(function (p, i) { if (p.slug === slug) idx = i; });
    if (idx < 0) return closeDetail(true);
    var p = S.work[idx];
    body.innerHTML = "";
    var head = el("header", "detail-head");
    var top = el("p", "mono label", (catLabel[p.category] || "") + " · " + p.date);
    head.appendChild(top);
    if (p.badge) head.appendChild(el("span", "award-badge", p.badge));
    var h = el("h1", null, p.title); h.id = "detail-title";
    head.appendChild(h);
    head.appendChild(el("p", "detail-summary", p.summary));
    body.appendChild(head);
    body.appendChild(coverEl(p));

    var grid = el("div", "detail-grid");
    var side = el("aside", "detail-side");
    [["Context", p.org], ["Role", p.role], ["Date", p.date]].forEach(function (r) {
      if (!r[1]) return;
      var d = el("div");
      d.appendChild(el("span", "mono label", r[0]));
      d.appendChild(el("p", null, r[1]));
      side.appendChild(d);
    });
    var tools = el("div");
    tools.appendChild(el("span", "mono label", "Tools"));
    var ul = el("ul", "chips");
    p.tools.forEach(function (t) { ul.appendChild(el("li", "chip", t)); });
    tools.appendChild(ul);
    side.appendChild(tools);
    (p.links || []).forEach(function (l) { side.appendChild(link(l.url, l.label + " ↗", "btn btn-dark btn-sm")); });
    grid.appendChild(side);

    var main = el("div", "detail-main");
    if (p.stats && p.stats.length) {
      var st = el("div", "case-stats");
      p.stats.forEach(function (s) {
        var d = el("div", "case-stat");
        d.appendChild(el("b", null, s.value));
        d.appendChild(el("span", null, s.label));
        st.appendChild(d);
      });
      main.appendChild(st);
    }
    p.sections.forEach(function (s, i) {
      var sec = el("section");
      sec.appendChild(el("h2", null, s.h));
      sec.appendChild(el("p", null, s.p));
      main.appendChild(sec);
    });
    if (p.result) main.appendChild(el("p", "case-result", p.result));
    grid.appendChild(main);
    body.appendChild(grid);

    var nav = el("nav", "detail-nav");
    var prev = S.work[(idx - 1 + S.work.length) % S.work.length];
    var next = S.work[(idx + 1) % S.work.length];
    var pa = el("a", "detail-prev"); pa.href = "#work/" + prev.slug;
    pa.appendChild(el("span", "mono label", "← Previous")); pa.appendChild(el("span", null, prev.title));
    var na = el("a", "detail-next"); na.href = "#work/" + next.slug;
    na.appendChild(el("span", "mono label", "Next →")); na.appendChild(el("span", null, next.title));
    nav.appendChild(pa); nav.appendChild(na);
    body.appendChild(nav);

    $("[data-detail-count]").textContent = String(idx + 1).padStart(2, "0") + " / " + String(S.work.length).padStart(2, "0");
    document.title = p.title + " · Itsaree Pokajaroenwajana";
    if (detail.hidden) {
      lastFocus = document.activeElement;
      detail.hidden = false;
      document.body.classList.add("locked");
      requestAnimationFrame(function () { detail.classList.add("open"); });
    }
    detail.scrollTop = 0;
    detail.focus({ preventScroll: true });
  }
  function closeDetail(silent) {
    if (detail.hidden) return;
    detail.classList.remove("open");
    document.body.classList.remove("locked");
    document.title = "Itsaree Pokajaroenwajana · Data Analytics Portfolio";
    setTimeout(function () { detail.hidden = true; }, reduceMotion ? 0 : 350);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function route() {
    var m = location.hash.match(/^#work\/(.+)$/);
    if (m) openDetail(decodeURIComponent(m[1])); else closeDetail();
  }
  $all("[data-close]").forEach(function (b) {
    b.addEventListener("click", function () {
      history.replaceState(null, "", "#work");
      closeDetail();
      var w = $("#work"); if (w) w.scrollIntoView({ block: "start" });
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !detail.hidden) $("[data-close]").click();
  });
  window.addEventListener("hashchange", route);
  route();

  /* ---------- About ---------- */
  var ab = $("[data-about]");
  S.about.forEach(function (p) { ab.appendChild(el("p", null, p)); });
  function rows(target, items, a, b, c, d) {
    items.forEach(function (it) {
      var li = el("li", "reveal");
      var head = el("div");
      head.appendChild(el("b", null, it[a]));
      if (b && it[b]) head.appendChild(document.createTextNode(" · " + it[b]));
      li.appendChild(head);
      li.appendChild(el("span", "when", it[c] || ""));
      if (it[d]) li.appendChild(el("span", "sub", it[d]));
      target.appendChild(li);
    });
  }
  rows($("[data-education]"), S.education, "school", null, "date", "detail");
  rows($("[data-leadership]"), S.leadership, "role", "org", "date", "text");

  /* ---------- Skills ---------- */
  var sk = $("[data-skills]");
  S.skills.forEach(function (g) {
    var d = el("div", "reveal");
    d.appendChild(el("h3", null, g.group));
    var ul = el("ul", "chips");
    g.items.forEach(function (t) { ul.appendChild(el("li", "chip", t)); });
    d.appendChild(ul);
    sk.appendChild(d);
  });

  /* ---------- Rotating word in the headline ---------- */
  var words = S.hero.words, wi = 0;
  var pill = $(".pill"), box = $(".pill-words"), current = $("[data-pill-word]");
  current.textContent = words[0];
  var measure = el("span", "pill-word");
  measure.style.cssText = "position:absolute;visibility:hidden;height:auto";
  box.appendChild(measure);
  function fit(word) {
    measure.textContent = word;
    box.style.width = measure.getBoundingClientRect().width + "px";
  }
  function startPill() {
    fit(words[0]);
    if (reduceMotion || words.length < 2) return;
    setInterval(function () {
      wi = (wi + 1) % words.length;
      var next = el("span", "pill-word", words[wi]);
      next.style.cssText = "position:absolute;left:0;top:0;transform:translateY(100%);opacity:0";
      box.appendChild(next);
      fit(words[wi]);
      var old = current;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          old.style.transform = "translateY(-100%)"; old.style.opacity = "0";
          next.style.transform = "translateY(0)"; next.style.opacity = "1";
        });
      });
      setTimeout(function () { old.remove(); next.style.position = "relative"; current = next; }, 520);
    }, 2400);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(startPill); else startPill();
  window.addEventListener("resize", function () { fit(words[wi]); });

  /* ---------- Light / dark toggle ---------- */
  $(".theme-toggle").addEventListener("click", function () {
    var root = document.documentElement;
    var isDark = root.dataset.theme ? root.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = isDark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });

  /* ---------- Fade-in on scroll ---------- */
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $all(".reveal").forEach(function (n) { io.observe(n); });
  } else {
    $all(".reveal").forEach(function (n) { n.classList.add("in"); });
  }

  /* ---------- Cursor-tracking character ----------
     Cursor x → normalised −1..1 → eased → target frame → spring → draw
     floor(position) and cross-fade the next frame by the fractional part. */
  var CH = S.character, canvas = $("#hero-char"), useCharacter = false;
  function startCharacter(img) {
    var ctx = canvas.getContext("2d");
    var fw = CH.frameWidth, fh = CH.frameHeight, idle = CH.idle;
    var blink = CH.blink || [];
    var last = CH.frames - 1 - blink.length;          // last turn frame
    var pos = idle, vel = 0, target = idle;
    var lastMove = 0, mode = "idle", blinkUntil = 0, blinkFrame = -1, nextBlink = performance.now() + 2500;
    var dpr = 1;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = canvas.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.width * fh / fw * dpr);
      draw(pos);
    }
    function drawFrame(i, alpha) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, i * fw, 0, fw, fh, 0, 0, canvas.width, canvas.height);
    }
    function draw(p) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (blinkFrame >= 0) { drawFrame(blinkFrame, 1); return; }
      var base = Math.max(0, Math.min(last, Math.floor(p)));
      var frac = p - base;
      drawFrame(base, 1);
      if (frac > 0.04 && base < last) drawFrame(base + 1, frac);
      ctx.globalAlpha = 1;
    }
    function aim(clientX) {
      var r = canvas.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var span = Math.max(window.innerWidth * 0.42, 1);
      var n = Math.max(-1, Math.min(1, (clientX - cx) / span));
      var e = Math.sign(n) * (1 - Math.pow(1 - Math.abs(n), 2));   // ease-out: turns early, settles near edges
      target = e < 0 ? idle + e * idle : idle + e * (last - idle);
      mode = "follow"; lastMove = performance.now();
    }

    if (reduceMotion) { size(); window.addEventListener("resize", size); return; }

    window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") aim(e.clientX); }, { passive: true });
    document.addEventListener("mouseleave", function () { lastMove = 0; });
    // Touch: tap left or right of the character
    window.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      aim(e.clientX);
    }, { passive: true });

    var prev = performance.now();
    function tick(now) {
      var dt = Math.min((now - prev) / 1000, 0.05); prev = now;
      if (mode === "follow" && now - lastMove > (matchMedia("(hover: hover)").matches ? 2500 : 1800)) { mode = "idle"; target = idle; }
      // critically damped spring: stiffer while following, softer when returning to idle
      var k = mode === "follow" ? 90 : 28;
      var c = 2 * Math.sqrt(k);
      vel += (k * (target - pos) - c * vel) * dt;
      pos += vel * dt;
      // idle blink when looking at the camera
      if (blink.length && Math.abs(pos - idle) < 0.3 && Math.abs(vel) < 0.2 && now > nextBlink) {
        blinkUntil = now + 150; nextBlink = now + 2600 + Math.random() * 3400;
      }
      blinkFrame = now < blinkUntil ? blink[now < blinkUntil - 75 ? 0 : blink.length - 1] : -1;
      draw(pos);
      requestAnimationFrame(tick);
    }
    size();
    window.addEventListener("resize", size);
    requestAnimationFrame(tick);
  }

  if (CH && CH.src) {
    var sprite = new Image();
    sprite.decoding = "async";
    sprite.onload = function () {
      useCharacter = true;
      $(".shadow").style.display = "none";
      $("[data-hero-hint]").textContent = matchMedia("(hover: hover)").matches ? "Move your cursor" : "Tap left or right";
      startCharacter(sprite);
    };
    sprite.onerror = function () { canvas.hidden = true; $(".scene").hidden = false; build3D(); };
    sprite.src = CH.src;
  } else {
    canvas.hidden = true; $(".scene").hidden = false; build3D();
  }

  function build3D() {
  /* ---------- 3D retro computer (pure CSS 3D, no library) ---------- */
  var rig = $("#rig");
  function cuboid(o) {
    var c = el("div", "cuboid");
    var t = "translate3d(" + o.x + "px," + o.y + "px," + o.z + "px)";
    if (o.ry) t += " rotateY(" + o.ry + "deg)";
    c.style.transform = t;
    if (o.color) c.style.setProperty("--c", o.color);
    var w = o.w, h = o.h, d = o.d, faces = {};
    [
      ["front", w, h, "translateZ(" + d / 2 + "px)"],
      ["back", w, h, "rotateY(180deg) translateZ(" + d / 2 + "px)"],
      ["right", d, h, "rotateY(90deg) translateZ(" + w / 2 + "px)"],
      ["left", d, h, "rotateY(-90deg) translateZ(" + w / 2 + "px)"],
      ["top", w, d, "rotateX(90deg) translateZ(" + h / 2 + "px)"],
      ["bottom", w, d, "rotateX(-90deg) translateZ(" + h / 2 + "px)"]
    ].forEach(function (f) {
      var n = el("div", "face f-" + f[0]);
      n.style.width = f[1] + "px"; n.style.height = f[2] + "px";
      n.style.left = -f[1] / 2 + "px"; n.style.top = -f[2] / 2 + "px";
      n.style.transform = f[3];
      c.appendChild(n); faces[f[0]] = n;
    });
    rig.appendChild(c);
    return faces;
  }

  // Desktop case
  var base = cuboid({ x: -40, y: 118, z: -20, w: 300, h: 60, d: 200, color: "var(--obj-body)" });
  var slot = el("div"); slot.style.cssText = "position:absolute;left:24px;top:24px;width:90px;height:8px;border-radius:4px;border:1.4px solid var(--obj-line);background:#F4F0E6";
  base.front.appendChild(slot);
  var led = el("div"); led.style.cssText = "position:absolute;right:26px;top:22px;width:12px;height:12px;border-radius:50%;border:1.4px solid var(--obj-line);background:#D3DCE6";
  base.front.appendChild(led);

  // Monitor
  var mon = cuboid({ x: -40, y: -6, z: -30, w: 250, h: 188, d: 170, color: "var(--obj-body)" });
  var screen = el("div", "screen");
  var lab = el("div", "screen-label");
  lab.appendChild(el("span", null, "ESP · KWH/T"));
  lab.appendChild(el("span", null, "−13%"));
  screen.appendChild(lab);
  var bars = el("div", "bars"), barEls = [];
  for (var i = 0; i < 8; i++) {
    var b = el("div", "bar" + (i === 7 ? " hi" : ""));
    bars.appendChild(b); barEls.push(b);
  }
  screen.appendChild(bars);
  mon.front.appendChild(screen);
  mon.front.appendChild(el("div", "badge-mini"));
  function shuffleBars() {
    barEls.forEach(function (b, k) {
      var h = k === 7 ? 30 + Math.random() * 14 : 48 + Math.random() * 46;
      b.style.setProperty("--h", h.toFixed(0) + "%");
    });
  }
  shuffleBars();

  // Keyboard
  var kb = cuboid({ x: -40, y: 142, z: 150, w: 300, h: 16, d: 96, color: "var(--obj-body)" });
  var keys = el("div", "keys"), keyEls = [];
  for (var k = 0; k < 42; k++) {
    var kk = el("div", "key" + (k === 36 ? " space" : ""));
    keys.appendChild(kk); keyEls.push(kk);
  }
  kb.top.appendChild(keys);

  // Printed report
  var sheet = cuboid({ x: 190, y: 147, z: 110, w: 110, h: 6, d: 140, ry: -14, color: "#FAF8F2" });
  var lines = el("div", "paper-lines");
  [90, 75, 85, 60, 0, 80, 70].forEach(function (w, n) {
    var s = el("span", n === 4 ? "hl" : null);
    if (w) s.style.width = w + "%";
    lines.appendChild(s);
  });
  sheet.top.appendChild(lines);

  // Motion: float, follow the pointer, type, update chart
  if (!reduceMotion) {
    rig.classList.add("floating");
    var baseX = -16, baseY = -32;
    window.addEventListener("pointermove", function (e) {
      var dx = e.clientX / window.innerWidth - 0.5;
      var dy = e.clientY / window.innerHeight - 0.5;
      rig.style.transform = "rotateX(" + (baseX - dy * 8) + "deg) rotateY(" + (baseY + dx * 16) + "deg)";
    }, { passive: true });
    setInterval(function () {
      var key = keyEls[Math.floor(Math.random() * keyEls.length)];
      key.classList.add("press");
      setTimeout(function () { key.classList.remove("press"); }, 140);
    }, 220);
    setInterval(shuffleBars, 2400);
  }
  }
})();
