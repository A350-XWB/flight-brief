{
  let loadDB2 = function() {
    if (!dbP) dbP = fetch("data/airports.json").then((r) => r.json()).then((d) => {
      DB = d;
      for (const k in d.ap) {
        const a = d.ap[k];
        AP[k] = [a[0], a[1], d.tz[a[2]], a[3], a[4]];
        IATA[k] = a[3];
      }
    }).catch(() => {
    });
    return dbP;
  }, offMin2 = function(tz, ms) {
    if (!tz || tz === "UTC") return 0;
    try {
      const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }));
      const p = {};
      for (const x of f.formatToParts(new Date(ms))) p[x.type] = x.value;
      return Math.round((Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(ms / 6e4) * 6e4) / 6e4);
    } catch (e) {
      return 0;
    }
  }, tzOf2 = function(icao) {
    if (AP[icao]) return AP[icao][2];
    if (S && icao === S.ofp.dest && S.ofp.destUtc != null) return "FIX" + S.ofp.destUtc;
    return "UTC";
  }, offOf2 = function(tz, ms) {
    return tz.startsWith("FIX") ? +tz.slice(3) : offMin2(tz, ms);
  }, openCard2 = function(id) {
    const c = $(id);
    if (c.classList.contains("closed")) c.querySelector(".fold").click();
  }, loadScript2 = function(src) {
    return new Promise((ok, no) => {
      const sc = document.createElement("script");
      sc.src = src;
      sc.onload = ok;
      sc.onerror = () => no(new Error(src));
      document.head.appendChild(sc);
    });
  }, getPdfjs2 = function() {
    if (pdfP) return pdfP;
    pdfP = (async () => {
      const pick = () => window.pdfjsLib || window["pdfjs-dist/build/pdf"];
      let lib = pick(), fromCdn = false;
      for (const src of ["lib/pdf.min.js", CDN_PDF + "pdf.min.js"]) {
        if (lib) break;
        const saved = {};
        for (const k of ["define", "module", "exports"]) {
          saved[k] = window[k];
          try {
            window[k] = void 0;
          } catch (e) {
          }
        }
        try {
          await loadScript2(src);
        } catch (e) {
        }
        for (const k in saved) if (saved[k] !== void 0) try {
          window[k] = saved[k];
        } catch (e) {
        }
        lib = pick();
        if (lib && src.startsWith("http")) fromCdn = true;
      }
      if (!lib) {
        let st = "\uD655\uC778 \uBD88\uAC00";
        try {
          st = (await fetch("lib/pdf.min.js", { cache: "no-store" })).status;
        } catch (e) {
        }
        throw new Error("PDF \uC5D4\uC9C4(pdf.js)\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 [" + APP_VER + ", lib/pdf.min.js \uC751\uB2F5: " + st + "]. \uC571 \uD3F4\uB354\uC5D0 lib \uD3F4\uB354\uAC00 \uADF8\uB300\uB85C \uC62C\uB77C\uAC14\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
      }
      let ws = null;
      if (!fromCdn) try {
        const r = await fetch("lib/pdf.worker.min.js");
        if (r.ok) ws = URL.createObjectURL(new Blob([await r.text()], { type: "text/javascript" }));
      } catch (e) {
      }
      lib.GlobalWorkerOptions.workerSrc = ws || CDN_PDF + "pdf.worker.min.js";
      return lib;
    })();
    pdfP.catch(() => {
      pdfP = null;
    });
    return pdfP;
  }, getLeaflet2 = function() {
    if (window.L && L.map) return Promise.resolve(L);
    if (!leafP) leafP = loadScript2("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js").then(() => {
      const l = document.createElement("link");
      l.rel = "stylesheet";
      l.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(l);
      return window.L;
    }).catch(() => {
      leafP = null;
      return null;
    });
    return leafP;
  }, applyTheme2 = function(t) {
    document.documentElement.dataset.fb = t;
    $("#thmT").textContent = t === "day" ? "\uC8FC\uAC04" : "\uC57C\uAC04";
    const m = document.querySelector("meta[name=theme-color]");
    if (m) m.content = t === "day" ? "#eef2f7" : "#0b1220";
    if (map && S) {
      styleWorld2();
      renderMap2();
    }
  }, msg2 = function(t, isErr) {
    const m = $("#loadMsg");
    m.textContent = t;
    m.style.color = isErr ? "var(--red)" : "";
  }, wxHi2 = function(t) {
    return esc(t).replace(/(\s)((?:\+|-|VC)?(?:TS|FZ|SN|GR|FG|SQ|FC|\+RA)\w*)(?=\s|$)/g, "$1<strong>$2</strong>").replace(/(\s)((?:-)?(?:RA|DZ|SH\w+|BR|HZ|BLSN|DU|SA))(?=\s|$)/g, "$1<em>$2</em>").replace(/\b((?:BKN|OVC)00\d|VV00\d)\b/g, "<strong>$1</strong>").replace(/(\s)(0[0-9]00|1[0-4]00)(?=\s|$)/g, "$1<strong>$2</strong>").replace(/\b(\d{3}\d{2}G\d{2}(?:KT|MPS))\b/g, "<em>$1</em>");
  }, renderInfo2 = function() {
    const o = S.ofp, t0 = o.etd.getTime(), t1 = o.eta.getTime();
    const dTz = tzOf2(o.dep), aTz = tzOf2(o.dest), dOff = offOf2(dTz, t0), aOff = offOf2(aTz, t1), kOff = 540;
    const apn = (i) => AP[i] ? esc(AP[i][4]) + (AP[i][3] ? " \xB7 " + esc(AP[i][3]) : "") : "";
    const fuel = o.fuel.map((f) => "<tr><td>" + esc(f.k) + '</td><td class="n">' + fmtN(f.v) + '</td><td class="n">' + esc(f.t.replace(".", ":")) + "</td></tr>").join("");
    const wt = [["ZFW", "MZFW"], ["TOW", "MTOW"], ["LDW", "MLDW"], ["TOF", null], ["TIF", null], ["PLD", null], ["SOW", null], ["AGTOW", null]].filter(([a]) => o.wt[a] != null).map(([a, b]) => "<tr><td>" + a + '</td><td class="n">' + fmtN(o.wt[a]) + '</td><td class="n">' + (b && o.wt[b] ? fmtN(o.wt[b]) : "") + '</td><td class="n" style="color:var(--grn)">' + (b && o.wt[b] ? fmtN(o.wt[b] - o.wt[a]) : "") + "</td></tr>").join("");
    const firName = {};
    for (const p of S.N.places) if (p.sec === "FIR") firName[p.icao] = p.name.split(",")[0];
    for (const w of o.wpts) if (w.firEntry && !firName[w.firEntry]) firName[w.firEntry] = w.firName;
    const firs = (o.eet || []).map((e) => '<tr><td class="mono">' + e.fir + "</td><td>" + esc(firName[e.fir] || "") + '</td><td class="n">' + hmStr(e.min) + '</td><td class="n">' + hhmm(t0 + e.min * 6e4) + 'Z</td><td class="n">' + hhmm(t0 + e.min * 6e4, kOff) + "</td></tr>").join("");
    const wx = (g) => o.wx.filter((w) => g.includes(w.grp)).map((w) => '<div class="wx">' + wxHi2(w.text) + "</div>").join("") || '<div class="muted">\uC5C6\uC74C</div>';
    const pax = o.pax ? (o.pax.F[0] ? "F " + o.pax.F[0] + "/" + o.pax.F[1] + " \xB7 " : "") + "C " + o.pax.C[0] + "/" + o.pax.C[1] + " \xB7 Y " + o.pax.Y[0] + "/" + o.pax.Y[1] + " (\uCD1D " + (o.pax.F[0] + o.pax.C[0] + o.pax.Y[0]) + ")" : "\u2013";
    const kv = [
      ["\uD56D\uACF5\uAE30", (o.acType || o.type) + " \xB7 " + o.reg],
      ["\uC5D4\uC9C4", o.engine],
      ["SELCAL", o.selcal],
      ["\uD68C\uC0AC \uACBD\uB85C", o.route],
      ["CFP PLAN", o.plan],
      ["\uAC70\uB9AC GND/AIR", fmtN(o.gnd) + " / " + fmtN(o.nam) + " NM"],
      ["\uD3C9\uADE0 \uBC14\uB78C\xB7\uAE30\uC628", (o.avgWind || "") + " / " + (o.avgTemp || "")],
      ["TOC / TOD", (o.toc != null ? hmStr(o.toc) : "\u2013") + " / " + (o.tod != null ? hmStr(o.tod) : "\u2013")],
      ["\uAD50\uCCB4\uACF5\uD56D", o.alts.map((a) => a.icao).join(" ") || (o.fplAlts || []).join(" ")],
      ["REFILE", o.rif || "\u2013"],
      ["\uC2B9\uAC1D", pax],
      ["\uD654\uBB3C", o.cargoWt ? o.cargoWt + " LBS" : "\u2013"],
      ["\uB514\uC2A4\uD328\uCC98", o.dispatcher || "\u2013"]
    ];
    $("#info").innerHTML = `
  <div class="hero">
    <div class="leg">
      <div class="ap"><div class="lbl">\uCD9C\uBC1C</div><div class="ic">${esc(o.dep)}</div><div class="nm">${apn(o.dep)}</div>
        <div class="tm">${hhmm(t0)}Z<small>\uD604\uC9C0 ${hhmm(t0, dOff)} (${utcLbl(dOff)}) \xB7 \uD55C\uAD6D ${hhmm(t0, kOff)}${dayMark(t0, kOff, t0, dOff)}</small></div></div>
      <div class="mid"><span>${esc(S.fl)} \xB7 ${dmy(t0)}</span><div class="ln"></div><div class="dur">${hmStr(o.tripMin)}</div><span>TRIP</span></div>
      <div class="ap" style="text-align:right"><div class="lbl">\uB3C4\uCC29</div><div class="ic">${esc(o.dest)}</div><div class="nm">${apn(o.dest)}</div>
        <div class="tm">${hhmm(t1)}Z${dayMark(t1, 0, t0, 0)}<small>\uD604\uC9C0 ${hhmm(t1, aOff)}${dayMark(t1, aOff, t0, dOff)} (${utcLbl(aOff)})</small></div></div>
    </div>
    <div class="kv">${kv.map(([k, v]) => "<div><span>" + k + "</span><b>" + esc(v) + "</b></div>").join("")}</div>
  </div>
  <div class="grid2">
    <div class="sub"><h3>\uC5F0\uB8CC (${esc(o.unit || "LBS")})</h3><table><tr><th>\uD56D\uBAA9</th><th class="n">\uC5F0\uB8CC</th><th class="n">\uC2DC\uAC04</th></tr>${fuel}</table></div>
    <div class="sub"><h3>\uC911\uB7C9 (${esc(o.unit || "LBS")})</h3><table><tr><th>\uD56D\uBAA9</th><th class="n">\uACC4\uD68D</th><th class="n">\uD55C\uACC4</th><th class="n">\uC5EC\uC720</th></tr>${wt}</table>
      <h3 style="margin-top:14px">\uC21C\uD56D \uACE0\uB3C4</h3><div class="lv">${(o.levels || []).map((l) => "<span>" + esc(l) + "</span>").join("") || "\u2013"}</div></div>
    <div class="sub"><h3>MEL / CDL</h3>${o.melcdl && o.melcdl.length ? '<ul style="margin:0;padding-left:18px">' + o.melcdl.map((m) => '<li class="mono" style="font-size:13px">' + esc(m) + "</li>").join("") + "</ul>" : '<div class="muted">\uC5C6\uC74C</div>'}
      <h3 style="margin-top:14px">\uB09C\uAE30\uB958 \uC608\uBCF4 \uAD6C\uAC04</h3>${o.turb && o.turb.length ? '<div class="lv">' + o.turb.map((t) => "<span>" + esc(t[0]) + " \u2192 " + esc(t[1]) + "</span>").join("") + '</div><div class="muted" style="font-size:12px;margin-top:4px">' + esc(o.turbLvl) + "</div>" : '<div class="muted">\uC5C6\uC74C</div>'}
      ${o.release ? '<details style="margin-top:10px"><summary>\uB514\uC2A4\uD328\uCE58 \uB9B4\uB9AC\uC988 \uC804\uBB38</summary><pre>' + esc(o.release) + "</pre></details>" : ""}</div>
    <div class="sub"><h3>FIR \uD1B5\uACFC (EET \uAE30\uC900)</h3><div class="scroll"><table><tr><th>FIR</th><th>\uC774\uB984</th><th class="n">EET</th><th class="n">UTC</th><th class="n">KST</th></tr>${firs}</table></div></div>
  </div>
  <div class="grid2">
    <div class="sub"><h3>\uCD9C\uBC1C \uAE30\uC0C1</h3>${wx(["DEPARTURE"])}<h3 style="margin-top:12px">\uB3C4\uCC29 \uAE30\uC0C1</h3>${wx(["ARRIVAL", "DESTINATION"])}</div>
    <div class="sub"><h3>\uAD50\uCCB4\uACF5\uD56D \uAE30\uC0C1</h3>${wx(["ALTERNATE"])}<details style="margin-top:8px"><summary>\uD56D\uB85C \uACF5\uD56D \uAE30\uC0C1 (${o.wx.filter((w) => w.grp === "ENROUTE").length})</summary>${wx(["ENROUTE"])}</details></div>
  </div>
  <div class="sub" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">\uACBD\uB85C</h3><button class="btn copy" data-copy="route">\uBCF5\uC0AC</button></div><pre style="margin-top:6px">${esc(o.routeStr || "")}</pre>
  ${o.fpl ? "<details><summary>ATS FPL</summary><pre>" + esc(o.fpl) + "</pre></details>" : ""}</div>`;
    $("#info").querySelector("[data-copy=route]").onclick = (e) => copyText2(o.routeStr || "", e.target);
  }, copyText2 = function(t, btn) {
    const done = (ok) => {
      if (btn) {
        const o = btn.textContent;
        btn.textContent = ok ? "\uBCF5\uC0AC\uB428" : "\uBCF5\uC0AC \uC548 \uB428 \u2014 \uAE38\uAC8C \uB20C\uB7EC \uC120\uD0DD";
        setTimeout(() => btn.textContent = o, 1600);
      }
    };
    try {
      navigator.clipboard.writeText(t).then(() => done(true), () => done(false));
    } catch (e) {
      done(false);
    }
  }, vText2 = function(n) {
    const a = n.from ? dmy(n.from.getTime()) + " " + hhmm(n.from.getTime()) : "";
    const b = n.to ? dmy(n.to.getTime()) + " " + hhmm(n.to.getTime()) + (n.est ? " EST" : "") : n.toTxt;
    return a + " \u2013 " + b + (n.to ? "Z" : "");
  }, ntCard2 = function(n) {
    const t0 = S.ofp.etd.getTime();
    const eto = n.etoMin != null && n.dist != null && n.dist < 400 ? '<span class="v">\uCD5C\uADFC\uC811 ' + hhmm(t0 + n.etoMin * 6e4) + "Z \xB7 " + (n.etoFL ? "FL" + n.etoFL : n.etoPhase) + "</span>" : "";
    const fg = n.F ? '<span class="v">\uACE0\uB3C4 ' + esc(n.F) + " ~ " + esc(n.G) + "</span>" : "";
    return `<div class="nt${n.level === 1 && n.status === "outside" ? " dim" : ""}" id="nt-${esc(n.key.replace(/[^A-Z0-9]/gi, ""))}">
    <div class="h"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span><span class="id">${esc(n.loc)} ${esc(n.id)}</span><span class="cat">${esc(n.cat)}</span>
    <span class="tag ${ST[n.status][1]}">${ST[n.status][0]}</span>${n.tags.map((t) => '<span class="tag">' + esc(t) + "</span>").join("")}
    ${n.shapes.length || n.segs.length ? '<button class="lnk" data-map="' + esc(n.key) + '">\uC9C0\uB3C4</button>' : ""}</div>
    <div class="row" style="gap:12px;margin-top:3px"><span class="v">${esc(vText2(n))}</span>${n.D ? '<span class="v">D) ' + esc(n.D.replace(/\n/g, " ")) + "</span>" : ""}${fg}${eto}</div>
    ${n.why.length ? '<div class="why">' + esc(n.why.join(" \xB7 ")) + "</div>" : ""}
    ${n.also ? '<div class="why" style="color:var(--mut)">\uAC19\uC740 NOTAM: ' + esc(n.also.join(", ")) + " FIR\uC5D0\uB3C4 \uAC8C\uC7AC</div>" : ""}
    <div class="ko">${esc(n.sum)}</div>
    <details${n.level === 3 ? " open" : ""}><summary>\uC6D0\uBB38</summary><pre>${esc(n.body)}</pre></details></div>`;
  }, renderNotam2 = function() {
    const L2 = S.N.list.filter((n) => !n.dup);
    const cnt = (l) => L2.filter((n) => n.level === l).length;
    const key = L2.filter((n) => n.level === 3 || n.level === 2 && n.status !== "outside" && n.sec !== "ERA" && n.sec !== "REFILE" && (n.sec !== "FIR" || n.shapes.length || n.segs.length)).sort((a, b) => b.level - a.level || order2(a) - order2(b));
    const secs = ["ALL", ...new Set(L2.map((n) => n.sec))];
    const el = $("#notam");
    el.innerHTML = `<div class="sumrow">
    <div class="box"><span class="lbl">\uC911\uC694</span><b style="color:#ff7d8a">${cnt(3)}</b></div><div class="box"><span class="lbl">\uC8FC\uC758</span><b style="color:var(--amb)">${cnt(2)}</b></div>
    <div class="box"><span class="lbl">\uCC38\uACE0</span><b>${cnt(1)}</b></div><div class="box"><span class="lbl">\uBE44\uD589 \uC911 \uC720\uD6A8</span><b style="color:var(--grn)">${L2.filter((n) => n.status === "active").length}</b></div>
    <div class="box"><span class="lbl">D) \uC2DC\uAC04 \uD655\uC778</span><b>${L2.filter((n) => n.status === "check").length}</b></div></div>
    <div class="lbl" style="margin-bottom:6px">\uD575\uC2EC \uCCB4\uD06C ${key.length}\uAC74 \u2014 \uB204\uB974\uBA74 \uD574\uB2F9 NOTAM\uC73C\uB85C \uC774\uB3D9</div>
    <div class="keylist">${key.map((n) => `<div class="key" data-go="${esc(n.key.replace(/[^A-Z0-9]/gi, ""))}"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span><span class="mono" style="font-weight:700">${esc(SEC[n.sec] || n.sec)} ${esc(n.loc)}</span><span>${esc(n.sum)}${n.why.length ? ' <span class="why">' + esc(n.why.join(" \xB7 ")) + "</span>" : ""}</span><span class="w">${esc(n.id)}</span></div>`).join("") || '<div class="muted">\uC5C6\uC74C</div>'}</div>
    <div class="filters">${[3, 2, 1].map((l) => `<button class="fchip${NF.lv.includes(l) ? " on" : ""}" data-lv="${l}">${LVL[l][0]}</button>`).join("")}
      <button class="fchip${NF.hideOut ? " on" : ""}" data-out="1">\uC2DC\uAC04 \uC678 \uC228\uAE30\uAE30</button>
      <select id="nfSec" aria-label="\uAD6C\uBD84">${secs.map((s) => `<option value="${s}"${NF.sec === s ? " selected" : ""}>${s === "ALL" ? "\uC804\uCCB4 \uAD6C\uBD84" : SEC[s] || s}</option>`).join("")}</select>
      <input type="search" id="nfQ" placeholder="\uAC80\uC0C9 (\uC608: RWY, ILS, W69)" value="${esc(NF.q)}" style="flex:1 1 180px"></div>
    <div id="nlist"></div>`;
    el.querySelectorAll("[data-lv]").forEach((b) => b.onclick = () => {
      const l = +b.dataset.lv;
      NF.lv = NF.lv.includes(l) ? NF.lv.filter((x) => x !== l) : [...NF.lv, l];
      LS.set("fb_nf_lv", NF.lv);
      b.classList.toggle("on");
      renderNList2();
    });
    el.querySelector("[data-out]").onclick = (e) => {
      NF.hideOut = !NF.hideOut;
      LS.set("fb_nf_out", NF.hideOut);
      e.target.classList.toggle("on");
      renderNList2();
    };
    $("#nfSec").onchange = (e) => {
      NF.sec = e.target.value;
      renderNList2();
    };
    $("#nfQ").oninput = (e) => {
      NF.q = e.target.value;
      renderNList2();
    };
    el.querySelectorAll("[data-go]").forEach((k) => k.onclick = () => {
      NF.lv = [3, 2, 1];
      NF.hideOut = false;
      NF.sec = "ALL";
      NF.q = "";
      renderNotam2();
      const t = document.getElementById("nt-" + k.dataset.go);
      if (t) {
        const g = t.closest("details.grp");
        if (g) g.open = true;
        t.scrollIntoView({ block: "center" });
        t.style.outline = "2px solid var(--teal)";
        setTimeout(() => t.style.outline = "", 1800);
      }
    });
    renderNList2();
  }, order2 = function(n) {
    return ["DEP", "DEST", "ALTN", "REFILE", "ERA", "FIR"].indexOf(n.sec) * 1e3 + (n.sec === "FIR" && S.ofp.eet ? S.ofp.eet.findIndex((e) => e.fir === n.place) + 1 || 99 : 0);
  }, renderNList2 = function() {
    const q = NF.q.trim().toUpperCase();
    const L2 = S.N.list.filter((n) => !n.dup && NF.lv.includes(n.level) && !(NF.hideOut && n.status === "outside") && (NF.sec === "ALL" || n.sec === NF.sec) && (!q || (n.body + " " + n.key + " " + n.cat).toUpperCase().includes(q)));
    const groups = [];
    for (const p of S.N.places) {
      const items = L2.filter((n) => n.sec === p.sec && n.place === p.icao).sort((a, b) => b.level - a.level);
      if (!items.length && (q || NF.sec !== "ALL" || p.seeRef)) continue;
      groups.push({ p, items });
    }
    $("#nlist").innerHTML = groups.map(({ p, items }) => {
      const hi = items.filter((n) => n.level === 3).length, md = items.filter((n) => n.level === 2).length;
      const fw = p.sec === "FIR" && S.A.fw[p.icao] ? " \xB7 \uD1B5\uACFC " + S.A.fw[p.icao].map((w) => hhmm(S.ofp.etd.getTime() + w[0] * 6e4) + "\u2013" + hhmm(S.ofp.etd.getTime() + w[1] * 6e4)).join(", ") + "Z" : p.sec === "FIR" ? " \xB7 \uACBD\uB85C \uBBF8\uD1B5\uACFC" : "";
      return `<details class="grp"${hi || md && p.sec !== "FIR" && p.sec !== "ERA" ? " open" : ""}><summary><span class="tag">${esc(SEC[p.sec] || p.sec)}</span><span class="ic">${esc(p.icao)}</span><span class="muted" style="font-size:13px">${esc(p.name)}${esc(fw)}</span>
      <span style="margin-left:auto;display:flex;gap:6px">${hi ? '<span class="tag l3">' + hi + "</span>" : ""}${md ? '<span class="tag l2">' + md + "</span>" : ""}<span class="tag">${items.length}</span></span></summary>
      ${p.info.length ? '<div class="ginfo">' + esc(p.info.slice(0, 4).join("  \xB7  ")) + "</div>" : ""}${p.seeRef ? '<div class="ginfo">' + esc(p.seeRef) + "</div>" : ""}
      ${items.map(ntCard2).join("") || '<div class="nt muted">\uD574\uB2F9 NOTAM \uC5C6\uC74C</div>'}</details>`;
    }).join("") || '<div class="muted">\uC870\uAC74\uC5D0 \uB9DE\uB294 NOTAM\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.</div>';
    $("#nlist").querySelectorAll("[data-map]").forEach((b) => b.onclick = () => showOnMap2(b.dataset.map));
  }, styleWorld2 = function() {
    const c = MP();
    for (const [kind, l] of WL) l.setStyle(kind === "land" ? { color: c.landLn, fillColor: c.land } : kind === "bord" ? { color: c.bord } : { color: c.grat });
  }, ensureMap2 = function() {
    if (map) return;
    map = L.map("map", { preferCanvas: true, worldCopyJump: false, zoomSnap: 0.5, attributionControl: false }).setView([40, 60], 3);
    map.on("zoomend", () => zoomLabels2());
    map.createPane("labels");
    map.getPane("labels").style.zIndex = 650;
    map.getPane("labels").style.pointerEvents = "none";
    worldP = fetch("data/world.json").then((r) => r.json()).then((w) => {
      const shifts = [0];
      if (S && S.A.route.pts.some((p) => p.lonU > 180)) shifts.push(360);
      if (S && S.A.route.pts.some((p) => p.lonU < -180)) shifts.push(-360);
      for (const sh of shifts) {
        WL.push(["land", L.geoJSON({ type: "MultiPolygon", coordinates: w.land }, { coordsToLatLng: (c) => L.latLng(c[1], c[0] + sh), style: { color: MP().landLn, weight: 0.7, fillColor: MP().land, fillOpacity: 1 }, interactive: false }).addTo(map).bringToBack()]);
        WL.push(["bord", L.geoJSON({ type: "MultiLineString", coordinates: w.borders }, { coordsToLatLng: (c) => L.latLng(c[1], c[0] + sh), style: { color: MP().bord, weight: 0.6, dashArray: "3 3" }, interactive: false }).addTo(map)]);
      }
      const g = [];
      for (let la = -80; la <= 80; la += 10) g.push([[la, -540], [la, 540]]);
      for (let lo = -540; lo <= 540; lo += 10) g.push([[-85, lo], [85, lo]]);
      WL.push(["grat", L.polyline(g, { color: MP().grat, weight: 0.5, interactive: false }).addTo(map).bringToBack()]);
    }).catch(() => {
    });
  }, renderMap2 = function() {
    ensureMap2();
    for (const k in LY) map.removeLayer(LY[k]);
    LY = { route: L.layerGroup(), wl: L.layerGroup(), fir: L.layerGroup(), area: L.layerGroup(), seg: L.layerGroup(), turb: L.layerGroup(), ap: L.layerGroup() };
    const o = S.ofp, R = S.A.route, t0 = o.etd.getTime();
    refLon = R.pts.reduce((s, p) => s + p.lonU, 0) / R.pts.length;
    const ll = R.pts.map((p) => [p.lat, p.lonU]);
    const dest = AP[o.dest];
    if (dest && ll.length && R.pts[R.pts.length - 1].id !== o.dest) ll.push([dest[0], U(dest[1])]);
    const mp = MP();
    L.polyline(ll, { color: mp.case, weight: 6, opacity: 0.7 }).addTo(LY.route);
    L.polyline(ll, { color: mp.route, weight: 2.5 }).addTo(LY.route);
    R.pts.forEach((p, i) => {
      if (i === 0 && p.id === o.dep) return;
      const sp = p.id === "TOC" || p.id === "TOD";
      const m = L.circleMarker([p.lat, p.lonU], { radius: sp ? 5 : 3, color: sp ? "#ffb547" : mp.wLn, weight: 1, fillColor: sp ? "#ffb547" : mp.wFill, fillOpacity: 1 }).addTo(LY.route);
      m.bindPopup(`<b class="mono">${esc(p.id)}</b> ${p.name && p.name !== p.id ? esc(p.name) : ""}<br><span class="mono">${p.lat.toFixed(3)}, ${p.lon.toFixed(3)}</span><br>FL ${esc(p.fl)} \xB7 ETO ${p.el != null ? hhmm(t0 + p.el * 6e4) + "Z (+" + hmStr(p.el) + ")" : "\u2013"}${p.rf ? "<br>\uC794\uC5EC\uC5F0\uB8CC " + fmtN(p.rf * (o.unitMul || 1)) + " " + esc(o.unit || "") : ""}${p.wind ? " \xB7 \uBC14\uB78C " + esc(p.wind) : ""}`);
      if (sp || p.id === "FIR" || /^\d/.test(p.id)) return;
      L.marker([p.lat, p.lonU], { pane: "labels", interactive: false, icon: L.divIcon({ className: "wlbl", html: esc(p.id), iconSize: null, iconAnchor: [-5, 6] }) }).addTo(LY.wl);
    });
    for (const p of R.pts.filter((p3) => p3.firEntry)) {
      L.circleMarker([p.lat, p.lonU], { radius: 5, color: "#ffd27a", weight: 1.5, fillOpacity: 0 }).addTo(LY.fir);
      L.marker([p.lat, p.lonU], { pane: "labels", interactive: false, icon: L.divIcon({ className: "firlbl", html: esc(p.firEntry) + " " + esc(p.firName || ""), iconSize: null, iconAnchor: [-6, -8] }) }).addTo(LY.fir);
    }
    const aps = [[o.dep, "#4fd1a1"], [o.dest, "#4fd1a1"], ...o.alts.map((a) => [a.icao, "#ffb547"]), ...(o.rif || "").match(/\b[A-Z]{4}$/) ? [[(o.rif.match(/\b([A-Z]{4})$/) || [])[1], "#b07cff"]] : []];
    for (const [ic, c] of aps) {
      const a = AP[ic];
      if (!a) continue;
      L.circleMarker([a[0], U(a[1])], { radius: 6, color: c, weight: 2, fillColor: mp.ap, fillOpacity: 1 }).bindPopup("<b>" + esc(ic) + "</b> " + esc(a[4])).addTo(LY.ap);
      L.marker([a[0], U(a[1])], { pane: "labels", interactive: false, icon: L.divIcon({ className: "aplbl", html: esc(ic), iconSize: null, iconAnchor: [-8, 18] }) }).addTo(LY.ap);
    }
    const idx = (id) => R.pts.findIndex((p) => p.id === id);
    for (const [a, b2] of o.turb || []) {
      const i = idx(a), j = idx(b2);
      if (i < 0 || j < 0) continue;
      L.polyline(R.pts.slice(Math.min(i, j), Math.max(i, j) + 1).map((p) => [p.lat, p.lonU]), { color: "#ffb547", weight: 9, opacity: 0.35, lineCap: "butt" }).bindPopup("\uB09C\uAE30\uB958 \uC608\uBCF4 " + esc(a) + " \u2192 " + esc(b2) + "<br>" + esc(o.turbLvl)).addTo(LY.turb);
    }
    S.layers = {};
    const list = S.N.list.filter((n) => !n.dup);
    for (const n of list) {
      const lays = [];
      const c = KIND[n.akind || "O"][1];
      const vis = (!MF.near || n.dist != null && n.dist <= 150) && (MF.out || n.status !== "outside");
      const op = n.status === "outside" ? 0.08 : n.level === 3 ? 0.35 : 0.2;
      const pop = () => `<span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span> <b class="mono">${esc(n.loc)} ${esc(n.id)}</b><br><span style="color:${c}">${KIND[n.akind || "O"][0]}</span> \xB7 ${ST[n.status][0]}<br><span class="mono" style="font-size:12px">${esc(vText2(n))}${n.F ? "<br>\uACE0\uB3C4 " + esc(n.F) + " ~ " + esc(n.G) : ""}${n.dist != null ? "<br>\uACBD\uB85C\uC5D0\uC11C " + Math.round(n.dist) + "NM \xB7 \uCD5C\uADFC\uC811 " + (n.etoMin != null ? hhmm(t0 + n.etoMin * 6e4) + "Z" : "") : ""}</span><pre>${esc((n.E || n.body).slice(0, 900))}</pre>`;
      for (const s of n.shapes) {
        let l;
        if (s.kind === "poly") l = L.polygon(s.pts.map((p) => [p[0], U(p[1])]), { color: c, weight: 1.5, fillColor: c, fillOpacity: op, opacity: n.status === "outside" ? 0.4 : 0.9, dashArray: n.status === "outside" ? "4 4" : null });
        else if (s.kind === "circle") l = L.circle([s.c[0], U(s.c[1])], { radius: s.r * 1852, color: c, weight: 1.5, fillColor: c, fillOpacity: op, opacity: n.status === "outside" ? 0.4 : 0.9, dashArray: n.status === "outside" ? "4 4" : null });
        else {
          if (!MF.pts) continue;
          l = L.circleMarker([s.c[0], U(s.c[1])], { radius: 3, color: c, weight: 1, fillOpacity: 0.8 });
        }
        l.bindPopup(pop, { maxWidth: 360 });
        lays.push(l);
        if (vis) l.addTo(LY.area);
      }
      for (const sg of n.segs) {
        const i = idx(sg[1]), j = idx(sg[2]);
        if (i < 0 || j < 0) continue;
        const l = L.polyline(R.pts.slice(Math.min(i, j), Math.max(i, j) + 1).map((p) => [p.lat, p.lonU]), { color: n.level === 3 ? "#ff4d5e" : "#ff9f43", weight: 6, opacity: 0.85 });
        l.bindPopup(pop, { maxWidth: 360 });
        lays.push(l);
        if (MF.out || n.status !== "outside") l.addTo(LY.seg);
      }
      if (lays.length) S.layers[n.key] = lays;
    }
    for (const k in LY) if (k !== "wl" && (k !== "turb" || MF.turb) && (k !== "fir" || MF.fir)) LY[k].addTo(map);
    zoomLabels2();
    LY.route.bringToFront && LY.route.eachLayer((l) => l.bringToFront && l.bringToFront());
    const b = L.latLngBounds(ll);
    if (b.isValid()) map.fitBounds(b, { padding: [20, 20] });
    setTimeout(() => map.invalidateSize(), 80);
    const chips = [["lbl", "\uD3EC\uC778\uD2B8 \uC774\uB984 (\uD655\uB300 \uC2DC)"], ["fir", "FIR \uC9C4\uC785\uC810"], ["turb", "\uB09C\uAE30\uB958 \uAD6C\uAC04"], ["near", "\uACBD\uB85C 150NM \uC774\uB0B4\uB9CC"], ["out", "\uC2DC\uAC04 \uC678 \uAD6C\uC5ED \uD3EC\uD568"], ["pts", "\uC88C\uD45C \uC810 \uD45C\uC2DC"]];
    $("#mapbar").innerHTML = chips.map(([k, t]) => `<button class="fchip${MF[k] ? " on" : ""}" data-mf="${k}">${t}</button>`).join("") + '<button class="btn copy" id="fitR">\uACBD\uB85C \uC804\uCCB4 \uBCF4\uAE30</button>';
    $("#mapbar").querySelectorAll("[data-mf]").forEach((b2) => b2.onclick = () => {
      const k = b2.dataset.mf;
      MF[k] = !MF[k];
      LS.set("fb_mf_" + k, MF[k]);
      renderMap2();
    });
    $("#fitR").onclick = () => map.fitBounds(L.latLngBounds(ll), { padding: [20, 20] });
    $("#legend").innerHTML = Object.values(KIND).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join("") + '<span><i style="background:' + MP().route + '"></i>\uACC4\uD68D \uACBD\uB85C</span><span><i style="background:#ffb547;opacity:.6"></i>\uB09C\uAE30\uB958 \uC608\uBCF4</span><span><i style="background:#ff4d5e"></i>\uD3D0\uC1C4\xB7\uC81C\uD55C \uD56D\uB85C \uAD6C\uAC04</span><span class="muted">\uC810\uC120 = \uBE44\uD589 \uC2DC\uAC04 \uC678</span>';
    const ar = list.filter((n) => S.layers[n.key] && (n.dist != null || n.segs.length)).sort((a, b2) => {
      var _a, _b;
      return ((_a = a.dist) != null ? _a : 0) - ((_b = b2.dist) != null ? _b : 0);
    });
    $("#arealist").innerHTML = `<details open><summary>\uC9C0\uB3C4\uC5D0 \uD45C\uC2DC\uB418\uB294 NOTAM ${ar.length}\uAC74 (\uACBD\uB85C\uC5D0\uC11C \uAC00\uAE4C\uC6B4 \uC21C)</summary><div class="scroll"><table class="alist"><tr><th>NOTAM</th><th>\uC885\uB958</th><th class="n">\uAC70\uB9AC</th><th class="n">\uCD5C\uADFC\uC811</th><th>\uACE0\uB3C4</th><th>\uC0C1\uD0DC</th></tr>
    ${ar.map((n) => `<tr data-k="${esc(n.key)}"><td class="mono"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span> ${esc(n.loc)} ${esc(n.id)}</td><td style="color:${KIND[n.akind || "O"][1]}">${n.segs.length && !n.shapes.length ? "\uD56D\uB85C \uAD6C\uAC04" : KIND[n.akind || "O"][0]}</td><td class="n">${n.dist != null ? Math.round(n.dist) + "NM" : "\uACBD\uB85C\uC0C1"}</td><td class="n">${n.etoMin != null ? hhmm(t0 + n.etoMin * 6e4) + "Z" : "\u2013"}</td><td class="mono" style="font-size:12px">${n.F ? esc(n.F + "~" + n.G) : "\u2013"}${n.levelHit === false ? ' <span class="muted">(\uBC94\uC704 \uBC16)</span>' : ""}</td><td><span class="tag ${ST[n.status][1]}">${ST[n.status][0]}</span></td></tr>`).join("")}</table></div></details>
    <details><summary>\uC6E8\uC774\uD3EC\uC778\uD2B8 \uD45C (${o.wpts.length})</summary><div class="scroll"><table><tr><th>\uD3EC\uC778\uD2B8</th><th class="n">\uC704\uB3C4</th><th class="n">\uACBD\uB3C4</th><th class="n">FL</th><th class="n">\uACBD\uACFC</th><th class="n">ETO</th><th class="n">\uC794\uC5EC\uC5F0\uB8CC</th><th>FIR</th></tr>
    ${o.wpts.map((p) => `<tr><td class="mono">${esc(p.id)}</td><td class="n">${p.lat.toFixed(3)}</td><td class="n">${p.lon.toFixed(3)}</td><td class="n">${esc(p.fl)}</td><td class="n">${p.el != null ? hmStr(p.el) : ""}</td><td class="n">${p.el != null ? hhmm(t0 + p.el * 6e4) + "Z" : ""}</td><td class="n">${p.rf ? fmtN(p.rf * (o.unitMul || 1)) : ""}</td><td class="mono">${esc(p.firEntry || "")}</td></tr>`).join("")}</table></div></details>`;
    $("#arealist").querySelectorAll("[data-k]").forEach((r) => r.onclick = () => showOnMap2(r.dataset.k));
  }, zoomLabels2 = function() {
    if (!map || !LY.wl) return;
    const on = MF.lbl && map.getZoom() >= 5;
    if (on && !map.hasLayer(LY.wl)) LY.wl.addTo(map);
    else if (!on && map.hasLayer(LY.wl)) map.removeLayer(LY.wl);
  }, showOnMap2 = function(key) {
    const lays = S.layers[key];
    if (!lays) return;
    const n = S.N.list.find((x) => x.key === key);
    openCard2("#s4");
    if (n && n.status === "outside" && !MF.out) {
      MF.out = true;
      renderMap2();
      return showOnMap2(key);
    }
    if (n && MF.near && n.dist > 150) {
      MF.near = false;
      renderMap2();
      return showOnMap2(key);
    }
    $("#s4").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      map.invalidateSize();
      const b = L.latLngBounds([]);
      lays.forEach((l2) => b.extend(l2.getBounds ? l2.getBounds() : l2.getLatLng()));
      if (b.isValid()) map.fitBounds(b.pad(1.2), { maxZoom: 8 });
      const l = lays.find((x) => map.hasLayer(x)) || lays[0];
      if (!map.hasLayer(l)) l.addTo(map);
      l.openPopup(l.getBounds ? l.getBounds().getCenter() : void 0);
    }, 350);
  }, crewFromOfp2 = function() {
    const o = S.ofp;
    CR.t0 = o.etdZ || "";
    CR.dur = o.tripMin != null ? hmStr(o.tripMin) : "";
    adj = [];
  }, crewPlan2 = function() {
    const f = FMT[CR.fmt];
    const m = /^(\d{1,2}):?(\d{2})$/.exec(CR.t0.trim()), d = /^(\d{1,2})[:.]?(\d{2})$/.exec(CR.dur.trim());
    if (!m || !d) return null;
    const T = +d[1] * 60 + +d[2];
    if (T < 30) return null;
    const base = S ? Date.UTC(S.ofp.etd.getUTCFullYear(), S.ofp.etd.getUTCMonth(), S.ofp.etd.getUTCDate()) : Date.UTC((/* @__PURE__ */ new Date()).getFullYear(), (/* @__PURE__ */ new Date()).getMonth(), (/* @__PURE__ */ new Date()).getDate());
    const t0 = base + (+m[1] * 60 + +m[2]) * 6e4;
    if (!f.mid) return { T, t0, segs: [{ s: 0, e: T, L: "A", R: "C", rest: [] }], f };
    const mid = CR.swap ? f.mid.slice().reverse() : f.mid;
    const seq = [f.ends];
    for (let r = 0; r < CR.rounds; r++) {
      seq.push(...mid);
      seq.push(f.ends);
    }
    const N = CR.rounds * (mid.length + 1), Lb = T / N;
    const bnd = [];
    for (let i = 0; i < seq.length - 1; i++) {
      const ideal = Lb / 2 + i * Lb, abs = t0 / 6e4 + ideal;
      let b = Math.ceil(abs / 5 - 1e-9) * 5 - t0 / 6e4 + (adj[i] || 0) * 5;
      bnd.push(b);
    }
    for (let i = 0; i < bnd.length; i++) bnd[i] = Math.min(Math.max(bnd[i], (i ? bnd[i - 1] : 0) + 5), T - 5 * (bnd.length - i));
    const pts = [0, ...bnd, T];
    const segs = seq.map((p, i) => ({ s: pts[i], e: pts[i + 1], L: p[0], R: p[1], rest: f.crew.filter((c) => !p.includes(c)) }));
    return { T, t0, segs, f };
  }, renderCrew2 = function() {
    const el = $("#crew"), f = FMT[CR.fmt];
    const o = S && S.ofp;
    const bOpts = [["dep", "\uC774\uB959 \uACF5\uD56D \uD604\uC9C0" + (o ? " (" + o.dep + ")" : "")], ["dest", "\uB3C4\uCC29 \uACF5\uD56D \uD604\uC9C0" + (o ? " (" + o.dest + ")" : "")], ["utc", "UTC (Z)"], ["kst", "\uD55C\uAD6D \uC2DC\uAC04 (KST)"]];
    el.innerHTML = `<div class="lbl">\uD3B8\uC870</div>
    <div class="fmt">${Object.entries(FMT).map(([k, v]) => `<button data-fmt="${k}" class="${CR.fmt === k ? "on" : ""}">${v.t}</button>`).join("")}</div>
    ${f.mid ? `<div class="ctl">
      <label>\uAD50\uB300 \uD69F\uC218 (1\uC778\uB2F9 \uD734\uC2DD)<select id="crR"><option value="1"${CR.rounds === 1 ? " selected" : ""}>1\uD68C (\uBC18\uBC18)</option><option value="2"${CR.rounds === 2 ? " selected" : ""}>2\uD68C</option><option value="3"${CR.rounds === 3 ? " selected" : ""}>3\uD68C</option></select></label>
      <label>\uC774\uB959 \uC2DC\uAC01 Z (ETD \uAE30\uC900)<input type="text" id="crT0" inputmode="numeric" value="${esc(CR.t0)}" placeholder="1940"></label>
      <label>\uBE44\uD589\uC2DC\uAC04 (OFP TRIP)<input type="text" id="crDur" inputmode="numeric" value="${esc(CR.dur)}" placeholder="11:34"></label>
      <label>\uAD50\uB300 \uC2DC\uAC01 \uD45C\uC2DC \uAE30\uC900<select id="crB">${bOpts.map(([k, t]) => `<option value="${k}"${CR.basis === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      ${f.mid.length > 1 ? `<label style="flex-direction:row;align-items:center;gap:6px;min-height:40px"><input type="checkbox" id="crSw"${CR.swap ? " checked" : ""}>\uD734\uC2DD \uC21C\uC11C \uBC14\uAFB8\uAE30</label>` : ""}
      <button class="btn" id="crReset">\uC218\uB3D9 \uC870\uC815 \uCD08\uAE30\uD654</button><button class="btn" id="crCopy">\uAD50\uB300\uD45C \uBCF5\uC0AC</button></div>` : ""}
    <div class="names">${f.crew.map((k) => `<label>${ROLE[k][0]}<input type="text" data-nm="${k}" value="${esc(names[k] || "")}" placeholder="\uC774\uB984" autocomplete="off"></label>`).join("")}</div>
    <div id="crOut"></div>`;
    el.querySelectorAll("[data-fmt]").forEach((b) => b.onclick = () => {
      CR.fmt = b.dataset.fmt;
      LS.set("fb_cr_fmt", CR.fmt);
      adj = [];
      CR.swap = false;
      renderCrew2();
    });
    el.querySelectorAll("[data-nm]").forEach((i) => i.oninput = () => {
      names[i.dataset.nm] = i.value;
      if (i.dataset.nm === "A") LS.set("fb_nameA", i.value);
      renderCrewOut2();
    });
    if (f.mid) {
      $("#crR").onchange = (e) => {
        CR.rounds = +e.target.value;
        LS.set("fb_cr_rounds", CR.rounds);
        adj = [];
        renderCrewOut2();
      };
      $("#crT0").oninput = (e) => {
        CR.t0 = e.target.value;
        renderCrewOut2();
      };
      $("#crDur").oninput = (e) => {
        CR.dur = e.target.value;
        renderCrewOut2();
      };
      $("#crB").onchange = (e) => {
        CR.basis = e.target.value;
        LS.set("fb_cr_basis", CR.basis);
        renderCrewOut2();
      };
      if ($("#crSw")) $("#crSw").onchange = (e) => {
        CR.swap = e.target.checked;
        adj = [];
        renderCrewOut2();
      };
      $("#crReset").onclick = () => {
        adj = [];
        renderCrewOut2();
      };
      $("#crCopy").onclick = (e) => copyText2(crewText2(), e.target);
    }
    renderCrewOut2();
  }, basisOff2 = function(ms) {
    const o = S && S.ofp;
    if (CR.basis === "utc") return [0, "UTC"];
    if (CR.basis === "kst") return [540, "KST UTC+9"];
    const ic = o ? CR.basis === "dep" ? o.dep : o.dest : null;
    if (!ic) return [0, "UTC"];
    const off = offOf2(tzOf2(ic), ms);
    return [off, ic + " \uD604\uC9C0 " + utcLbl(off)];
  }, renderCrewOut2 = function() {
    const out = $("#crOut"), f = FMT[CR.fmt];
    if (!f.mid) {
      out.innerHTML = '<div class="note">2\uBA85 \uADFC\uBB34\uB294 \uAD50\uB300\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. 3P \xB7 2SET \xB7 5P\uB97C \uACE0\uB974\uBA74 \uAD50\uB300\uD45C\uB97C \uB9CC\uB4ED\uB2C8\uB2E4.</div>';
      return;
    }
    const P = crewPlan2();
    if (!P) {
      out.innerHTML = '<div class="note">\uC774\uB959 \uC2DC\uAC01(\uC608: 1940)\uACFC \uBE44\uD589\uC2DC\uAC04(\uC608: 11:34)\uC744 \uB123\uC5B4 \uC8FC\uC138\uC694.</div>';
      return;
    }
    const { T, t0, segs } = P, [off, blbl] = basisOff2(t0);
    const target = T * 2 / f.crew.length;
    const x = (m) => (m / T * 100).toFixed(3) + "%";
    const ticks = [0, ...segs.map((s) => s.e)];
    const o = S && S.ofp;
    const vl = (o && o.toc != null ? `<i class="vl" style="left:${x(o.toc)}"></i>` : "") + (o && o.tod != null ? `<i class="vl tod" style="left:${x(o.tod)}"></i>` : "");
    const order3 = f.crew.slice().sort((a, b) => "ABECD".indexOf(a) - "ABECD".indexOf(b));
    const rows = order3.map((k) => {
      let tot = 0;
      const bars = segs.map((s) => {
        const side = s.L === k ? "L" : s.R === k ? "R" : null;
        if (!side) return "";
        tot += s.e - s.s;
        return `<b class="${side}" style="left:${x(s.s)};width:${x(s.e - s.s)}">${side}</b>`;
      }).join("");
      const dlt = Math.round(tot - target);
      return `<div class="gr"><div class="who">${esc(k)} ${esc(who(k))}</div><div class="trk">${bars}${vl}</div><div class="tot">${hmStr(tot)} <small>${dlt >= 0 ? "+" : ""}${dlt}</small></div></div>`;
    }).join("");
    out.innerHTML = `<div class="gantt"><div class="gt">${ticks.map((t, i) => `<span style="left:${x(t)}">${i === 0 || i === ticks.length - 1 || ticks.length < 9 || i % 2 === 0 ? hhmm(t0 + t * 6e4, off) : ""}</span>`).join("")}</div>${rows}
    <div class="note">\uC2DC\uC548 = \uC88C\uC11D (L \uC67C\uCABD \xB7 R \uC624\uB978\uCABD) \xB7 \uBE48\uCE78 = \uD734\uC2DD \xB7 TOC\xB7TOD \uC810\uC120 \xB7 \uC624\uB978\uCABD \uC22B\uC790 = \uC88C\uC11D \uC2DC\uAC04 (\uBAA9\uD45C ${hmStr(target)} \uB300\uBE44 \uBD84)</div></div>
    <div class="scroll"><table><tr><th>#</th><th>\uC2DC\uAC04 (${esc(blbl)})</th><th>Z</th><th class="n">\uAE38\uC774</th><th>\uC67C\uCABD</th><th>\uC624\uB978\uCABD</th><th>\uD734\uC2DD</th><th></th></tr>
    ${segs.map((s, i) => `<tr><td>${i + 1}</td><td style="font-weight:700">${hhmm(t0 + s.s * 6e4, off)}\u2013${hhmm(t0 + s.e * 6e4, off)}</td><td class="muted">${hhmm(t0 + s.s * 6e4)}\u2013${hhmm(t0 + s.e * 6e4)}</td><td class="n">${hmStr(s.e - s.s)}</td>
      <td class="nm">${esc(who(s.L))}</td><td class="nm">${esc(who(s.R))}</td><td style="font-family:inherit">${s.rest.map((k) => esc(who(k))).join(", ")}</td>
      <td>${i < segs.length - 1 ? `<div class="adj"><button data-a="${i}" data-d="-1" aria-label="${i + 1}\uBC88 \uB05D 5\uBD84 \uC55E\uB2F9\uAE30\uAE30">\u22125</button><button data-a="${i}" data-d="1" aria-label="${i + 1}\uBC88 \uB05D 5\uBD84 \uB2A6\uCD94\uAE30">+5</button></div>` : '<span class="muted" style="font-family:inherit">\uCC29\uB959</span>'}</td></tr>`).join("")}</table></div>
    <div class="note">\uC774\uCC29\uB959\uC740 PIC(\uC67C\uCABD) + \uBD80\uAE30\uC7A5 C(\uC624\uB978\uCABD) \xB7 \uC21C\uD56D \uC911 \uAE30\uC7A5 \uC624\uB978\uCABD \uCC29\uC11D \uAC00\uB2A5 \xB7 \uAD50\uB300 \uC2DC\uAC01 5\uBD84 \uB2E8\uC704 \uC62C\uB9BC \xB7 \u22125/+5\uB85C \uAC01 \uAD50\uB300 \uB05D \uC2DC\uAC01 \uC870\uC815</div>`;
    out.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => {
      const i = +b.dataset.a;
      adj[i] = (adj[i] || 0) + +b.dataset.d;
      renderCrewOut2();
    });
  }, crewText2 = function() {
    const P = crewPlan2();
    if (!P) return "";
    const [off, blbl] = basisOff2(P.t0);
    const head = (S ? S.fl + " " + S.ofp.dep + "-" + S.ofp.dest + " " : "") + "CREW REST " + FMT[CR.fmt].t + " (" + blbl + ")";
    return head + "\n" + P.segs.map((s, i) => i + 1 + ". " + hhmm(P.t0 + s.s * 6e4, off) + "-" + hhmm(P.t0 + s.e * 6e4, off) + " (" + hmStr(s.e - s.s) + ") L " + who(s.L) + " / R " + who(s.R) + " / \uD734\uC2DD " + s.rest.map(who).join(", ")).join("\n");
  };
  var loadDB = loadDB2, offMin = offMin2, tzOf = tzOf2, offOf = offOf2, openCard = openCard2, loadScript = loadScript2, getPdfjs = getPdfjs2, getLeaflet = getLeaflet2, applyTheme = applyTheme2, msg = msg2, wxHi = wxHi2, renderInfo = renderInfo2, copyText = copyText2, vText = vText2, ntCard = ntCard2, renderNotam = renderNotam2, order = order2, renderNList = renderNList2, styleWorld = styleWorld2, ensureMap = ensureMap2, renderMap = renderMap2, zoomLabels = zoomLabels2, showOnMap = showOnMap2, crewFromOfp = crewFromOfp2, crewPlan = crewPlan2, renderCrew = renderCrew2, basisOff = basisOff2, renderCrewOut = renderCrewOut2, crewText = crewText2;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const APP_VER = "v4";
  const LS = {
    get(k, d) {
      try {
        const v = localStorage.getItem(k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
        return true;
      } catch (e) {
        return false;
      }
    }
  };
  const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const AIRLINE = { AAR: "OZ", KAL: "KE", ABL: "BX", JNA: "LJ", TWB: "TW", JJA: "7C", ESR: "ZE", ASV: "RS", APZ: "YP", AIH: "KJ" };
  const SEC = { DEP: "\uCD9C\uBC1C", DEST: "\uB3C4\uCC29", ALTN: "\uAD50\uCCB4", REFILE: "\uB9AC\uD30C\uC77C", ERA: "ERA", EDTO: "EDTO", ETOPS: "ETOPS", FIR: "FIR" };
  const KIND = { P: ["\uAE08\uC9C0\uAD6C\uC5ED", "#ff4d5e"], R: ["\uC81C\uD55C\uAD6C\uC5ED", "#ff9f43"], D: ["\uC704\uD5D8\uAD6C\uC5ED", "#ffd24a"], M: ["\uAD70\xB7\uC0AC\uACA9 \uD6C8\uB828", "#b07cff"], G: ["GNSS \uAC04\uC12D", "#ff5fd2"], U: ["\uB4DC\uB860\xB7UAS", "#3ad1ff"], O: ["\uAE30\uD0C0", "#8aa0b6"] };
  const p2 = (n) => String(n).padStart(2, "0");
  const hmStr = (m) => {
    m = Math.round(m);
    const s = m < 0 ? "-" : "";
    m = Math.abs(m);
    return s + Math.floor(m / 60) + ":" + p2(m % 60);
  };
  const fmtN = (n) => n == null ? "\u2013" : Number(n).toLocaleString("en-US");
  let DB = null, AP = {}, IATA = {}, S = null;
  let dbP = null;
  loadDB2();
  const fmtCache = {};
  const hhmm = (ms, off = 0) => {
    const d = new Date(ms + off * 6e4);
    return p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes());
  };
  const dmy = (ms) => {
    const d = new Date(ms);
    return p2(d.getUTCDate()) + MON[d.getUTCMonth()];
  };
  const utcLbl = (off) => "UTC" + (off >= 0 ? "+" : "-") + Math.floor(Math.abs(off) / 60) + (Math.abs(off) % 60 ? ":" + p2(Math.abs(off) % 60) : "");
  const dayMark = (ms, off, refMs, refOff) => {
    const a = Math.floor((ms + off * 6e4) / 864e5), b = Math.floor((refMs + refOff * 6e4) / 864e5);
    return a > b ? "<sup>+" + (a - b) + "</sup>" : a < b ? "<sup>" + (a - b) + "</sup>" : "";
  };
  document.querySelectorAll(".card .fold").forEach((b) => b.addEventListener("click", () => {
    const c = b.closest(".card");
    c.classList.toggle("closed");
    b.textContent = c.classList.contains("closed") ? "\uD3BC\uCE58\uAE30" : "\uC811\uAE30";
    if (!c.classList.contains("closed") && c.id === "s4" && map) setTimeout(() => map.invalidateSize(), 50);
  }));
  const CDN_PDF = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
  let pdfP = null;
  getPdfjs2().catch(() => {
  });
  let leafP = null;
  $("#thm").onclick = () => {
    const t = document.documentElement.dataset.fb === "day" ? "night" : "day";
    LS.set("fb_theme", t);
    applyTheme2(t);
  };
  const drop = $("#drop"), fileIn = $("#file");
  fileIn.addEventListener("change", () => {
    if (fileIn.files[0]) readFile(fileIn.files[0]);
    fileIn.value = "";
  });
  ["dragenter", "dragover"].forEach((e) => drop.addEventListener(e, (ev) => {
    ev.preventDefault();
    drop.classList.add("over");
  }));
  ["dragleave", "drop"].forEach((e) => drop.addEventListener(e, (ev) => {
    ev.preventDefault();
    drop.classList.remove("over");
  }));
  drop.addEventListener("drop", (ev) => {
    const f = ev.dataTransfer.files[0];
    if (f) readFile(f);
  });
  const last = LS.get("fb_last", null);
  if (last && last.pages) {
    const b = $("#reload");
    b.hidden = false;
    b.textContent = "\uCD5C\uADFC \uC790\uB8CC \uB2E4\uC2DC \uC5F4\uAE30 (" + (last.title || last.name) + ")";
    b.onclick = () => processPages(last.pages, last.name, true);
  }
  async function readFile(f) {
    const bar = $("#bar"), bi = bar.firstElementChild;
    bar.style.display = "block";
    bi.style.width = "2%";
    msg2("PDF \uC5EC\uB294 \uC911\u2026");
    try {
      const buf = new Uint8Array(await f.arrayBuffer());
      const pdfjs = await getPdfjs2();
      const pages = await PdfText.extractPdf(pdfjs, buf, (p, n) => {
        bi.style.width = Math.round(p / n * 100) + "%";
        msg2("PDF \uC77D\uB294 \uC911 " + p + " / " + n + "\uCABD");
      });
      await processPages(pages, f.name, false);
    } catch (e) {
      console.error(e);
      msg2("PDF\uB97C \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: " + e.message, true);
    }
    bar.style.display = "none";
  }
  async function processPages(pages, name, fromCache) {
    await loadDB2();
    const P = OFPParser, lines = P.cleanLines(pages);
    const ofp = P.parseOfp(lines);
    if (!ofp || !ofp.wpts.length) {
      msg2("\uC774 PDF\uC5D0\uC11C OFP(FLIGHT RELEASE\xB7\uC6E8\uC774\uD3EC\uC778\uD2B8 \uD45C)\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC544\uC2DC\uC544\uB098 Jeppesen OFP \uD615\uC2DD\uC778\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.", true);
      return;
    }
    const N = P.parseNotams(lines);
    const A = Analyzer.analyze(ofp, N, AP, IATA);
    const seen = {};
    for (const n of N.list) {
      const k = n.id + "|" + (n.E || "").slice(0, 80);
      if (seen[k] && n.sec === "FIR" && seen[k].sec === "FIR") {
        n.dup = seen[k];
        (seen[k].also = seen[k].also || []).push(n.place);
      } else seen[k] = n;
    }
    S = { ofp, N, A, name };
    const fl = (AIRLINE[ofp.flight.slice(0, 3)] || ofp.flight.slice(0, 3)) + ofp.flight.slice(3).replace(/^0+/, "");
    S.fl = fl;
    if (!fromCache) {
      const ok = LS.set("fb_last", { name, title: fl + " " + dmy(ofp.etd.getTime()), pages });
      names = { A: LS.get("fb_nameA", "") };
      adj = [];
      msg2((ok ? "" : "(\uAE30\uAE30 \uC800\uC7A5 \uACF5\uAC04 \uBD80\uC871\uC73C\uB85C \uB2E4\uC2DC \uC5F4\uAE30\uC6A9 \uC0AC\uBCF8\uC740 \uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4) ") + name + " \uBD84\uC11D \uC644\uB8CC");
    } else msg2(name + " \u2014 \uC800\uC7A5\uB41C \uC790\uB8CC\uB97C \uB2E4\uC2DC \uC5F4\uC5C8\uC2B5\uB2C8\uB2E4");
    const c3 = N.list.filter((n) => !n.dup && n.level === 3).length;
    $("#stats").innerHTML = [["\uCABD", pages.length], ["\uC6E8\uC774\uD3EC\uC778\uD2B8", ofp.wpts.length], ["NOTAM", N.list.filter((n) => !n.dup).length], ["\uC911\uC694 NOTAM", c3], ["\uC9C0\uB3C4 \uD45C\uC2DC \uAD6C\uC5ED", N.list.filter((n) => !n.dup && n.shapes.length).length]].map(([k, v]) => "<div><b>" + v + "</b>" + k + "</div>").join("");
    $("#topChip").innerHTML = "<b>" + esc(fl) + "</b><span>" + dmy(ofp.etd.getTime()) + String(ofp.etd.getUTCFullYear()).slice(2) + "</span><span><b>" + esc(ofp.dep) + "\u2192" + esc(ofp.dest) + "</b></span><span>" + esc(ofp.acType || ofp.type) + " " + esc(ofp.reg) + "</span><span>ETD " + esc(ofp.etdZ) + "Z</span>";
    crewFromOfp2();
    renderInfo2();
    renderNotam2();
    renderCrew2();
    if (await getLeaflet2()) renderMap2();
    else $("#map").innerHTML = '<div style="padding:20px" class="muted">\uC9C0\uB3C4 \uC5D4\uC9C4\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC778\uD130\uB137 \uC5F0\uACB0 \uD6C4 \uB2E4\uC2DC \uC5F4\uC5B4 \uC8FC\uC138\uC694.</div>';
  }
  const NF = { lv: LS.get("fb_nf_lv", [3, 2, 1]), hideOut: LS.get("fb_nf_out", false), sec: "ALL", q: "" };
  const ST = { active: ["\uBE44\uD589 \uC911 \uC720\uD6A8", "st-active"], outside: ["\uBE44\uD589 \uC2DC\uAC04 \uC678", "st-outside"], check: ["D) \uC2DC\uAC04 \uD655\uC778", "st-check"] };
  const LVL = { 3: ["\uC911\uC694", "l3"], 2: ["\uC8FC\uC758", "l2"], 1: ["\uCC38\uACE0", "l1"] };
  let map = null, worldP = null, LY = {}, refLon = 0, WL = [];
  const day = () => document.documentElement.dataset.fb === "day";
  const MP = () => day() ? { land: "#f4f1e8", landLn: "#9fb3c8", bord: "#b3c2d3", grat: "#bfd2e4", case: "#ffffff", route: "#0b8aa0", wFill: "#ffffff", wLn: "#0b6070", ap: "#ffffff" } : { land: "#1c3050", landLn: "#3a5a84", bord: "#4a6a96", grat: "#1a2c45", case: "#0b1220", route: "#2fd0e6", wFill: "#0b1220", wLn: "#bfefff", ap: "#0b1220" };
  const MF = { lbl: LS.get("fb_mf_lbl", true), near: LS.get("fb_mf_near", true), out: LS.get("fb_mf_out", false), pts: false, turb: true, fir: true };
  const U = (lon) => {
    while (lon - refLon > 180) lon -= 360;
    while (lon - refLon < -180) lon += 360;
    return lon;
  };
  const FMT = {
    "2P": { t: "2P \xB7 \uAE30\uC7A5+\uBD80\uAE30\uC7A5", crew: ["A", "C"] },
    "3P": { t: "3P \xB7 \uAE30\uC7A52+\uBD80\uAE30\uC7A51", crew: ["A", "B", "C"], ends: ["A", "C"], mid: [["B", "C"], ["A", "B"]] },
    "2SET": { t: "2SET \xB7 \uAE30\uC7A52+\uBD80\uAE30\uC7A52", crew: ["A", "B", "C", "D"], ends: ["A", "C"], mid: [["B", "D"]] },
    "5P": { t: "5P \xB7 \uAE30\uC7A53+\uBD80\uAE30\uC7A52", crew: ["A", "B", "E", "C", "D"], ends: ["A", "C"], mid: [["B", "D"], ["E", "B"], ["A", "D"], ["E", "C"]] }
  };
  const ROLE = { A: ["A \xB7 PIC \uAE30\uC7A5 \xB7 \uB0B4 \uC774\uB984 (\uACC4\uC18D \uC720\uC9C0)", "\uAE30\uC7A5 A"], B: ["B \xB7 \uAD50\uB300 \uAE30\uC7A5", "\uAE30\uC7A5 B"], E: ["E \xB7 \uAE30\uC7A5 3", "\uAE30\uC7A5 E"], C: ["C \xB7 \uBD80\uAE30\uC7A5 (\uC774\uCC29\uB959)", "\uBD80\uAE30\uC7A5 C"], D: ["D \xB7 \uBD80\uAE30\uC7A5 2", "\uBD80\uAE30\uC7A5 D"] };
  const CR = { fmt: LS.get("fb_cr_fmt", "3P"), rounds: LS.get("fb_cr_rounds", 1), swap: false, basis: LS.get("fb_cr_basis", "dep"), t0: "", dur: "" };
  let names = { A: LS.get("fb_nameA", "") }, adj = [];
  const who = (k) => (names[k] || "").trim() || ROLE[k][1];
  renderCrew2();
  applyTheme2(LS.get("fb_theme", "night"));
  try {
    if ("serviceWorker" in navigator && window.top === window && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js").then((r) => r.update()).catch(() => {
      });
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!reloaded && !S) {
          reloaded = true;
          location.reload();
        }
      });
    }
  } catch (e) {
  }
  $("#ver").textContent = APP_VER;
}
