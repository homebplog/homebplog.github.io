/* How the page works. You should not need to edit this file: see settings.js. */
(() => {
  "use strict";
  const S = window.BP_SETTINGS, root = document.documentElement;
  let T = S.text[S.language], shown = "";   // T: the words of the language on screen now
  for (const [k, v] of Object.entries({ ...S.colors, ...S.fonts })) root.style.setProperty("--" + k, v);

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const { limits: Q, usual: U } = S;
  const facts = { phone: S.clinicPhone, goalTop: Q.goal.top, goalBottom: Q.goal.bottom, maxTop: Q.veryHigh.top, maxBottom: Q.veryHigh.bottom,
    lowTop: Q.low.top, lowBottom: Q.low.bottom, normalTopMax: Q.elevated.top - 1, normalBottomMax: Q.goal.bottom - 1, pulseMin: U.pulse[0], pulseMax: U.pulse[1] };
  const fill = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => k in v ? v[k] : k in facts ? facts[k] : "");
  /* ---------- language: chosen on the first tap, kept on this phone ---------- */
  const digits = s => s.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));   // an Arabic keyboard may type its own digits
  const LANG_KEY = S.storageKey + "-lang";
  let lang = "";
  try { lang = localStorage.getItem(LANG_KEY) || ""; } catch (e) { /* storage is blocked */ }
  if (!S.languages.includes(lang)) lang = S.languages.length > 1 ? "" : S.languages[0];
  let fDay, fWeek, fClock;
  function speak(code) {
    if (code === shown) return;
    shown = code; T = S.text[code]; root.lang = code; root.dir = S.direction[code] || "ltr";
    facts.phone = root.dir === "rtl" ? "\u2066" + S.clinicPhone + "\u2069" : S.clinicPhone;   // keeps the phone number the right way round
    const f = o => new Intl.DateTimeFormat(S.dates[code] || code, o);
    fDay = f({ month: "short", day: "numeric" }); fWeek = f({ weekday: "short", month: "short", day: "numeric" }); fClock = f({ hour: "numeric", minute: "2-digit" });
    if ($("main")) frame();
  }
  const t = (k, v) => esc(fill(T[k], v));

  /* ---------- storage: falls back to memory if the phone blocks it ---------- */
  let memory = null, storageOk = true;
  /* Each card can carry its own made-up code: the address plus #K7QM-4XPD. The phone keeps a separate set of
     readings for each card, so two people sharing one phone are not mixed. Tapping the card always brings its
     code back, even after the browser was cleared. The code is a label, not a password. */
  const CARD_KEY = S.storageKey + "-card", FORM_KEY = S.storageKey + "-form";
  let card = "";
  try { card = localStorage.getItem(CARD_KEY) || ""; } catch (e) { /* storage is blocked */ }
  const stateKey = () => card ? CARD_KEY + "-" + card : S.storageKey;
  function readCard() {
    const m = location.hash.match(/^#([A-Z0-9]{4}-[A-Z0-9]{4})$/i); if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    const code = m[1].toUpperCase(); if (code === card) return;
    card = code; memory = null; clearDraft(); justReady = false;
    try { localStorage.setItem(CARD_KEY, card); } catch (e) { /* works until the page is closed */ }
  }
  const freshState = () => ({
    v: 1, next: 1, last: null, ready: false,   // ready: the first-tap setup is done
    items: S.sampleReadings.map(([ago, time, top, bottom, pulse], i) => ({ id: "s" + i, ago, time, top, bottom, pulse }))
  });
  function load() {
    // read again every time: another tab may have saved since
    if (memory && !storageOk) return memory;
    memory = null;
    try {
      const raw = localStorage.getItem(stateKey());
      const got = raw && JSON.parse(raw);
      if (got && got.v === 1 && Array.isArray(got.items)) memory = got;
    } catch (e) { /* unreadable or blocked: start fresh */ }
    if (!memory) { memory = freshState(); store(); }
    return memory;
  }
  function store() {
    try { localStorage.setItem(stateKey(), JSON.stringify(memory)); storageOk = true; }
    catch (e) { storageOk = false; }
  }

  /* ---------- test connection to a form ----------
     Opening the page once with #connect=<pre-filled form link> stores that link on this phone only.
     The link is never kept in this public project. The page sends nothing itself: it opens the form
     already filled in, and the person taps Submit. #connect=off removes it. Made-up data only. */
  const SAMPLE = { "TEST-CODE": "code", "Pat Test": "name", "01/31/1950": "birth", "1950-01-31": "birth", 128: "top", 78: "bottom", 72: "pulse" };
  let formLink = null;
  try { formLink = JSON.parse(localStorage.getItem(FORM_KEY)); } catch (e) { /* none, or storage is blocked */ }
  function connect() {
    const m = location.hash.match(/^#connect=(.*)$/); if (!m) return "";
    history.replaceState(null, "", location.pathname + location.search);
    let made = null;
    try {
      const u = new URL(decodeURIComponent(m[1])), slots = {};
      // a Microsoft form is named by "id"; a REDCap survey (any address starting "redcap.") by "s"
      const idKey = ["forms.cloud.microsoft", "forms.office.com"].includes(u.host) ? "id" : /^redcap\./.test(u.host) && /\/surveys\/$/.test(u.pathname) ? "s" : "";
      for (const [k, v] of u.searchParams) if (SAMPLE[v.trim()]) slots[SAMPLE[v.trim()]] = k;
      if (u.protocol === "https:" && idKey && u.searchParams.get(idKey) && ["name", "birth", "top", "bottom", "pulse"].every(k => slots[k])) made = { base: u.origin + u.pathname, idKey, id: u.searchParams.get(idKey), slots, isoDate: u.searchParams.get(slots.birth) === "1950-01-31" };
    } catch (e) { /* not a link */ }
    if (!made && m[1] !== "off") return T.connectBad;
    formLink = made;
    try { made ? localStorage.setItem(FORM_KEY, JSON.stringify(made)) : localStorage.removeItem(FORM_KEY); } catch (e) { /* works until the page is closed */ }
    return made ? fill(T.connectOn, { host: new URL(made.base).host }) : T.connectOff;
  }
  /* The form can send the person back to this page at #sent after Submit (REDCap: "Redirect to a URL").
     Only then does the page say the reading was sent. */
  function markSent() {
    if (location.hash !== "#sent") return;
    const st = load(), x = st.items.find(i => i.id === st.sending);
    if (x) { x.sent = true; st.last = x.id; st.sending = null; store(); }
    history.replaceState(null, "", location.pathname + location.search + (x ? "#saved" : ""));
  }
  const formUrl = r => { const w = load().who || {}, v = { ...w, code: card, top: r.top, bottom: r.bottom, pulse: r.pulse };
    if (formLink.isoDate && w.birth) { const [m, d, y] = w.birth.split("/"); v.birth = `${y}-${m.padStart(2, 0)}-${d.padStart(2, 0)}`; }
    return `${formLink.base}?${formLink.idKey || "id"}=${encodeURIComponent(formLink.id)}` + Object.entries(formLink.slots).filter(([k]) => v[k]).map(([k, q]) => `&${q}=${encodeURIComponent(v[k])}`).join(""); };

  /* ---------- readings ---------- */
  const when = r => {
    if (r.at) return new Date(r.at);
    const [h, m] = r.time.split(":"), d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - r.ago, +h, +m);
  };
  const readings = () => load().items.map(r => ({ ...r, date: when(r) }))
    .sort((a, b) => b.date - a.date).slice(0, S.howManyToShow);
  const rangeOf = r => S.ranges.find(x => x.when(r));
  const pulseOdd = r => !!r.pulse && (r.pulse < U.pulse[0] || r.pulse > U.pulse[1]);
  const flagged = r => rangeOf(r).flag || (pulseOdd(r) ? "pulse" : "");
  const bp = r => r.top + "/" + r.bottom;

  const fTime = { format: d => fClock.format(d).replace(/\s/g, "\u00a0") };
  const stamp = d => dayName(d) + (shown === "ar" ? "، " : ", ") + fTime.format(d);
  const dayName = d => {
    const n = new Date(), mid = x => new Date(x.getFullYear(), x.getMonth(), x.getDate());
    const diff = Math.round((mid(n) - mid(d)) / 864e5);
    return diff === 0 ? T.today : diff === 1 ? T.yesterday : fWeek.format(d);
  };
  const avg = (list, k) => Math.round(list.reduce((s, r) => s + r[k], 0) / list.length);

  /* ---------- small pieces ---------- */
  const ICON = {
    warn: '<path d="M12 3 22 21H2Z"/><path d="M12 10v5M12 18v.4"/>',
    low: '<path d="M12 4v15M5.500 12.500 12 19l6.500-6.500"/>',
    ok: '<path d="M4 12.500 9.500 18 20 6.500"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.200v.4"/>',
    globe: '<circle cx="12" cy="12" r="9.500"/><path d="M2.500 12h19M12 2.500c5 5.500 5 13.500 0 19M12 2.500c-5 5.500-5 13.500 0 19"/>', home: '<path d="M3 11.500 12 4l9 7.500M6 9.500V20h12V9.500"/>', go: '<path d="m9 5 7 7-7 7"/>', back: '<path d="m15 5-7 7 7 7"/>',
    up: '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>'
  };
  const icon = (n, c = "") => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const rangeIcon = { veryHigh: "warn", low: "low", wide: "info", lowBottom: "low", pulse: "warn", high: "up", above: "up", elevated: "info", normal: "ok" };
  const num = r => `<bdi class="num" dir="ltr">${r.top}<i>/</i>${r.bottom}</bdi>`;
  const tag = (kind, icn, text) => `<span class="tag ${kind}">${icon(icn)}${text}</span>`;
  const flagTag = r => { const f = rangeOf(r).flag; return (f === "high" ? tag("high", "warn", t("flagHigh")) : f ? tag("low", "low", t("flagLow")) : "") + (pulseOdd(r) ? tag("low", "warn", t("flagPulse", { n: r.pulse })) : ""); };
  const callBlock = () => `<a class="second call" href="tel:${S.clinicPhone.replace(/[^\d+]/g, "")}">${t("callClinic")}</a><p class="after">${t("afterHours")}</p>`;
  const backBar = to => `<a class="back" href="#${to}">${icon("back", "flip")}${t("back")}</a>`;
  /* the draft opens in the patient's own email app; this page sends nothing */
  const mailLink = () => `mailto:${S.refillAddress}?subject=${encodeURIComponent(T.refillEmail.subject)}&body=${encodeURIComponent(T.refillEmail.body.replace(/\n/g, "\r\n"))}`;
  const listOf = a => `<ul>${a.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
  const emergency = m => m.emergency ? `<section class="urgent"><h2>${esc(m.emergencyTitle)}</h2>${listOf(m.emergency)}${m.emergencyNote ? `<p><b>${esc(m.emergencyNote)}</b></p>` : ""}</section>` : "";

  /* ---------- chart ---------- */
  function chart(host) {
    const list = readings().reverse(), n = list.length, W = Math.max(host.clientWidth, 200), H = Math.min(300, 200 + W * .12);
    const ys = list.flatMap(r => [r.top, r.bottom]);
    const lo = Math.min(55, ...ys) - 18, hi = Math.max(170, ...ys) + 18;
    const x0 = 34, x1 = W - 8, y0 = 8, y1 = H - 26;
    const X = i => n === 1 ? (x0 + x1) / 2 : x0 + 10 + i * (x1 - x0 - 20) / (n - 1), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
    const step = n > 1 ? X(1) - X(0) : 40, w = Math.min(9, step * .5);
    const goal = v => `<line class="goal" x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}"/>`;
    const goalText = v => `<text class="goaltext" x="0" y="${Y(v) + 5}">${v}</text>`;
    // label only the most extreme flagged bars, and only where the words have room
    const rank = r => flagged(r) === "high" ? 1000 + r.top : 500 - r.top, named = [];
    list.map((r, i) => ({ r, i })).filter(x => ["high", "low"].includes(flagged(x.r))).sort((a, b) => rank(b.r) - rank(a.r))
      .forEach(x => { if (named.length < 3 && named.every(j => Math.abs(X(j) - X(x.i)) > 85)) named.push(x.i); });
    const bar = (r, i) => {
      const f = flagged(r), x = X(i);
      return `<g class="bar ${f || ""}"><line x1="${x}" x2="${x}" y1="${Y(r.top)}" y2="${Y(r.bottom)}" stroke-width="${w * .45}"/>
        <circle cx="${x}" cy="${Y(r.top)}" r="${w / 2 + .6}"/><rect x="${x - w / 2}" y="${Y(r.bottom) - w / 2}" width="${w}" height="${w}"/>
        ${named.includes(i) ? `<text class="barflag" text-anchor="${i < 2 ? "start" : i > n - 3 ? "end" : "middle"}" x="${x}" y="${f === "low" ? Y(r.bottom) + 20 : Y(r.top) - 11}">! ${bp(r)}</text>` : ""}
        <rect class="hit" data-i="${i}" x="${x - step / 2}" y="0" width="${step}" height="${H}"/></g>`;
    };
    const dates = n > 1 ? [[0, "start"], [n - 1, "end"]] : [[0, "middle"]];
    host.innerHTML = `<svg dir="ltr" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("chartAlt", { n })}">
      ${goal(Q.goal.top)}${goal(Q.goal.bottom)}${list.map(bar).join("")}
      ${goalText(Q.goal.top)}${goalText(Q.goal.bottom)}
      ${dates.map(([i, a]) => `<text class="axis" text-anchor="${a}" x="${a === "start" ? x0 : a === "end" ? x1 : X(i)}" y="${H - 6}">${fDay.format(list[i].date)}</text>`).join("")}</svg>`;
    host.onclick = host.onpointermove = e => {
      const i = e.target.dataset && e.target.dataset.i; if (i == null) return;
      host.querySelectorAll(".bar").forEach((b, j) => b.classList.toggle("on", j == i));
      const r = list[i], out = $("chartSay");
      if (out) out.innerHTML = `${num(r)} ${esc(stamp(r.date))} ${flagTag(r)}`;
    };
  }
  const chartBlock = () => `<figure class="chart"><figcaption><b>${t("chartTitle")}</b>
    <span class="key"><span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5"/></svg>${t("chartKeyTop")}</span><span><svg width="12" height="12" aria-hidden="true"><rect x="1" y="1" width="10" height="10"/></svg>${t("chartKeyBottom")}</span><span>${t("chartGoal", Q.goal)}</span></span></figcaption>
    <div id="chart"></div><p class="say" id="chartSay">${t("chartHint")}</p></figure>`;

  const flagsBlock = list => {
    const order = { high: 0, low: 1, pulse: 2 }, f = list.filter(flagged).sort((a, b) => order[flagged(a)] - order[flagged(b)]), more = f.length - 4;
    const shown = more > 0 ? f.slice(0, 4) : f;
    return f.length ? `<section class="flags"><h2>${icon("warn")}${t("flagTitle")}</h2><ul>${shown.map(r =>
      `<li>${num(r)}<span>${flagTag(r)} ${esc(stamp(r.date))}</span></li>`).join("")}</ul>${more > 0 ? `<p>${t("flagMore", { n: more })}</p>` : ""}</section>`
      : `<p class="noflags">${icon("ok")}${t("noFlags")}</p>`;
  };
  const summary = list => {
    const a = { top: avg(list, "top"), bottom: avg(list, "bottom") }, newest = list[0].date, oldest = list[list.length - 1].date;
    return `<section class="sum"><p class="avg"><span>${list.length === 1 ? t("averageOfOne") : t("averageOf", { n: list.length })}</span>${num(a)}</p>
      <p class="span">${esc(fDay.format(oldest))} – ${esc(fDay.format(newest))}</p></section>`;
  };

  /* ---------- screens ---------- */
  const realBirth = v => { const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (!m) return false; const d = new Date(+m[3], m[1] - 1, +m[2]), age = (Date.now() - d) / 31557600000; return d.getMonth() === m[1] - 1 && d.getDate() === +m[2] && age > 0 && age < 120; };
  const whoLine = () => { const w = load().who; return (w ? t("doctorWho", w) : esc(S.patientName)) + "." + (card ? " " + t("doctorCard", { code: card }) : ""); };
  const draft = { top: "", bottom: "", pulse: "" }, FIELDS = Object.keys(draft);
  let active = "top", tried = false;   // tried: Save was pressed once, so the button stays Save while fixing a number
  function clearDraft() { FIELDS.forEach(k => { draft[k] = ""; }); active = "top"; tried = false; }
  /* the two pictures on the how-to page. The numbers are made up */
  const PICTURE = {
    sit: () => `<svg class="pic" viewBox="0 0 270 206" role="img" aria-label="${t("howSitAlt")}"><g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path class="p2" d="M72 66V190M72 134h62M130 134v56M152 109h88M228 109v78"/><path class="p1" d="M92 72v52h52v58h20M94 82l30 18h42"/></g><circle class="p1f" cx="94" cy="44" r="19"/><rect class="p3f" x="101" y="78" width="22" height="24" rx="5" transform="rotate(30 112 90)"/></svg>`,
    cuff: () => `<svg class="pic" dir="ltr" viewBox="0 0 270 152" role="img" aria-label="${t("howCuffAlt")}"><rect x="25" y="1.5" width="220" height="149" rx="16" fill="#4b4453"/><rect x="38" y="11" width="194" height="130" rx="8" fill="#dfe8d8"/>${[["SYS", 128, 37, 35], ["DIA", 78, 87, 35], ["PULSE", 72, 128, 24]].map(([l, n, y, z]) => `<text x="50" y="${y}" font-size="14">${l}</text><text x="196" y="${y + 8}" text-anchor="end" font-size="${z}">${n}</text>`).join("")}<g fill="none" stroke="#b3141d" stroke-width="4"><rect x="104" y="14" width="106" height="40" rx="19"/><rect x="104" y="64" width="106" height="40" rx="19"/></g></svg>`
  };
  const screens = {
    /* the first thing a new phone shows, and what the globe button opens */
    language() {
      return { title: T.chooseLanguage, html: `<div class="setup"><h1 tabindex="-1" class="asks">${S.languages.map(c => `<span lang="${c}" dir="${S.direction[c]}">${esc(S.text[c].chooseLanguage)}</span>`).join("")}</h1>
        <div class="acts">${S.languages.map(c => `<button class="second pick" data-lang="${c}" lang="${c}">${lang === c ? icon("ok") : ""}${esc(S.text[c].langName)}</button>`).join("")}</div></div>`,
        after() {
          document.querySelectorAll("[data-lang]").forEach(b => { b.onclick = () => {
            lang = b.dataset.lang; try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* works until the page is closed */ }
            go(before);
          }; });
        } };
    },
    /* the first tap: a test sign-up. What is typed stays on this phone and "Reset demo" erases it */
    setup() {
      const box = (k, more) => `<div class="who-field"><label for="su-${k}">${t(k + "Label")}</label><input id="su-${k}" type="text" autocomplete="off" ${more} aria-describedby="su-demo su-${k}-err"><p class="err" id="su-${k}-err"></p></div>`;
      return { title: T.setupTitle, html: `<form id="setup" class="setup" novalidate><h1 tabindex="-1">${t("setupTitle")}</h1><p class="body">${t("setupBody")}</p><p class="staff">${icon("info")}<span>${t("setupStaff")}</span></p>
        <p class="hint" id="su-demo"><b>${t("setupDemo")}</b></p>${box("name", 'maxlength="60" autocapitalize="words"')}${box("birth", `inputmode="numeric" maxlength="10" dir="ltr" placeholder="${t("birthHint")}"`)}
        <label class="agree"><input type="checkbox" id="agree" aria-describedby="agree-err"><span>${t("setupAgree")}</span></label><p class="err" id="agree-err"></p>
        <button class="big">${t("setupDone")}</button></form>`,
        after() {
          const say = (id, msg) => { $(id + "-err").textContent = msg; msg ? $(id).setAttribute("aria-invalid", "true") : $(id).removeAttribute("aria-invalid"); };
          const ids = ["su-name", "su-birth", "agree"];
          ids.forEach(id => { $(id).oninput = e => {
            say(id, "");
            // add the slashes while typing forward, never while deleting
            if (id === "su-birth" && /[٠-٩]/.test(e.target.value)) e.target.value = digits(e.target.value);
            if (id === "su-birth" && !/^delete/.test(e.inputType || "")) { const d = e.target.value.replace(/\D/g, "").slice(0, 8); if (/^[\d/]*$/.test(e.target.value) && !/^\d\//.test(e.target.value) && !/^\d\d\/\d\//.test(e.target.value)) e.target.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; }
          }; });
          $("setup").onsubmit = e => {
            e.preventDefault();
            const name = $("su-name").value.trim(), birth = $("su-birth").value.trim();
            say("su-name", name ? "" : T.setupNeedName); say("su-birth", realBirth(birth) ? "" : T.setupNeedBirth); say("agree", $("agree").checked ? "" : T.setupNeedAgree);
            const bad = ids.find(id => $(id).hasAttribute("aria-invalid")); if (bad) return $(bad).focus();
            const st = load(); st.ready = true; st.who = { name, birth }; store(); justReady = true; go("howto");
          };
        } };
    },
    /* how to measure: once after setup, then whenever the link is tapped */
    howto() {
      const tones = ["top", "bottom", "pulse", "top"];
      return { title: T.howTitle, html: `<div class="how">${justReady ? `<p class="ready">${icon("ok")}<span>${t("setupReady")}</span></p>` : backBar("")}<h1 tabindex="-1">${t("howTitle")}</h1>
        ${T.howGroups.map((g, i) => `<section class="tips f-${tones[i % 4]}"><h2>${esc(g.title)}</h2>${g.picture ? PICTURE[g.picture]() : ""}<ul>${g.items.map(x => `<li>${icon("ok")}<span>${esc(x)}</span></li>`).join("")}</ul></section>`).join("")}
        <a class="big" href="#">${t("howDone")}</a></div>` };
    },
    home() {
      const list = readings(), last = list[0];
      // inputmode "none" keeps the phone's own keyboard closed: the big buttons are on the page. A real keyboard still works
      const field = k => `<div class="field f-${k}" data-field="${k}"><label for="${k}"><b>${t(k + "Label")}</b><small id="${k}-hint">${t(k + "Hint")}</small><small class="here">${t("typingHere")}</small></label>
        <input id="${k}" type="text" inputmode="none" pattern="[0-9]*" maxlength="3" autocomplete="off" value="${esc(draft[k])}" aria-describedby="${k}-hint ${k}-err"><p class="err" id="${k}-err"></p></div>`;
      const key = n => `<button type="button" class="digit" data-key="${n}">${n}</button>`;
      return { title: T.logTitle, html: `<div class="cols"><form id="log" novalidate><h1 tabindex="-1">${t("logTitle")}</h1>
        <div class="pad">${FIELDS.map(field).join("")}</div>
        <div role="alert" id="formErr"></div>
        <div class="keys" role="group" aria-label="${t("keys")}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key).join("")}<button type="button" class="digit word" data-key="erase">${t("erase")}</button>${key(0)}<button class="big" id="next"></button></div>
        <p class="sr" id="typed" aria-live="polite"></p>
        <a class="howlink" href="#howto">${t("howLink")}</a></form>
        <nav class="more"><a class="row" href="#readings"><span><b>${t("seeReadings")}</b><small id="last">${last ? t("lastReading", { bp: bp(last), day: dayName(last.date) }) : t("noReadings")}</small></span>${icon("go", "flip")}</a>
        <a class="row refill" data-mail href="${esc(mailLink())}"><span><b>${t("needRefill")}</b><small>${t("refillHint")}</small></span>${icon("go", "flip")}</a></nav></div>`,
        after() {
          const form = $("log");
          FIELDS.forEach(k => {
            $(k).oninput = e => {
              e.target.value = draft[k] = digits(e.target.value).replace(/\D/g, "").slice(0, 3);
              clearErr(k); showActive();
            };
            $(k).onfocus = () => { active = k; showActive(); };
          });
          form.onclick = e => {
            const b = e.target.closest("[data-key]"), f = e.target.closest("[data-field]");
            if (b) {
              const v = draft[active], n = b.dataset.key;
              $(active).value = draft[active] = n === "erase" ? v.slice(0, -1) : v.length < 3 ? v + n : v;
              clearErr(active); showActive(); $("typed").textContent = `${T[active + "Label"]} ${draft[active]}`;
            } else if (f && e.target.tagName !== "INPUT") $(f.dataset.field).focus();
          };
          form.onsubmit = e => { e.preventDefault(); if (isLast()) submit(); else next(); };
          showActive();
        } };
    },
    saved() {
      const st = load(), r = st.items.find(x => x.id === st.last);
      if (!r) return null;
      const g = rangeOf(r), odd = pulseOdd(r), own = T.messages[g.id], strong = !!own.emergency;
      // an unusual pulse is never shown as a good result; very high and low pressure advice still comes first
      const id = odd && !strong ? "pulse" : g.id, m = T.messages[id], tone = odd ? "bad" : g.tone;
      const extra = [m.body, odd && (strong ? T.messages.pulse.body : g.id !== "normal" && own.body)].filter(Boolean);
      // emergency advice always comes before the normal range
      const normal = `<p class="normal"><b>${t("normalRange")}</b> ${t("normalNumbers")}</p>`;
      const send = !formLink ? "" : r.sent ? `<section class="send sent"><h2>${icon("ok")}${t("sentTitle")}</h2><p>${t("sentBody")}</p></section>`
        : `<section class="send"><h2>${icon("warn")}${t("sendTitle")}</h2><p id="sendSay">${t(r.opened ? "sendCheck" : "sendBody")}</p><a class="big" id="send" target="_blank" rel="noopener noreferrer" href="${esc(formUrl(r))}">${t(r.opened ? "sendAgain" : "send")}</a></section>`;
      return { title: T.savedTitle, html: `<div class="msg m-${id} tone-${tone}"><h1 tabindex="-1" class="savedline">${icon("ok")}${t("savedTitle")}</h1>
        <div class="result"><p class="big-num">${num(r)}</p><p class="lab">${icon(rangeIcon[id])}${esc(m.label)}</p>
        <p class="meta">${esc(stamp(when(r)))}${r.pulse ? ". " + t("pulseIs", { n: r.pulse }) : ""}</p>${m.emergency ? "" : normal}</div>
        ${m.note ? `<p class="note">${esc(m.note)}</p>` : ""}${emergency(m)}${m.calm ? `<section class="calm"><h2>${esc(m.calmTitle)}</h2><p>${esc(fill(m.calm))}</p></section>` : ""}
        ${extra.map(x => `<p class="body">${esc(fill(x, { pulse: r.pulse }))}</p>`).join("")}${m.call ? callBlock() : ""}${m.emergency ? normal : ""}
        <div class="acts">${send}<a class="big" href="#">${t("done")}</a><a class="second" href="#readings">${t("seeReadings")}</a>
        <button class="quiet" data-del="${esc(r.id)}">${t("deleteThis")}</button></div></div>`,
        after() { if ($("send")) $("send").onclick = () => { const st = load(), x = st.items.find(i => i.id === r.id); if (x) { x.opened = true; st.sending = x.id; store(); } $("sendSay").textContent = T.sendCheck; $("send").textContent = T.sendAgain; }; } };
    },
    readings() {
      const list = readings();
      if (!list.length) return { title: T.readingsTitle, html: `<h1 tabindex="-1">${t("readingsTitle")}</h1><p class="body">${t("emptyList")}</p><a class="big" href="#">${t("logTitle")}</a>` };
      return { title: T.readingsTitle, html: `<h1 tabindex="-1">${t("readingsTitle")}</h1>
        <div class="cols"><div>${summary(list)}<a class="big" href="#doctor">${t("showDoctor")}</a>${flagsBlock(list)}${chartBlock()}</div>
        <section class="list"><h2>${t("listTitle")}</h2><ul>${list.map(r => `<li>${num(r)}<span class="d">${esc(stamp(r.date))}${r.pulse ? `<br>${t("pulseIs", { n: r.pulse })}` : ""} ${flagTag(r)}</span>
        <button class="quiet" data-del="${esc(r.id)}" aria-label="${t("delLabel", { bp: bp(r), day: dayName(r.date) })}">${t("del")}</button></li>`).join("")}</ul></section></div>` };
    },
    doctor() {
      const list = readings();
      if (!list.length) return null;
      const over = list.filter(r => r.top >= Q.goal.top || r.bottom >= Q.goal.bottom).length;
      return { title: T.doctorTitle, html: `${backBar("readings")}<div class="doc"><h1 tabindex="-1">${t("doctorTitle")}</h1><p class="who">${whoLine()} ${t("doctorNote")}</p>
        <div class="cols"><div>${summary(list)}${flagsBlock(list)}<p class="over">${t("aboveGoal", { n: over, total: list.length })}</p>${chartBlock()}</div>
        <div class="scroll" tabindex="0" role="region" aria-label="${t("listTitle")}"><table><caption>${t("listTitle")}</caption><thead><tr>${["colDate", "colTime", "colBp", "colPulse"].map(k => `<th scope="col">${t(k)}</th>`).join("")}</tr></thead>
        <tbody>${list.map(r => `<tr class="${flagged(r) || ""}"><td>${esc(fDay.format(r.date))}</td><td>${esc(fTime.format(r.date))}</td><td>${num(r)}${flagTag(r)}</td><td>${r.pulse || "–"}</td></tr>`).join("")}</tbody></table></div></div></div>` };
    },
    refill() {
      const m = T.refillEmail;
      return { title: T.refillTitle, html: `<h1 tabindex="-1">${t("refillTitle")}</h1><p class="warnline">${icon("info")}<span>${t("refillWarn")}</span></p>
        <ol class="steps">${T.refillSteps.map(x => `<li>${esc(x)}</li>`).join("")}</ol><p class="demoline">${t("refillDemo")}</p>
        <div class="mail"><dl><dt>${t("inboxTo")}</dt><dd>${esc(S.refillAddress)}</dd><dt>${t("inboxSubject")}</dt><dd>${esc(m.subject)}</dd></dl><p id="mailText">${esc(m.body)}</p></div>
        <p class="goes">${t("inboxGoes")}</p>
        <a class="big" data-mail href="${esc(mailLink())}">${t("refillAgain")}</a>
        <section class="calm"><h2>${t("refillNoOpen")}</h2><p>${t("refillNoOpenBody")}</p><button class="second" id="copy">${t("refillCopy")}</button></section>
        <p class="warnline">${icon("info")}<span>${t("refillOut")}</span></p>${callBlock()}`,
        after() {
          $("copy").onclick = async () => {
            let ok = false;
            try { await navigator.clipboard.writeText(m.body); ok = true; } catch (e) { /* the message stays on screen to copy by hand */ }
            toast(ok ? T.copied : T.copyFailed);
          };
        } };
    }
  };

  /* ---------- saving ---------- */
  function setErr(k, msg) { $(k + "-err").textContent = msg; $(k).setAttribute("aria-invalid", "true"); }
  function clearErr(k) { $(k + "-err").textContent = ""; $(k).removeAttribute("aria-invalid"); $("formErr").textContent = ""; }
  /* the boxes: tap any one, or let Next move down. On the last box, or once all are filled, Next becomes Save */
  const isLast = () => active === "pulse" || tried || FIELDS.every(k => draft[k]);
  function showActive() {
    FIELDS.forEach(k => document.querySelector(`[data-field=${k}]`).classList.toggle("on", k === active));
    $("next").textContent = isLast() ? T.save : T.next;
  }
  function check(k) {
    clearErr(k);
    const raw = draft[k], [lo, hi] = S.possible[k];
    if (raw ? +raw < lo || +raw > hi : k !== "pulse") { setErr(k, raw ? T.errCheck : T.errMissing); return false; }
    return true;
  }
  let lastNext = 0;
  function next() {
    if (Date.now() - lastNext < 350) return;   // a double tap moves one box, not two
    if (!check(active)) { $(active).focus(); return; }
    lastNext = Date.now(); $(FIELDS[FIELDS.indexOf(active) + 1]).focus();
  }
  function submit() {
    if (Date.now() - lastNext < 350) return;
    tried = true; showActive();
    const r = {}, bad = FIELDS.filter(k => !check(k));
    FIELDS.forEach(k => { if (draft[k]) r[k] = +draft[k]; });
    if (bad.length) { $(bad[0]).focus(); return; }
    if (r.top <= r.bottom) { $("formErr").innerHTML = `<p class="err">${t("errOrder")}</p>`; $("top").setAttribute("aria-invalid", "true"); $("bottom").setAttribute("aria-invalid", "true"); $("top").focus(); return; }
    const odd = Object.keys(r).filter(k => r[k] < S.usual[k][0] || r[k] > S.usual[k][1]);
    if (!odd.length) return save(r);
    const m = T.messages[rangeOf(r).id];
    ask({ title: T.rightTitle, body: `<p class="big-num">${num(r)}</p>${odd.includes("pulse") ? `<p><b>${t("pulseIs", { n: r.pulse })}</b></p>` : ""}<p>${t("rightBody")}</p>${emergency(m)}`,
      yes: T.rightYes, no: T.rightNo }, () => save(r), () => { const f = $(odd[0]); if (f) f.focus(); });
  }
  /* a quick second tap must not press a button that just appeared under the finger */
  function settle(box) { const a = box.querySelector(".acts"); if (a) { a.inert = true; setTimeout(() => { a.inert = false; }, 600); } }
  function save(r) {
    const st = load(), id = "u" + st.next++;
    st.items.push({ id, at: Date.now(), ...r }); st.last = id; store(); justReady = false;
    clearDraft();
    go("saved"); justSaved = true;
  }
  function ask({ title, body, yes, no }, onYes, onNo) {
    const d = $("ask");
    d.innerHTML = `<h2 id="askTitle" tabindex="-1" autofocus>${esc(title)}</h2>${body}<div class="acts"><button class="big" value="yes">${esc(yes)}</button><button class="second" value="no">${esc(no)}</button></div>`;
    let answer = "no";
    d.onclick = e => { const b = e.target.closest("button"); if (b) { answer = b.value; d.close(); } };
    d.onclose = () => (answer === "yes" ? onYes : onNo || (() => {}))();
    d.showModal(); settle(d);
  }
  let toastTimer, justSaved = false, justReady = false;
  function toast(msg) { const s = $("status"); s.textContent = msg; s.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => { s.classList.remove("on"); s.textContent = ""; }, 5000); }

  /* ---------- moving between screens ---------- */
  const go = name => { if (location.hash.slice(1) === name) render(); else location.hash = name; };
  let first = true, before = "";   // before: the screen to return to after choosing a language
  function render(keepPlace) {
    const box = $("ask"); if (box.open) { box.onclose = null; box.close(); }   // browser Back while asking
    keepPlace = keepPlace === true; const y = scrollY;
    const hash = location.hash.slice(1), name = !load().ready ? (!lang || hash === "language" ? "language" : "setup") : hash.replace("setup", "") || "home";
    speak(name === "doctor" ? S.language : lang || S.language);   // the doctor's page is always in English
    const v = (Object.prototype.hasOwnProperty.call(screens, name) && screens[name]()) || null;
    if (!v) { history.replaceState(null, "", location.pathname + location.search); if (name !== "home") return render(); }
    if (name !== "language") before = name === "home" || name === "setup" ? "" : name;
    const main = $("main");
    main.className = "v-" + name; document.body.dataset.screen = name; main.innerHTML = v.html;
    document.title = v.title + " | " + S.clinicName;
    $("storageNote").hidden = storageOk;
    if (v.after) v.after();
    if (name !== "howto") justReady = false;
    if ($("chart")) chart($("chart"));
    if (justSaved && name === "saved") { settle(main); justSaved = false; }
    if (keepPlace) scrollTo(0, y); else if (!first) { scrollTo(0, 0); const h = main.querySelector("h1"); if (h) h.focus({ preventScroll: true }); }
    first = false;
  }

  /* the words around every screen, redone when the language changes */
  function frame() {
    document.querySelector(".demo").textContent = T.demoLabel; $("storageNote").textContent = T.storageOff; $("reset").textContent = T.reset;
    document.querySelector("header").innerHTML = `<a class="clinic" href="#" aria-label="${t("homeLabel", { clinic: S.clinicName })}">${esc(S.clinicName)}</a><span class="tools">${S.languages.length > 1 ? `<a class="langbtn" href="#language" aria-label="${t("changeLanguage")}">${icon("globe")}<span>${t("langName")}</span></a>` : ""}<a class="homebtn" href="#">${icon("home")}${t("home")}</a></span>`;
  }
  document.body.insertAdjacentHTML("afterbegin", `<p class="demo" role="note"></p>
    <header></header><p id="storageNote" class="warnline" hidden></p><main id="main"></main>
    <footer><button class="quiet" id="reset"></button></footer><p id="status" role="status"></p><dialog id="ask" aria-labelledby="askTitle"></dialog>`);
  /* phones too old for pop-up boxes get a plain version of the same thing */
  if (!$("ask").showModal) { const d = $("ask"); d.open = false; d.className = "old"; d.hidden = true; d.showModal = () => { d.open = true; d.hidden = false; const h = d.querySelector("h2"); if (h) h.focus(); }; d.close = () => { d.open = false; d.hidden = true; if (d.onclose) d.onclose(); }; }
  $("reset").onclick = () => {
    // like a brand-new phone, except that a connected form stays connected
    try { Object.keys(localStorage).filter(k => k.startsWith(S.storageKey) && k !== FORM_KEY).forEach(k => localStorage.removeItem(k)); } catch (e) { /* storage is blocked */ }
    card = ""; if (S.languages.length > 1) lang = ""; memory = freshState(); store(); justReady = false; clearDraft();
    const said = T.resetDone; if (location.hash) location.hash = ""; else render();
    scrollTo(0, 0); toast(said);
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    const r = load().items.find(x => x.id === b.dataset.del);
    ask({ title: T.delTitle, body: `<p class="big-num">${num(r)}</p><p>${esc(stamp(when(r)))}</p>`, yes: T.delYes, no: T.delNo }, () => {
      const i = [...document.querySelectorAll(".list [data-del]")].indexOf(b);
      const st = load(); st.items = st.items.filter(x => x.id !== r.id); if (st.last === r.id) st.last = null; store();
      if (location.hash === "#saved") go(""); else { render(true); const all = document.querySelectorAll(".list [data-del]"); (all[Math.min(i, all.length - 1)] || document.querySelector("h1")).focus({ preventScroll: true }); }
      toast(T.deleted);
    }, () => b.focus());
  });
  /* tapping the refill button opens the email, and leaves the help screen behind it */
  document.addEventListener("click", e => { if (e.target.closest("[data-mail]") && location.hash !== "#refill") setTimeout(() => go("refill"), 400); });
  addEventListener("hashchange", () => { const said = connect(); readCard(); markSent(); render(); if (said) toast(said); });
  /* another tab saved something, or the page was left open: show the newest without disturbing typing */
  function refresh() {
    if (document.visibilityState !== "visible" || $("ask").open) return;
    if (document.body.dataset.screen === "home") { const last = readings()[0], el = $("last"); if (el && last) el.textContent = fill(T.lastReading, { bp: bp(last), day: dayName(last.date) }); }
    else render(true);
  }
  addEventListener("storage", refresh); addEventListener("pageshow", e => { if (e.persisted) refresh(); }); document.addEventListener("visibilitychange", refresh);
  let w = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== w && $("chart")) { w = innerWidth; chart($("chart")); } });
  speak(lang || S.language);
  const said = connect(); readCard(); load(); markSent(); render(); if (said) toast(said);
})();
