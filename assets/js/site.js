/* Estate Lux: the listing engine shared with the other real-estate sites (tab routing, photo registry with
   blur-up, shortlist, WhatsApp forms, lightbox, Arabic ↔ English), rebuilt around land. A plot is shown as a
   contour-map poster drawn by topo.js, like the posters on Estate Lux's Instagram; homes use photos.
   Everything that shows text is drawn by a render function so a language switch can redraw it. */
{
  const MEDIA = window.EL_MEDIA || {};
  const LISTINGS = window.EL_LISTINGS || [];
  const C = window.EL_CONTACT || {};
  const I18N = window.EL_I18N;
  const TOPO = window.EL_TOPO;
  const tr = (s) => I18N.tr(s);
  const ar = () => I18N.lang === "ar";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wa = (text) => "https://wa.me/" + C.phone.wa + "?text=" + encodeURIComponent(text);
  const bySlug = (s) => LISTINGS.find((l) => l.slug === s) || null;
  const img = (id) => (id && MEDIA[id]) || null;
  const num = (n) => n.toLocaleString("en-US");
  const uniq = (list) => [...new Set(list)];
  const TYPES = uniq(LISTINGS.map((l) => l.type));
  const PLACES = uniq(LISTINGS.map((l) => l.place));
  const HELLO = "Hello, I'd like to know more about your listings.";

  /* ---------- Formatting ---------- */
  const money = (n) => "$" + num(Math.round(n));
  const unit = () => (ar() ? "م²" : "sqm");
  const sqm = (n) => num(n) + " " + unit();
  const sold = (l) => l.status === "sold";
  const price = (l) => (sold(l) ? tr("Sold out") : l.price == null ? tr("Price on request") : money(l.price));
  const perSqm = (l) => (l.price && l.area && !sold(l) ? Math.round(l.price / l.area) : null);
  const area = (l) => (l.area ? sqm(l.area) : tr("Several sizes"));
  const beds = (l) => (l.beds ? l.beds + " " + tr(l.beds === 1 ? "bedroom" : "bedrooms") : "");
  const countText = (n) => (ar() ? (n === 0 ? "لا عقارات" : n === 1 ? "عقار واحد" : n === 2 ? "عقاران" : n + " عقارات") : n + " " + (n === 1 ? "listing" : "listings"));

  /* ---------- Saved shortlist (this browser only) ---------- */
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem("el-saved") || "[]")); } catch (e) {}
  const persist = () => { try { localStorage.setItem("el-saved", JSON.stringify([...saved])); } catch (e) {} };
  function syncSaved() {
    $$("[data-saved-count]").forEach((n) => (n.textContent = String(saved.size)));
    $$(".saved-link").forEach((a) => a.classList.toggle("has", saved.size > 0));
    $$("[data-heart]").forEach((b) => {
      const on = saved.has(b.dataset.heart);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", tr(on ? "Remove from saved" : "Save") + ": " + tr((bySlug(b.dataset.heart) || {}).title || ""));
    });
    const chip = $(".chip-saved"); if (chip) chip.textContent = tr("Saved") + " (" + saved.size + ")";
  }
  function heart(slug) {
    const b = el("button", "heart"); b.type = "button"; b.dataset.heart = slug;
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z"/></svg>';
    return b;
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-heart]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const s = b.dataset.heart;
    saved.has(s) ? saved.delete(s) : saved.add(s);
    persist(); syncSaved();
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    if (!$("#view-listings").hidden && filter.saved) renderResults();
  });

  /* ---------- Photos: tiny blurred preview first, sharp WebP fades in ---------- */
  const warmed = new Set();
  function warm(src) { if (!src || warmed.has(src)) return; warmed.add(src); const i = new Image(); i.decoding = "async"; i.src = src; }
  function fill(host, id, opts) {
    opts = opts || {};
    const m = img(id); if (!m) return host;
    const im = document.createElement("img");
    im.src = opts.full ? m.src : m.thumb; im.alt = tr(m.alt);
    im.width = m.width; im.height = m.height; im.decoding = "async";
    im.loading = opts.eager ? "eager" : "lazy";
    if (opts.eager) im.setAttribute("fetchpriority", "high");
    if (!opts.full && m.thumb) { im.srcset = m.thumb + " 1100w, " + m.src + " " + m.width + "w"; im.sizes = opts.sizes || "(max-width: 600px) 180vw, (max-width: 1000px) 90vw, 760px"; }
    if (m.lqip) host.style.backgroundImage = 'url("' + m.lqip + '")';
    host.classList.add("blur-up");
    const done = () => host.classList.add("is-loaded");
    if (im.complete && im.naturalWidth) done(); else { im.addEventListener("load", done); im.addEventListener("error", done); }
    host.prepend(im);
    return host;
  }

  /* ---------- Reveal on scroll ---------- */
  const rvIO = "IntersectionObserver" in window && !reduced()
    ? new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); rvIO.unobserve(e.target); } }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" })
    : null;
  function reveal(root) { $$(".rv:not(.in)", root || document).forEach((n) => (rvIO ? rvIO.observe(n) : n.classList.add("in"))); }

  /* ---------- The land poster: contour map, place name, country, coordinates ---------- */
  function poster(l) {
    const p = el("div", "poster");
    const c = document.createElement("canvas"); c.dataset.topo = l.seed || 1; c.dataset.topoStyle = "poster"; c.setAttribute("aria-hidden", "true");
    const cap = el("div", "poster-cap");
    cap.append(el("b", "", tr(l.place)), el("span", "", tr("Lebanon")));
    if (l.coords) { const s = el("small", "", l.coords); s.dir = "ltr"; cap.appendChild(s); }
    p.append(c, cap);
    return p;
  }
  const visual = (l, opts) => (l.kind === "land" ? poster(l) : fill(el("div", "frame"), l.coverId, opts));

  /* ---------- Cards ---------- */
  function card(l) {
    const c = el("article", "card rv" + (sold(l) ? " is-sold" : ""));
    const a = el("a", "card-link"); a.href = "#" + l.slug; a.dataset.go = l.slug;
    const v = el("div", "card-visual"); v.appendChild(visual(l));
    if (sold(l)) v.appendChild(el("span", "stamp", tr("Sold out")));
    a.appendChild(v);
    const body = el("div", "card-body");
    body.appendChild(el("p", "card-kicker", tr(l.type) + " · " + tr(l.place)));
    body.appendChild(el("h3", "card-title", tr(l.title)));
    const row = el("div", "card-row");
    const pr = el("b", "card-price", price(l)); if (l.price != null && !sold(l)) pr.dir = "ltr";
    row.appendChild(pr);
    row.appendChild(el("span", "card-size", [area(l), beds(l)].filter(Boolean).join(" · ")));
    body.appendChild(row);
    a.appendChild(body);
    c.appendChild(a);
    if (l.sample) c.appendChild(el("span", "sample-tag", tr("Sample")));
    c.appendChild(heart(l.slug));
    return c;
  }
  function put(box, list) { box.replaceChildren(...list.map(card)); TOPO.scan(box); reveal(box); }

  /* ---------- Home ---------- */
  function renderHome() {
    put($("[data-latest]"), LISTINGS.filter((l) => !sold(l)).slice(0, 6));
    const soldBox = $("[data-sold]");
    put(soldBox, LISTINGS.filter(sold).slice(0, 2));
    const tile = el("div", "tile rv");
    tile.innerHTML = '<canvas data-topo="72" data-topo-style="dark" aria-hidden="true"></canvas><h3>' + esc(tr("Missed one?")) + " <b>" + esc(tr("Be first next time.")) + "</b></h3><p>" +
      esc(tr("Tell us what you are looking for and we will message you before the next listing goes public.")) + '</p><button class="btn" type="button" data-visit="">' + esc(tr("Tell us what you want")) + "</button>";
    soldBox.appendChild(tile); TOPO.scan(tile); reveal(soldBox);
    const f = LISTINGS.find((l) => l.kind === "land" && !sold(l));
    const host = $("[data-hero-poster]"); host.replaceChildren();
    if (!f) return;
    const a = el("a", "hero-card"); a.href = "#" + f.slug; a.dataset.go = f.slug;
    a.appendChild(poster(f));
    const note = el("span", "hero-note");
    note.append(el("b", "", tr("Discover our newest prime plots.")), el("i", "", tr("View the plots")));
    a.appendChild(note);
    host.appendChild(a);
    TOPO.scan(host);
  }
  /* the poster leans a little towards the pointer */
  (function tilt() {
    const host = $("[data-hero-poster]"), hero = $(".hero");
    if (reduced() || !window.matchMedia("(hover: hover)").matches) return;
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      host.style.setProperty("--rx", (-y * 5).toFixed(2) + "deg"); host.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
    });
    hero.addEventListener("pointerleave", () => { host.style.setProperty("--rx", "0deg"); host.style.setProperty("--ry", "0deg"); });
  })();

  /* ---------- Filters (shared by the hero search and the Listings page) ---------- */
  const filter = { status: "new", type: "all", place: "all", budget: "any", sort: "new", saved: false };
  const BUDGETS = [["any", "Any budget"], ["400000", "Up to $400,000"], ["600000", "Up to $600,000"], ["1000000", "Up to $1,000,000"], ["2000000", "Up to $2,000,000"]];
  const options = (pairs, keep) => pairs.map(([v, t]) => '<option value="' + esc(v) + '"' + (v === keep ? " selected" : "") + ">" + esc(tr(t)) + "</option>").join("");
  const typePairs = () => [["all", "All types"]].concat(TYPES.map((t) => [t, t]));
  const placePairs = () => [["all", "All areas"]].concat(PLACES.map((t) => [t, t]));

  function matches(l) {
    if (filter.saved) return saved.has(l.slug);
    if (l.status !== filter.status) return false;
    if (filter.type !== "all" && l.type !== filter.type) return false;
    if (filter.place !== "all" && l.place !== filter.place) return false;
    if (filter.budget !== "any" && l.price != null && l.price > +filter.budget) return false;
    return true;
  }
  function renderFilters() {
    const f = $("[data-filters]");
    f.innerHTML =
      '<div class="seg" role="group" aria-label="' + esc(tr("Status")) + '">' +
        [["new", "New listings"], ["sold", "Sold out"]].map(([v, t]) => '<button type="button" data-fstatus="' + v + '" aria-pressed="' + (filter.status === v && !filter.saved) + '">' + esc(tr(t)) + "</button>").join("") +
      "</div>" +
      '<select class="fsel" id="f-type" aria-label="' + esc(tr("Type")) + '">' + options(typePairs(), filter.type) + "</select>" +
      '<select class="fsel" id="f-place" aria-label="' + esc(tr("Area")) + '">' + options(placePairs(), filter.place) + "</select>" +
      '<select class="fsel" id="f-budget" aria-label="' + esc(tr("Max budget")) + '">' + options(BUDGETS, filter.budget) + "</select>" +
      '<span class="spacer"></span>' +
      '<select class="fsel" id="f-sort" aria-label="' + esc(tr("Sort")) + '">' + options([["new", "Newest first"], ["low", "Price: low to high"], ["high", "Price: high to low"], ["big", "Largest first"]], filter.sort) + "</select>" +
      '<button type="button" class="chip-saved" aria-pressed="' + filter.saved + '"></button>';
    $$("[data-fstatus]", f).forEach((b) => b.addEventListener("click", () => { filter.status = b.dataset.fstatus; filter.saved = false; renderResults(); }));
    [["#f-type", "type"], ["#f-place", "place"], ["#f-budget", "budget"]].forEach(([s, k]) => $(s).addEventListener("change", (e) => { filter[k] = e.target.value; filter.saved = false; renderResults(); }));
    $("#f-sort").addEventListener("change", (e) => { filter.sort = e.target.value; renderResults(); });
    $(".chip-saved", f).addEventListener("click", () => { filter.saved = !filter.saved; renderResults(); });
  }
  function renderResults() {
    renderFilters();
    let list = LISTINGS.filter(matches);
    const by = (fn) => list.slice().sort(fn);
    if (filter.sort === "low") list = by((a, b) => (a.price == null) - (b.price == null) || a.price - b.price);
    if (filter.sort === "high") list = by((a, b) => (a.price == null) - (b.price == null) || b.price - a.price);
    if (filter.sort === "big") list = by((a, b) => (b.area || 0) - (a.area || 0));
    $("[data-count]").textContent = countText(list.length);
    const box = $("[data-results]");
    put(box, list);
    if (!list.length) {
      const e = el("div", "empty");
      e.appendChild(el("h2", "title m", tr(filter.saved ? "Nothing saved yet" : "No matches right now")));
      e.appendChild(el("p", "muted", tr(filter.saved ? "Tap the heart on any listing to keep it here." : "New plots and homes come in often. Tell us what you are after and we will message you first.")));
      const b = el("button", "btn blue", tr(filter.saved ? "Browse listings" : "Ask us on WhatsApp")); b.type = "button";
      b.addEventListener("click", () => { if (filter.saved) { filter.saved = false; renderResults(); } else window.open(wa(tr(HELLO)), "_blank", "noopener"); });
      e.appendChild(b); box.appendChild(e);
    }
    syncSaved();
  }

  /* ---------- Hero search ---------- */
  const search = $("[data-search]");
  function renderSearch() {
    const keep = (sel, d) => $(sel).value || d;
    $("[data-type-options]").innerHTML = options(typePairs(), keep("[data-type-options]", "all"));
    $("[data-place-options]").innerHTML = options(placePairs(), keep("[data-place-options]", "all"));
    $("[data-budget-options]").innerHTML = options(BUDGETS, keep("[data-budget-options]", "any"));
  }
  search.addEventListener("submit", (e) => {
    e.preventDefault();
    Object.assign(filter, { status: "new", type: search.elements.type.value, place: search.elements.place.value, budget: search.elements.budget.value, saved: false });
    go("listings");
  });

  /* ---------- Forms: each one writes a WhatsApp message ---------- */
  const line = (k, v) => tr(k) + ": " + v;
  function pills(name, list, key, checked) {
    return '<div class="pills">' + list.map((t, i) => '<label><input type="radio" name="' + name + '" id="' + key + "-" + name + "-" + i + '" value="' + t + '"' + (i === (checked || 0) ? " checked" : "") + "><span>" + esc(tr(t)) + "</span></label>").join("") + "</div>";
  }
  const person = (key) =>
    '<div class="two">' +
      '<div class="field"><label for="' + key + '-name">' + esc(tr("Full name")) + '</label><input id="' + key + '-name" name="fullname" autocomplete="name"></div>' +
      '<div class="field"><label for="' + key + '-phone">' + esc(tr("Phone number")) + '</label><input id="' + key + '-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+961" dir="ltr"></div>' +
    "</div>";
  const tail = (label) => '<p class="form-msg" role="status"></p><a class="btn blue" target="_blank" rel="noopener">' + esc(tr(label)) + "</a>";
  function wire(f, text, extra, okText) {
    const F = f.elements, send = $("a.btn", f), msg = $(".form-msg", f);
    const sync = () => (send.href = wa(text()));
    f.addEventListener("input", sync); f.addEventListener("change", sync); sync();
    send.addEventListener("click", (e) => {
      const miss = [];
      if (!F.fullname.value.trim()) miss.push("your name");
      if (F.phone.value.replace(/\D/g, "").length < 7) miss.push("a phone number we can reach");
      (extra || []).forEach(([n, label]) => { if (!F[n].value.trim()) miss.push(label); });
      if (miss.length) {
        e.preventDefault();
        msg.textContent = ar() ? "أضف " + miss.map(tr).join(" و") + " لإرسال الطلب." : "Add " + miss.join(" and ") + " to send the request.";
        return;
      }
      msg.textContent = tr(okText);
    });
    f.addEventListener("submit", (e) => { e.preventDefault(); send.click(); });
    return { sync, msg };
  }
  const label = (l) => tr(l.title) + (l.price != null && !sold(l) ? " (" + money(l.price) + ")" : "");
  function visitForm(key) {
    const f = el("form", "form"); f.noValidate = true;
    f.innerHTML = person(key) +
      '<div class="field"><label for="' + key + '-topic">' + esc(tr("I'm interested in")) + '</label><select id="' + key + '-topic" name="topic"><option value="">' + esc(tr("A general question")) + "</option>" +
        LISTINGS.filter((l) => !sold(l)).map((l) => '<option value="' + l.slug + '">' + esc(label(l)) + "</option>").join("") + "</select></div>" +
      '<fieldset class="field"><legend>' + esc(tr("I would like to")) + "</legend>" + pills("want", ["Book a visit", "Get the details", "Talk to an advisor"], key) + "</fieldset>" +
      '<fieldset class="field"><legend>' + esc(tr("Best time to call")) + "</legend>" + pills("time", ["Morning", "Afternoon", "Evening"], key) + "</fieldset>" +
      tail("Send on WhatsApp");
    const F = f.elements;
    const w = wire(f, () => {
      const l = bySlug(F.topic.value);
      return [tr("Hello, I'd like to get in touch with Estate Lux."), "",
        line("Name", F.fullname.value.trim()), line("Phone", F.phone.value.trim()),
        line("Interested in", l ? label(l) : tr("A general question")),
        line("I would like to", tr(f.querySelector("input[name=want]:checked").value)),
        line("Best time to call", tr(f.querySelector("input[name=time]:checked").value))].join("\n");
    }, [], "WhatsApp opens with your request filled in. Press send there to confirm.");
    f.preselect = (v) => { F.topic.value = v || ""; if (F.topic.selectedIndex < 0) F.topic.value = ""; w.msg.textContent = ""; w.sync(); };
    return f;
  }
  function landForm() {
    const f = el("form", "form"); f.noValidate = true;
    f.innerHTML =
      '<div class="two">' +
        '<div class="field"><label for="land-where">' + esc(tr("Preferred area")) + '</label><input id="land-where" name="where" placeholder="' + esc(tr("Baabdat, Broummana…")) + '"></div>' +
        '<div class="field"><label for="land-budget">' + esc(tr("Budget")) + '</label><select id="land-budget" name="budget">' + options(BUDGETS, "any") + "</select></div>" +
      "</div>" +
      '<fieldset class="field"><legend>' + esc(tr("Plot size")) + "</legend>" + pills("size", ["Under 1,000 sqm", "1,000 to 2,000 sqm", "Over 2,000 sqm", "Not sure yet"], "land", 3) + "</fieldset>" +
      '<fieldset class="field"><legend>' + esc(tr("The plot is for")) + "</legend>" + pills("aim", ["Building a home", "Investment"], "land") + "</fieldset>" +
      person("land") + tail("Send on WhatsApp");
    const F = f.elements;
    wire(f, () => [tr("Hello, I'm looking for a plot of land."), "",
      line("Name", F.fullname.value.trim()), line("Phone", F.phone.value.trim()),
      line("Preferred area", F.where.value.trim() || tr("Open to suggestions")),
      line("Plot size", tr(f.querySelector("input[name=size]:checked").value)),
      line("Budget", tr(BUDGETS.find((b) => b[0] === F.budget.value)[1])),
      line("The plot is for", tr(f.querySelector("input[name=aim]:checked").value))].join("\n"),
      [], "WhatsApp opens with your request filled in. Press send there and we will send you plots that fit.");
    return f;
  }
  function listForm() {
    const f = el("form", "form"); f.noValidate = true;
    f.innerHTML =
      '<div class="two">' +
        '<div class="field"><label for="list-type">' + esc(tr("Property type")) + '</label><select id="list-type" name="ptype">' + options(["Land", "Villa", "Apartment", "Building", "Shop or office", "Other"].map((t) => [t, t]), "Land") + "</select></div>" +
        '<div class="field"><label for="list-where">' + esc(tr("Location")) + '</label><input id="list-where" name="where" placeholder="' + esc(tr("Village or city")) + '"></div>' +
      "</div>" +
      '<div class="two">' +
        '<div class="field"><label for="list-size">' + esc(tr("Size")) + '</label><input id="list-size" name="size" inputmode="numeric" placeholder="' + esc(unit()) + '"></div>' +
        '<div class="field"><label for="list-price">' + esc(tr("Expected price")) + '</label><input id="list-price" name="expected" inputmode="numeric" placeholder="$" dir="ltr"></div>' +
      "</div>" +
      person("list") + tail("Send details on WhatsApp");
    const F = f.elements;
    wire(f, () => {
      const size = F.size.value.trim().replace(/\s*(m²?|sqm|م²)\s*$/i, "");
      return [tr("Hello, I'd like to sell my property with Estate Lux."), "",
        line("Name", F.fullname.value.trim()), line("Phone", F.phone.value.trim()),
        line("Property type", tr(F.ptype.value)), line("Location", F.where.value.trim()),
        line("Size", size ? size + " " + unit() : tr("Not given")),
        line("Expected price", F.expected.value.trim() ? "$" + F.expected.value.trim().replace(/\$/g, "") : tr("Not given"))].join("\n");
    }, [["where", "the location"]], "WhatsApp opens with your property details filled in. Press send there and we will call you.");
    return f;
  }
  const sheet = $("#visitSheet");
  let sheetForm = null;
  function renderForms() {
    $('[data-form-slot="contact"]').replaceChildren(visitForm("contact"));
    sheetForm = visitForm("sheet");
    $('[data-form-slot="sheet"]').replaceChildren(sheetForm);
    $("[data-land-slot]").replaceChildren(landForm());
    $("[data-list-slot]").replaceChildren(listForm());
  }
  function openVisit(v) {
    sheetForm.preselect(v);
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
    setTimeout(() => sheetForm.elements.fullname.focus(), 30);
  }
  const closeVisit = () => (sheet.close ? sheet.close() : sheet.removeAttribute("open"));
  $("[data-close]", sheet).addEventListener("click", closeVisit);
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeVisit(); });
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-visit]"); if (t) openVisit(t.dataset.visit); });

  /* ---------- Contact + footer ---------- */
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); btn.textContent = tr("Copied"); }
    catch (e) { const t = $("[data-phone]"); const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = tr("Selected"); }
    setTimeout(() => (btn.textContent = tr("Copy number")), 1600);
  }
  function renderContact() {
    $$("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));
    $$("[data-wa-general]").forEach((a) => (a.href = wa(tr(HELLO))));
    const p = $("[data-phone]"); p.textContent = C.phone.display; p.dir = "ltr";
    const acts = $("[data-phone-actions]"); acts.replaceChildren();
    const w = el("a", "btn blue small", tr("WhatsApp")); w.href = wa(tr(HELLO)); w.target = "_blank"; w.rel = "noopener";
    const c = el("button", "btn line small", tr("Copy number")); c.type = "button"; c.addEventListener("click", () => copy(C.phone.display, c));
    acts.append(w, c);
    const ext = (text, href) => { const a = el("a", "", text); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.dir = "ltr"; return a; };
    const so = $("[data-socials]"); so.replaceChildren();
    [["instagram", "Instagram", "@"], ["facebook", "Facebook", ""]].forEach(([k, name, at]) => {
      if (!C[k]) return;
      const li = el("li"); li.append(ext(at + C[k].handle, C[k].url), el("span", "", name)); so.appendChild(li);
    });
    const foot = $("[data-foot-contact]"); foot.replaceChildren();
    foot.append(ext(C.phone.display, wa(tr(HELLO))), ext("@" + C.instagram.handle, C.instagram.url));
    if (C.facebook) foot.appendChild(ext("Facebook", C.facebook.url));
  }

  /* ---------- Listing page ---------- */
  let shots = [], lbTitle = "";
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.1-6.5-11a6.500 6.500 0 0 1 13 0c0 4.900-6.500 11-6.500 11Z"/><circle cx="12" cy="10" r="2.300"/></svg>';
  function renderListing(l) {
    const land = l.kind === "land";
    shots = land ? [] : (l.galleryIds || []).map(img).filter(Boolean);
    lbTitle = tr(l.title);
    const stage = $("[data-stage]"); stage.replaceChildren();
    if (land) {
      const wrap = el("div", "land-stage");
      wrap.appendChild(poster(l));
      const facts = el("dl", "plot");
      [["Location", tr(l.place) + (ar() ? "، " : ", ") + tr(l.region)], ["Plot size", area(l)], ["Price", price(l)], ["Price per sqm", perSqm(l) ? money(perSqm(l)) : "—"], ["Coordinates", l.coords || "—"]]
        .forEach(([k, v]) => { const d = el("div"); const dd = el("dd", "", v); if (/^[$\d—]/.test(v)) dd.dir = "ltr"; d.append(el("dt", "", tr(k)), dd); facts.appendChild(d); });
      wrap.appendChild(facts);
      if (sold(l)) wrap.appendChild(el("span", "stamp big", tr("Sold out")));
      stage.appendChild(wrap);
    } else {
      const mo = el("div", "mosaic" + (shots.length === 1 ? " one" : shots.length === 2 ? " two" : ""));
      shots.slice(0, 3).forEach((m, i) => {
        const b = el("button"); b.type = "button"; b.setAttribute("aria-label", tr("Open photo") + " " + (i + 1));
        fill(b, l.galleryIds[i], { eager: i === 0, full: i === 0, sizes: "(max-width: 700px) 100vw, 520px" });
        b.addEventListener("click", () => openLb(i));
        if (i === 0 && shots.length > 1) b.appendChild(el("span", "mosaic-count", ar() ? shots.length + " صور" : shots.length + " photos"));
        mo.appendChild(b);
      });
      if (sold(l)) mo.appendChild(el("span", "stamp big", tr("Sold out")));
      stage.appendChild(mo);
    }
    TOPO.scan(stage);

    const box = $("[data-listing]"); box.replaceChildren();
    const main = el("div", "listing-main");
    const where = el("p", "where"); where.innerHTML = PIN + "<span>" + esc(tr(l.place)) + (ar() ? "، " : ", ") + esc(tr(l.region)) + "</span>";
    main.append(where, el("h1", "title xl", tr(l.title)));
    if (!land) {
      const facts = el("div", "facts");
      [[area(l), "Size"], [String(l.beds), "Bedrooms"], [tr(l.type), "Type"], [perSqm(l) ? money(perSqm(l)) : "—", "Price per sqm"]]
        .forEach(([v, k]) => { const d = el("div"); d.append(el("b", "", v), el("span", "", tr(k))); facts.appendChild(d); });
      main.appendChild(facts);
    }
    main.appendChild(el("p", "desc", tr(l.description)));
    main.appendChild(el("h2", "feat-title", tr("What it offers")));
    const ul = el("ul", "ticks");
    l.features.forEach((t) => ul.appendChild(el("li", "", /^[\d,]+ sqm$/.test(t) ? sqm(+t.replace(/\D/g, "")) : tr(t))));
    main.appendChild(ul);
    if (l.sample) main.appendChild(el("p", "note", tr("Sample listing for this demo. Estate Lux's real listings, prices and photos replace it.")));
    else if (land) main.appendChild(el("p", "note", tr("The map is an illustration of the area, not a survey of the plot.")));
    box.appendChild(main);

    const side = el("aside", "side");
    side.appendChild(el("span", "eyebrow", tr(sold(l) ? "Sold out" : "New listing")));
    const pr = el("p", "side-price", price(l)); if (l.price != null && !sold(l)) pr.dir = "ltr"; side.appendChild(pr);
    side.appendChild(el("p", "side-sub", [tr(l.type), area(l), perSqm(l) ? money(perSqm(l)) + " / " + unit() : ""].filter(Boolean).join(" · ")));
    const b = el("button", "btn blue", tr(sold(l) ? "Find me something similar" : "Book a visit")); b.type = "button"; b.dataset.visit = sold(l) ? "" : l.slug;
    const w = el("a", "btn line", tr("Ask on WhatsApp")); w.target = "_blank"; w.rel = "noopener";
    w.href = wa(sold(l)
      ? (ar() ? "مرحبًا، أبحث عن عقار مشابه لـ: " : "Hello, I'm looking for something similar to: ") + tr(l.title)
      : (ar() ? "مرحبًا، أود الاستفسار عن: " : "Hello, I'm interested in: ") + label(l));
    side.append(b, w, el("div", "rule"));
    const ag = el("div", "agent");
    ag.innerHTML = '<svg class="agent-mark"><use href="#mark"/></svg><div><b>Estate Lux</b><span dir="ltr">' + esc(C.phone.display) + "</span></div>";
    side.appendChild(ag);
    box.appendChild(side);

    const near = (o) => (o.kind === l.kind ? 2 : 0) + (o.place === l.place ? 1 : 0) - (sold(o) ? 3 : 0);
    put($("[data-similar]"), LISTINGS.filter((o) => o.slug !== l.slug).sort((a, b2) => near(b2) - near(a)).slice(0, 3));
    reveal($("#view-listing"));
    shots.forEach((m) => warm(m.src));
    syncSaved();
  }

  /* ---------- Lightbox ---------- */
  const lb = $(".lightbox"), lbImg = $("img", lb), lbCap = $("figcaption", lb);
  let lbI = 0, lastFocus = null;
  function show() {
    const m = shots[lbI];
    lbImg.src = m.thumb; lbImg.alt = tr(m.alt);
    const full = new Image(); full.onload = () => { if (shots[lbI] === m) lbImg.src = m.src; }; full.src = m.src;
    lbCap.textContent = lbTitle + "   " + (lbI + 1) + " / " + shots.length;
    [1, -1].forEach((d) => warm(shots[(lbI + d + shots.length) % shots.length].src));
  }
  function openLb(i) { if (!shots.length) return; lastFocus = document.activeElement; lbI = i; show(); lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); document.body.classList.add("lock"); $("[data-lb-close]", lb).focus(); }
  function closeLb() { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock"); if (lastFocus) lastFocus.focus(); }
  const step = (d) => { lbI = (lbI + d + shots.length) % shots.length; show(); };
  $("[data-lb-close]", lb).addEventListener("click", closeLb);
  $("[data-lb-prev]", lb).addEventListener("click", () => step(-1));
  $("[data-lb-next]", lb).addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowRight") step(ar() ? -1 : 1);
    if (e.key === "ArrowLeft") step(ar() ? 1 : -1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => (tx = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); tx = null; });

  /* ---------- Routing: bare #tokens ---------- */
  const VIEWS = { home: "Home", listings: "Listings", about: "About us", contact: "Contact us" };
  const ANCHORS = { land: "#land", list: "#list", services: "#services", why: "#why" };
  let current = "home";
  function go(t) { if (location.hash.replace("#", "") === t) route(t); else location.hash = t; }
  function route(token, keepScroll) {
    token = decodeURIComponent((token || "").replace(/^#/, "")) || "home";
    current = token;
    const l = bySlug(token);
    if (token === "saved") filter.saved = true;
    if (token === "sold") Object.assign(filter, { status: "sold", type: "all", place: "all", budget: "any", saved: false });
    const view = l ? "listing" : token === "saved" || token === "sold" ? "listings" : ANCHORS[token] ? "home" : (VIEWS[token] ? token : "home");
    $$(".view").forEach((v) => (v.hidden = v.id !== "view-" + view));
    const tab = l ? "listings" : view;
    $$("[data-tab]").forEach((a) => (a.dataset.tab === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
    if (l) renderListing(l);
    if (view === "listings") renderResults();
    const name = "Estate Lux";
    document.title = l ? tr(l.title) + " | " + name : view === "home" ? name + " Real Estate" : tr(VIEWS[view]) + " | " + name;
    if (!keepScroll) {
      if (ANCHORS[token]) requestAnimationFrame(() => $(ANCHORS[token]).scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }));
      else window.scrollTo(0, 0);
    }
    reveal();
    syncHeader(); syncFab();
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-go]"); if (!a) return;
    e.preventDefault();
    const t = a.dataset.go;
    if (t === "listings") Object.assign(filter, { status: "new", saved: false });
    go(t);
  });
  window.addEventListener("hashchange", () => route(location.hash));

  /* ---------- Language ---------- */
  const toggle = $("[data-lang-toggle]");
  function renderAll() {
    renderContact(); renderHome(); renderSearch(); renderForms();
    I18N.apply();
    toggle.textContent = ar() ? "English" : "عربي";
    toggle.lang = ar() ? "en" : "ar";
    toggle.setAttribute("aria-label", ar() ? "Switch to English" : "التبديل إلى العربية");
    syncSaved();
  }
  toggle.addEventListener("click", () => { I18N.set(ar() ? "en" : "ar"); renderAll(); route(current, true); });

  /* ---------- Header shadow, floating WhatsApp ---------- */
  const header = $(".site-header");
  function syncHeader() { header.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", syncHeader, { passive: true });
  const fab = $(".fab"), blocking = new Set();
  function syncFab() { fab.classList.toggle("is-hidden", [...blocking].some((n) => n.offsetParent !== null)); }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? blocking.add(en.target) : blocking.delete(en.target)));
      syncFab();
    }, { threshold: 0.08 });
    $$(".hero-copy, .form-card, .side, .site-footer").forEach((n) => io.observe(n));
  }

  TOPO.scan(document);
  renderAll();
  route(location.hash);

  /* ---------- Opening intro: once per visit, tap to skip ---------- */
  (function intro() {
    const box = $("#intro"), root = document.documentElement;
    if (!root.classList.contains("show-intro")) { box.remove(); return; }
    try { sessionStorage.setItem("el-intro", "1"); } catch (e) {}
    let gone = false;
    const end = () => { if (gone) return; gone = true; box.remove(); root.classList.remove("show-intro"); };
    box.addEventListener("animationend", (e) => { if (e.animationName === "introLift") end(); });
    box.addEventListener("click", () => box.classList.add("is-leaving"));
    setTimeout(end, 4600);
  })();

  window.addEventListener("load", () => {
    const run = () => Object.values(MEDIA).forEach((m) => warm(m.thumb));
    "requestIdleCallback" in window ? requestIdleCallback(run, { timeout: 2500 }) : setTimeout(run, 1200);
  });
}
