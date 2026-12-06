var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
{
  let loadDB2 = function() {
    if (!dbP) dbP = fetch("data/airports.json").then((r) => r.json()).then((d) => {
      DB = d;
      for (const k in d.ap) {
        const a = d.ap[k];
        AP[k] = [a[0], a[1], d.tz[a[2]], a[3], a[4], a[5]];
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
  }, hdrH2 = function() {
    const t = document.querySelector(".top");
    const h = t ? t.getBoundingClientRect().height : 60;
    document.documentElement.style.setProperty("--hdr", Math.ceil(h) + "px");
    return h;
  }, keepDetails2 = function(root) {
    root.querySelectorAll("details").forEach((d) => {
      if (d.classList.contains("grp")) return;
      const k = detKey(d);
      if (!k) return;
      if (DET[k] != null) d.open = DET[k];
      d.addEventListener("toggle", () => {
        DET[k] = d.open;
        LS.set("fb_det", DET);
      });
    });
  }, foldKey2 = function() {
    return S ? "fb_fold_" + S.fl + "_" + dmy(S.ofp.etd.getTime()) : "";
  }, saveFold2 = function() {
    if (S) LS.set(foldKey2(), { f: FOLD, g: GOPEN });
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
    $("#thmT").textContent = t === "day" ? "\uC57C\uAC04" : "\uC8FC\uAC04";
    const m = document.querySelector("meta[name=theme-color]");
    if (m) m.content = t === "day" ? "#eef2f7" : "#0b1220";
    if (map && S) {
      styleWorld2();
      renderMap2();
    }
    if (S && AMM.map && AMM.lay && $("#ammSel")) ammShow($("#ammSel").value, S.N.list.find((n) => {
      var _a;
      return n.key === ((_a = (document.querySelector(".nt.sel") || {}).dataset) == null ? void 0 : _a.k);
    }) || null);
  }, msg2 = function(t, isErr) {
    const m = $("#loadMsg");
    m.textContent = t;
    m.style.color = isErr ? "var(--red)" : "";
  }, flOf2 = function(l) {
    let m = /\bS(\d{4})\b/.exec(l);
    if (m) {
      const mt = +m[1] * 10;
      return M2F[mt] != null ? M2F[mt] : Math.round(mt * 3.28084 / 100);
    }
    m = /\bF(\d{3})\b/.exec(l);
    return m ? +m[1] : null;
  }, lvSummary2 = function(lv) {
    const f = lv.map(flOf2).filter((x) => x != null);
    if (!f.length) return "";
    const F = (x) => "F" + String(x).padStart(3, "0"), a = f[0], mx = Math.max(...f), z = f[f.length - 1];
    let t = F(a);
    if (mx !== a) t += " ~ " + F(mx);
    if (z !== mx) t += " ~ " + F(z);
    return t;
  }, metricFt2 = function(l) {
    return esc(l).replace(/\bS(\d{4})\b/, (m, x) => {
      const mt = +x * 10, f = M2F[mt] != null ? M2F[mt] : Math.round(mt * 3.28084 / 100);
      return m + ' <span class="muted">(F' + String(f).padStart(3, "0") + ")</span>";
    });
  }, gateKey2 = function(ic) {
    return "fb_gate_" + S.fl + "_" + dmy(S.ofp.etd.getTime()) + "_" + ic;
  }, apRow2 = function(role, ic, ms, opt) {
    const tz = tzOf2(ic), off = offOf2(tz, ms), a = AP[ic];
    const gate = opt.gate ? `<label class="gate" title="\uAC8C\uC774\uD2B8 \uBC88\uD638 \uC785\uB825"><span>GATE</span><em class="gsrc" data-gs="${esc(ic)}"></em><input type="text" data-gate="${esc(ic)}" maxlength="5" value="${esc(LS.get(gateKey2(ic), ""))}" placeholder="\u2014" autocomplete="off" inputmode="text"></label>` : "";
    return `<div class="aprow${opt.alt ? " alt" : ""}"><div class="role">${role}</div>
    <div class="apinfo"><div class="kn">${esc(koName(ic))}</div><div class="codes mono">${a && a[3] ? esc(a[3]) + " \xB7 " : ""}${esc(ic)}</div>${enName(ic) ? '<div class="en">' + esc(enName(ic)) + "</div>" : ""}
      <div class="lt mono">${ltFull(ms, off)} <span class="muted">LT</span></div><div class="zt mono">${zFull(ms, off)}</div>${opt.atd ? (() => {
      const a2 = atdMs2();
      return '<label class="atd" title="\uC2E4\uC81C \uCD9C\uBC1C \uC2DC\uAC01(UTC) \xB7 \uB123\uC73C\uBA74 \uB3C4\uCC29 \uC2DC\uAC01\uACFC CREW REST \uCD9C\uBC1C \uC2DC\uAC01\uC774 \uBC14\uB01D\uB2C8\uB2E4"><span>ATD</span><input type="text" id="atdIn" inputmode="numeric" maxlength="5" placeholder="HMM" value="' + esc(LS.get(atdKey2(), "") || "") + '" autocomplete="off"><span class="muted">Z</span>' + (a2 != null ? '<em class="mono">' + ltFull(a2, offOf2(tz, a2)) + " LT \xB7 " + (a2 - S.ofp.etd.getTime() >= 0 ? "+" : "\u2212") + hmStr(Math.round(Math.abs(a2 - S.ofp.etd.getTime()) / 6e4)) + "</em>" : "") + "</label>";
    })() : ""}${opt.note || ""}</div>${gate}</div>`;
  }, tafDate2 = function(dd, hh, mm, ref) {
    const r = new Date(ref);
    let y = r.getUTCFullYear(), mo = r.getUTCMonth();
    if (dd < r.getUTCDate() - 15) mo++;
    else if (dd > r.getUTCDate() + 15) mo--;
    return Date.UTC(y, mo, dd, hh, mm || 0);
  }, tafHtml2 = function(text, t, t2) {
    const lines = text.split("\n"), grp = [];
    for (const l of lines) {
      if (!grp.length || /^(BECMG|TEMPO|PROB\d*|FM\d{6})/.test(l)) grp.push([l]);
      else grp[grp.length - 1].push(l);
    }
    const info = grp.map((g, i) => {
      const s = g.join(" ");
      let st = null, en = null, kind = i === 0 ? "BASE" : s.split(/\s/)[0];
      let m = /FM(\d{2})(\d{2})(\d{2})/.exec(s);
      if (m && i > 0) {
        kind = "FM";
        st = tafDate2(+m[1], +m[2], +m[3], t);
      } else if (m = /\b(\d{2})(\d{2})\/(\d{2})(\d{2})\b/.exec(s)) {
        st = tafDate2(+m[1], +m[2], 0, t);
        en = tafDate2(+m[3], +m[4], 0, t);
      }
      if (/^PROB\d+\s+TEMPO/.test(s)) kind = "TEMPO";
      else if (/^PROB/.test(s)) kind = "TEMPO";
      return { g, kind, st, en };
    });
    for (let i = 0; i < info.length; i++) if (info[i].kind === "FM") {
      const nx = info.slice(i + 1).find((x) => x.kind === "FM");
      info[i].en = nx ? nx.st : info[0].en;
    }
    let pick = -1;
    info.forEach((x, i) => {
      if ((x.kind === "BECMG" || x.kind === "FM") && x.st != null && x.st <= t && (pick < 0 || x.st >= info[pick].st)) pick = i;
    });
    const tempo = /* @__PURE__ */ new Set(), T2 = t2 != null ? t2 : t;
    info.forEach((x, i) => {
      if (x.kind === "TEMPO" && x.st != null && x.en != null && x.st <= T2 && x.en >= t) tempo.add(i);
    });
    if (t2 != null) {
      if (pick < 0) pick = 0;
      info.forEach((x, i) => {
        if ((x.kind === "BECMG" || x.kind === "FM") && x.st != null && x.st > t && x.st <= t2) tempo.add(i);
      });
    }
    if (pick < 0 && !tempo.size) pick = 0;
    return info.map((x, i) => {
      const c = i === pick || tempo.has(i) ? "now" : "";
      return '<div class="tl ' + c + '">' + x.g.map(wxHi2).join("\n") + "</div>";
    }).join("");
  }, wxHi2 = function(t) {
    return esc(t).replace(/(\s)((?:\+|-|VC)?(?:TS|FZ|SN|GR|FG|SQ|FC|\+RA)\w*)(?=\s|$)/g, "$1<strong>$2</strong>").replace(/(\s)((?:-)?(?:RA|DZ|SH\w+|BR|HZ|BLSN|DU|SA))(?=\s|$)/g, "$1<em>$2</em>").replace(/\b((?:BKN|OVC)00\d|VV00\d)\b/g, "<strong>$1</strong>").replace(/(\s)(0[0-9]00|1[0-4]00)(?=\s|$)/g, "$1<strong>$2</strong>").replace(/\b(\d{3}\d{2}G\d{2}(?:KT|MPS))\b/g, "<em>$1</em>");
  }, xfKey2 = function() {
    return "fb_xf_" + S.fl + "_" + dmy(S.ofp.etd.getTime());
  }, xfGet2 = function() {
    const v = +LS.get(xfKey2(), 0);
    return v > 0 ? Math.round(v) : 0;
  }, xfBurn2 = function(x) {
    const b = S.ofp.burnPer;
    return b && b.w ? Math.round(x * b.f / b.w) : 0;
  }, pacotsInfo2 = function() {
    const o = S.ofp;
    const pac = o.wpts.some((w) => w.lon != null && (w.lon > 165 || w.lon < -165)) || o.wpts.some((w) => /^(KZAK|PAZA|NZZO|PHZH)$/.test(w.firEntry || "")) || (o.pacots || []).length && o.wpts.some((w) => w.lon != null && Math.abs(w.lon) > 150);
    if (!pac) return null;
    const toks = ((o.fplRoute || "") + " " + (o.routeStr || "")).replace(/\.\./g, " ").split(/\s+/).map((t) => t.split("/")[0]).filter(Boolean);
    const ids = new Set(o.wpts.map((w) => w.id));
    const seq = toks.concat([...ids]);
    const inOrder = (pts) => {
      let k = 0;
      for (const t of toks) {
        if (t === pts[k]) k++;
        if (k === pts.length) return true;
      }
      return false;
    };
    const oce = o.wpts.find((w) => /^(KZAK|PAZA|RJJJ|NZZO)$/.test(w.firEntry || "")) || {};
    const tAt = o.etd ? o.etd.getTime() + (oce.el || 0) * 6e4 : Date.now();
    const cand = (o.pacots || []).filter((t) => inOrder(t.pts) || t.pts.every((p) => seq.includes(p)));
    const best = cand.sort((a, b) => (a.from <= tAt && tAt <= a.to ? 0 : 1) - (b.from <= tAt && tAt <= b.to ? 0 : 1))[0];
    const nopac = (o.airways || []).filter((a) => /^(R220|R580|A590|R591|G344)$/.test(a));
    if (best) return { h: '<b class="mono">TRK ' + esc(best.id) + "</b>" + (best.from <= tAt && tAt <= best.to ? "" : ' <span class="muted" style="font-size:11px">(\uC2DC\uAC04 \uBC16)</span>') + (nopac.length ? ' <span class="muted pk" style="font-size:12px">NOPAC ' + esc(nopac.join(" ")) + "</span>" : "") };
    return { h: "<b>Random</b>" + (nopac.length ? ' <span class="muted pk" style="font-size:12px">NOPAC ' + esc(nopac.join(" ")) + "</span>" : "") };
  }, renderInfo2 = function() {
    const o = S.ofp, t0 = o.etd.getTime(), bm = briefMin2(), t1 = depMs2() + (bm != null ? bm : o.tripMin) * 6e4;
    const FH = { "RAMP OUT": "hl-o", "RQD TAKEOFF": "hl-o", "FOD": "hl-g", "PLN TAKEOFF": "hl-g" };
    const XF = xfGet2(), xb = XF ? xfBurn2(XF) : 0;
    const upd = { "RAMP OUT": XF, "PLN TAKEOFF": XF, FOD: XF - xb, TOW: XF, TOF: XF, LDW: XF - xb };
    const nv = (v, d) => d ? '<span class="was">(' + fmtN(v) + ")</span> <b>" + fmtN(v + d) + "</b>" : fmtN(v);
    const fuel = o.fuel.map((f) => '<tr class="' + (FH[f.k] || "") + '"><td>' + esc(f.k) + '</td><td class="n">' + nv(f.v, upd[f.k]) + '</td><td class="n">' + esc(f.t.replace(".", ":")) + "</td></tr>" + (f.k === "FOD" ? '<tr class="xfrow"><td>\uCD94\uAC00\uC5F0\uB8CC</td><td class="n"><input type="number" inputmode="numeric" id="xfIn" step="100" min="0" placeholder="0" value="' + (XF || "") + '"></td><td></td></tr>' + (XF ? '<tr class="xfnote"><td colspan="3">\uCD94\uAC00 ' + fmtN(XF) + " \uBC18\uC601" + (xb ? "<br>\uCD94\uAC00 \uC18C\uBAA8 = \uCD94\uAC00 \uC5F0\uB8CC \xD7 " + fmtN(o.burnPer.f) + " \xF7 " + fmtN(o.burnPer.w) + " = " + fmtN(XF) + " \xD7 " + fmtN(o.burnPer.f) + " \xF7 " + fmtN(o.burnPer.w) + " \u2248 <b>" + fmtN(xb) + "</b><br><span>(OFP: \uC774\uB959\uC911\uB7C9 " + fmtN(o.burnPer.w) + " \uB298 \uB54C TRIP FUEL " + fmtN(o.burnPer.f) + " \uC99D\uAC00) \xB7 FOD\xB7LDW\uB294 \uCD94\uAC00 \uC5F0\uB8CC \u2212 \uCD94\uAC00 \uC18C\uBAA8 \uB9CC\uD07C \uB298\uC5B4\uB0A8</span>" : "<br>OFP\uC5D0 \uCD94\uAC00 \uC18C\uBAA8 \uBE44\uC728\uC774 \uC5C6\uC5B4 FOD\xB7LDW\uB294 \uCD94\uAC00 \uC5F0\uB8CC\uB9CC\uD07C \uB298\uB9BC") + "</td></tr>" : '<tr class="xfnote"><td colspan="3">\uCD94\uAC00 \uC5F0\uB8CC\uB97C \uB123\uC73C\uBA74 RAMP OUT\xB7PLN TAKEOFF\xB7TOW\xB7FOD\xB7LDW\uAC00 \uBC14\uB01D\uB2C8\uB2E4</td></tr>') : "")).join("");
    const lim = { ZFW: "MZFW", TOW: o.wt.AGTOW ? "AGTOW" : "MTOW", LDW: "MLDW" };
    const towNow = (o.wt.TOW || 0) + (upd.TOW || 0);
    const rtowRows = o.rtow ? o.rtow.rwys.map((r) => {
      const m = r.w - towNow;
      return '<tr class="rtow' + (r.applied ? " app" : "") + '"><td>RTOW <span class="mono">' + esc(r.rwy) + "</span>" + (r.applied ? ' <span class="rtag">\uC801\uC6A9</span>' : "") + '</td><td class="n"></td><td class="n">' + fmtN(r.w) + '</td><td class="n" style="color:' + (m < 0 ? "var(--red,#ff5a5a)" : "var(--grn)") + '">' + (r.applied || m >= 0 ? fmtN(m) : '<span class="muted">' + fmtN(m) + "</span>") + "</td></tr>";
    }).join("") + '<tr class="rtowc"><td colspan="4">RTOW \uC870\uAC74: ' + esc(o.rtow.cond) + (o.rtow.rwys.some((r) => r.note && !r.applied) ? " \xB7 " + esc(o.rtow.rwys.filter((r) => r.note && !r.applied).map((r) => r.rwy + " " + r.note).join(" \xB7 ")) : "") + "</td></tr>" : "";
    const wt = [["ZFW"], ["TOW"], ["LDW"], ["TOF"], ["TIF"], ["PLD"], ["SOW"], ["MTOW"]].filter(([a]) => o.wt[a] != null).map(([a]) => {
      const b = lim[a], v = o.wt[a] + (upd[a] || 0), L2 = b && o.wt[b], m = L2 ? L2 - v : null;
      return "<tr" + (a === "TOW" ? ' class="hl-o"' : "") + "><td>" + a + '</td><td class="n">' + nv(o.wt[a], upd[a]) + '</td><td class="n">' + (L2 ? fmtN(L2) + (b === "AGTOW" ? ' <span class="muted" style="font-size:10px">AGTOW</span>' : "") : "") + '</td><td class="n" style="color:' + (m != null && m < 0 ? "var(--red,#ff5a5a)" : "var(--grn)") + '">' + (m != null ? fmtN(m) : "") + "</td></tr>";
    }).join("") + rtowRows;
    const firName = {};
    for (const p of S.N.places) if (p.sec === "FIR") firName[p.icao] = p.name.split(",")[0];
    for (const w of o.wpts) if (w.firEntry && !firName[w.firEntry]) firName[w.firEntry] = w.firName;
    const fp = S.N.places.filter((p) => p.sec === "FIR").map((p) => p.icao), wf = o.wpts.filter((w) => w.firEntry && w.firEntry !== "ADIZ" && !/ADIZ/.test(w.firName || ""));
    const fe = [];
    const depFir = fp.find((f) => !wf.length || f !== wf[0].firEntry) || "";
    if (depFir && (!wf.length || wf[0].firEntry !== depFir)) fe.push({ fir: depFir, name: firName[depFir] || "", pt: o.dep + " (\uCD9C\uBC1C)", el: 0 });
    const llS = (v, d, P, M) => {
      const a = Math.abs(v), g = Math.floor(a + 1e-9);
      return (v < 0 ? M : P) + String(g).padStart(d, "0") + " " + String(Math.round((a - g) * 60)).padStart(2, "0");
    };
    for (const w of wf) fe.push({ fir: w.firEntry, name: w.firName || firName[w.firEntry] || "", pt: w.name && w.name !== "FIR" && !/^-+$/.test(w.name) ? w.name : w.id !== "FIR" ? w.id : llS(w.lon, 3, "E", "W"), el: w.el });
    const rg = o.wpts.filter((w) => w.lat != null).map((w) => ({ el: w.el == null ? 0 : w.el, r: koRegion(w.lat, w.lon) })).filter((x) => x.r);
    {
      const ad = AP[o.dep], aa = AP[o.dest];
      if (ad) rg.unshift({ el: -1, r: koRegion(ad[0], ad[1]) });
      if (aa) rg.push({ el: 1e8, r: koRegion(aa[0], aa[1]) });
    }
    for (let i = rg.length - 2; i > 0; i--) if (rg[i - 1].r === rg[i + 1].r && rg[i].r !== rg[i - 1].r) rg[i].r = rg[i - 1].r;
    for (let i = rg.length - 1; i >= 0; i--) if (!rg[i].r) rg.splice(i, 1);
    const uniq = (a) => a.filter((x, i) => x !== a[i - 1]);
    const firSum = uniq(rg.map((x) => x.r)).join(" \u2013 ");
    fe.forEach((e, i) => {
      const nx = fe[i + 1], a = e.el || 0, b = nx ? nx.el : 1e9;
      e.rg = uniq(rg.filter((x) => (i ? x.el >= a : true) && x.el < b).map((x) => x.r)).join(" \u2013 ");
      if (!e.rg) {
        const pv = rg.filter((x) => x.el <= a).pop();
        e.rg = pv ? pv.r : "";
      }
    });
    const slNo = SLNO;
    const endEl = (o.wpts.filter((w) => w.el != null).pop() || {}).el || 0;
    let slMin = 0;
    const slSeg = [];
    S.slSeg = slSeg;
    fe.forEach((e, i) => {
      e.sl = slNo(e.fir);
      if (!e.sl) return;
      const b = fe[i + 1] ? fe[i + 1].el : endEl, d = Math.max(0, b - (e.el || 0));
      slMin += d;
      const last2 = slSeg[slSeg.length - 1];
      if (last2 && last2.b === (e.el || 0)) last2.b = b;
      else slSeg.push({ a: e.el || 0, b });
    });
    const hm2 = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    const slTxt = slMin ? "\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00 \uCD1D " + hm2(slMin) + " (" + slSeg.map((x) => hhmm(t0 + x.a * 6e4) + "\u2013" + hhmm(t0 + x.b * 6e4) + "Z").join(", ") + ")" : "";
    const eetOf = (e) => {
      const c = (o.eet || []).filter((x) => x.fir === e.fir);
      if (!c.length) return "";
      const m = c.reduce((p, x) => Math.abs(x.min - e.el) < Math.abs(p.min - e.el) ? x : p);
      return Math.abs(m.min - e.el) <= 20 ? String(Math.floor(m.min / 60)).padStart(2, "0") + ":" + String(m.min % 60).padStart(2, "0") : "";
    };
    const firs = fe.map((e) => "<tr" + (e.sl ? ' class="hl-o slno"' : "") + '><td class="mono">' + esc(e.fir) + "</td><td>" + esc(e.name) + '</td><td class="firko">' + esc(e.rg || "\u2014") + (e.sl ? ' <b class="sltag">\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00</b>' : "") + '</td><td class="mono">' + esc(e.pt) + '</td><td class="n">' + String(Math.floor(e.el / 60)).padStart(2, "0") + ":" + String(e.el % 60).padStart(2, "0") + '</td><td class="n">' + hhmm(t0 + e.el * 6e4) + 'Z</td><td class="n">' + hhmm(t0 + e.el * 6e4, 540) + '</td><td class="n muted">' + eetOf(e) + "</td></tr>").join("");
    const pax = o.pax ? (o.pax.F[0] ? "F " + o.pax.F[0] + "/" + o.pax.F[1] + " \xB7 " : "") + "C " + o.pax.C[0] + "/" + o.pax.C[1] + " \xB7 Y " + o.pax.Y[0] + "/" + o.pax.Y[1] + " (\uCD1D " + (o.pax.F[0] + o.pax.C[0] + o.pax.Y[0]) + ")" : "\u2013";
    const rifH = o.rifPoint ? { h: '<span class="rifrow"><b class="mono">' + esc(o.rifPoint) + "</b>" + (o.rifRqrd ? '<span>RQRD <b class="mono">' + fmtN(o.rifRqrd.v) + '</b> <span class="muted">(' + esc(o.rifRqrd.t.replace(".", ":")) + ")</span></span>" : "") + (o.rifPlan ? '<span>\uC608\uC0C1 \uC5F0\uB8CC <b class="mono">' + fmtN(o.rifPlan) + "</b>" + (o.rifRqrd ? ' <span style="color:' + (o.rifPlan - o.rifRqrd.v >= 0 ? "var(--grn)" : "var(--red,#ff5a5a)") + '">(\uC5EC\uC720 ' + fmtN(o.rifPlan - o.rifRqrd.v) + ")</span>" : "") + "</span>" : "") + "</span>" } : "\u2013";
    const rifA = o.rifApt ? { h: '<span class="rifrow"><span>' + apLine2(o.rifApt) + "</span>" + (o.rifAlt ? '<span><span class="muted">\uAD50\uCCB4</span> ' + apLine2(o.rifAlt) + "</span>" : "") + "</span>" } : "\u2013";
    const kv = [
      ["\uD56D\uACF5\uAE30", (o.acType || o.type) + " \xB7 " + o.reg],
      ["SELCAL", o.selcal],
      ...pacotsInfo2() ? [["PACOTS TRACK", pacotsInfo2()]] : [],
      ["CFP PLAN", { h: '<span class="cfpno">' + esc(o.plan || "\u2013") + "</span>" }],
      ["\uAC70\uB9AC GND/AIR (NM)", fmtN(o.gnd) + " / " + fmtN(o.nam)],
      ["APMS", o.apms ? (o.apms.s === "P" ? "+" : "\u2212") + o.apms.v.toFixed(1) + " %" : "\u2013"],
      ["\uC2B9\uAC1D", pax],
      ["\uD654\uBB3C (LBS/KG)", o.cargoWt ? (() => {
        const lb = +String(o.cargoWt).replace(/,/g, ""), kg = lb * 0.45359237;
        return Math.round(lb).toLocaleString("en-US") + " / " + Math.round(kg).toLocaleString("en-US");
      })() : "\u2013"],
      ["REFILE POINT", rifH],
      ["REFILE \uACF5\uD56D", rifA]
    ];
    const el = (id) => {
      const w = o.wpts.find((x) => x.id === id || x.id === "FIR" && "FIR(" + x.firEntry + ")" === id);
      return w && w.el != null ? hmStr(w.el) : "?";
    };
    const alts = o.alts.length ? o.alts : (o.fplAlts || []).map((i) => ({ icao: i }));
    const altRows = alts.map((a) => {
      const m = a.time ? hm(a.time) : null, ta = t1 + (m || 0) * 6e4;
      const note = '<div class="altnote">\uB3C4\uCC29 \u2192 \uAD50\uCCB4' + (o.altRoutes && o.altRoutes[a.icao] ? ' \xB7 <span class="mono altrt">' + esc(o.altRoutes[a.icao]) + "</span>" : "") + (a.dist ? " \xB7 " + a.dist + " NM" : "") + (a.fl ? " \xB7 FL" + p2(a.fl).padStart(3, "0") : "") + (a.fuel ? " \xB7 \uC5F0\uB8CC " + fmtN(a.fuel) : "") + "</div>";
      return `<div class="trip alt"><span class="mono">ALTN</span><i></i><b class="mono">${m != null ? hmStr(m) : "\u2013"}</b><span class="muted">\u2192 ${esc(a.icao)}</span><i></i></div>` + apRow2("\uAD50\uCCB4", a.icao, ta, { alt: true, note });
    }).join("");
    const turb = (o.turb || []).map((t) => "<span>" + esc(t[0]) + " \u2192 " + esc(t[1]) + ' <b class="mono">' + el(t[0]) + " ~ " + el(t[1]) + "</b></span>").join("");
    const sr = (o.srSegs || []).map((t) => "<span>" + esc(t.a) + (t.b !== t.a ? " \u2192 " + esc(t.b) : "") + ' <b class="mono">' + (t.ea != null ? hmStr(t.ea) : "?") + (t.eb !== t.ea ? " ~ " + hmStr(t.eb) : "") + '</b> <small class="muted">SR' + t.max + "</small></span>").join("");
    const altT = alts[0] && alts[0].time ? t1 + hm(alts[0].time) * 6e4 : t1;
    const wxBlk = (title, grps, t, lbl) => '<h3 class="wxh">' + title + '<span class="tag">' + lbl + " " + hhmm(t) + "Z</span></h3>" + (o.wx.filter((w) => grps.includes(w.grp)).map((w) => wxEntry2(w, t)).join("") || '<div class="muted">\uC5C6\uC74C</div>');
    $("#info").innerHTML = `
  <div class="hero">
    <div class="legs">
      ${apRow2("\uCD9C\uBC1C", o.dep, t0, { gate: true, atd: true })}
      <div class="trip"><span class="mono">${esc(S.fl)}</span><i></i><b class="mono">${hmStr(o.tripMin)}</b><span class="muted">TRIP</span><i></i>
        <label class="brief${bm != null ? " on" : ""}"><span>BRIEFING</span><input type="text" id="briefIn" inputmode="numeric" placeholder="h:mm" value="${bm != null ? hmStr(bm) : ""}" autocomplete="off"></label></div>
      <div class="briefw" id="briefW">${bm != null ? "\uB3C4\uCC29 \uC2DC\uAC01\uACFC CREW REST \uBE44\uD589\uC2DC\uAC04\uC744 Briefing " + hmStr(bm) + " \uAE30\uC900\uC73C\uB85C \uACC4\uC0B0\uD569\uB2C8\uB2E4" : ""}</div>
      ${apRow2("\uB3C4\uCC29", o.dest, t1, { gate: true })}
      ${altRows}
    </div>
    <div class="rcol"><div class="live" id="live"></div><div class="kv">${kv.map(([k, v]) => "<div" + (k === "\uC2B9\uAC1D" ? ' class="w2"' : /^REFILE/.test(k) ? ' class="wfull"' : "") + "><span>" + k + "</span><b>" + (v && v.h ? v.h : esc(v)) + "</b></div>").join("")}</div></div>
  </div>
  ${sunLine2()}
  <div class="grid2" id="i_fw">
    <div class="sub"><h3>\uC5F0\uB8CC (${esc(o.unit || "LBS")})</h3><table><tr><th>\uD56D\uBAA9</th><th class="n">\uC5F0\uB8CC</th><th class="n">\uC2DC\uAC04</th></tr>${fuel}</table></div>
    <div class="sub"><h3>\uC911\uB7C9 (${esc(o.unit || "LBS")})</h3><table><tr><th>\uD56D\uBAA9</th><th class="n">\uACC4\uD68D</th><th class="n">\uD55C\uACC4</th><th class="n">\uC5EC\uC720</th></tr>${wt}</table>
      <h3 style="margin-top:14px">\uC21C\uD56D \uACE0\uB3C4 <span class="lvsum mono">${esc(lvSummary2(o.levels || []))}</span></h3><div class="lv">${(o.levels || []).map((l) => "<span>" + metricFt2(l) + "</span>").join("") || "\u2013"}</div></div>
    <div class="sub"><h3>\uB09C\uAE30\uB958 \uC608\uBCF4 \uAD6C\uAC04 <small class="muted">(\uC774\uB959 \uD6C4 \uC2DC\uAC04)</small></h3>${turb ? '<div class="lv turb">' + turb + '</div><div class="muted" style="font-size:12px;margin-top:4px">' + esc(o.turbLvl) + "</div>" : '<div class="muted">\uC5C6\uC74C</div>'}
      <h3 style="margin-top:14px">F-PLN SR 4 \uC774\uC0C1 \uC815\uBCF4</h3>${sr ? '<div class="lv">' + sr + "</div>" : '<div class="muted">\uC5C6\uC74C</div>'}
      ${o.release ? '<details style="margin-top:10px"><summary>\uB514\uC2A4\uD328\uCE58 \uB9B4\uB9AC\uC988 \uC804\uBB38</summary><pre>' + esc(o.release) + "</pre></details>" : ""}</div>
  </div>
  ${eqpHtml2()}
  <div class="sub melpart" id="melPart" style="margin-top:14px"><h3>MEL / CDL</h3><div class="muted">\uBD88\uB7EC\uC624\uB294 \uC911\u2026</div></div>
  <details class="sub" id="i_fir" style="margin-top:14px"><summary style="font-size:13px;font-weight:600">FIR \uD1B5\uACFC \xB7 ${fe.length}\uAC1C${slMin ? ' \xB7 <span class="slsum">\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00 ' + hm2(slMin) + "</span>" : ""}</summary>${firSum ? '<div class="firsum"><b>\uACBD\uC720 \uC9C0\uC5ED</b> ' + esc(firSum) + "</div>" : ""}${slTxt ? '<div class="firsum slline">' + esc(slTxt) + "</div>" : '<div class="firsum muted">\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00 \uAD6C\uAC04 \uC5C6\uC74C</div>'}<div class="scroll"><table><tr><th>FIR</th><th>\uC774\uB984</th><th>\uC9C0\uC5ED(\uD55C\uAE00)</th><th>\uC9C4\uC785\uC9C0\uC810</th><th class="n">Flight time</th><th class="n">UTC</th><th class="n">KST</th><th class="n">FPL EET</th></tr>${firs}</table></div></details>
  <div class="grid2" id="i_wx">
    <div class="sub">${wxBlk("\uCD9C\uBC1C \uAE30\uC0C1", ["DEPARTURE"], t0, "\uC608\uC815 \uCD9C\uBC1C")}${wxBlk("\uB3C4\uCC29 \uAE30\uC0C1", ["ARRIVAL", "DESTINATION"], t1, "\uC608\uC815 \uB3C4\uCC29")}</div>
    <div class="sub">${wxBlk("\uAD50\uCCB4\uACF5\uD56D \uAE30\uC0C1", ["ALTERNATE"], altT, "\uAD50\uCCB4 \uB3C4\uCC29")}<details style="margin-top:8px"><summary>\uD56D\uB85C \uACF5\uD56D \uAE30\uC0C1 (${o.wx.filter((w) => w.grp === "ENROUTE").length})</summary>${o.wx.filter((w) => w.grp === "ENROUTE").map((w) => '<div class="wx">' + wxHead2(w) + wxHi2(w.text) + "</div>").join("")}</details>
      <div class="muted" style="font-size:12px;margin-top:6px">\uC8FC\uD669 \uD45C\uC2DC = \uC608\uC815 \uC2DC\uAC01 \uC774\uC804\uC5D0 \uBC14\uB00C\uAE30 \uC2DC\uC791\uD55C \uAC00\uC7A5 \uAC00\uAE4C\uC6B4 BECMG \xB7 \uADF8 \uC2DC\uAC01\uC5D0 \uAC78\uB9AC\uB294 TEMPO/PROB \xB7 \uD574\uB2F9 \uC5C6\uC73C\uBA74 \uCCAB \uC904 TAF \xB7 \u21BB = \uC778\uD130\uB137\uC73C\uB85C \uCD5C\uC2E0 TAF\xB7METAR \uBC1B\uAE30</div></div>
  </div>
  <div class="sub atis" id="atis" style="margin-top:14px"></div>
  <div class="sub" style="margin-top:14px"><div class="row" style="justify-content:space-between"><h3 style="margin:0">\uACBD\uB85C</h3><button class="btn copy" data-copy="route">\uBCF5\uC0AC</button></div><pre style="margin-top:6px">${esc(o.routeStr || "")}</pre>
  ${eraListHtml2()}
  <div id="i_edto">${edtoHtml2()}</div>
</div>`;
    {
      const q = $("#i_eqp");
      if (q) q.addEventListener("toggle", (e) => {
        if (e.target !== q) return;
        LS.set("fb_eqp_" + fk2(), !q.open);
        const h = q.querySelector(".eqhint");
        if (h) h.textContent = q.open ? "\uD655\uC778 \uD6C4 \uC811\uAE30" : "\uD655\uC778\uD568 \xB7 \uB20C\uB7EC\uC11C \uD3BC\uCE58\uAE30";
      });
    }
    $("#info").querySelector("[data-copy=route]").onclick = (e) => copyText2(o.routeStr || "", e.target);
    $("#info").querySelectorAll("[data-gate]").forEach((i) => i.oninput = () => {
      const v = i.value.toUpperCase().trim();
      LS.set(gateKey2(i.dataset.gate), v);
      LS.set(gateKey2(i.dataset.gate) + "_m", !!v);
      if (!v) liveFetch(true);
      gateTags2();
    });
    {
      const ai = $("#atdIn");
      if (ai) {
        ai.onkeydown = (e) => {
          if (e.key === "Enter") ai.blur();
        };
        ai.onchange = () => {
          let v = ai.value.replace(/[^0-9]/g, "");
          if (/^\d{3}$/.test(v)) v = "0" + v;
          if (v && !(/^\d{4}$/.test(v) && +v.slice(0, 2) < 24 && +v.slice(2) < 60)) {
            toast2("ATD\uB294 UTC 3~4\uC790\uB9AC\uB85C \uB123\uC5B4\uC8FC\uC138\uC694 (\uC608: 712 \uB610\uB294 0712)", true);
            ai.value = LS.get(atdKey2(), "") || "";
            return;
          }
          LS.set(atdKey2(), v || null);
          CR.t0 = v || S.ofp.etdZ || "";
          adj = [];
          const y = window.pageYOffset;
          renderInfo2();
          renderCrew2();
          window.scrollTo(0, y);
          progUpd2();
          toast2(v ? "ATD " + v + "Z \uC801\uC6A9 \xB7 \uB3C4\uCC29 \uC2DC\uAC01\uACFC CREW REST \uCD9C\uBC1C \uC2DC\uAC01\uC744 \uBC14\uAFE8\uC2B5\uB2C8\uB2E4" : "ATD\uB97C \uC9C0\uC6E0\uC2B5\uB2C8\uB2E4 \xB7 ETD \uAE30\uC900\uC73C\uB85C \uB3CC\uC544\uAC11\uB2C8\uB2E4");
        };
      }
    }
    {
      const et = $("#edType");
      if (et) et.onchange = () => {
        const m = LS.get("fb_edto_type", {});
        m[S.ofp.reg] = et.value;
        LS.set("fb_edto_type", m);
        const y = window.pageYOffset;
        renderInfo2();
        renderMap2();
        window.scrollTo(0, y);
      };
    }
    {
      const xi = $("#xfIn");
      if (xi) xi.onchange = () => {
        const v = Math.max(0, Math.round(+xi.value || 0));
        LS.set(xfKey2(), v);
        const y = window.pageYOffset;
        renderInfo2();
        window.scrollTo(0, y);
      };
    }
    gateTags2();
    renderMel();
    liveRender2();
    liveFetch(false);
    renderAtis2();
    wxBind2();
    briefBind2();
    keepDetails2($("#info"));
    $("#info").querySelectorAll("[data-era]").forEach((b) => b.onclick = () => {
      const ic = b.dataset.era, a = AP[ic], inf = $("#eraInfo"), on = b.classList.contains("sel");
      $("#info").querySelectorAll(".erab.sel").forEach((x) => x.classList.remove("sel"));
      if (on) {
        inf.innerHTML = '<span class="muted">ERA \uACF5\uD56D\uC744 \uB204\uB974\uBA74 \uACF5\uD56D \uC815\uBCF4\uAC00 \uB098\uD0C0\uB0A9\uB2C8\uB2E4</span>';
        return;
      }
      b.classList.add("sel");
      inf.innerHTML = '<b class="mono">' + esc(ic) + (a && a[3] ? " \xB7 " + esc(a[3]) : "") + "</b> " + esc(koName(ic)) + (enName(ic) ? ' <span class="muted">' + esc(enName(ic)) + "</span>" : "") + ' \u2014 \uACBD\uB85C\uC5D0\uC11C <b class="mono">' + (b.dataset.ed ? b.dataset.ed + " NM" : "?") + "</b>";
    });
  }, atdKey2 = function() {
    return "fb_atd_" + S.fl + "_" + dmy(S.ofp.etd.getTime());
  }, atdMs2 = function() {
    if (!S) return null;
    const v = LS.get(atdKey2(), "");
    const m = /^(\d{2})(\d{2})$/.exec(v || "");
    if (!m) return null;
    const e = S.ofp.etd.getTime(), d = new Date(e);
    let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +m[1], +m[2]);
    if (t - e > 12 * 36e5) t -= 864e5;
    else if (e - t > 12 * 36e5) t += 864e5;
    return t;
  }, depMs2 = function() {
    const a = atdMs2();
    return a != null ? a : S.ofp.etd.getTime();
  }, briefKey2 = function() {
    return "fb_brief_" + S.fl + "_" + dmy(S.ofp.etd.getTime());
  }, briefMin2 = function() {
    if (!S) return null;
    const v = LS.get(briefKey2(), null);
    return v != null && v > 0 ? v : null;
  }, etaEff2 = function() {
    const bm = briefMin2();
    return depMs2() + (bm != null ? bm : S.ofp.tripMin) * 6e4;
  }, toast2 = function(m, warn) {
    let e = $("#toast");
    if (!e) {
      e = document.createElement("div");
      e.id = "toast";
      document.body.appendChild(e);
    }
    e.textContent = m;
    e.className = "toast on" + (warn ? " warn" : "");
    clearTimeout(e._t);
    e._t = setTimeout(() => e.className = "toast", 5e3);
  }, briefBind2 = function() {
    const i = $("#briefIn");
    if (!i) return;
    i.onkeydown = (e) => {
      if (e.key === "Enter") i.blur();
    };
    i.onchange = () => {
      const v = i.value.trim(), o = S.ofp;
      if (!v) {
        LS.set(briefKey2(), null);
        CR.dur = hmStr(o.tripMin);
        adj = [];
        renderWxOnly2();
        renderCrew2();
        return;
      }
      const m = /^(\d{1,2})[:.]?(\d{2})$/.exec(v);
      if (!m || +m[2] > 59) {
        toast2("Briefing \uC2DC\uAC04 \uD615\uC2DD\uC774 \uB9DE\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4 (\uC608: 12:00)", true);
        i.value = briefMin2() != null ? hmStr(briefMin2()) : "";
        return;
      }
      const b = +m[1] * 60 + +m[2];
      if (b < o.tripMin) {
        toast2("\u26A0 Briefing " + hmStr(b) + "\uC774 TRIP " + hmStr(o.tripMin) + "\uBCF4\uB2E4 \uC9E7\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uD655\uC778\uD574 \uC8FC\uC138\uC694", true);
        i.value = briefMin2() != null ? hmStr(briefMin2()) : "";
        $("#briefW").innerHTML = '<span style="color:var(--red)">Briefing ' + esc(hmStr(b)) + "\uC774 TRIP " + hmStr(o.tripMin) + "\uBCF4\uB2E4 \uC9E7\uC544\uC11C \uC801\uC6A9\uD558\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4</span>";
        return;
      }
      LS.set(briefKey2(), b);
      CR.dur = hmStr(b);
      adj = [];
      renderWxOnly2();
      renderCrew2();
      toast2("Briefing " + hmStr(b) + " \uC801\uC6A9: \uB3C4\uCC29 \uC2DC\uAC01\uACFC CREW REST \uBE44\uD589\uC2DC\uAC04\uC774 \uBC14\uB00C\uC5C8\uC2B5\uB2C8\uB2E4");
    };
  }, edtoType2 = function() {
    const o = S.ofp, ov = LS.get("fb_edto_type", {})[o.reg];
    if (ov && EDTO_TBL[ov]) return ov;
    const t = String(o.acType || o.type || "").toUpperCase(), r = o.reg || "";
    if (/A35|A359|A35K/.test(t)) return "A350";
    if (/A33/.test(t)) return "A330";
    if (/A32|A21N|A321/.test(t)) return "A321";
    if (/BCS|A22/.test(t)) return "A220";
    if (/B78X|787-10/.test(t)) return "B787-10";
    if (/B789|B78|787/.test(t)) return "B787-9";
    if (/B77W|777-300ER/.test(t)) return "B777-300ER";
    if (/B77L|B77F|777F/.test(t)) return "B777F";
    if (/B773|777-300/.test(t)) return "B777-300";
    if (/B772|777-200|B77/.test(t)) return "B777-200";
    if (/B38M|737-8/.test(t)) return r === "HL8566" ? "B737-8 (HL8566)" : "B737-8";
    if (/B737|737-700/.test(t)) return "B737-700";
    if (/B739/.test(t)) return "B737-800/900ER";
    if (/B738|B73/.test(t)) return "B737-800/900ER";
    return "";
  }, edtoDist2 = function() {
    const ty = edtoType2(), T = EDTO_TBL[ty];
    if (!T) return { type: ty };
    const o = S.ofp, at = o.etd ? o.etd.getTime() : Date.now(), nw = at >= EDTO_NEW, min = o.edto && o.edto.min;
    const pick = (k) => nw && T.d2 && T.d2[k] != null ? T.d2[k] : T.d[k];
    let mx = min ? pick(min) : null, used = min;
    if (min && mx == null) {
      const ks = Object.keys(T.d).map(Number).filter((k) => k >= min).sort((a, b) => a - b);
      if (ks.length) {
        used = ks[0];
        mx = pick(used);
      }
    }
    return { type: ty, th: nw && T.th2 ? T.th2 : T.th, min, used, max: mx, newer: nw };
  }, geoCircle2 = function(lat, lonU, nm) {
    const R = 3440.065, d = nm / R, la1 = lat * Math.PI / 180, lo1 = lonU * Math.PI / 180, pts = [];
    for (let i = 0; i <= 180; i++) {
      const b = i * 2 * Math.PI / 180, la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(b));
      let lo2 = lo1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2));
      pts.push([la2 * 180 / Math.PI, lo2 * 180 / Math.PI]);
    }
    return pts;
  }, edtoRows2 = function() {
    const o = S.ofp, E = o.edto;
    if (!E) return null;
    const ll = (la, lo) => {
      const f = (v, d, P, M) => {
        const a = Math.abs(v), g = Math.floor(a + 1e-9), m = (a - g) * 60;
        return (v < 0 ? M : P) + String(g).padStart(d, "0") + " " + m.toFixed(1).padStart(4, "0");
      };
      return f(la, 2, "N", "S") + " " + f(lo, 3, "E", "W");
    };
    const off = E.ee[0] != null || E.ex[0] != null ? -1 : 0;
    const pts = (k) => o.wpts.map((w) => {
      const m = new RegExp("^" + k + "(\\d+)$").exec(w.id);
      return m ? { w, n: +m[1] } : null;
    }).filter(Boolean).sort((a, b) => a.n - b.n);
    const EEPs = pts("EEP").map((x) => __spreadProps(__spreadValues({}, x), { ap: E.ee[x.n + off] || "" })), EXPs = pts("EXP").map((x) => __spreadProps(__spreadValues({}, x), { ap: E.ex[x.n + off] || "" }));
    const etps = Object.keys(E.etp).map(Number).sort((a, b) => a - b).map((n) => {
      const e = E.etp[n], w = o.wpts.find((x) => x.id === "ETP" + n), t = /(\d{2})\.(\d{2})/.exec(e.ete || "");
      return { n, e, lat: w ? w.lat : e.lat, lon: w ? w.lon : e.lon, el: w ? w.el : t ? +t[1] * 60 + +t[2] : null };
    });
    for (const x of pts("ETP")) if (!etps.find((y) => y.n === x.n)) etps.push({ n: x.n, e: {}, lat: x.w.lat, lon: x.w.lon, el: x.w.el });
    etps.sort((a, b) => a.n - b.n);
    const first = etps[0], last2 = etps[etps.length - 1], rows = [];
    if (EEPs.length) {
      let pick = EEPs[0], note = "";
      if (first && first.e.a && pick.ap && pick.ap !== first.e.a && pick.ap !== first.e.b) {
        const bf = EEPs.filter((x) => first.el == null || x.w.el == null || x.w.el <= first.el), pool = bf.length ? bf : EEPs;
        const alt = pool.find((x) => x.ap === first.e.a) || pool.find((x) => x.ap === first.e.b);
        if (alt) {
          note = "EEP" + pick.n + " \uACF5\uD56D " + pick.ap + "\uC774(\uAC00) ETP" + first.n + "\uC5D0 \uC5C6\uC5B4 EEP" + alt.n + "\uB85C \uD45C\uC2DC";
          pick = alt;
        } else note = "\u26A0 EEP \uACF5\uD56D " + pick.ap + " \u2260 ETP" + first.n + " \uACF5\uD56D " + first.e.a + "/" + first.e.b;
      }
      rows.push({ k: "EEP", id: "EEP", lat: pick.w.lat, lon: pick.w.lon, c: ll(pick.w.lat, pick.w.lon), ap: pick.ap, el: pick.w.el, note });
    }
    etps.forEach((x, i) => {
      let ex = "", note = "";
      if (x.e.da) ex = x.e.da + "/" + x.e.db + " NM";
      if (x.e.cfr) ex += (ex ? " \xB7 " : "") + "CFR " + x.e.cfr.toLocaleString() + " / FOB " + x.e.fob.toLocaleString();
      if (E.crit === x.n) ex += (ex ? " \xB7 " : "") + "\uAC00\uC7A5 \uC5C4\uACA9\uD55C \uC5F0\uB8CC \uC870\uAC74";
      const pv = etps[i - 1];
      if (pv && pv.e.b && x.e.a && pv.e.b !== x.e.a) note = "\u26A0 ETP" + pv.n + " \uB450\uBC88\uC9F8 \uACF5\uD56D " + pv.e.b + " \u2260 ETP" + x.n + " \uCCAB \uACF5\uD56D " + x.e.a;
      rows.push({ k: "ETP", id: "ETP" + x.n, n: x.n, lat: x.lat, lon: x.lon, c: x.lat != null ? ll(x.lat, x.lon) : "", ap: x.e.a ? x.e.a + "/" + x.e.b : "", el: x.el, extra: ex, note });
    });
    if (EXPs.length) {
      let pick = EXPs[EXPs.length - 1], note = "";
      if (last2 && last2.e.b && pick.ap && pick.ap !== last2.e.b) {
        const af = EXPs.filter((x) => last2.el == null || x.w.el == null || x.w.el >= last2.el), pool = af.length ? af : EXPs;
        const alt = pool.slice().reverse().find((x) => x.ap === last2.e.b);
        if (alt) {
          note = "EXP" + pick.n + " \uACF5\uD56D " + pick.ap + "\uC774(\uAC00) ETP" + last2.n + " \uB9C8\uC9C0\uB9C9 \uACF5\uD56D\uACFC \uB2EC\uB77C EXP" + alt.n + "\uB85C \uD45C\uC2DC";
          pick = alt;
        } else note = "\u26A0 EXP \uACF5\uD56D " + pick.ap + " \u2260 ETP" + last2.n + " \uB9C8\uC9C0\uB9C9 \uACF5\uD56D " + last2.e.b;
      }
      rows.push({ k: "EXP", id: "EXP", lat: pick.w.lat, lon: pick.w.lon, c: ll(pick.w.lat, pick.w.lon), ap: pick.ap, el: pick.w.el, note });
    }
    rows.sort((a, b) => (a.el == null ? 1e9 : a.el) - (b.el == null ? 1e9 : b.el));
    return rows;
  }, edtoHtml2 = function() {
    const o = S.ofp, E = o.edto;
    if (!E) return '<div class="edtolist"><div class="edh"><b>EDTO</b><span class="muted">EDTO \uBE44\uD589 \uC544\uB2D8</span></div></div>';
    const elS = (m) => m == null ? "" : String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    const utc = (m) => m == null || !o.etd ? "" : hhmm(o.etd.getTime() + m * 6e4) + "Z";
    const rows = edtoRows2();
    const ED = edtoDist2();
    const head = "<b>EDTO</b>" + (E.min ? ' <span class="mono">' + E.min + "\uBD84</span>" : "") + (ED.th ? '<span class="edrng">' + esc(ED.type) + " \xB7 60\uBD84 " + ED.th.toLocaleString("en-US") + " NM" + (ED.max ? " \xB7 " + ED.used + "\uBD84 " + ED.max.toLocaleString("en-US") + " NM" : ED.min ? " \xB7 " + ED.min + "\uBD84 \uAC70\uB9AC \uC5C6\uC74C" : "") + "</span>" : '<span class="edrng muted">\uAE30\uC885 \uAC70\uB9AC\uD45C \uC5C6\uC74C' + (ED.type ? " (" + esc(ED.type) + ")" : "") + "</span>") + '<select id="edType" title="\uAE30\uC885\uC774 \uB2E4\uB974\uBA74 \uBC14\uAFB8\uC138\uC694">' + Object.keys(EDTO_TBL).map((k) => "<option" + (k === ED.type ? " selected" : "") + ">" + esc(k) + "</option>").join("") + (ED.type ? "" : '<option selected value="">\uAE30\uC885 \uC120\uD0DD</option>') + "</select>" + (E.suit.length ? '<span class="muted edsu">' + E.suit.map((x) => esc(x.ic) + " " + x.from + "\u2013" + x.to + "Z").join(" \xB7 ") + "</span>" : "");
    const t0 = o.etd ? o.etd.getTime() : Date.now();
    const at = (hm4) => {
      const d = new Date(t0);
      let v = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +hm4.slice(0, 2), +hm4.slice(2));
      if (v < t0 - 3 * 36e5) v += 864e5;
      return v;
    };
    const aps = [];
    rows.forEach((r) => (r.ap || "").split("/").forEach((a) => {
      if (/^[A-Z]{4}$/.test(a) && !aps.includes(a)) aps.push(a);
    }));
    E.suit.forEach((x) => {
      if (!aps.includes(x.ic)) aps.push(x.ic);
    });
    const wxh = aps.map((ic) => {
      const su = E.suit.find((x) => x.ic === ic);
      let a, b, lbl;
      if (su) {
        a = at(su.from);
        b = at(su.to);
        if (b < a) b += 864e5;
        lbl = su.from + "\u2013" + su.to + "Z";
      } else {
        const ts = rows.filter((r) => (r.ap || "").split("/").includes(ic) && r.el != null).map((r) => r.el);
        a = t0 + (Math.min(...ts) - 60) * 6e4;
        b = t0 + (Math.max(...ts) + 60) * 6e4;
        lbl = "\uD1B5\uACFC \xB11\uC2DC\uAC04 " + hhmm(a) + "\u2013" + hhmm(b) + "Z";
      }
      const w = o.wx.find((x) => x.icao === ic && x.kind === "TAF") || o.wx.find((x) => x.icao === ic);
      return '<div class="edwx"><div class="edwh"><b class="mono">' + esc(ic) + "</b>" + ((AP[ic] || [])[3] ? ' <span class="mono wxiata">' + esc(AP[ic][3]) + "</span>" : "") + ' <span class="muted">' + esc(koName(ic) || "") + '</span><span class="tag">' + lbl + "</span></div>" + (w ? wxEntry2(w, a, b, true) : '<div class="muted">OFP\uC5D0 \uAE30\uC0C1 \uC790\uB8CC \uC5C6\uC74C</div>') + "</div>";
    }).join("");
    const body = rows.map((r) => '<div class="edr ed-' + r.k + (r.k === "ETP" && E.crit === r.n ? " crit" : "") + '"><span class="mono edk">' + esc(r.id) + '</span><span class="mono edc">' + r.c + '</span><span class="mono eda">' + esc(r.ap || "\u2014") + '</span><span class="mono edt">' + (r.el != null ? "<span>" + elS(r.el) + '</span><span class="edar">\u279D</span><span>' + utc(r.el) + "</span>" : "") + "</span>" + (r.extra ? '<span class="muted ede">' + esc(r.extra) + "</span>" : "") + (r.note ? '<span class="ede edn' + (r.note[0] === "\u26A0" ? " warn" : "") + '">' + esc(r.note) + "</span>" : "") + "</div>").join("");
    const cfrNote = rows.some((r) => r.k === "ETP" && /CFR/.test(r.extra || "")) ? '<div class="edfn muted">CFR = Critical Fuel Required (EDTO \uC784\uACC4 \uC5F0\uB8CC: Critical Point\uC5D0\uC11C ERA\uAE4C\uC9C0 \uD68C\uD56D\uC5D0 \uD544\uC694\uD55C \uC5F0\uB8CC)<br>FOB = Fuel On Board (\uADF8 \uC9C0\uC810 \uC608\uC0C1 \uD0D1\uC7AC \uC5F0\uB8CC)</div>' : "";
    const thead = body ? '<div class="edr edhd"><span></span><span></span><span></span><span class="edt"><span>Flight time</span><span></span><span>UTC</span></span></div>' : "";
    return '<div class="edtowrap"><div class="edtolist"><div class="edh">' + head + "</div>" + thead + (body || '<div class="muted">EDTO \uC9C0\uC810 \uC815\uBCF4\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4</div>') + cfrNote + "</div>" + (wxh ? '<div class="edtowx"><div class="edh"><b>EDTO \uACF5\uD56D \uAE30\uC0C1</b><span class="muted edsu">\uC8FC\uD669 = EDTO \uC81C\uBAA9 \uC606 \uACF5\uD56D\uBCC4 \uC2DC\uAC04\uB300\uC5D0 \uD574\uB2F9\uD558\uB294 TAF \uC904</span></div>' + wxh + "</div>" : "") + "</div>";
  }, eraListHtml2 = function() {
    const R = S.A.route.dense, list = S.N.places.filter((p) => p.sec === "ERA");
    if (!list.length) return '<div class="eralist"><b>ERA</b><span class="muted">\uC5C6\uC74C</span></div>';
    const d = list.map((p) => {
      const a = AP[p.icao];
      let m = null;
      if (a && R.length) {
        m = 1e9;
        for (const q of R) {
          const x = OFPParser.hav([a[0], a[1]], [q[0], q[1] > 180 ? q[1] - 360 : q[1] < -180 ? q[1] + 360 : q[1]]);
          if (x < m) m = x;
        }
      }
      return { ic: p.icao, d: m };
    });
    const v = d.filter((x) => x.d != null), avg = v.length ? v.reduce((a, x) => a + x.d, 0) / v.length : null;
    return '<div class="eralist"><b>ERA</b> ' + d.map((x) => '<button class="mono erab' + (avg != null && x.d != null && x.d < avg ? " near" : "") + '" data-era="' + esc(x.ic) + '" data-ed="' + (x.d != null ? Math.round(x.d) : "") + '">' + esc(x.ic) + "</button>").join(" ") + (avg != null ? '<span class="eraavg">\uD3C9\uADE0 \uC774\uACA9 <b class="mono">' + Math.round(avg) + " NM</b> \xB7 \uC8FC\uD669 = \uD3C9\uADE0\uBCF4\uB2E4 \uAC00\uAE4C\uC6B4 \uACF5\uD56D</span>" : "") + '</div><div class="erainfo" id="eraInfo"><span class="muted">ERA \uACF5\uD56D\uC744 \uB204\uB974\uBA74 \uACF5\uD56D \uC815\uBCF4\uAC00 \uB098\uD0C0\uB0A9\uB2C8\uB2E4</span></div>';
  }, apLine2 = function(ic) {
    const a = AP[ic] || [];
    return '<b class="mono">' + esc(ic) + "</b>" + (a[3] ? ' <span class="mono wxiata">' + esc(a[3]) + "</span>" : "") + (koName(ic) ? ' <span class="wxko">' + esc(koName(ic)) + "</span>" : "");
  }, wxHead2 = function(w) {
    const ap = AP[w.icao] || [];
    return '<div class="wxt"><span class="mono"><b>' + esc(w.icao) + "</b></span>" + (ap[3] ? ' <span class="mono wxiata">' + esc(ap[3]) + "</span>" : "") + (koName(w.icao) ? ' <span class="wxko">' + esc(koName(w.icao)) + "</span>" : "") + ' <span class="mono wxkind">' + esc(w.kind || "") + "</span></div>";
  }, wxEntry2 = function(w, t, t2, noName) {
    const u = w.kind === "TAF" && WXU[w.icao] && WXU[w.icao].taf ? WXU[w.icao] : null;
    const txt = u ? tafNorm(u.taf) : w.text;
    const ap = AP[w.icao] || [], nm = noName ? "" : (ap[3] ? ' <span class="mono wxiata">' + esc(ap[3]) + "</span>" : "") + (koName(w.icao) ? ' <span class="wxko">' + esc(koName(w.icao)) + "</span>" : "");
    const head = '<div class="wxt"><span class="mono"><b>' + esc(w.icao) + "</b></span>" + nm + ' <span class="mono wxkind">' + esc(w.kind) + "</span>" + (u ? '<span class="wxat">\uAC31\uC2E0 ' + dmy(u.at) + " " + hhmm(u.at) + "Z" + (u.src ? " \xB7 " + esc(u.src) : "") + "</span>" : '<span class="wxat muted">OFP</span>') + (w.kind === "TAF" ? '<button class="wxre" data-wx="' + esc(w.icao) + '" title="\uCD5C\uC2E0 TAF \uBC1B\uAE30" aria-label="' + esc(w.icao) + ' \uAE30\uC0C1 \uC5C5\uB370\uC774\uD2B8">\u21BB</button>' : "") + "</div>";
    return '<div class="wx" data-wxbox="' + esc(w.icao) + '">' + head + (w.kind === "TAF" ? tafHtml2(txt, t, t2) : wxHi2(txt)) + (u && u.metar ? '<div class="tl metar">' + wxHi2(u.metar) + "</div>" : "") + '<div class="wxerr" data-wxerr="' + esc(w.icao) + '"></div></div>';
  }, wxBind2 = function() {
    document.querySelectorAll("#info [data-wx]").forEach((b) => b.onclick = async () => {
      const ic = b.dataset.wx, bx = b.closest(".wx"), er = bx ? bx.querySelector(".wxerr") : null;
      b.classList.add("spin");
      if (er) er.textContent = "";
      try {
        await wxFetch(ic);
        renderWxOnly2();
      } catch (e) {
        if (er) er.textContent = e instanceof TypeError ? "\uC678\uBD80 \uC811\uC18D\uC774 \uB9C9\uD600 \uC788\uC2B5\uB2C8\uB2E4 (\uD648 \uD654\uBA74 \uC571\uC5D0\uC11C \uC0AC\uC6A9)" : e.message;
      }
      b.classList.remove("spin");
    });
  }, renderWxOnly2 = function() {
    const y = window.scrollY;
    renderInfo2();
    window.scrollTo(0, y);
  }, renderAtis2 = function() {
    const el = $("#atis");
    if (!el || !S) return;
    const o = S.ofp, def = [o.dest, (o.alts[0] || {}).icao || "", o.dep];
    const L2 = ATIS.list.map((v, i) => v || def[i] || "");
    const got = L2.filter((ic) => ATIS.res[ic] && !ATIS.res[ic].err).length;
    el.innerHTML = '<details data-dk="atis_main" open><summary style="font-size:15px;font-weight:700">ATIS' + (got ? ' <span class="muted" style="font-size:12px;font-weight:400">\xB7 ' + got + "\uACF3 \uBC1B\uC74C</span>" : "") + '</summary><div class="muted" style="font-size:12px;margin-top:4px">ATIS.guru\uC758 D-ATIS \uAE00\uC790\uB97C \uAC00\uC838\uC640 \uBCF4\uC5EC\uC90D\uB2C8\uB2E4. \uC5C6\uC73C\uBA74 \uCD5C\uC2E0 METAR\uB85C \uB300\uC2E0\uD569\uB2C8\uB2E4</div><div class="row" style="margin:8px 0">' + L2.map((v, i) => '<input type="text" class="mono atin" data-ai="' + i + '" maxlength="4" value="' + esc(v) + '" placeholder="ICAO" autocapitalize="characters" style="width:92px">').join("") + '<button class="btn copy" id="atGo">ATIS \uBC1B\uAE30</button></div><div class="row atg">' + L2.filter((ic) => /^[A-Z]{4}$/.test(ic)).map((ic) => '<a class="btn copy" target="_blank" rel="noopener" href="https://atis.guru/atis/' + esc(ic) + '">ATIS.guru ' + esc(ic) + " \u2197</a>").join("") + '<span class="muted" style="font-size:11px">\uD56D\uACF5\uAE30\uAC00 \uC694\uCCAD\uD55C D-ATIS\uB9CC \uBAA8\uC774\uB294 \uCC38\uACE0\uC6A9 \uC0AC\uC774\uD2B8 (\uC6B4\uD56D\uC6A9 \uC544\uB2D8)</span></div>' + L2.map((ic) => {
      const r = ATIS.res[ic];
      if (!ic || !r) return "";
      return '<div class="atr"><div class="wxt"><span class="mono">' + esc(ic) + " " + esc(r.kind || "") + '</span><span class="wxat">' + (r.at ? "\uBC1B\uC74C " + hhmm(r.at) + "Z" : "") + "</span></div>" + (r.err ? '<div class="wxerr">' + esc(r.err) + "</div>" : "<pre>" + esc(r.text) + "</pre>") + "</div>";
    }).join("") + '<details style="margin-top:8px"><summary>ATIS \uC911\uACC4 \uC8FC\uC18C (\uC120\uD0DD)</summary><div class="muted" style="font-size:12px">ATIS.guru \uAE00\uC790\uB97C \uBABB \uBC1B\uC544\uC62C \uB54C\uB9CC \uD544\uC694\uD569\uB2C8\uB2E4. \uBCF8\uC778 Cloudflare Worker \uC8FC\uC18C\uB97C \uB123\uC73C\uBA74 \uAC00\uC7A5 \uC548\uC815\uC801\uC73C\uB85C \uBC1B\uC2B5\uB2C8\uB2E4 (README \uCC38\uACE0)</div><div class="row" style="margin-top:6px"><input type="text" id="atPx" value="' + esc(ATPX) + '" placeholder="https://xxx.workers.dev" style="flex:1 1 200px"><button class="btn copy" id="atPxS">\uC800\uC7A5</button></div></details><details style="margin-top:8px"><summary>\uAE30\uC0C1 \uC11C\uBC84 \uD0A4 (\uC120\uD0DD)</summary><div class="muted" style="font-size:12px">NOAA \uC11C\uBC84 \uC811\uC18D\uC774 \uB9C9\uD788\uB294 \uACBD\uC6B0\uC5D0\uB9CC \uD544\uC694\uD569\uB2C8\uB2E4. checkwxapi.com \uBB34\uB8CC \uD0A4</div><div class="row" style="margin-top:6px"><input type="text" id="wxKey" value="' + esc(WXKEY) + '" placeholder="CheckWX \uD0A4" style="flex:1 1 160px"><button class="btn copy" id="wxKeyS">\uC800\uC7A5</button></div></details></details>';
    keepDetails2(el);
    el.querySelectorAll(".atin").forEach((i) => {
      i.oninput = () => {
        ATIS.list[+i.dataset.ai] = i.value.toUpperCase().trim();
        LS.set("fb_atis", ATIS.list);
      };
      i.onchange = () => renderAtis2();
    });
    $("#atPxS").onclick = () => {
      ATPX = $("#atPx").value.trim().replace(/\/+$/, "");
      LS.set("fb_atis_px", ATPX);
      toast2 && toast2("\uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
    };
    $("#wxKeyS").onclick = () => {
      WXKEY = $("#wxKey").value.trim();
      LS.set("fb_wx_key", WXKEY);
    };
    $("#atGo").onclick = async (e) => {
      const b = e.target;
      b.textContent = "\uBC1B\uB294 \uC911\u2026";
      const cur = [...el.querySelectorAll(".atin")].map((i) => i.value.toUpperCase().trim()).filter((x) => /^[A-Z]{4}$/.test(x));
      for (const ic of cur) {
        try {
          ATIS.res[ic] = Object.assign(await atisFetch(ic), { at: Date.now() });
        } catch (er) {
          ATIS.res[ic] = { err: er instanceof TypeError ? "\uC678\uBD80 \uC811\uC18D\uC774 \uB9C9\uD600 \uC788\uC2B5\uB2C8\uB2E4 (\uD648 \uD654\uBA74 \uC571\uC5D0\uC11C \uC0AC\uC6A9)" : er.message, at: Date.now() };
        }
      }
      renderAtis2();
    };
  }, atisGuruParse2 = function(html, ic) {
    let h = html.replace(/<(script|style|noscript|svg|head)[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ");
    h = h.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?(p|div|h[1-6]|li|ul|ol|pre|section|article|header|footer|nav|tr|td|th|table|span class="?[^>]*time[^>]*)[^>]*>/gi, "\n");
    h = h.replace(/<[^>]+>/g, " ");
    const ta = document.createElement("textarea");
    ta.innerHTML = h;
    h = ta.value;
    const lines = h.split(/\n/).map((x) => x.replace(/[ \t ]+/g, " ").trim()).filter(Boolean);
    const isHead = (l) => l.length < 60 && /[a-z]/.test(l) && /^(arrival|departure|combined|arr|dep)?\s*(d-)?atis\b|^metar\b|^taf\b|^(arrival|departure) /i.test(l);
    const isWx = (l) => /^(METAR|SPECI|TAF)\b/.test(l) || new RegExp("^" + ic + " \\d{6}Z").test(l);
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (!isHead(l) || /^(metar|taf)/i.test(l)) continue;
      const body = [];
      let hd = l;
      for (let j = i + 1; j < lines.length && !isHead(lines[j]); j++) {
        const t = lines[j];
        if (isWx(t) || /unhandled error|^reload$|no atis available/i.test(t)) break;
        if (!body.length && (/^\d{2}:?\d{2} ?Z$/.test(t) || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})? ?UTC$/.test(t))) {
          hd += " \xB7 " + t;
          continue;
        }
        if (/[a-z]/.test(t)) {
          if (body.length) break;
          continue;
        }
        body.push(t);
      }
      if (body.length > 3 && body.every((x) => x.length < 50)) body.splice(0, body.length, body.join(" "));
      if (body.join(" ").length > 25 && /[A-Z]{3}/.test(body.join(" "))) out.push(hd + "\n" + body.join("\n"));
    }
    if (!out.length) {
      lines.forEach((l) => {
        if (l.length > 40 && l === l.toUpperCase() && !isWx(l) && /\b(ATIS|INFO|INFORMATION)\b/.test(l)) out.push(l);
      });
    }
    return out.length ? out.join("\n\n") : "";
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
  }, gateTags2 = function() {
    document.querySelectorAll("[data-gs]").forEach((e) => {
      const k = gateKey2(e.dataset.gs), v = LS.get(k, "");
      e.textContent = !v ? "" : LS.get(k + "_m", false) ? "\uC218\uB3D9" : "\uC790\uB3D9";
    });
  }, liveRender2 = function() {
    const el = $("#live");
    if (!el || !S) return;
    const o = S.ofp;
    const keyForm = '<div class="row" style="margin-top:6px"><input type="text" id="adbKey" placeholder="RapidAPI \uD0A4 \uBD99\uC5EC\uB123\uAE30" autocomplete="off" style="flex:1 1 160px" value="' + esc(LIVE.key) + '"><button class="btn copy" id="adbSave">\uC800\uC7A5</button></div>';
    if (!LIVE.key || LIVE.editKey) {
      el.innerHTML = '<div class="lh"><b>\uC2E4\uC2DC\uAC04 \uC815\uBCF4</b><span class="muted">\uAC8C\uC774\uD2B8 \xB7 \uAE30\uCCB4 \uC9C1\uC804 \uD3B8</span></div><div class="muted" style="font-size:12px">AeroDataBox(RapidAPI) \uBB34\uB8CC \uD0A4\uB97C \uB123\uC73C\uBA74 \uC778\uD130\uB137\uC774 \uB420 \uB54C \uAC8C\uC774\uD2B8\uC640 ' + esc(o.reg) + "\uC758 \uC9C1\uC804 \uD3B8\uC744 \uC790\uB3D9\uC73C\uB85C \uCC3E\uC544\uC635\uB2C8\uB2E4. \uD0A4\uB294 \uC774 \uAE30\uAE30\uC5D0\uB9CC \uC800\uC7A5\uB3FC\uC694.</div>" + keyForm;
      $("#adbSave").onclick = () => {
        LIVE.key = $("#adbKey").value.trim();
        LS.set("fb_adb_key", LIVE.key);
        LIVE.editKey = false;
        LIVE.fk = "";
        liveFetch(true);
      };
      return;
    }
    let body = "";
    if (LIVE.busy) body += '<div class="muted">\uCC3E\uB294 \uC911\u2026</div>';
    if (LIVE.err) body += '<div style="color:var(--amb);font-size:13px">' + esc(LIVE.err) + "</div>";
    const p = LIVE.prev;
    if (p) {
      const arr = p.arrival || {}, dep = p.departure || {}, ai = (arr.airport || {}).icao || "", di = (dep.airport || {}).icao || "";
      const ta = adbT(arr.runwayTime) || adbT(arr.revisedTime) || adbT(arr.predictedTime) || adbT(arr.scheduledTime);
      const off = ai ? offOf2(tzOf2(ai), ta || Date.now()) : 0, done = !!arr.runwayTime || /arrived/i.test(p.status || "");
      const loc = p.location && p.location.lat != null ? "\uBE44\uD589 \uC911 " + (+p.location.lat).toFixed(2) + ", " + (+p.location.lon).toFixed(2) + (p.location.altitude && p.location.altitude.feet ? " \xB7 " + Math.round(p.location.altitude.feet / 100) * 100 + "ft" : "") : done && ai ? ai + " \uC9C0\uC0C1" : "";
      body += '<div class="lp"><div class="mono"><b>' + esc(o.reg) + "</b> \uC9C1\uC804 \uD3B8 " + esc(p.number || "") + '</div><div class="lroute mono">' + esc(di) + " \u2192 " + esc(ai) + "</div><div>" + (done ? "\uB3C4\uCC29" : "\uB3C4\uCC29 \uC608\uC815") + ' <b class="mono">' + (ta ? ltFull(ta, off) + " LT" : "\u2013") + '</b> <span class="mono muted">' + (ta ? hhmm(ta) + "Z" : "") + '</span></div><div class="muted" style="font-size:12px">\uC0C1\uD0DC ' + esc(p.status || "\u2013") + (loc ? " \xB7 \uD604\uC7AC \uC704\uCE58 " + esc(loc) : "") + "</div></div>";
    } else if (LIVE.at && !LIVE.busy) body += '<div class="muted" style="font-size:13px">' + esc(o.reg) + "\uC758 \uC9C1\uC804 \uD3B8\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.</div>";
    if (LIVE.me && !LIVE.busy) {
      const d = LIVE.me.departure || {}, a = LIVE.me.arrival || {};
      body += '<div class="muted" style="font-size:12px;margin-top:4px">\uC774\uBC88 \uD3B8: \uCD9C\uBC1C ' + esc([d.terminal ? "T" + d.terminal : "", d.gate ? "GATE " + d.gate : ""].filter(Boolean).join(" ") || "\uAC8C\uC774\uD2B8 \uBBF8\uC815") + " \xB7 \uB3C4\uCC29 " + esc([a.terminal ? "T" + a.terminal : "", a.gate ? "GATE " + a.gate : ""].filter(Boolean).join(" ") || "\uAC8C\uC774\uD2B8 \uBBF8\uC815") + "</div>";
    }
    el.innerHTML = '<div class="lh"><b>\uC2E4\uC2DC\uAC04 \uC815\uBCF4</b><span class="muted">' + (LIVE.at ? hhmm(LIVE.at) + "Z \uAC31\uC2E0" : "") + (() => {
      const u = LS.get("fb_adb_use", null), ym = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7);
      return u && u.ym === ym ? " \xB7 \uC774\uBC88 \uB2EC \uC870\uD68C " + u.n + "\uD68C" : "";
    })() + '</span><button class="btn copy" id="adbRe" title="\uB2E4\uC2DC \uBC1B\uAE30 (\uC870\uD68C 2\uBC88 \uC0AC\uC6A9)">\u21BB \uB2E4\uC2DC \uBC1B\uAE30</button><button class="btn copy" id="adbKeyEd">\uD0A4</button></div>' + body;
    $("#adbRe").onclick = () => liveFetch(true);
    $("#adbKeyEd").onclick = () => {
      LIVE.editKey = true;
      liveRender2();
    };
  }, melType2 = function() {
    const t = (S.ofp.acType || S.ofp.type || "").toUpperCase();
    if (/A35|35[19K]/.test(t)) return "A350";
    if (/A33|33[239]/.test(t)) return "A330";
    if (/A38|388/.test(t)) return "A380";
    if (/A32|32[01N]/.test(t)) return "A321";
    if (/77/.test(t)) return "B777";
    if (/74/.test(t)) return "B747";
    if (/76/.test(t)) return "B767";
    return t;
  }, cdlOpt2 = function(text, L2) {
    if (!L2) return "";
    const parts = text.split(/\n\s*[–—-]\s*or\s*[–—-]\s*\n/i), i = L2.toUpperCase().charCodeAt(0) - 65;
    if (parts.length < 2 || i < 0 || i >= parts.length) return "";
    return parts[i].replace(/^\s*[a-z]\)\s*\n/i, "").replace(/\nRefer to [\s\S]*$/, "").replace(/^\n+/, "");
  }, openMel2 = function() {
    let ov = $("#melOv");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "melOv";
      ov.innerHTML = '<div class="melbar"><b>MEL / CDL</b><span class="muted" style="font-size:12px">OFP\uC758 MEL\xB7CDL \uC904\uC744 \uC790\uB3D9\uC73C\uB85C \uB123\uC5B4 \uC870\uD68C\uD569\uB2C8\uB2E4</span><button class="btn copy" id="melX">\uB2EB\uAE30</button></div><iframe id="melF" title="MEL / CDL"></iframe>';
      document.body.appendChild(ov);
      $("#melX").onclick = () => {
        ov.classList.remove("open");
        document.body.style.overflow = "";
        if (S) renderMel();
      };
    }
    $("#melF").src = "mel/melapp.html?t=" + Date.now() + (S ? "#ofp" : "");
    ov.classList.add("open");
    document.body.style.overflow = "hidden";
  }, vText2 = function(n) {
    const a = n.from ? dmy(n.from.getTime()) + " " + hhmm(n.from.getTime()) : "";
    const b = n.to ? dmy(n.to.getTime()) + " " + hhmm(n.to.getTime()) + (n.est ? " EST" : "") : n.toTxt;
    return a + " \u2013 " + b + (n.to ? "Z" : "");
  }, ntCard2 = function(n) {
    const t0 = S.ofp.etd.getTime();
    const eto = n.etoMin != null && n.dist != null && n.dist < 400 ? '<span class="v">\uCD5C\uADFC\uC811 ' + hhmm(t0 + n.etoMin * 6e4) + "Z \xB7 " + (n.etoFL ? "FL" + n.etoFL : n.etoPhase) + "</span>" : "";
    const fg = n.F ? '<span class="v">\uACE0\uB3C4 ' + esc(n.F) + " ~ " + esc(n.G) + "</span>" : "";
    const fd = isFold(n);
    return `<div data-k2="${esc(n.key)}" class="nt${fd ? " folded" : ""}${n.level === 1 && n.status === "outside" ? " dim" : ""}${AMM_SEC.includes(n.sec) ? " ammable" : ""}"${AMM_SEC.includes(n.sec) ? ' data-k="' + esc(n.key) + '"' : ""} id="nt-${esc(n.key.replace(/[^A-Z0-9]/gi, ""))}">
    <div class="h"><button class="star${isStar(n) ? " on" : ""}" data-star="${esc(n.key)}" aria-label="\uAD00\uC2EC \uB178\uD0D0 \uD45C\uC2DC">${isStar(n) ? "\u2605" : "\u2606"}</button><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span><span class="id">${esc(n.loc)} ${esc(n.id)}</span><span class="cat">${esc(n.cat)}</span>
    <span class="tag ${ST[n.status][1]}">${ST[n.status][0]}</span>${n.tags.map((t) => '<span class="tag">' + esc(t) + "</span>").join("")}
    ${n.shapes.length || n.segs.length ? '<button class="lnk" data-map="' + esc(n.key) + '">\uC9C0\uB3C4</button>' : ""}${AMM_SEC.includes(n.sec) ? '<button class="lnk amm-b" data-amm="' + esc(n.key) + '">AMM' + (ammRefs2(n).n ? " \u25CF" : "") + "</button>" : ""}<button class="nfold" data-fold="${esc(n.key)}" aria-label="\uC811\uAE30/\uD3BC\uCE58\uAE30">${fd ? "\u25B8" : "\u25BE"}</button></div>
    <div class="row" style="gap:12px;margin-top:3px"><span class="v">${esc(vText2(n))}</span>${n.D ? '<span class="v">D) ' + esc(n.D.replace(/\n/g, " ")) + "</span>" : ""}${fg}${eto}</div>
    ${n.why.length ? '<div class="why">' + esc(n.why.join(" \xB7 ")) + "</div>" : ""}
    ${n.also ? '<div class="why" style="color:var(--mut)">\uAC19\uC740 NOTAM: ' + esc(n.also.join(", ")) + " FIR\uC5D0\uB3C4 \uAC8C\uC7AC</div>" : ""}
    <div class="ko">${esc(n.sum)}</div>
    <details${n.level === 3 ? " open" : ""}><summary>\uC6D0\uBB38</summary><pre>${esc(n.body)}</pre></details>${abbrHtml2(n)}</div>`;
  }, abbrHtml2 = function(n) {
    if (!window.ABBR) return "";
    const T = ((n.E || n.body) + " " + (n.comment || "")).toUpperCase(), seen = [];
    for (const m of T.matchAll(/[A-Z][A-Z0-9\/-]{1,7}/g)) {
      const w = m[0].replace(/[-\/]+$/, "");
      if (ABBR[w] && !ABBR_SKIP.has(w) && !seen.includes(w)) seen.push(w);
    }
    if (!seen.length) return "";
    return '<div class="abbr"><b>\uC57D\uC5B4</b>' + seen.map((w) => '<span><i class="mono">' + esc(w) + "</i> " + esc(ABBR[w][1]) + " <small>(" + esc(ABBR[w][0]) + ")</small></span>").join("") + "</div>";
  }, starKey2 = function() {
    return "fb_star_" + S.fl + "_" + dmy(S.ofp.etd.getTime());
  }, stars2 = function() {
    if (!STARS) STARS = new Set(LS.get(starKey2(), []));
    return STARS;
  }, chkKey2 = function() {
    return "fb_kchk_" + S.fl + "_" + dmy(S.ofp.etd.getTime());
  }, chks2 = function() {
    return new Set(LS.get(chkKey2(), []));
  }, setChk2 = function(k, on) {
    const c = chks2();
    on ? c.add(k) : c.delete(k);
    LS.set(chkKey2(), [...c]);
    return c;
  }, keyChkPaint2 = function() {
    const c = chks2(), L2 = [...document.querySelectorAll("#keylist .key")];
    let n = 0;
    L2.forEach((r) => {
      const on = c.has(r.dataset.k);
      if (on) n++;
      r.classList.toggle("done", on);
      const b = r.querySelector(".kchk");
      if (b) {
        b.textContent = on ? "\u2713 \uD655\uC778\uC644\uB8CC" : "\uD655\uC778";
        b.setAttribute("aria-pressed", on);
      }
    });
    const h = $("#keyN");
    if (h) {
      h.textContent = L2.length ? "\uD655\uC778 " + n + " / " + L2.length + (n === L2.length ? " \xB7 \uBAA8\uB450 \uD655\uC778" : "") : "";
      h.classList.toggle("all", !!L2.length && n === L2.length);
    }
  }, toggleStar2 = function(k) {
    const st = stars2();
    st.has(k) ? st.delete(k) : st.add(k);
    LS.set(starKey2(), [...st]);
  }, renderNotam2 = function() {
    const L2 = S.N.list.filter((n) => !n.dup);
    const cnt = (l) => L2.filter((n) => n.level === l).length;
    const key = L2.filter((n) => n.level === 3 || n.level === 2 && n.status !== "outside" && n.sec !== "ERA" && n.sec !== "REFILE" && (n.sec !== "FIR" || n.shapes.length || n.segs.length)).sort((a, b) => order2(a) - order2(b) || b.level - a.level);
    const secs = ["ALL", ...new Set(L2.map((n) => n.sec))];
    const el = $("#notam");
    el.innerHTML = `<div class="nwrap"><div class="nleft"><div class="sumrow">
    <div class="box"><span class="lbl">\uC911\uC694</span><b style="color:#ff7d8a">${cnt(3)}</b></div><div class="box"><span class="lbl">\uC8FC\uC758</span><b style="color:var(--amb)">${cnt(2)}</b></div>
    <div class="box"><span class="lbl">\uCC38\uACE0</span><b>${cnt(1)}</b></div><div class="box"><span class="lbl">\uBE44\uD589 \uC911 \uC720\uD6A8</span><b style="color:var(--grn)">${L2.filter((n) => n.status === "active").length}</b></div>
    <div class="box"><span class="lbl">D) \uC2DC\uAC04 \uD655\uC778</span><b>${L2.filter((n) => n.status === "check").length}</b></div></div>
    <div class="lbl" style="margin-bottom:6px">\uD575\uC2EC \uCCB4\uD06C ${key.length}\uAC74 \u2014 \uB204\uB974\uBA74 \uD574\uB2F9 NOTAM\uC73C\uB85C \uC774\uB3D9 \xB7 \uC624\uB978\uCABD '\uD655\uC778'\uC744 \uB204\uB974\uBA74 \uD655\uC778\uC644\uB8CC \uD45C\uC2DC <span id="keyN" class="keyn"></span></div>
    <div class="keylist" id="keylist">${key.map((n) => `<div class="key" data-k="${esc(n.key)}" data-go="${esc(n.key.replace(/[^A-Z0-9]/gi, ""))}"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span><span class="mono" style="font-weight:700">${esc(SEC[n.sec] || n.sec)} ${esc(n.loc)}</span><span>${esc(n.sum)}${n.why.length ? ' <span class="why">' + esc(n.why.join(" \xB7 ")) + "</span>" : ""}</span><span class="w">${esc(n.id)}<button type="button" class="kchk">\uD655\uC778</button></span></div>`).join("") || '<div class="muted">\uC5C6\uC74C</div>'}</div>
    <div class="filters"><button class="fchip starc${NF.star ? " on" : ""}" id="starF">\u2605 \uAD00\uC2EC \uB178\uD0D0 \uBAA8\uC544\uBCF4\uAE30 <b id="starN">${stars2().size}</b></button>${[3, 2, 1].map((l) => `<button class="fchip${NF.lv.includes(l) ? " on" : ""}" data-lv="${l}">${LVL[l][0]}</button>`).join("")}
      <button class="fchip${NF.hideOut ? " on" : ""}" data-out="1">\uC2DC\uAC04 \uC678 \uC228\uAE30\uAE30</button>
      <select id="nfSec" aria-label="\uAD6C\uBD84">${secs.map((s) => `<option value="${s}"${NF.sec === s ? " selected" : ""}>${s === "ALL" ? "\uC804\uCCB4 \uAD6C\uBD84" : SEC[s] || s}</option>`).join("")}</select>
      <input type="search" id="nfQ" placeholder="\uAC80\uC0C9 (\uC608: RWY, ILS, W69)" value="${esc(NF.q)}" style="flex:1 1 180px"></div>
    <div id="nlist"></div></div>${ammPaneHtml2()}</div>`;
    ammInit2();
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
    $("#starF").onclick = (e) => {
      NF.star = !NF.star;
      e.currentTarget.classList.toggle("on", NF.star);
      renderNList2();
    };
    $("#nfQ").oninput = (e) => {
      NF.q = e.target.value;
      renderNList2();
    };
    el.querySelectorAll("#keylist .kchk").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const r = b.closest(".key"), k = r.dataset.k;
      setChk2(k, !chks2().has(k));
      keyChkPaint2();
      chkPaint2();
    });
    keyChkPaint2();
    el.querySelectorAll("[data-go]").forEach((k) => k.onclick = () => {
      NF.lv = [3, 2, 1];
      NF.hideOut = false;
      NF.sec = "ALL";
      NF.q = "";
      renderNotam2();
      const t = document.getElementById("nt-" + k.dataset.go);
      if (t) {
        const g = t.closest("details.grp");
        if (g) {
          g.open = true;
          GOPEN[g.dataset.g] = true;
        }
        if (t.dataset.k2) {
          FOLD[t.dataset.k2] = false;
          saveFold2();
          t.classList.remove("folded");
          const fb = t.querySelector("[data-fold]");
          if (fb) fb.textContent = "\u25BE";
        }
        {
          const go = () => window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top + window.pageYOffset - stkPx2() - 34));
          go();
          setTimeout(go, 300);
        }
        t.style.outline = "2px solid var(--teal)";
        setTimeout(() => t.style.outline = "", 1800);
        backBtn2(true);
      }
    });
    renderNList2();
    setStk2();
  }, backBtn2 = function(on) {
    let b = $("#backKey");
    if (!b) {
      b = document.createElement("button");
      b.id = "backKey";
      b.className = "backkey";
      b.textContent = "\u2191 \uD575\uC2EC \uCCB4\uD06C\uB85C";
      document.body.appendChild(b);
      b.onclick = () => {
        const a = document.querySelector('.top nav a[href="#s3"]');
        if (a) a.click();
        backBtn2(false);
      };
    }
    b.classList.toggle("on", !!on);
  }, stkPx2 = function() {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--stk"));
    return isNaN(v) ? hdrH2() + 10 : v + 6;
  }, setStk2 = function() {
    const th = ($(".top") || {}).offsetHeight || 52, f = $("#notam .filters");
    document.documentElement.style.setProperty("--toph", th + "px");
    document.documentElement.style.setProperty("--stk", th + (f ? f.offsetHeight : 0) + "px");
  }, placeIdx2 = function(n) {
    const i = S.N.places.findIndex((p) => p.sec === n.sec && p.icao === n.place);
    return i < 0 ? 999 : i;
  }, order2 = function(n) {
    return secRank(n.sec) * 1e4 + (n.sec === "FIR" && S.ofp.eet ? (S.ofp.eet.findIndex((e) => e.fir === n.place) + 1 || 99) * 10 : placeIdx2(n));
  }, renderNList2 = function() {
    const q = NF.q.trim().toUpperCase();
    const L2 = S.N.list.filter((n) => !n.dup && (NF.star ? isStar(n) : NF.lv.includes(n.level)) && !(NF.hideOut && n.status === "outside") && (NF.sec === "ALL" || n.sec === NF.sec) && (!q || (n.body + " " + n.key + " " + n.cat).toUpperCase().includes(q)));
    const groups = [];
    const PL = S.N.places.map((p, i) => ({ p, i })).sort((a, b) => secRank(a.p.sec) - secRank(b.p.sec) || (a.p.sec === "FIR" && S.ofp.eet ? (S.ofp.eet.findIndex((e) => e.fir === a.p.icao) + 1 || 99) - (S.ofp.eet.findIndex((e) => e.fir === b.p.icao) + 1 || 99) : 0) || a.i - b.i).map((x) => x.p);
    for (const p of PL) {
      const items = L2.filter((n) => n.sec === p.sec && n.place === p.icao).sort((a, b) => b.level - a.level);
      if (!items.length && (q || NF.star || NF.sec !== "ALL" || p.seeRef)) continue;
      groups.push({ p, items });
    }
    $("#nlist").innerHTML = groups.map(({ p, items }) => {
      const hi = items.filter((n) => n.level === 3).length, md = items.filter((n) => n.level === 2).length;
      const fw = p.sec === "FIR" && S.A.fw[p.icao] ? " \xB7 \uD1B5\uACFC " + S.A.fw[p.icao].map((w) => hhmm(S.ofp.etd.getTime() + w[0] * 6e4) + "\u2013" + hhmm(S.ofp.etd.getTime() + w[1] * 6e4)).join(", ") + "Z" : p.sec === "FIR" ? " \xB7 \uACBD\uB85C \uBBF8\uD1B5\uACFC" : "";
      const gk = p.sec + "_" + p.icao, gop = GOPEN[gk] != null ? GOPEN[gk] : p.sec === "DEP" || p.sec === "DEST" || NF.star || !!q;
      return `<details class="grp" data-g="${esc(gk)}"${gop ? " open" : ""}><summary><span class="tag">${esc(SEC[p.sec] || p.sec)}</span><span class="ic">${esc(p.icao)}</span><span class="muted" style="font-size:13px">${esc(p.name)}${esc(fw)}</span>
      <span style="margin-left:auto;display:flex;gap:6px">${hi ? '<span class="tag l3">' + hi + "</span>" : ""}${md ? '<span class="tag l2">' + md + "</span>" : ""}<span class="tag">${items.length}</span></span></summary>
      ${p.info.length ? '<div class="ginfo">' + esc(p.info.slice(0, 4).join("  \xB7  ")) + "</div>" : ""}${p.seeRef ? '<div class="ginfo">' + esc(p.seeRef) + "</div>" : ""}
      ${items.map(ntCard2).join("") || '<div class="nt muted">\uD574\uB2F9 NOTAM \uC5C6\uC74C</div>'}</details>`;
    }).join("") || '<div class="muted">\uC870\uAC74\uC5D0 \uB9DE\uB294 NOTAM\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.</div>';
    $("#nlist").querySelectorAll("[data-map]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      showOnMap2(b.dataset.map);
    });
    $("#nlist").querySelectorAll("details.grp").forEach((d) => d.addEventListener("toggle", () => {
      GOPEN[d.dataset.g] = d.open;
      saveFold2();
      const lim = stkPx2(), top = d.getBoundingClientRect().top;
      if (top < lim - 2) window.scrollTo(0, window.pageYOffset + top - lim - 4);
    }));
    keepDetails2($("#nlist"));
    $("#nlist").querySelectorAll("[data-fold]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      const c = b.closest(".nt"), f = !c.classList.contains("folded");
      FOLD[b.dataset.fold] = f;
      c.classList.toggle("folded", f);
      b.textContent = f ? "\u25B8" : "\u25BE";
      saveFold2();
    });
    $("#nlist").querySelectorAll("[data-star]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      toggleStar2(b.dataset.star);
      const on = stars2().has(b.dataset.star);
      b.classList.toggle("on", on);
      b.textContent = on ? "\u2605" : "\u2606";
      $("#starN").textContent = stars2().size;
    });
    $("#nlist").querySelectorAll("[data-amm]").forEach((b) => b.onclick = (e) => {
      e.stopPropagation();
      showAmm2(b.dataset.amm);
    });
    $("#nlist").querySelectorAll(".nt[data-k]").forEach((c) => c.addEventListener("click", (e) => {
      if (e.target.closest("summary,button,a,input,pre")) return;
      showAmm2(c.dataset.k);
    }));
  }, ammRefs2 = function(n) {
    if (n._amm) return n._amm;
    const T = ((n.E || n.body) + "").toUpperCase().replace(/\s+/g, " ");
    const R = { rwy: /* @__PURE__ */ new Set(), twy: /* @__PURE__ */ new Set(), std: /* @__PURE__ */ new Set(), pts: [] };
    for (const m of T.matchAll(/\bRWY\s*(\d{2}[LRC]?)(?:\s*\/\s*(\d{2}[LRC]?))?/g)) {
      R.rwy.add(m[1]);
      if (m[2]) R.rwy.add(m[2]);
    }
    const tok = "[A-Z]{1,2}\\d{0,3}[A-Z]?(?![A-Z0-9])";
    for (const m of T.matchAll(new RegExp("\\b(?:TWYS?|TAXIWAYS?|TAXILANES?)\\s+(" + tok + "(?:\\s*(?:,|&|/|\\bAND\\b)\\s*(?:TWY\\s+)?" + tok + ")*)", "g")))
      for (const t of m[1].split(/\s*(?:,|&|\/|\bAND\b|\bTWY\b)\s*/)) if (t && !STOP.has(t) && /^[A-Z]{1,2}\d{0,3}[A-Z]?$/.test(t)) R.twy.add(t);
    const st = "(?:NR\\.?\\s*)?[A-Z]{0,2}\\d{1,4}[A-Z]?(?![A-Z0-9])";
    for (const m of T.matchAll(new RegExp("\\b(?:(?:ACFT|AIRCRAFT|PRKG|PARKING)\\s+)?(?:STANDS?|GATES?|SPOTS?|BAYS?)\\s*:?\\s*(" + st + "(?:\\s*(?:,|&|\\bAND\\b|-)\\s*" + st + ")*)", "g")))
      for (const t of m[1].split(/\s*(?:,|&|\bAND\b)\s*/)) {
        const v = t.replace(/^NR\.?\s*/, "");
        if (/^[A-Z]{0,2}\d{1,4}[A-Z]?$/.test(v)) R.std.add(v);
      }
    for (const s of n.shapes || []) if (s.kind !== "poly" && (!S || !AP[n.place] || OFPParser.hav(s.c, [AP[n.place][0], AP[n.place][1]]) < 8)) R.pts.push(s.c);
    R.n = R.rwy.size + R.twy.size + R.std.size + R.pts.length;
    return n._amm = R;
  }, ammNeeded2 = function() {
    const o = S.ofp, order3 = ["DEP", "DEST", "ALTN", "REFILE", "ERA"], out = [];
    const add = (i, sec) => {
      if (i && !out.some((x) => x[0] === i)) out.push([i, sec]);
    };
    add(o.dep, "DEP");
    add(o.dest, "DEST");
    o.alts.forEach((a) => add(a.icao, "ALTN"));
    add(o.rifApt, "REFILE");
    for (const sec of order3) for (const p of S.N.places) if (p.sec === sec && S.N.list.some((n) => n.place === p.icao && n.sec === sec && !n.coad && ammRefs2(n).n)) add(p.icao, sec);
    return out;
  }, ammPaneHtml2 = function() {
    const aps = ammNeeded2();
    return `<aside class="amm" id="amm"><div class="ammdrag" id="ammDrag" title="\uB04C\uC5B4\uC11C \uD06C\uAE30 \uC870\uC808 \xB7 \uB450 \uBC88 \uB204\uB974\uBA74 \uD06C\uAC8C/\uC6D0\uB798\uB300\uB85C"><i></i></div><div class="ammh"><b>AMM</b><select id="ammSel">${aps.map(([i, r]) => `<option value="${esc(i)}">${esc(SEC[r] || r)} ${esc(i)}</option>`).join("")}</select>
    <button class="btn copy" id="ammDl">AMM \uB2E4\uC6B4\uB85C\uB4DC</button><button class="btn copy ammstop" id="ammStop" hidden>\u25A0 \uB2E4\uC6B4\uB85C\uB4DC \uC911\uC9C0</button><span id="ammSt" class="ammst"></span><button class="btn copy ammx" id="ammX" aria-label="\uB2EB\uAE30">\uB2EB\uAE30</button></div>
    <div class="ammgot" id="ammGot"></div><div class="ammuse" id="ammUse"></div>
    <div id="ammMap"></div><div id="ammInfo" class="ammi">\uACF5\uD56D NOTAM\uC744 \uB204\uB974\uBA74 \uAD00\uB828 \uD65C\uC8FC\uB85C\xB7\uC720\uB3C4\uB85C\xB7\uC8FC\uAE30\uC7A5\uC774 \uC5EC\uAE30\uC5D0 \uD45C\uC2DC\uB429\uB2C8\uB2E4.</div></aside>`;
  }, ammInit2 = function() {
    AMM.map = null;
    $("#ammSel").onchange = (e) => ammShow(e.target.value, null);
    $("#ammX").onclick = () => $("#amm").classList.remove("open");
    $("#ammDl").onclick = () => {
      AMM.paused = false;
      ammGo(true);
    };
    $("#ammStop").onclick = () => {
      AMM.stop = true;
      AMM.paused = true;
      clearTimeout(AMM.rt);
      AMM.rt = null;
      ammStatus();
    };
    ammDragInit2();
    AMM.dl = async () => {
      if (AMM.busy) return;
      clearTimeout(AMM.rt);
      AMM.rt = null;
      AMM.stop = false;
      AMM.busy = true;
      ammStatus();
      let fail = 0;
      for (const [i] of ammNeeded2()) {
        if (AMM.stop) break;
        if (await ammHave(i)) continue;
        let ok = false;
        for (let t = 0; t < 2 && !ok && !AMM.stop; t++) {
          if (navigator.onLine === false) break;
          try {
            await ammData(i);
            ok = true;
          } catch (er) {
            await new Promise((r) => setTimeout(r, 2500 * (t + 1)));
          }
        }
        if (!ok) fail++;
        ammStatus();
        await new Promise((r) => setTimeout(r, 800));
      }
      AMM.busy = false;
      ammStatus();
      clearTimeout(AMM.rt);
      if (fail && !AMM.stop) {
        AMM.retries = (AMM.retries || 0) + 1;
        AMM.rt = setTimeout(() => {
          AMM.rt = null;
          ammGo(false);
        }, Math.min(60, 8 * AMM.retries) * 1e3);
        ammStatus();
      } else AMM.retries = 0;
    };
    if (!AMM.onl) {
      AMM.onl = true;
      window.addEventListener("online", () => {
        AMM.retries = 0;
        setTimeout(() => ammGo(false), 1500);
      });
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) setTimeout(() => ammGo(false), 1500);
      });
    }
    ammStatus();
    if (!AMM.auto) {
      AMM.auto = true;
      setTimeout(() => ammGo(false), 1200);
    }
  }, ammWifiMsg2 = function() {
  }, ammDragInit2 = function() {
    const h = $("#ammDrag"), wrap = document.querySelector(".nwrap");
    if (!h || !wrap) return;
    const wide = () => window.matchMedia("(min-width:1100px)").matches;
    const apply = () => {
      const v = LS.get("fb_ammw", null);
      if (v) document.documentElement.style.setProperty("--ammw", v.w + "%");
      const hv = LS.get("fb_ammh", null);
      if (hv) document.documentElement.style.setProperty("--ammhv", hv + "vh");
    };
    apply();
    let drag = null;
    h.onpointerdown = (e) => {
      e.preventDefault();
      drag = { x: e.clientX, y: e.clientY };
      try {
        h.setPointerCapture(e.pointerId);
      } catch (er) {
      }
      h.classList.add("on");
    };
    h.onpointermove = (e) => {
      if (!drag) return;
      if (wide()) {
        const r = wrap.getBoundingClientRect(), w = Math.min(75, Math.max(25, (r.right - e.clientX) / r.width * 100));
        document.documentElement.style.setProperty("--ammw", w.toFixed(1) + "%");
        drag.w = w;
      } else {
        const hv = Math.min(92, Math.max(30, (window.innerHeight - e.clientY) / window.innerHeight * 100));
        document.documentElement.style.setProperty("--ammhv", hv.toFixed(1) + "vh");
        drag.h = hv;
      }
    };
    const end = () => {
      if (!drag) return;
      if (drag.w) LS.set("fb_ammw", { w: +drag.w.toFixed(1) });
      if (drag.h) LS.set("fb_ammh", +drag.h.toFixed(1));
      drag = null;
      h.classList.remove("on");
      if (AMM.map) AMM.map.invalidateSize();
    };
    h.onpointerup = end;
    h.onpointercancel = end;
    h.ondblclick = () => {
      if (wide()) {
        const cur = (LS.get("fb_ammw", { w: 42 }) || {}).w || 42, w = cur > 55 ? 42 : 70;
        document.documentElement.style.setProperty("--ammw", w + "%");
        LS.set("fb_ammw", { w });
      } else {
        const cur = LS.get("fb_ammh", 62) || 62, hv = cur > 75 ? 62 : 88;
        document.documentElement.style.setProperty("--ammhv", hv + "vh");
        LS.set("fb_ammh", hv);
      }
      if (AMM.map) setTimeout(() => AMM.map.invalidateSize(), 50);
    };
  }, showAmm2 = function(key) {
    const n = S.N.list.find((x) => x.key === key);
    if (!n) return;
    document.querySelectorAll(".nt.sel").forEach((x) => x.classList.remove("sel"));
    const c = document.querySelector('.nt[data-k="' + CSS.escape(key) + '"]');
    if (c) c.classList.add("sel");
    $("#amm").classList.add("open");
    $("#ammSel").value = n.place;
    if (![...$("#ammSel").options].some((o) => o.value === n.place)) {
      const op = document.createElement("option");
      op.value = n.place;
      op.textContent = (SEC[n.sec] || n.sec) + " " + n.place;
      $("#ammSel").appendChild(op);
      $("#ammSel").value = n.place;
    }
    ammShow(n.place, n);
  }, ammLabels2 = function() {
    if (!AMM.map || !AMM.lbl) return;
    const z = AMM.map.getZoom();
    for (const [m, cls] of AMM.lbl) {
      const on = cls === "hit" || cls === "rw" || cls === "tw" && z >= 14.5 || cls === "sd" && z >= 16.5;
      if (on && !AMM.lay.hasLayer(m)) AMM.lay.addLayer(m);
      else if (!on && AMM.lay.hasLayer(m)) AMM.lay.removeLayer(m);
    }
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
    LY = { route: L.layerGroup(), wl: L.layerGroup(), fir: L.layerGroup(), area: L.layerGroup(), seg: L.layerGroup(), turb: L.layerGroup(), ap: L.layerGroup(), era: L.layerGroup(), edto: L.layerGroup(), edc: L.layerGroup(), sl: L.layerGroup() };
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
    for (const p of R.pts.filter((p4) => p4.firEntry)) {
      L.circleMarker([p.lat, p.lonU], { radius: 5, color: "#ffd27a", weight: 1.5, fillOpacity: 0 }).addTo(LY.fir);
      L.marker([p.lat, p.lonU], { pane: "labels", interactive: false, icon: L.divIcon({ className: "firlbl", html: esc(p.firEntry) + " " + esc(p.firName || ""), iconSize: null, iconAnchor: [-6, -8] }) }).addTo(LY.fir);
    }
    const mainAp = /* @__PURE__ */ new Set([o.dep, o.dest, ...o.alts.map((a) => a.icao), o.rifApt]);
    for (const p of S.N.places.filter((p4) => p4.sec === "ERA" && !mainAp.has(p4.icao))) {
      const a = AP[p.icao];
      if (!a) continue;
      L.marker([a[0], U(a[1])], { icon: L.divIcon({ className: "erabox", html: "<span>" + esc(p.icao) + "</span>", iconSize: null }) }).bindPopup("<b>ERA " + esc(p.icao) + "</b> " + esc(koName(p.icao))).addTo(LY.era);
    }
    {
      const fp = S.N.places.filter((p) => p.sec === "FIR").map((p) => p.icao), firstE = (R.pts.find((p) => p.firEntry && p.firEntry !== "ADIZ") || {}).firEntry;
      let cur = fp.find((f) => f !== firstE) || "";
      const runs = [];
      let run = null;
      const P = R.pts.map((p) => ({ p, ll: [p.lat, p.lonU] }));
      if (dest && R.pts[R.pts.length - 1].id !== o.dest) P.push({ p: { el: null }, ll: [dest[0], U(dest[1])] });
      for (let i = 0; i < P.length; i++) {
        const fe = P[i].p.firEntry;
        if (fe && fe !== "ADIZ" && !/ADIZ/.test(P[i].p.firName || "")) cur = fe;
        if (SLNO(cur) && i < P.length - 1) {
          if (!run) {
            run = { ll: [P[i].ll], a: P[i].p.el, firs: [] };
            runs.push(run);
          }
          if (!run.firs.includes(cur)) run.firs.push(cur);
          run.ll.push(P[i + 1].ll);
          run.b = P[i + 1].p.el;
        } else run = null;
      }
      const tE = (R.pts.filter((p) => p.el != null).pop() || {}).el;
      for (const r of runs) {
        const b2 = r.b != null ? r.b : tE, txt = "\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00 " + (r.a != null ? hhmm(t0 + r.a * 6e4) : "") + "\u2013" + (b2 != null ? hhmm(t0 + b2 * 6e4) : "") + "Z" + (r.a != null && b2 != null ? " (" + hmStr(b2 - r.a) + ")" : "");
        L.polyline(r.ll, { color: "#ff4d6d", weight: 14, opacity: 0.32, lineCap: "butt" }).bindPopup("<b>" + txt + "</b><br>" + esc(r.firs.join(" \xB7 ")) + " FIR").addTo(LY.sl);
        const m = r.ll[Math.floor(r.ll.length / 2)];
        L.marker(m, { icon: L.divIcon({ className: "sllbl", html: "<span>" + esc(txt) + "</span>", iconSize: null }) }).bindPopup("<b>" + txt + "</b><br>" + esc(r.firs.join(" \xB7 ")) + " FIR").addTo(LY.sl);
      }
      S.slRuns = runs.length;
    }
    if (o.edto) {
      const ED = edtoDist2(), rws = edtoRows2() || [], done = /* @__PURE__ */ new Set();
      const ring = (ic, nm, kind, tag) => {
        const a = AP[ic];
        if (!a || !nm || done.has(ic + nm)) return;
        done.add(ic + nm);
        const cU = U(a[1]), pts = geoCircle2(a[0], cU, nm), col = kind === "ETP" ? "#ffb547" : "#2ec4b6";
        L.polygon(pts, { color: col, weight: 1.6, opacity: 0.85, dashArray: kind === "ETP" ? "10 6" : "4 6", fillColor: col, fillOpacity: kind === "ETP" ? 0.04 : 0.06, interactive: false }).addTo(LY.edc);
        const top = pts[0];
        L.marker(top, { icon: L.divIcon({ className: "edrlbl" + (kind === "ETP" ? " etp" : ""), html: "<span>" + esc(ic) + " \xB7 " + tag + " " + nm.toLocaleString("en-US") + " NM</span>", iconSize: null }) }).addTo(LY.edc);
      };
      if (ED.th) for (const r of rws) {
        if (r.k === "EEP" && r.ap) ring(r.ap, ED.th, "EEP", "EEP 60\uBD84");
        if (r.k === "EXP" && r.ap) ring(r.ap, ED.th, "EXP", "EXP 60\uBD84");
      }
      if (ED.max) {
        for (const r of rws) if (r.k === "ETP" && r.ap) for (const ic of r.ap.split("/")) ring(ic, ED.max, "ETP", ED.used + "\uBD84");
      }
    }
    const aps0 = /* @__PURE__ */ new Set([o.dep, o.dest, ...o.alts.map((a) => a.icao), ...MF.era ? S.N.places.filter((p) => p.sec === "ERA").map((p) => p.icao) : []]);
    const er = edtoRows2() || [];
    for (const r of er) {
      if (r.lat == null) continue;
      const pt = [r.lat, U(r.lon)], col = r.k === "ETP" ? "#ffb547" : "#2ec4b6";
      for (const ic of (r.ap || "").split("/")) {
        const a = AP[ic];
        if (!a) continue;
        L.polyline([pt, [a[0], U(a[1])]], { color: col, weight: 1.6, opacity: 0.9, dashArray: "6 5", interactive: false }).addTo(LY.edto);
        if (!aps0.has(ic)) {
          L.circleMarker([a[0], U(a[1])], { radius: 5, color: col, weight: 2, fillColor: mp.ap, fillOpacity: 1 }).bindPopup("<b>EDTO " + esc(ic) + "</b> " + esc(koName(ic))).addTo(LY.edto);
          L.marker([a[0], U(a[1])], { pane: "labels", interactive: false, icon: L.divIcon({ className: "aplbl", html: esc(ic), iconSize: null, iconAnchor: [-8, 18] }) }).addTo(LY.edto);
          aps0.add(ic);
        }
      }
      L.marker(pt, { icon: L.divIcon({ className: "edbox ed-" + r.k, html: "<span>" + esc(r.id) + "</span>", iconSize: null }) }).bindPopup("<b>" + esc(r.id) + "</b> " + esc(r.c) + "<br>" + esc(r.ap || "") + (r.el != null ? "<br>" + hmStr(r.el) + " \u279D " + hhmm(t0 + r.el * 6e4) + "Z" : "")).addTo(LY.edto);
    }
    const aps = [[o.dep, "#4fd1a1"], [o.dest, "#4fd1a1"], ...o.alts.map((a) => [a.icao, "#ffb547"]), ...(o.rif || "").match(/\b[A-Z]{4}$/) ? [[(o.rif.match(/\b([A-Z]{4})$/) || [])[1], "#b07cff"]] : []];
    for (const [ic, c] of aps) {
      const a = AP[ic];
      if (!a) continue;
      L.circleMarker([a[0], U(a[1])], { radius: 6, color: c, weight: 2, fillColor: mp.ap, fillOpacity: 1 }).bindPopup("<b>" + esc(ic) + "</b> " + esc(a[4])).addTo(LY.ap);
      const role = ic === o.dep ? "\uCD9C\uBC1C" : ic === o.dest ? "\uB3C4\uCC29" : "";
      if (role) L.marker([a[0], U(a[1])], { pane: "labels", interactive: false, zIndexOffset: 900, icon: L.divIcon({ className: "aprole " + (role === "\uCD9C\uBC1C" ? "dep" : "arr") + (((AP[o.dep] || [])[1] != null && (AP[o.dest] || [])[1] != null ? U(AP[o.dep][1]) <= U(AP[o.dest][1]) === (role === "\uCD9C\uBC1C") : role === "\uCD9C\uBC1C") ? " toR" : " toL"), html: '<span class="ln"></span><span class="bx"><b>' + role + "</b> " + esc(ic) + (a[3] ? " \xB7 " + esc(a[3]) : "") + "<i>" + esc(koName(ic) || "") + "</i></span>", iconSize: null }) }).addTo(LY.ap);
      else L.marker([a[0], U(a[1])], { pane: "labels", interactive: false, icon: L.divIcon({ className: "aplbl", html: esc(ic), iconSize: null, iconAnchor: [-8, 18] }) }).addTo(LY.ap);
    }
    const idx = (id) => R.pts.findIndex((p) => p.id === id);
    for (const [a, b2] of o.turb || []) {
      const i = idx(a), j = idx(b2);
      if (i < 0 || j < 0) continue;
      const seg = R.pts.slice(Math.min(i, j), Math.max(i, j) + 1), ea = R.pts[i].el, eb = R.pts[j].el;
      const tt = (ea != null ? hmStr(ea) : "?") + " ~ " + (eb != null ? hmStr(eb) : "?");
      L.polyline(seg.map((p) => [p.lat, p.lonU]), { color: "#ffb547", weight: 9, opacity: 0.35, lineCap: "butt" }).bindPopup("\uB09C\uAE30\uB958 \uC608\uBCF4 " + esc(a) + " \u2192 " + esc(b2) + "<br>\uC774\uB959 \uD6C4 " + tt + " (" + hhmm(t0 + (ea || 0) * 6e4) + "\u2013" + hhmm(t0 + (eb || 0) * 6e4) + "Z)<br>" + esc(o.turbLvl)).addTo(LY.turb);
      const mid = seg[Math.floor(seg.length / 2)], mid2 = seg[Math.ceil((seg.length - 1) / 2)];
      L.marker([(mid.lat + mid2.lat) / 2, (mid.lonU + mid2.lonU) / 2], { pane: "labels", interactive: false, icon: L.divIcon({ className: "turblbl", html: "<span>" + esc(tt) + "</span>", iconSize: null }) }).addTo(LY.turb);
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
    for (const k in LY) if (k !== "wl" && (k !== "turb" || MF.turb) && (k !== "fir" || MF.fir) && (k !== "era" || MF.era) && (k !== "edto" || MF.edto) && (k !== "edc" || MF.edc) && (k !== "sl" || MF.sl)) LY[k].addTo(map);
    zoomLabels2();
    LY.route.bringToFront && LY.route.eachLayer((l) => l.bringToFront && l.bringToFront());
    const b = L.latLngBounds(ll);
    MAPFIT = null;
    if (b.isValid()) {
      if (map.getSize().x > 0 && map.getSize().y > 0) map.fitBounds(b, { padding: [20, 20] });
      else MAPFIT = b;
    }
    setTimeout(() => map.invalidateSize(), 80);
    const chips = [["lbl", "\uD3EC\uC778\uD2B8 \uC774\uB984 (\uD655\uB300 \uC2DC)"], ["fir", "FIR \uC9C4\uC785\uC810"], ["era", "ERA \uACF5\uD56D"], ...S.ofp.edto ? [["edto", "EDTO \uC9C0\uC810"], ["edc", "EDTO \uC6D0"]] : [], ...S.slRuns ? [["sl", "\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00"]] : [], ["turb", "\uB09C\uAE30\uB958 \uAD6C\uAC04"], ["near", "\uACBD\uB85C 150NM \uC774\uB0B4\uB9CC"], ["out", "\uC2DC\uAC04 \uC678 \uAD6C\uC5ED \uD3EC\uD568"], ["pts", "\uC88C\uD45C \uC810 \uD45C\uC2DC"]];
    $("#mapbar").innerHTML = chips.map(([k, t]) => `<button class="fchip${MF[k] ? " on" : ""}" data-mf="${k}">${t}</button>`).join("") + '<button class="btn copy" id="fitR">\uACBD\uB85C \uC804\uCCB4 \uBCF4\uAE30</button><button class="btn copy' + (GPS.watch != null ? " gpson" : "") + '" id="gpsB">\u{1F4CD} ' + (GPS.watch != null ? "\uD604\uC7AC \uC704\uCE58 \uB044\uAE30" : "\uD604\uC7AC \uC704\uCE58") + "</button>";
    $("#mapbar").querySelectorAll("[data-mf]").forEach((b2) => b2.onclick = () => {
      const k = b2.dataset.mf;
      MF[k] = !MF[k];
      LS.set("fb_mf_" + k, MF[k]);
      renderMap2();
    });
    $("#gpsB").onclick = () => gpsToggle2();
    if (GPS.last) gpsDraw2(GPS.last, true);
    $("#fitR").onclick = () => {
      map.invalidateSize();
      if (map.getSize().x) map.fitBounds(L.latLngBounds(ll), { padding: [20, 20] });
    };
    $("#legend").innerHTML = Object.values(KIND).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join("") + '<span><i style="background:' + MP().route + '"></i>\uACC4\uD68D \uACBD\uB85C</span><span><i style="background:#ffb547;opacity:.6"></i>\uB09C\uAE30\uB958 \uC608\uBCF4</span><span><i style="background:#ff4d5e"></i>\uD3D0\uC1C4\xB7\uC81C\uD55C \uD56D\uB85C \uAD6C\uAC04</span><span><i style="background:#c9a2ff"></i>ERA \uACF5\uD56D</span>' + (S.slRuns ? '<span><i style="background:#ff4d6d;opacity:.6"></i>\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00</span>' : "") + (S.ofp.edto ? '<span><i style="background:#2ec4b6"></i>EEP\xB7EXP \u2194 \uACF5\uD56D</span><span><i style="background:#ffb547"></i>ETP \u2194 \uACF5\uD56D</span>' : "") + '<span class="muted">\uC810\uC120 = \uBE44\uD589 \uC2DC\uAC04 \uC678</span>';
    const ar = list.filter((n) => S.layers[n.key] && (n.dist != null || n.segs.length)).sort((a, b2) => {
      var _a, _b;
      return ((_a = a.dist) != null ? _a : 0) - ((_b = b2.dist) != null ? _b : 0);
    });
    $("#arealist").innerHTML = `<details open><summary>\uC9C0\uB3C4\uC5D0 \uD45C\uC2DC\uB418\uB294 NOTAM ${ar.length}\uAC74 (\uACBD\uB85C\uC5D0\uC11C \uAC00\uAE4C\uC6B4 \uC21C)</summary><div class="scroll"><table class="alist"><tr><th>NOTAM</th><th>\uC885\uB958</th><th class="n">\uAC70\uB9AC</th><th class="n">\uCD5C\uADFC\uC811</th><th>\uACE0\uB3C4</th><th>\uC0C1\uD0DC</th></tr>
    ${ar.map((n) => `<tr data-k="${esc(n.key)}"><td class="mono"><span class="tag ${LVL[n.level][1]}">${LVL[n.level][0]}</span> ${esc(n.loc)} ${esc(n.id)}</td><td style="color:${KIND[n.akind || "O"][1]}">${n.segs.length && !n.shapes.length ? "\uD56D\uB85C \uAD6C\uAC04" : KIND[n.akind || "O"][0]}</td><td class="n">${n.dist != null ? Math.round(n.dist) + "NM" : "\uACBD\uB85C\uC0C1"}</td><td class="n">${n.etoMin != null ? hhmm(t0 + n.etoMin * 6e4) + "Z" : "\u2013"}</td><td class="mono" style="font-size:12px">${n.F ? esc(n.F + "~" + n.G) : "\u2013"}${n.levelHit === false ? ' <span class="muted">(\uBC94\uC704 \uBC16)</span>' : ""}</td><td><span class="tag ${ST[n.status][1]}">${ST[n.status][0]}</span></td></tr>`).join("")}</table></div></details>
    <details><summary>\uC6E8\uC774\uD3EC\uC778\uD2B8 \uD45C (${o.wpts.length})</summary><div class="scroll"><table><tr><th>\uD3EC\uC778\uD2B8</th><th class="n">\uC704\uB3C4</th><th class="n">\uACBD\uB3C4</th><th class="n">FL</th><th class="n">\uACBD\uACFC</th><th class="n">ETO</th><th class="n">\uC794\uC5EC\uC5F0\uB8CC</th><th>FIR</th></tr>
    ${o.wpts.map((p) => `<tr><td class="mono">${esc(p.id)}</td><td class="n">${p.lat.toFixed(3)}</td><td class="n">${p.lon.toFixed(3)}</td><td class="n">${esc(p.fl)}</td><td class="n">${p.el != null ? hmStr(p.el) : ""}</td><td class="n">${p.el != null ? hhmm(t0 + p.el * 6e4) + "Z" : ""}</td><td class="n">${p.rf ? fmtN(p.rf * (o.unitMul || 1)) : ""}</td><td class="mono">${esc(p.firEntry || "")}</td></tr>`).join("")}</table></div></details>`;
    $("#arealist").querySelectorAll("[data-k]").forEach((r) => r.onclick = () => showOnMap2(r.dataset.k));
    keepDetails2($("#arealist"));
  }, gpsBtn2 = function(t) {
    const b = $("#gpsB");
    if (!b) return;
    b.classList.toggle("gpson", GPS.watch != null);
    b.textContent = "\u{1F4CD} " + (t || (GPS.watch != null ? "\uD604\uC7AC \uC704\uCE58 \uB044\uAE30" : "\uD604\uC7AC \uC704\uCE58"));
  }, gpsToggle2 = function(on) {
    if (on === void 0) on = GPS.watch == null;
    if (!on) {
      if (GPS.watch != null) navigator.geolocation.clearWatch(GPS.watch);
      GPS.watch = null;
      GPS.last = null;
      if (GPS.l) GPS.l.clearLayers();
      gpsBtn2();
      return;
    }
    if (!navigator.geolocation) {
      toast2("\uC774 \uAE30\uAE30\xB7\uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 \uC704\uCE58 \uC815\uBCF4\uB97C \uC4F8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", 1);
      return;
    }
    GPS.first = true;
    gpsBtn2("\uC704\uCE58 \uCC3E\uB294 \uC911\u2026");
    GPS.watch = navigator.geolocation.watchPosition((p) => gpsDraw2(p), (e) => {
      const m = e.code === 1 ? "\uC704\uCE58 \uAD8C\uD55C\uC774 \uAEBC\uC838 \uC788\uC2B5\uB2C8\uB2E4. \uC124\uC815 \u203A \uAC1C\uC778\uC815\uBCF4 \uBCF4\uD638 \uBC0F \uBCF4\uC548 \u203A \uC704\uCE58 \uC11C\uBE44\uC2A4\uC5D0\uC11C Safari(\uB610\uB294 \uC774 \uC571)\uB97C \uD5C8\uC6A9\uD558\uC138\uC694" : e.code === 2 ? "\uC704\uCE58\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. GPS\uAC00 \uC5C6\uB294 Wi-Fi \uBAA8\uB378 \uC544\uC774\uD328\uB4DC\uB294 \uBE44\uD589 \uC911 \uC704\uCE58\uAC00 \uC548 \uC7A1\uD790 \uC218 \uC788\uC2B5\uB2C8\uB2E4" : "\uC704\uCE58 \uC751\uB2F5\uC774 \uB2A6\uC2B5\uB2C8\uB2E4. \uC7A0\uC2DC \uB4A4 \uB2E4\uC2DC \uC2DC\uB3C4\uD558\uC138\uC694";
      toast2(m, 1);
      if (e.code === 1) gpsToggle2(false);
      else gpsBtn2("\uD604\uC7AC \uC704\uCE58 \uB044\uAE30 (\uC2E0\uD638 \uB300\uAE30)");
    }, { enableHighAccuracy: true, maximumAge: 1e4, timeout: 6e4 });
    gpsBtn2("\uC704\uCE58 \uCC3E\uB294 \uC911\u2026");
  }, gpsDraw2 = function(p, redraw) {
    if (!map) return;
    GPS.last = p;
    if (!GPS.l) GPS.l = L.layerGroup();
    if (!map.hasLayer(GPS.l)) GPS.l.addTo(map);
    GPS.l.clearLayers();
    const c = p.coords, la = c.latitude, lo = U(c.longitude), acc = c.accuracy || 0;
    const hdg = c.heading != null && !isNaN(c.heading) ? c.heading : null, gs = c.speed != null && !isNaN(c.speed) ? c.speed * 1.943844 : null;
    if (acc > 0 && acc < 1e5) L.circle([la, lo], { radius: acc, color: "#3da5ff", weight: 1, fillColor: "#3da5ff", fillOpacity: 0.12, interactive: false }).addTo(GPS.l);
    let best = null;
    const R = S && S.A && S.A.route;
    const d = (a1, o1, a2, o2) => {
      const r = Math.PI / 180, x = Math.sin((a2 - a1) * r / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin((o2 - o1) * r / 2) ** 2;
      return 2 * 3440.065 * Math.asin(Math.min(1, Math.sqrt(x)));
    };
    if (R) for (const q of R.pts) {
      const v = d(c.latitude, c.longitude, q.lat, q.lon != null ? q.lon : q.lonU);
      if (!best || v < best.v) best = { v, q };
    }
    const ddm = (v, P, M, n) => {
      const a = Math.abs(v), g = Math.floor(a);
      return (v < 0 ? M : P) + String(g).padStart(n, "0") + " " + ((a - g) * 60).toFixed(1).padStart(4, "0");
    };
    const pop = '<b>\uD604\uC7AC \uC704\uCE58</b> <span class="muted">' + hhmm(p.timestamp || Date.now()) + 'Z</span><br><span class="mono">' + ddm(c.latitude, "N", "S", 2) + " " + ddm(c.longitude, "E", "W", 3) + "</span><br>\uC815\uD655\uB3C4 \xB1" + (acc >= 1852 ? (acc / 1852).toFixed(1) + " NM" : Math.round(acc) + " m") + (c.altitude != null ? " \xB7 \uACE0\uB3C4 " + Math.round(c.altitude * 3.28084).toLocaleString() + " ft" : "") + (gs != null ? " \xB7 GS " + Math.round(gs) + " kt" : "") + (hdg != null ? " \xB7 TRK " + String(Math.round(hdg)).padStart(3, "0") + "\xB0" : "") + (best ? '<br>\uAC00\uC7A5 \uAC00\uAE4C\uC6B4 \uC6E8\uC774\uD3EC\uC778\uD2B8 <b class="mono">' + esc(best.q.id) + "</b> " + Math.round(best.v) + " NM" + (best.q.el != null && S.ofp.etd ? " (\uACC4\uD68D " + hhmm(S.ofp.etd.getTime() + best.q.el * 6e4) + "Z)" : "") : "");
    const ic = L.divIcon({ className: "gpsme", html: hdg != null ? '<span class="gpsar" style="transform:translate(-50%,-50%) rotate(' + hdg + 'deg)">\u25B2</span>' : '<span class="gpsdot"></span>', iconSize: null });
    const mk = L.marker([la, lo], { icon: ic, zIndexOffset: 1e3 }).bindPopup(pop).addTo(GPS.l);
    gpsBtn2("\uD604\uC7AC \uC704\uCE58 \uB044\uAE30 \xB7 \xB1" + (acc >= 1852 ? (acc / 1852).toFixed(1) + "NM" : Math.round(acc) + "m"));
    if (GPS.first && !redraw) {
      GPS.first = false;
      if (map.getSize().x) map.setView([la, lo], Math.max(map.getZoom(), 5));
      mk.openPopup();
    }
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
    const c4 = $("#s4");
    if (c4.classList.contains("closed")) {
      c4.classList.remove("closed");
      const fb = c4.querySelector(".fold");
      if (fb) fb.textContent = "\uC811\uAE30";
      LS.set("fb_cards", [...document.querySelectorAll(".card.closed")].map((x) => x.id));
      MAPFIT = null;
    }
    c4.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => {
      map.invalidateSize();
      if (!map.getSize().x) return;
      const b = L.latLngBounds([]);
      lays.forEach((l2) => b.extend(l2.getBounds ? l2.getBounds() : l2.getLatLng()));
      if (b.isValid()) map.fitBounds(b.pad(1.2), { maxZoom: 8 });
      const l = lays.find((x) => map.hasLayer(x)) || lays[0];
      if (!map.hasLayer(l)) l.addTo(map);
      l.openPopup(l.getBounds ? l.getBounds().getCenter() : void 0);
    }, 350);
  }, rosterParse2 = function(pages) {
    const out = [];
    let cur = null, pend = null;
    const FL = /^\s*([A-Z0-9]{2}\d{1,4}[A-Z]?)\s+([A-Z]{3})\s+(?:(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})\s+)?([A-Z]{3})\s+(?:(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})\s+)?(\S+)\s+(.*)$/;
    const DT = /^\s*(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})\s*$/;
    const CR_ = /^\s*(CAP|FO|SO|FE|CP|SFO|F\/O)\s+([A-Z]{2,4})\s+(?:([PF]\d)\s+)?(\d{6,8})\s+(.+?)\s*$/;
    const crew = (t) => {
      const m = CR_.exec(t);
      if (m && cur) cur.crew.push({ rank: m[1], duty: m[2], code: m[3] || "", id: m[4], name: m[5].replace(/\s{2,}.*$/, "").trim() });
    };
    for (const pg of pages) for (const l of pg) {
      const d = DT.exec(l);
      if (d) {
        const v = d[1] + " " + d[2];
        if (cur && !cur.sta) cur.sta = v;
        else if (cur && !cur.std) cur.std = v;
        else pend = v;
        continue;
      }
      const m = FL.exec(l);
      if (m) {
        cur = { fl: m[1], from: m[2], std: m[3] ? m[3] + " " + m[4] : pend || "", to: m[5], sta: m[6] ? m[6] + " " + m[7] : "", ac: m[8], crew: [] };
        pend = null;
        out.push(cur);
        crew(m[9]);
        continue;
      }
      crew(l);
    }
    return out.filter((f) => f.std);
  }, rosterMatch2 = function() {
    if (!S) return null;
    const o = S.ofp, dIata = (AP[o.dep] || [])[3], aIata = (AP[o.dest] || [])[3], num = (S.fl.match(/\d+/) || [""])[0];
    const loc = ymd(o.etd.getTime(), offOf2(tzOf2(o.dep), o.etd.getTime()));
    const c = ROS.flights.filter((f) => f.from === dIata && f.to === aIata && f.std.slice(0, 10) === loc);
    return c.find((f) => (f.fl.match(/\d+/) || [""])[0] === num) || c[0] || null;
  }, rosterApply2 = function(setFmt) {
    const f = rosterMatch2();
    ROS.cur = f;
    if (!f) return false;
    const fly = f.crew.filter((c) => c.duty === "FLY");
    const n = fly.length, caps = fly.filter((c) => /^(CAP|CP)$/.test(c.rank)).length;
    if (setFmt) {
      CR.fmt = n >= 5 ? "5P" : n === 4 ? "2SET" : n === 3 ? "3P" : "2P";
      LS.set("fb_cr_fmt", CR.fmt);
      adj = [];
    }
    const used = {};
    for (const c of fly) {
      const r = CODE2ROLE[c.code];
      if (r && !used[r]) {
        used[r] = 1;
        names[r] = dispName(c);
      }
    }
    if (!used.A) {
      const p = fly.find((c) => /^(CAP|CP)$/.test(c.rank));
      if (p) names.A = dispName(p);
    }
    return true;
  }, rosterKeep22 = function(list) {
    const d = /* @__PURE__ */ new Date(), ym = (k) => {
      const x = new Date(d.getFullYear(), d.getMonth() + k, 1);
      return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0");
    };
    const keep = [ym(-1), ym(0), ym(1)], has = list.filter((f) => keep.includes((f.std || "").slice(0, 7)));
    if (has.length) return has;
    const last2 = list.map((f) => (f.std || "").slice(0, 7)).filter(Boolean).sort().pop();
    return last2 ? list.filter((f) => (f.std || "").slice(0, 7) === last2) : [];
  }, rosterMonths2 = function() {
    const ms = [...new Set(ROS.flights.map((f) => (f.std || "").slice(0, 7)).filter(Boolean))].sort();
    if (!ms.length) return "";
    const d = /* @__PURE__ */ new Date(), now = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"), last2 = ms[ms.length - 1];
    return '<span class="rosym">' + ms.map((m) => m.slice(2, 4) + m.slice(5, 7)).join(" \xB7 ") + " \uC790\uB8CC\uC788\uC74C</span>" + (last2 < now ? '<span class="rosold">\uCD5C\uC2E0\uC790\uB8CC \uCD94\uAC00 \uD544\uC694</span>' : "");
  }, csvCell2 = function(v) {
    v = String(v == null ? "" : v);
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }, csvParse2 = function(t) {
    const R = [];
    let r = [], c = "", q = false;
    t = t.replace(/^﻿/, "");
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) {
        if (ch === '"') {
          if (t[i + 1] === '"') {
            c += '"';
            i++;
          } else q = false;
        } else c += ch;
      } else if (ch === '"') q = true;
      else if (ch === "," || ch === "	" || ch === ";") {
        r.push(c);
        c = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && t[i + 1] === "\n") i++;
        r.push(c);
        R.push(r);
        r = [];
        c = "";
      } else c += ch;
    }
    if (c || r.length) {
      r.push(c);
      R.push(r);
    }
    return R.filter((x) => x.some((v) => v.trim()));
  }, knRows2 = function() {
    const en = {};
    ROS.flights.forEach((f) => (f.crew || []).forEach((c) => {
      if (c.id && c.name) en[c.id] = c.name;
    }));
    const m = LS.get("fb_kname_en", {});
    Object.assign(m, en);
    LS.set("fb_kname_en", m);
    return Object.keys(KNAME).sort().map((id) => [id, m[id] || "", KNAME[id]]);
  }, knImport2 = function(text) {
    const R = csvParse2(text);
    if (!R.length) return 0;
    let iId = 0, iEn = 1, iKo = 2, st = 0;
    const h = R[0].map((x) => x.trim());
    if (h.some((x) => /사번|ID|EMPL/i.test(x))) {
      st = 1;
      iId = h.findIndex((x) => /사번|ID|EMPL/i.test(x));
      const k = h.findIndex((x) => /한글|KOR/i.test(x));
      if (k >= 0) iKo = k;
      const e = h.findIndex((x) => /영문|ENG|NAME/i.test(x) && !/한글|KOR/i.test(x));
      iEn = e >= 0 ? e : -1;
      if (k < 0) iKo = h.length - 1;
    }
    const en = LS.get("fb_kname_en", {});
    let n = 0;
    for (const r of R.slice(st)) {
      const id = (r[iId] || "").trim(), ko = (r[iKo] || "").trim();
      if (!/^\d{4,10}$/.test(id) || !ko) continue;
      KNAME[id] = ko;
      if (iEn >= 0 && (r[iEn] || "").trim()) en[id] = r[iEn].trim();
      n++;
    }
    LS.set("fb_kname", KNAME);
    LS.set("fb_kname_en", en);
    return n;
  }, rosterPanel2 = function() {
    const f = ROS.cur;
    if (!f) return "";
    return '<details class="rosp" open><summary>' + esc(f.fl) + " " + esc(f.from) + "\u2192" + esc(f.to) + " \xB7 " + esc(f.std) + " LT \uCD9C\uBC1C \xB7 \uC2B9\uBB34\uC6D0 " + f.crew.length + '\uBA85 (\uD55C\uAE00 \uC774\uB984\uC744 \uB123\uC73C\uBA74 \uB2E4\uC74C\uBD80\uD130 \uC790\uB3D9\uC73C\uB85C \uD55C\uAE00\uB85C \uD45C\uC2DC)</summary><div class="scroll"><table><tr><th>\uC9C1\uCC45</th><th>\uADFC\uBB34</th><th>\uCF54\uB4DC</th><th>\uC0AC\uBC88</th><th>\uC774\uB984</th><th>\uD55C\uAE00 \uC774\uB984</th></tr>' + f.crew.map((c) => "<tr" + (c.duty !== "FLY" ? ' class="muted"' : "") + "><td>" + esc(c.rank) + "</td><td>" + esc(c.duty) + '</td><td class="mono">' + esc(c.code) + (CODE2ROLE[c.code] && c.duty === "FLY" ? " \u2192 " + CODE2ROLE[c.code] : "") + '</td><td class="mono">' + esc(c.id) + "</td><td>" + esc(c.name) + '</td><td><input type="text" data-kn="' + esc(c.id) + '" value="' + esc(KNAME[c.id] || "") + '" placeholder="\uD55C\uAE00 \uC774\uB984" style="width:120px;min-height:34px;padding:4px 8px"></td></tr>').join("") + "</table></div></details>";
  }, crewFromOfp2 = function() {
    const o = S.ofp, bm = briefMin2(), at = LS.get(atdKey2(), "");
    CR.t0 = /^\d{4}$/.test(at || "") ? at : o.etdZ || "";
    CR.dur = bm != null ? hmStr(bm) : o.tripMin != null ? hmStr(o.tripMin) : "";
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
      bnd.push(Math.ceil(abs / 5 - 1e-9) * 5 - t0 / 6e4);
    }
    let firstFix = 0;
    if (CR.fmt === "2SET" && bnd.length && bnd[0] < 120) {
      const tgt = Math.ceil((t0 / 6e4 + 120) / 5 - 1e-9) * 5 - t0 / 6e4;
      firstFix = tgt - bnd[0];
      for (let i = 0; i < bnd.length; i++) bnd[i] += firstFix;
    }
    const D = [];
    for (let i = 0; i <= bnd.length; i++) D.push((i < bnd.length ? bnd[i] : T) - (i ? bnd[i - 1] : 0));
    const pk = (p) => p.slice().sort().join("");
    for (let i = 0; i < bnd.length; i++) {
      let amt = (adj[i] || 0) * 5;
      if (!amt) continue;
      let j = -1;
      for (let k = seq.length - 1; k > i; k--) if (pk(seq[k]) === pk(seq[i])) {
        j = k;
        break;
      }
      if (j < 0) j = i + 1;
      amt = Math.max(Math.min(amt, D[j] - 5), 5 - D[i]);
      D[i] += amt;
      D[j] -= amt;
    }
    for (let i = 0, c = 0; i < bnd.length; i++) {
      c += D[i];
      bnd[i] = c;
    }
    for (let i = 0; i < bnd.length; i++) bnd[i] = Math.min(Math.max(bnd[i], (i ? bnd[i - 1] : 0) + 5), T - 5 * (bnd.length - i));
    const pts = [0, ...bnd, T];
    const segs = seq.map((p, i) => ({ s: pts[i], e: pts[i + 1], L: p[0], R: p[1], rest: f.crew.filter((c) => !p.includes(c)) }));
    return { T, t0, segs, f, firstFix };
  }, renderCrew2 = function() {
    const el = $("#crew"), f = FMT[CR.fmt];
    const o = S && S.ofp;
    const bOpts = [["dep", "\uC774\uB959 \uACF5\uD56D \uD604\uC9C0" + (o ? " (" + o.dep + ")" : "")], ["dest", "\uB3C4\uCC29 \uACF5\uD56D \uD604\uC9C0" + (o ? " (" + o.dest + ")" : "")], ["utc", "UTC (Z)"], ["kst", "\uD55C\uAD6D \uC2DC\uAC04 (KST)"]];
    el.innerHTML = `<div class="lbl">\uD3B8\uC870</div>
    <div class="fmt">${Object.entries(FMT).map(([k, v]) => `<button data-fmt="${k}" class="${CR.fmt === k ? "on" : ""}">${v.t}</button>`).join("")}</div>
    ${f.mid ? `<div class="ctl">
      <label>\uAD50\uB300 \uD69F\uC218 (1\uC778\uB2F9 \uD734\uC2DD)<select id="crR"><option value="1"${CR.rounds === 1 ? " selected" : ""}>1\uD68C (\uBC18\uBC18)</option><option value="2"${CR.rounds === 2 ? " selected" : ""}>2\uD68C</option><option value="3"${CR.rounds === 3 ? " selected" : ""}>3\uD68C</option></select></label>
      <label>\uC774\uB959 \uC2DC\uAC01 Z (${S && /^\d{4}$/.test(LS.get(atdKey2(), "") || "") ? "ATD \uAE30\uC900" : "ETD \uAE30\uC900"})<input type="text" id="crT0" inputmode="numeric" value="${esc(CR.t0)}" placeholder="1940"></label>
      <label>\uBE44\uD589\uC2DC\uAC04 (${S && briefMin2() != null ? "BRIEFING" : "OFP TRIP"})<input type="text" id="crDur" inputmode="numeric" value="${esc(CR.dur)}" placeholder="11:34"></label>
      <label>\uAD50\uB300 \uC2DC\uAC01 \uD45C\uC2DC \uAE30\uC900<select id="crB">${bOpts.map(([k, t]) => `<option value="${k}"${CR.basis === k ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
      ${f.mid.length > 1 ? `<label style="flex-direction:row;align-items:center;gap:6px;min-height:40px"><input type="checkbox" id="crSw"${CR.swap ? " checked" : ""}>\uD734\uC2DD \uC21C\uC11C \uBC14\uAFB8\uAE30</label>` : ""}
      <button class="btn" id="crReset">\uC218\uB3D9 \uC870\uC815 \uCD08\uAE30\uD654</button><button class="btn" id="crCopy">\uAD50\uB300\uD45C \uBCF5\uC0AC (\uADF8\uB9BC+\uAE00\uC790)</button></div>` : ""}
    <div class="rost"><label class="btn copy" for="rosFile">\u{1F465} \uC2B9\uBB34\uC6D0 \uBA85\uB2E8 PDF \uCD94\uAC00</label><input type="file" id="rosFile" accept="application/pdf,.pdf" hidden>${rosterMonths2()}<button class="btn copy" id="knEx" title="\uC0AC\uBC88\xB7\uC601\uBB38\xB7\uD55C\uAE00 \uC774\uB984\uC744 CSV \uD30C\uC77C\uB85C \uC800\uC7A5 (iCloud Drive\uC5D0 \uC800\uC7A5\uD558\uBA74 \uB2E4\uB978 \uC544\uC774\uD328\uB4DC\xB7SKD \uC571\uC5D0\uC11C \uAC00\uC838\uC624\uAE30)">\u21EA \uD55C\uAE00 \uC774\uB984 \uB0B4\uBCF4\uB0B4\uAE30</button><label class="btn copy" for="knFile" title="CSV \uD30C\uC77C\uC5D0\uC11C \uD55C\uAE00 \uC774\uB984 \uAC00\uC838\uC624\uAE30">\u21E9 \uAC00\uC838\uC624\uAE30</label><input type="file" id="knFile" accept=".csv,text/csv,text/plain,text/comma-separated-values" hidden><span class="muted" id="rosMsg">${esc(ROS.msg || "cwpCrewRosterReport PDF\uB97C \uB123\uC73C\uBA74 \uC774 \uBE44\uD589\uC758 \uC870\uC885\uC0AC\uAC00 \uC790\uB3D9\uC73C\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4")}</span></div>
    ${rosterPanel2()}
    <div class="names">${f.crew.map((k) => `<label>${ROLE[k][0]}<input type="text" data-nm="${k}" value="${esc(names[k] || "")}" placeholder="\uC774\uB984" autocomplete="off"></label>`).join("")}</div>
    <div id="crOut"></div>`;
    $("#knEx").onclick = () => knExport();
    $("#knFile").onchange = async (e) => {
      const fl = e.target.files[0];
      e.target.value = "";
      if (fl) {
        const n = knImport2(await fl.text());
        toast2(n ? "\uD55C\uAE00 \uC774\uB984 " + n + "\uBA85\uC744 \uAC00\uC838\uC654\uC2B5\uB2C8\uB2E4" : "\uAC00\uC838\uC62C \uC774\uB984\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", !n);
        renderCrew2();
      }
    };
    $("#rosFile").onchange = async (e) => {
      const fl = e.target.files[0];
      e.target.value = "";
      if (fl) await rosterLoad(fl);
    };
    el.querySelectorAll("[data-kn]").forEach((i) => i.onchange = () => {
      const id = i.dataset.kn, v = i.value.trim();
      if (v) KNAME[id] = v;
      else delete KNAME[id];
      LS.set("fb_kname", KNAME);
      rosterApply2(false);
      renderCrew2();
    });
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
      $("#crCopy").onclick = (e) => copyCrew(e.target);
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
    const dIc = S ? S.ofp.dest : "", dOff = S ? offOf2(tzOf2(dIc), t0 + T * 6e4) : 0;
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
    <div class="scroll"><table><tr><th>#</th><th>\uC2DC\uAC04 (${esc(blbl)})</th><th>Z</th><th>${esc(dIc)} \uD604\uC9C0 (${utcLbl(dOff)})</th><th class="n">\uAE38\uC774</th><th>\uC67C\uCABD</th><th>\uC624\uB978\uCABD</th><th>\uD734\uC2DD</th><th></th></tr>
    ${segs.map((s, i) => `<tr><td>${i + 1}</td><td style="font-weight:700">${hhmm(t0 + s.s * 6e4, off)}\u2013${hhmm(t0 + s.e * 6e4, off)}</td><td class="muted">${hhmm(t0 + s.s * 6e4)}\u2013${hhmm(t0 + s.e * 6e4)}</td><td class="dl">${S ? hhmm(t0 + s.s * 6e4, dOff) + "\u2013" + hhmm(t0 + s.e * 6e4, dOff) : ""}</td><td class="n">${hmStr(s.e - s.s)}</td>
      <td class="nm">${esc(who(s.L))}</td><td class="nm">${esc(who(s.R))}</td><td style="font-family:inherit">${s.rest.map((k) => esc(who(k))).join(", ")}</td>
      <td>${i < segs.length - 1 ? `<div class="adj"><button data-a="${i}" data-d="-1" aria-label="${i + 1}\uBC88 \uADFC\uBB34 5\uBD84 \uC904\uC774\uAE30">\u22125</button><button data-a="${i}" data-d="1" aria-label="${i + 1}\uBC88 \uADFC\uBB34 5\uBD84 \uB298\uB9AC\uAE30">+5</button></div>` : '<span class="muted" style="font-family:inherit">\uCC29\uB959</span>'}</td></tr>`).join("")}</table></div>
    <div class="note">\uC774\uCC29\uB959\uC740 PIC(\uC67C\uCABD) + \uBD80\uAE30\uC7A5 C(\uC624\uB978\uCABD) \xB7 \uC21C\uD56D \uC911 \uAE30\uC7A5 \uC624\uB978\uCABD \uCC29\uC11D \uAC00\uB2A5 \xB7 \uAD50\uB300 \uC2DC\uAC01 5\uBD84 \uB2E8\uC704 \uC62C\uB9BC \xB7 \u22125/+5\uB85C \uADF8 \uADFC\uBB34\uB97C \uC904\uC774\uAC70\uB098 \uB298\uB9AC\uBA74, \uAC19\uC740 \uC870\uC885\uC0AC \uC870\uC758 \uB9C8\uC9C0\uB9C9 \uADFC\uBB34\uAC00 \uADF8\uB9CC\uD07C \uBC18\uB300\uB85C \uC870\uC808\uB429\uB2C8\uB2E4 (\uAC19\uC740 \uC870\uAC00 \uB4A4\uC5D0 \uC5C6\uC73C\uBA74 \uBC14\uB85C \uB2E4\uC74C \uADFC\uBB34)${P.firstFix ? " \xB7 2SET \uCCAB \uADFC\uBB34\uB97C 2\uC2DC\uAC04 \uC774\uC0C1\uC73C\uB85C \uB9DE\uCD94\uBA70 " + P.firstFix + "\uBD84 \uB298\uB9AC\uACE0 \uB9C8\uC9C0\uB9C9 \uADFC\uBB34\uB97C \uADF8\uB9CC\uD07C \uC904\uC600\uC2B5\uB2C8\uB2E4" : ""}</div>`;
    out.querySelectorAll("[data-a]").forEach((b) => b.onclick = () => {
      const i = +b.dataset.a;
      adj[i] = (adj[i] || 0) + +b.dataset.d;
      renderCrewOut2();
    });
  }, crewCanvas2 = function() {
    const P = crewPlan2();
    if (!P) return null;
    const f = FMT[CR.fmt], { T, t0, segs } = P, [off, blbl] = basisOff2(t0);
    const dIc = S ? S.ofp.dest : "", dOff = S ? offOf2(tzOf2(dIc), t0 + T * 6e4) : 0;
    const order3 = f.crew.slice().sort((a, b) => "ABECD".indexOf(a) - "ABECD".indexOf(b));
    const W = 1100, sc = 2, F = '-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif', M = "ui-monospace,Menlo,Consolas,monospace";
    const rowH = 30, gTop = 92, gH = order3.length * rowH, tTop = gTop + gH + 64, tRow = 34;
    const H = tTop + tRow * (segs.length + 1) + 40;
    const cv = document.createElement("canvas");
    cv.width = W * sc;
    cv.height = H * sc;
    const c = cv.getContext("2d");
    c.scale(sc, sc);
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#0b1220";
    c.font = "800 22px " + F;
    c.textBaseline = "middle";
    c.fillText((S ? S.fl + "  " + S.ofp.dep + " \u2192 " + S.ofp.dest + "  " : "") + "CREW REST \xB7 " + f.t, 24, 30);
    c.fillStyle = "#5b6d86";
    c.font = "14px " + F;
    c.fillText("\uC774\uB959 " + hhmm(t0) + "Z \xB7 \uBE44\uD589\uC2DC\uAC04 " + hmStr(T) + " \xB7 \uD45C\uC2DC " + blbl + " \xB7 " + (dIc ? dIc + " \uD604\uC9C0 " + utcLbl(dOff) : ""), 24, 56);
    const gx = 170, gw = W - gx - 110, X = (m) => gx + m / T * gw;
    c.font = "12px " + M;
    c.fillStyle = "#5b6d86";
    c.textAlign = "center";
    [0, ...segs.map((x) => x.e)].forEach((t) => c.fillText(hhmm(t0 + t * 6e4, off), X(t), gTop - 12));
    const target = T * 2 / f.crew.length;
    order3.forEach((k, r) => {
      const y = gTop + r * rowH;
      let tot = 0;
      c.textAlign = "left";
      c.fillStyle = "#14213a";
      c.font = "700 14px " + F;
      c.fillText((k + " " + who(k)).slice(0, 16), 24, y + rowH / 2);
      c.fillStyle = "#eef2f7";
      c.fillRect(gx, y + 4, gw, rowH - 8);
      for (const sg of segs) {
        const side = sg.L === k ? "L" : sg.R === k ? "R" : null;
        if (!side) continue;
        tot += sg.e - sg.s;
        c.fillStyle = side === "L" ? "#0a6f80" : "#1aa3b8";
        c.fillRect(X(sg.s) + 1, y + 4, X(sg.e) - X(sg.s) - 1, rowH - 8);
        c.fillStyle = "#ffffff";
        c.font = "800 13px " + M;
        c.textAlign = "center";
        c.fillText(side, (X(sg.s) + X(sg.e)) / 2, y + rowH / 2);
      }
      c.textAlign = "right";
      c.fillStyle = "#14213a";
      c.font = "700 14px " + M;
      const d = Math.round(tot - target);
      c.fillText(hmStr(tot) + " " + (d >= 0 ? "+" : "") + d, W - 24, y + rowH / 2);
    });
    const o = S && S.ofp;
    c.strokeStyle = "#e09000";
    c.setLineDash([4, 4]);
    for (const t of [o && o.toc, o && o.tod]) if (t != null) {
      c.beginPath();
      c.moveTo(X(t), gTop);
      c.lineTo(X(t), gTop + gH);
      c.stroke();
    }
    c.setLineDash([]);
    const cols = [["#", 24, "left"], ["\uC2DC\uAC04 (" + blbl + ")", 54, "left"], ["Z", 250, "left"], [dIc + " \uD604\uC9C0", 400, "left"], ["\uAE38\uC774", 590, "right"], ["\uC67C\uCABD", 610, "left"], ["\uC624\uB978\uCABD", 740, "left"], ["\uD734\uC2DD", 870, "left"]];
    c.fillStyle = "#5b6d86";
    c.font = "700 13px " + F;
    cols.forEach(([t, x, a]) => {
      c.textAlign = a;
      c.fillText(t, x, tTop);
    });
    segs.forEach((sg, i) => {
      const y = tTop + tRow * (i + 1);
      if (i % 2 === 0) {
        c.fillStyle = "#f5f8fb";
        c.fillRect(16, y - tRow / 2, W - 32, tRow);
      }
      const v = [String(i + 1), hhmm(t0 + sg.s * 6e4, off) + "\u2013" + hhmm(t0 + sg.e * 6e4, off), hhmm(t0 + sg.s * 6e4) + "\u2013" + hhmm(t0 + sg.e * 6e4), hhmm(t0 + sg.s * 6e4, dOff) + "\u2013" + hhmm(t0 + sg.e * 6e4, dOff), hmStr(sg.e - sg.s), who(sg.L), who(sg.R), sg.rest.map(who).join(", ")];
      cols.forEach(([t, x, a], j) => {
        c.textAlign = a;
        c.fillStyle = j === 3 ? "#0d8a9e" : "#14213a";
        c.font = (j === 1 || j >= 5 ? "700 " : "") + (j >= 5 ? "14px " + F : "14px " + M);
        c.fillText(String(v[j]).slice(0, j === 7 ? 30 : 16), x, y);
      });
    });
    return cv;
  }, showCrewImg2 = function(cv, txt) {
    let ov = $("#crImg");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "crImg";
      document.body.appendChild(ov);
    }
    ov.innerHTML = '<div class="crimgbox"><div class="row" style="justify-content:space-between"><b>\uAD50\uB300\uD45C \uADF8\uB9BC</b><button class="btn copy" id="crImgX">\uB2EB\uAE30</button></div><div class="muted" style="font-size:13px;margin:6px 0">\uC774 \uD654\uBA74\uC5D0\uC11C\uB294 \uBC14\uB85C \uBCF5\uC0AC\uAC00 \uB9C9\uD600 \uC788\uC5B4\uC694. \uADF8\uB9BC\uC744 \uAE38\uAC8C \uB20C\uB7EC "\uBCF5\uC0AC" \uB610\uB294 "\uC0AC\uC9C4\uC5D0 \uC800\uC7A5"\uC744 \uC120\uD0DD\uD558\uC138\uC694.</div><img alt="\uAD50\uB300\uD45C" src="' + cv.toDataURL("image/png") + '"><button class="btn copy" id="crImgT" style="margin-top:8px">\uAE00\uC790\uB9CC \uBCF5\uC0AC</button></div>';
    ov.classList.add("on");
    $("#crImgX").onclick = () => ov.classList.remove("on");
    $("#crImgT").onclick = (e) => copyText2(txt, e.target);
  }, crewText2 = function() {
    const P = crewPlan2();
    if (!P) return "";
    const [off, blbl] = basisOff2(P.t0);
    const head = (S ? S.fl + " " + S.ofp.dep + "-" + S.ofp.dest + " " : "") + "CREW REST " + FMT[CR.fmt].t + " (" + blbl + ")";
    return head + "\n" + P.segs.map((s, i) => i + 1 + ". " + hhmm(P.t0 + s.s * 6e4, off) + "-" + hhmm(P.t0 + s.e * 6e4, off) + " (" + hmStr(s.e - s.s) + ") L " + who(s.L) + " / R " + who(s.R) + " / \uD734\uC2DD " + s.rest.map(who).join(", ")).join("\n");
  }, openHelp2 = function(hash) {
    let ov = $("#helpOv");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "helpOv";
      ov.innerHTML = '<div class="melbar"><b>Flight Brief ' + APP_VER + '</b><span class="muted" style="font-size:12px">\uC0AC\uC6A9\uC124\uBA85\uC11C</span><button class="btn copy" id="helpX">\uB2EB\uAE30</button></div><iframe id="helpF" title="\uC0AC\uC6A9\uC124\uBA85\uC11C"></iframe>';
      document.body.appendChild(ov);
      $("#helpX").onclick = () => {
        ov.classList.remove("open");
        document.body.style.overflow = "";
      };
    }
    $("#helpF").src = "help.html?v=" + encodeURIComponent(APP_VER) + "#" + (hash || "toc");
    ov.classList.add("open");
    document.body.style.overflow = "hidden";
  }, memoFk2 = function() {
    return S ? S.fl + "_" + dmy(S.ofp.etd.getTime()) : null;
  }, memoTk2 = function() {
    return MEMO.scope === "fl" && memoFk2() ? "fb_memo_" + memoFk2() : "fb_memo_all";
  }, memoIk2 = function() {
    return MEMO.scope === "fl" && memoFk2() ? "ink_" + memoFk2() : "ink_all";
  }, memoSync2 = function() {
    if (!S && MEMO.scope === "fl") MEMO.scope = "all";
    if (S) MEMO.scope = "fl";
    memoDotUpd();
    if ($("#memoOv") && $("#memoOv").classList.contains("open")) memoLoad();
  }, memoBuild2 = function() {
    let ov = $("#memoOv");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "memoOv";
    ov.innerHTML = `<div class="mmhead"><b>\u{1F4DD} \uBA54\uBAA8</b><div class="seg" id="mmScope"><button data-s="fl"></button><button data-s="all">\uACF5\uD1B5 \uBA54\uBAA8</button></div>
   <div class="seg" id="mmMode"><button data-m="txt">\u270F\uFE0F \uAE00\uC790</button><button data-m="ink">\u{1F58A} \uC190\uAE00\uC528</button></div><button class="btn copy" id="mmX">\uB2EB\uAE30</button></div>
   <div class="mmsub muted" id="mmSub"></div>
   <div class="mmbody" id="mmTxtW"><textarea id="mmTxt" placeholder="\uC5EC\uAE30\uC5D0 \uC801\uC73C\uC138\uC694. \uD39C\uC2AC\uB85C \uC368\uB3C4 \uAE00\uC790\uB85C \uBC14\uB01D\uB2C8\uB2E4(\uC190\uAE00\uC528 \uC785\uB825). \uC4F0\uB294 \uB300\uB85C \uC774 \uAE30\uAE30\uC5D0 \uC790\uB3D9 \uC800\uC7A5\uB429\uB2C8\uB2E4." spellcheck="false"></textarea></div>
   <div class="mmbody" id="mmInkW"><div class="inkbar">
     <button data-c="auto" class="cdot" title="\uAE30\uBCF8\uC0C9"><i style="background:var(--ink)"></i></button><button data-c="#ff4d6d" class="cdot" title="\uBE68\uAC15"><i style="background:#ff4d6d"></i></button><button data-c="#2f9bff" class="cdot" title="\uD30C\uB791"><i style="background:#2f9bff"></i></button><button data-c="#ffb547" class="cdot" title="\uC8FC\uD669"><i style="background:#ffb547"></i></button>
     <button data-t="erase" id="mmEr" title="\uC120 \uC9C0\uC6B0\uAC1C">\uC9C0\uC6B0\uAC1C</button><button id="mmUndo" title="\uB418\uB3CC\uB9AC\uAE30">\u21B6</button>
     <span class="pg"><button id="mmPrev">\u25C0</button><span id="mmPg" class="mono"></span><button id="mmNext">\u25B6</button><button id="mmAdd" title="\uC0C8 \uD398\uC774\uC9C0">\uFF0B</button></span>
     <button id="mmClr" class="danger">\uD398\uC774\uC9C0 \uC9C0\uC6B0\uAE30</button></div>
     <div class="inkwrap" id="mmInkBox"><canvas id="mmCv"></canvas></div>
     <div class="muted mmhint">\uD39C\uC2AC\uB85C \uC4F0\uBA74 \uC190\uBC14\uB2E5\xB7\uC190\uAC00\uB77D \uD130\uCE58\uB294 \uBB34\uC2DC\uD569\uB2C8\uB2E4. \uD39C\uC2AC\uC774 \uC5C6\uC73C\uBA74 \uC190\uAC00\uB77D\xB7\uB9C8\uC6B0\uC2A4\uB85C \uADF8\uB824\uC9D1\uB2C8\uB2E4.</div></div>`;
    document.body.appendChild(ov);
    $("#mmX").onclick = () => {
      memoSaveTxt2();
      ov.classList.remove("open");
      memoDotUpd();
    };
    $("#mmScope").onclick = (e) => {
      const b = e.target.closest("[data-s]");
      if (!b || b.disabled) return;
      memoSaveTxt2();
      MEMO.scope = b.dataset.s;
      memoLoad();
    };
    $("#mmMode").onclick = (e) => {
      const b = e.target.closest("[data-m]");
      if (!b) return;
      memoSaveTxt2();
      MEMO.mode = b.dataset.m;
      LS.set("fb_memo_mode", MEMO.mode);
      memoLoad();
    };
    const ta = $("#mmTxt");
    ta.oninput = () => {
      clearTimeout(MEMO.t);
      MEMO.t = setTimeout(memoSaveTxt2, 400);
    };
    ta.onblur = memoSaveTxt2;
    ov.querySelectorAll("[data-c]").forEach((b) => b.onclick = () => {
      MEMO.pen = b.dataset.c;
      MEMO.tool = "pen";
      inkBar2();
    });
    $("#mmEr").onclick = () => {
      MEMO.tool = MEMO.tool === "erase" ? "pen" : "erase";
      inkBar2();
    };
    $("#mmUndo").onclick = () => {
      const u = MEMO.undo.pop();
      if (!u) return;
      const pg = MEMO.ink.pages[u.p];
      if (u.add) pg.splice(pg.indexOf(u.add), 1);
      else if (u.rm) u.rm.forEach((x) => pg.push(x));
      else if (u.all) MEMO.ink.pages[u.p] = u.all;
      MEMO.page = u.p;
      inkSave2();
      inkDraw2();
    };
    $("#mmPrev").onclick = () => {
      if (MEMO.page > 0) {
        MEMO.page--;
        inkDraw2();
      }
    };
    $("#mmNext").onclick = () => {
      if (MEMO.page < MEMO.ink.pages.length - 1) {
        MEMO.page++;
        inkDraw2();
      }
    };
    $("#mmAdd").onclick = () => {
      MEMO.ink.pages.push([]);
      MEMO.page = MEMO.ink.pages.length - 1;
      inkSave2();
      inkDraw2();
    };
    $("#mmClr").onclick = (e) => {
      const b = e.currentTarget;
      if (!b.classList.contains("arm")) {
        b.classList.add("arm");
        b.textContent = "\uD55C \uBC88 \uB354 \uB204\uB974\uBA74 \uC9C0\uC6C1\uB2C8\uB2E4";
        setTimeout(() => {
          b.classList.remove("arm");
          b.textContent = "\uD398\uC774\uC9C0 \uC9C0\uC6B0\uAE30";
        }, 2500);
        return;
      }
      b.classList.remove("arm");
      b.textContent = "\uD398\uC774\uC9C0 \uC9C0\uC6B0\uAE30";
      const pg = MEMO.ink.pages[MEMO.page];
      if (!pg.length) return;
      MEMO.undo.push({ p: MEMO.page, all: pg.slice() });
      MEMO.ink.pages[MEMO.page] = [];
      inkSave2();
      inkDraw2();
    };
    inkInit2();
    window.addEventListener("resize", () => {
      if (!ov.classList.contains("open")) return;
      memoTop2();
      if (MEMO.mode === "ink") inkDraw2();
    });
    return ov;
  }, memoTop2 = function() {
    const ov = $("#memoOv");
    if (ov) ov.style.top = Math.ceil(($(".top") || {}).getBoundingClientRect ? $(".top").getBoundingClientRect().bottom : hdrH2()) + "px";
  }, memoOpen2 = function() {
    const ov = memoBuild2();
    if (!S) MEMO.scope = "all";
    memoTop2();
    ov.classList.add("open");
    memoLoad();
  }, memoSaveTxt2 = function() {
    const ta = $("#mmTxt");
    if (!ta) return;
    clearTimeout(MEMO.t);
    const k = memoTk2(), v = ta.value;
    if (v.trim()) LS.set(k, v);
    else localStorage.removeItem(k);
    memoDotUpd();
  }, inkSave2 = function() {
    const k = MEMO.ik;
    if (!k) return;
    if (MEMO.ink.pages.some((p) => p.length)) IDB.put(k, JSON.stringify(MEMO.ink));
    else IDB.del(k);
    memoDotUpd();
  }, inkBar2 = function() {
    const ov = $("#memoOv");
    if (!ov) return;
    ov.querySelectorAll("[data-c]").forEach((b) => b.classList.toggle("on", MEMO.tool === "pen" && b.dataset.c === MEMO.pen));
    $("#mmEr").classList.toggle("on", MEMO.tool === "erase");
    if (MEMO.ink) $("#mmPg").textContent = MEMO.page + 1 + " / " + MEMO.ink.pages.length;
  }, inkCol2 = function(c) {
    return c === "auto" ? getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#fff" : c;
  }, inkDraw2 = function() {
    const cv = $("#mmCv"), box = $("#mmInkBox");
    if (!cv || !MEMO.ink) return;
    const w = box.clientWidth, h = box.clientHeight, r = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) {
      cv.width = Math.round(w * r);
      cv.height = Math.round(h * r);
      cv.style.width = w + "px";
      cv.style.height = h + "px";
    }
    const g = cv.getContext("2d");
    g.setTransform(r, 0, 0, r, 0, 0);
    g.clearRect(0, 0, w, h);
    g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--line");
    g.lineWidth = 1;
    for (let y = 36; y < h; y += 36) {
      g.beginPath();
      g.moveTo(0, y + 0.5);
      g.lineTo(w, y + 0.5);
      g.stroke();
    }
    (MEMO.ink.pages[MEMO.page] || []).forEach((s) => inkStroke2(g, s, w));
    inkBar2();
  }, inkStroke2 = function(g, s, w) {
    const P = s.p;
    g.strokeStyle = inkCol2(s.c);
    g.lineCap = g.lineJoin = "round";
    if (P.length === 1) {
      g.fillStyle = g.strokeStyle;
      g.beginPath();
      g.arc(P[0][0] * w, P[0][1] * w, s.w * (0.5 + P[0][2]) / 2, 0, 7);
      g.fill();
      return;
    }
    for (let i = 1; i < P.length; i++) {
      g.lineWidth = s.w * (0.5 + (P[i][2] + P[i - 1][2]) / 2);
      g.beginPath();
      g.moveTo(P[i - 1][0] * w, P[i - 1][1] * w);
      g.lineTo(P[i][0] * w, P[i][1] * w);
      g.stroke();
    }
  }, inkInit2 = function() {
    const cv = $("#mmCv");
    let cur = null, rm = null;
    const pt = (e) => {
      const b = cv.getBoundingClientRect(), w = b.width;
      const pr = e.pointerType === "pen" ? e.pressure || 0.5 : 0.5;
      return [(e.clientX - b.left) / w, (e.clientY - b.top) / w, Math.max(0.1, Math.min(1, pr))];
    };
    const ok = (e) => {
      if (e.pointerType === "pen") {
        MEMO.penSeen = true;
        return true;
      }
      return !(e.pointerType === "touch" && MEMO.penSeen);
    };
    const eraseAt = (e) => {
      const b = cv.getBoundingClientRect(), w = b.width, x = e.clientX - b.left, y = e.clientY - b.top, pg = MEMO.ink.pages[MEMO.page];
      for (let i = pg.length - 1; i >= 0; i--) if (pg[i].p.some((q) => Math.hypot(q[0] * w - x, q[1] * w - y) < 14)) rm.push(pg.splice(i, 1)[0]);
    };
    cv.addEventListener("pointerdown", (e) => {
      if (!ok(e)) return;
      e.preventDefault();
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (er) {
      }
      if (MEMO.tool === "erase") {
        rm = [];
        eraseAt(e);
        inkDraw2();
        return;
      }
      cur = { c: MEMO.pen, w: 2.6, p: [pt(e)] };
      MEMO.ink.pages[MEMO.page].push(cur);
      inkDraw2();
    });
    cv.addEventListener("pointermove", (e) => {
      if (rm) {
        eraseAt(e);
        inkDraw2();
        return;
      }
      if (!cur) return;
      e.preventDefault();
      const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      const g = cv.getContext("2d"), w = cv.getBoundingClientRect().width;
      for (const x of ev.length ? ev : [e]) {
        const q = pt(x), l = cur.p[cur.p.length - 1];
        cur.p.push(q);
        inkStroke2(g, { c: cur.c, w: cur.w, p: [l, q] }, w);
      }
    });
    const end = () => {
      if (cur) {
        cur.p = cur.p.map((q) => [+q[0].toFixed(4), +q[1].toFixed(4), +q[2].toFixed(2)]);
        MEMO.undo.push({ p: MEMO.page, add: cur });
        cur = null;
        inkSave2();
      }
      if (rm) {
        if (rm.length) {
          MEMO.undo.push({ p: MEMO.page, rm });
          inkSave2();
        }
        rm = null;
      }
    };
    cv.addEventListener("pointerup", end);
    cv.addEventListener("pointercancel", end);
    cv.addEventListener("lostpointercapture", end);
  }, legs2 = function() {
    if (!S) return [];
    const o = S.ofp, ta = etaEff2();
    const L2 = [{ r: "\uCD9C\uBC1C", ic: o.dep, t: depMs2() }, { r: "\uB3C4\uCC29", ic: o.dest, t: ta }];
    (o.alts || []).forEach((a) => {
      if (a.icao && !L2.some((x) => x.ic === a.icao)) L2.push({ r: "\uAD50\uCCB4", ic: a.icao, t: ta + hmT(a.time) * 6e4 });
    });
    return L2;
  }, wxTok2 = function(s) {
    const r = { wind: null, vis: null, wx: [], cld: [], cavok: false, temp: null };
    for (const w of String(s || "").split(/\s+/)) {
      let m;
      if (m = /^(VRB|\d{3})(\d{2,3})(?:G(\d{2,3}))?(KT|MPS)$/.exec(w)) {
        const k = m[4] === "MPS" ? 1.944 : 1;
        r.wind = { d: m[1] === "VRB" ? null : +m[1], s: Math.round(+m[2] * k), g: m[3] ? Math.round(+m[3] * k) : null };
      } else if (/^\d{3}V\d{3}$/.test(w)) r.vv = w;
      else if (w === "CAVOK") {
        r.cavok = true;
        r.vis = 9999;
      } else if (/^\d{4}$/.test(w) && r.vis == null) r.vis = +w;
      else if ((m = /^(P|M)?(\d+)(?:\/(\d+))?SM$/.exec(w)) && r.vis == null) {
        const v = m[3] ? +m[2] / +m[3] : +m[2];
        r.vis = m[1] === "P" ? 9999 : Math.round(v * 1609);
      } else if (m = /^(FEW|SCT|BKN|OVC|VV)(\d{3})/.exec(w)) r.cld.push({ c: m[1], h: +m[2] * 100 });
      else if (m = /^(M?\d{2})\/(M?\d{2})?$/.exec(w)) r.temp = +m[1].replace("M", "-");
      else if (WXRE.test(w)) r.wx.push(w);
    }
    return r;
  }, tafGroups2 = function(text, ref) {
    const lines = tafNorm(text).split("\n"), G = [];
    for (const l of lines) {
      if (!G.length || /^(BECMG|TEMPO|PROB\d*|FM\d{6})/.test(l)) G.push(l);
      else G[G.length - 1] += " " + l;
    }
    return G.map((s, i) => {
      let st = null, en = null, kind = i === 0 ? "BASE" : s.split(/\s/)[0], m;
      if ((m = /FM(\d{2})(\d{2})(\d{2})/.exec(s)) && i > 0) {
        kind = "FM";
        st = tafDate2(+m[1], +m[2], +m[3], ref);
      } else if (m = /\b(\d{2})(\d{2})\/(\d{2})(\d{2})\b/.exec(s)) {
        st = tafDate2(+m[1], +m[2], 0, ref);
        en = tafDate2(+m[3], +m[4], 0, ref);
      }
      if (/^PROB/.test(s)) kind = "TEMPO";
      return { s: i === 0 ? s.replace(/^.*?\b\d{4}\/\d{4}\b/, "") : s.replace(/^(BECMG|TEMPO|PROB\d+( TEMPO)?|FM\d{6})\s*(\d{4}\/\d{4})?/, ""), kind, st, en };
    });
  }, tafAt2 = function(text, t) {
    const G = tafGroups2(text, t);
    if (!G.length) return null;
    let cur = wxTok2(G[0].s);
    const tempo = [];
    for (const g of G.slice(1)) {
      if (g.st == null) continue;
      if (g.kind === "FM" && t >= g.st) cur = wxTok2(g.s);
      else if (g.kind === "BECMG" && t >= g.st) {
        const x = wxTok2(g.s);
        if (x.wind) cur.wind = x.wind;
        if (x.vis != null) cur.vis = x.vis;
        if (x.wx.length || /NSW/.test(g.s)) cur.wx = x.wx;
        if (x.cld.length || /NSC|SKC|CAVOK/.test(g.s)) cur.cld = x.cld;
      } else if (g.kind === "TEMPO" && t >= g.st && (g.en == null || t < g.en)) tempo.push(Object.assign(wxTok2(g.s), { raw: g.s.trim() }));
    }
    const tx = [...text.matchAll(/\bT([XN])(M?\d{1,2})\/(\d{2})(\d{2})Z/g)].map((m) => ({ k: m[1], v: +m[2].replace("M", "-"), t: tafDate2(+m[3], +m[4], 0, t) })).sort((a, b) => a.t - b.t);
    let temp = null;
    if (tx.length) {
      const b = tx.filter((x) => x.t <= t).pop(), a = tx.find((x) => x.t > t);
      if (b && a) temp = Math.round(b.v + (a.v - b.v) * (t - b.t) / (a.t - b.t));
      else temp = (b || a).v;
    }
    return Object.assign(cur, { tempo, temp, tempSrc: temp != null ? "TAF TX/TN \uCD94\uC815" : "" });
  }, apWx2 = function(ic, t) {
    const u = WXU[ic] || {}, now = Date.now();
    const tafTxt = u.taf ? u.taf : ((S && S.ofp.wx || []).find((w) => w.icao === ic && w.kind === "TAF") || {}).text;
    const T = tafTxt ? tafAt2(tafTxt, t) : null;
    const M = u.metar && Math.abs(t - now) < 2 * 36e5 ? wxTok2(u.metar) : null;
    if (M) return Object.assign(M, { src: "METAR", raw: u.metar, tempo: T ? T.tempo : [], tempSrc: M.temp != null ? "METAR" : "" });
    if (T) {
      if (T.temp == null && u.metar) {
        const m2 = wxTok2(u.metar);
        if (m2.temp != null) {
          T.temp = m2.temp;
          T.tempSrc = "\uCD5C\uADFC METAR";
        }
      }
      return Object.assign(T, { src: u.taf ? "TAF (\uAC31\uC2E0)" : "TAF (OFP)" });
    }
    return null;
  }, wxKo2 = function(x) {
    if (!x) return "";
    const s = x.wx.join(" ");
    const out = [];
    if (/TS/.test(s)) out.push("\uB1CC\uC6B0");
    if (/FZRA|FZDZ/.test(s)) out.push("\uC5B4\uB294 \uBE44");
    else if (/SN/.test(s)) out.push(/RA/.test(s) ? "\uC9C4\uB208\uAE68\uBE44" : "\uB208");
    else if (/RA|SH/.test(s)) out.push("\uBE44");
    else if (/DZ/.test(s)) out.push("\uC774\uC2AC\uBE44");
    if (/FG/.test(s)) out.push("\uC548\uAC1C");
    else if (/BR/.test(s)) out.push("\uC605\uC740 \uC548\uAC1C");
    else if (/HZ|FU|DU|SA/.test(s)) out.push("\uC5F0\uBB34");
    if (!out.length) {
      const c = x.cld.map((c2) => c2.c);
      out.push(c.includes("OVC") ? "\uD750\uB9BC" : c.includes("BKN") ? "\uAD6C\uB984 \uB9CE\uC74C" : c.includes("SCT") ? "\uAD6C\uB984 \uC870\uAE08" : "\uB9D1\uC74C");
    }
    return out.join(", ");
  }, wxEn2 = function(x) {
    if (!x) return "";
    const s = x.wx.join(" ");
    if (/TS/.test(s)) return "thunderstorms";
    if (/FZRA|FZDZ/.test(s)) return "freezing rain";
    if (/SN/.test(s)) return /RA/.test(s) ? "sleet" : "snow";
    if (/RA|SH/.test(s)) return "rain";
    if (/DZ/.test(s)) return "drizzle";
    if (/FG/.test(s)) return "fog";
    if (/BR/.test(s)) return "mist";
    if (/HZ/.test(s)) return "haze";
    const c = x.cld.map((c2) => c2.c);
    return c.includes("OVC") ? "overcast" : c.includes("BKN") ? "mostly cloudy" : c.includes("SCT") ? "partly cloudy" : "clear";
  }, sunEl2 = function(ms, lat, lon) {
    const d = ms / 864e5 + 24405875e-1 - 2451545, g = (357.529 + 0.98560028 * d) * Math.PI / 180, q = 280.459 + 0.98564736 * d;
    const L2 = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI / 180, e = (23.439 - 36e-8 * d) * Math.PI / 180;
    const ra = Math.atan2(Math.cos(e) * Math.sin(L2), Math.cos(L2)), dec = Math.asin(Math.sin(e) * Math.sin(L2));
    const gmst = (18.697374558 + 24.06570982441908 * d) % 24, ha = (gmst * 15 + lon) * Math.PI / 180 - ra, la = lat * Math.PI / 180;
    return Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha)) * 180 / Math.PI;
  }, routeTrack2 = function() {
    if (!S || !S.A || !S.A.route) return [];
    const o = S.ofp, t0 = depMs2(), pts = S.A.route.pts.filter((p) => p.lat != null);
    const P = pts.map((p, i) => ({ el: p.el != null ? p.el : i === 0 ? 0 : null, lat: p.lat, lon: p.lonU != null ? p.lonU : p.lon }));
    const d = AP[o.dest];
    if (d && P.length && pts[pts.length - 1].id !== o.dest) P.push({ el: o.tripMin, lat: d[0], lon: d[1] });
    const K = P.filter((p) => p.el != null);
    if (K.length < 2) return [];
    const out = [];
    for (let i = 0; i < K.length - 1; i++) {
      const a = K[i], b = K[i + 1], n = Math.max(1, Math.round((b.el - a.el) / 2));
      for (let j = 0; j < n; j++) {
        const f = j / n;
        out.push({ t: t0 + (a.el + (b.el - a.el) * f) * 6e4, lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f });
      }
    }
    const z = K[K.length - 1];
    out.push({ t: t0 + z.el * 6e4, lat: z.lat, lon: z.lon });
    return out;
  }, sunInfo2 = function() {
    const T = routeTrack2();
    if (!T.length) return null;
    const ev = [], H = -0.833;
    let night = 0, prev = null;
    for (let i = 0; i < T.length; i++) {
      const p = T[i], e = sunEl2(p.t, p.lat, p.lon);
      const nt = isNight(p.t, p.lat, p.lon);
      if (i) {
        const dt = (p.t - T[i - 1].t) / 6e4;
        if (nt && prev.n) night += dt;
        else if (nt !== prev.n) night += dt / 2;
        if (prev.e < H !== e < H) {
          const f = (H - prev.e) / (e - prev.e);
          ev.push({ k: e > prev.e ? "rise" : "set", t: prev.t + (p.t - prev.t) * f, lat: prev.lat + (p.lat - prev.lat) * f, lon: prev.lon + (p.lon - prev.lon) * f });
        }
      }
      prev = { e, n: nt, t: p.t, lat: p.lat, lon: p.lon };
    }
    const startDay = sunEl2(T[0].t, T[0].lat, T[0].lon) >= H, endDay = prev.e >= H;
    return { ev, night: Math.round(night), startDay, endDay };
  }, apSun2 = function(ic, ms) {
    const a = AP[ic];
    if (!a) return null;
    const off = offOf2(tzOf2(ic), ms), d0 = new Date(ms + off * 6e4);
    const base = Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate()) - off * 6e4;
    let rise = null, set = null, pe = sunEl2(base, a[0], a[1]);
    for (let m = 5; m <= 1440; m += 5) {
      const t = base + m * 6e4, e = sunEl2(t, a[0], a[1]);
      if (pe < -0.833 && e >= -0.833 && rise == null) rise = t - 5 * 6e4 * (e + 0.833) / (e - pe);
      if (pe >= -0.833 && e < -0.833 && set == null) set = t - 5 * 6e4 * (e + 0.833) / (e - pe);
      pe = e;
    }
    return { rise, set, off };
  }, llTxt2 = function(lat, lon) {
    lon = (lon + 540) % 360 - 180;
    return (lat >= 0 ? "N" : "S") + Math.round(Math.abs(lat)) + " " + (lon >= 0 ? "E" : "W") + Math.round(Math.abs(lon));
  }, sunLine2 = function() {
    const s = sunInfo2();
    if (!s) return "";
    const o = S.ofp, offD = offOf2(tzOf2(o.dep), depMs2()), ev = s.ev.map((e) => (e.k === "rise" ? "\u{1F305} \uC77C\uCD9C " : "\u{1F307} \uC77C\uBAB0 ") + '<b class="mono">' + hhmm(e.t) + 'Z</b> <span class="muted">(' + hhmm(e.t, 540) + " KST \xB7 " + llTxt2(e.lat, e.lon) + " \uBD80\uADFC)</span>").join(" \xB7 ");
    const ds = apSun2(o.dest, etaEff2()), offA = ds ? ds.off : 0;
    return '<div class="firsum sunline">' + (ev || (s.startDay ? "\u2600 \uBE44\uD589 \uB0B4\uB0B4 \uB0AE" : "\u{1F319} \uBE44\uD589 \uB0B4\uB0B4 \uBC24")) + ' \xB7 <span>\uC57C\uAC04(\uC77C\uBAB0 30\uBD84 \uD6C4~\uC77C\uCD9C 30\uBD84 \uC804) <b class="mono">' + hmStr(s.night) + "</b></span>" + (ds && ds.rise ? '<br><span class="muted">' + esc(o.dest) + " \uD604\uC9C0 \uC77C\uCD9C " + hhmm(ds.rise, offA) + " \xB7 \uC77C\uBAB0 " + (ds.set ? hhmm(ds.set, offA) : "\u2014") + " (\uB3C4\uCC29\uC77C \uAE30\uC900)</span>" : "") + "</div>";
  }, progUpd2 = function() {
    const el = $("#prog");
    if (!el) return;
    if (!S) {
      el.hidden = true;
      return;
    }
    const now = Date.now(), d = depMs2(), a = etaEff2(), H = (m) => hmStr(Math.max(0, Math.round(m)));
    const bits = [];
    if (now < d) {
      if (d - now > 24 * 36e5) {
        el.hidden = true;
        return;
      }
      bits.push("<span>\uCD9C\uBC1C\uAE4C\uC9C0 <b>" + H((d - now) / 6e4) + "</b></span>");
    } else if (now < a) {
      bits.push("<span>\u2708 \uB0A8\uC740 <b>" + H((a - now) / 6e4) + "</b> \xB7 \uB3C4\uCC29 " + hhmm(a) + "Z</span>");
      const P = crewPlan2();
      if (P) {
        const nx = P.segs.map((s) => P.t0 + s.e * 6e4).find((t) => t > now && t < P.t0 + P.T * 6e4 - 1);
        if (nx) bits.push("<span>\uAD50\uB300 " + hhmm(nx) + "Z <b>(" + H((nx - now) / 6e4) + " \uD6C4)</b></span>");
      }
    } else {
      el.hidden = true;
      return;
    }
    const seg = (S.slSeg || []).map((x) => ({ a: d + x.a * 6e4, b: d + x.b * 6e4 }));
    const inS = seg.find((x) => now >= x.a && now < x.b), nxS = seg.find((x) => x.a > now);
    if (inS) bits.push('<span class="slnow">\u{1F4F5} \uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00 \uC911 \xB7 \uAC00\uB2A5\uAE4C\uC9C0 <b>' + H((inS.b - now) / 6e4) + "</b> (" + hhmm(inS.b) + "Z)</span>");
    else if (nxS && now < a) bits.push('<span class="slnext">\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00\uAE4C\uC9C0 <b>' + H((nxS.a - now) / 6e4) + "</b> (" + hhmm(nxS.a) + "Z)</span>");
    el.innerHTML = bits.join("");
    el.hidden = false;
    hdrH2();
  }, toolOpen2 = function(tab) {
    let ov = $("#toolOv");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "toolOv";
      ov.innerHTML = '<div class="melbar"><b>\u{1F9F0} \uBE0C\uB9AC\uD551 \uB3C4\uAD6C</b><span class="muted" id="toolSub" style="font-size:12px"></span><button class="btn copy" id="toolWx" title="\uCD9C\uBC1C\xB7\uB3C4\uCC29\xB7\uAD50\uCCB4 \uACF5\uD56D\uC758 \uCD5C\uC2E0 METAR\xB7TAF \uBC1B\uAE30">\u21BB \uCD5C\uC2E0 \uAE30\uC0C1</button><button class="btn copy" id="toolX" style="margin-left:0">\uB2EB\uAE30</button></div><div class="ttabs" id="toolTabs">' + TABS.map(([k, t]) => '<button data-tt="' + k + '">' + t + "</button>").join("") + '</div><div id="toolB"></div>';
      document.body.appendChild(ov);
      $("#toolX").onclick = () => {
        ov.classList.remove("open");
        document.body.style.overflow = "";
      };
      $("#toolTabs").onclick = (e) => {
        const b = e.target.closest("[data-tt]");
        if (!b) return;
        TOOL.tab = b.dataset.tt;
        LS.set("fb_tool_tab", TOOL.tab);
        toolRender();
        $("#toolB").scrollTop = 0;
      };
      $("#toolWx").onclick = async (e) => {
        const b = e.currentTarget;
        if (!S) return;
        b.classList.add("spin");
        b.disabled = true;
        let ok = 0, er = "";
        for (const l of legs2()) {
          try {
            await wxFetch(l.ic);
            ok++;
          } catch (x) {
            er = x instanceof TypeError ? "\uC678\uBD80 \uC811\uC18D\uC774 \uB9C9\uD600 \uC788\uC2B5\uB2C8\uB2E4" : x.message;
          }
        }
        b.classList.remove("spin");
        b.disabled = false;
        toast2(ok ? ok + "\uACF3 \uAE30\uC0C1\uC744 \uBC1B\uC558\uC2B5\uB2C8\uB2E4" : "\uAE30\uC0C1\uC744 \uBC1B\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: " + er, !ok);
        toolRender();
        try {
          renderWxOnly2();
        } catch (x) {
        }
      };
    }
    if (tab) TOOL.tab = tab;
    ov.classList.add("open");
    document.body.style.overflow = "hidden";
    toolRender();
  }, wxSum2 = function(x, ko = true) {
    if (!x) return "\uAE30\uC0C1 \uC790\uB8CC \uC5C6\uC74C";
    return (ko ? wxKo2(x) : wxEn2(x)) + " \xB7 " + windTxt(x.wind) + (x.vis != null ? " \xB7 \uC2DC\uC815 " + (x.vis >= 9999 ? "10km \uC774\uC0C1" : x.vis + "m") : "") + (x.temp != null ? " \xB7 " + x.temp + "\xB0C" : "");
  }, jbText2 = function() {
    const o = S.ofp, d = depMs2(), a = etaEff2(), oD = offOf2(tzOf2(o.dep), d), oA = offOf2(tzOf2(o.dest), a), [al] = AIRL[S.fl.slice(0, 2)] || [""];
    const pax = o.pax ? ["F", "C", "Y"].filter((k) => o.pax[k] && o.pax[k][0]).map((k) => k + " " + o.pax[k][0]).join(" / ") : "";
    const paxT = o.pax ? Object.values(o.pax).reduce((s, v) => s + (v[0] || 0), 0) : 0;
    const wd = apWx2(o.dest, a), ww = apWx2(o.dep, d), el = (id) => {
      const w = o.wpts.find((p) => p.id === id || p.name === id);
      return w && w.el != null ? hhmm(d + w.el * 6e4) + "Z" : "?";
    };
    const sr = (o.srSegs || []).map((t) => (t.a === t.b ? t.a : t.a + "\u2192" + t.b) + " " + hhmm(d + t.ea * 6e4) + "\u2013" + hhmm(d + t.eb * 6e4) + "Z (SR" + t.max + ")");
    const tb = (o.turb || []).map((t) => t[0] + "\u2192" + t[1] + " " + el(t[0]) + "\u2013" + el(t[1]));
    const sl = (S.slSeg || []).map((x) => hhmm(d + x.a * 6e4) + "\u2013" + hhmm(d + x.b * 6e4) + "Z");
    const su = sunInfo2(), ct = crewText2(), diff = (oA - oD) / 60;
    const L2 = [];
    L2.push("\u25A0 " + S.fl + " " + dmy(o.etd.getTime()) + " " + (o.acType || o.type) + " " + o.reg + (al ? " (" + al + ")" : ""));
    L2.push("\u25A0 \uAD6C\uAC04: " + o.dep + " " + koName(o.dep) + " \u2192 " + o.dest + " " + koName(o.dest) + " / \uAD50\uCCB4 " + (o.alts || []).map((x) => x.icao).join(", "));
    L2.push("\u25A0 \uCD9C\uBC1C: " + hhmm(d) + "Z \xB7 \uD604\uC9C0 " + hhmm(d, oD) + " \xB7 KST " + hhmm(d, 540) + (LS.get(atdKey2(), "") ? " (ATD)" : ""));
    L2.push("\u25A0 \uB3C4\uCC29: " + hhmm(a) + "Z \xB7 \uD604\uC9C0 " + dmy(a + oA * 6e4) + " " + hhmm(a, oA) + " \xB7 KST " + hhmm(a, 540));
    L2.push("\u25A0 \uBE44\uD589\uC2DC\uAC04: " + hmStr((a - d) / 6e4) + " \xB7 \uC21C\uD56D " + ((o.levels || []).join(", ") || "FL" + o.crz + "0") + " \xB7 \uC2DC\uCC28 " + (diff >= 0 ? "+" : "") + diff + "\uC2DC\uAC04");
    if (pax) L2.push("\u25A0 \uC2B9\uAC1D: " + pax + " (\uCD1D " + paxT + "\uBA85)");
    L2.push("\u25A0 \uCD9C\uBC1C\uC9C0 \uAE30\uC0C1: " + wxSum2(ww));
    L2.push("\u25A0 \uB3C4\uCC29\uC9C0 \uAE30\uC0C1(ETA): " + wxSum2(wd) + (wd && wd.tempo && wd.tempo.length ? " \xB7 TEMPO " + wd.tempo.map((t) => wxKo2(t)).join("/") : ""));
    L2.push("\u25A0 \uD754\uB4E4\uB9BC \uC608\uC0C1: " + ([...tb, ...sr].join(" \xB7 ") || "\uD2B9\uC774 \uC608\uBCF4 \uC5C6\uC74C"));
    L2.push("\u25A0 \uAE30\uB0B4 Wi-Fi(\uC2A4\uD0C0\uB9C1\uD06C) \uBD88\uAC00: " + (sl.join(", ") || "\uC5C6\uC74C"));
    if (o.edto) L2.push("\u25A0 EDTO " + o.edto.min + "\uBD84 \uBE44\uD589");
    if (su) L2.push("\u25A0 \uC77C\uCD9C\xB7\uC77C\uBAB0: " + (su.ev.map((e) => (e.k === "rise" ? "\uC77C\uCD9C " : "\uC77C\uBAB0 ") + hhmm(e.t) + "Z").join(", ") || (su.startDay ? "\uBE44\uD589 \uB0B4\uB0B4 \uB0AE" : "\uBE44\uD589 \uB0B4\uB0B4 \uBC24")));
    if (ct) L2.push("\u25A0 \uC6B4\uD56D\uC2B9\uBB34\uC6D0 \uAD50\uB300\n" + ct.split("\n").slice(1).join("\n"));
    const memo = LS.get("fb_jb_" + fk2(), "");
    if (memo.trim()) L2.push("\u25A0 \uD2B9\uC774\uC0AC\uD56D\n" + memo.trim());
    return L2.join("\n");
  }, tJB2 = function() {
    if (!S) return needS();
    return '<h3>Joint Brief <small class="muted">\uAE30\uC7A5\u2013\uAC1D\uC2E4 \uD569\uB3D9 \uBE0C\uB9AC\uD551\uC6A9 \xB7 OFP\uC5D0\uC11C \uC790\uB3D9\uC73C\uB85C \uCC44\uC6C0</small></h3><pre class="tbox" id="jbOut">' + esc(jbText2()) + '</pre><div class="row"><button class="btn pri" data-cp="jbOut">\u{1F4CB} \uBCF5\uC0AC</button></div><h3>\uD2B9\uC774\uC0AC\uD56D <small class="muted">(\uC774 \uD3B8\uC5D0 \uC800\uC7A5 \xB7 \uC704 \uB0B4\uC6A9 \uB9E8 \uC544\uB798\uC5D0 \uBD99\uC74C)</small></h3><textarea id="jbMemo" class="tarea" rows="5" placeholder="\uC608) \uAE30\uB0B4\uC2DD \uC11C\uBE44\uC2A4 \uC2DC\uC810, \uBCF4\uC548 \uAD00\uB828, \uAC1D\uC2E4 \uC7A5\uBE44 MEL, \uD2B9\uBCC4 \uC2B9\uAC1D(\uD720\uCCB4\uC5B4\xB7UM \uB4F1), \uBE44\uC0C1 \uC2E0\uD638 \uD655\uC778">' + esc(LS.get("fb_jb_" + fk2(), "")) + '</textarea><p class="muted small">\uD68C\uC0AC Joint Brief \uC591\uC2DD\uC758 \uD56D\uBAA9(\uBE44\uC0C1 \uC2E0\uD638, \uC870\uC885\uC2E4 \uCD9C\uC785 \uC808\uCC28 \uB4F1)\uC740 \uD2B9\uC774\uC0AC\uD56D \uCE78\uC5D0 \uC801\uC5B4 \uB450\uBA74 \uB2E4\uC74C\uC5D0\uB3C4 \uC774 \uD3B8\uC5D0\uC11C \uADF8\uB300\uB85C \uB098\uC635\uB2C8\uB2E4.</p>';
  }, bJB2 = function(B) {
    const t = B.querySelector("#jbMemo");
    if (!t) return;
    t.oninput = () => {
      LS.set("fb_jb_" + fk2(), t.value);
      B.querySelector("#jbOut").textContent = jbText2();
    };
  }, icing2 = function(x) {
    if (!x) return { v: "\uC815\uBCF4 \uC5C6\uC74C", c: "" };
    const all = [x, ...x.tempo || []], s = all.map((y) => y.wx.join(" ")).join(" ");
    const fz = /FZ(RA|DZ|FG)|SN|PL|SG|GS|IC/.test(s), t = x.temp;
    const moist = (y) => y.vis != null && y.vis <= 1600 || y.wx.some((w) => /RA|SN|DZ|PL|SG|GS|IC|FG|BR/.test(w)) || y.cld.some((c) => /BKN|OVC|VV/.test(c.c));
    const mBase = moist(x), mTempo = (x.tempo || []).some(moist);
    const low = x.cld.filter((c) => /BKN|OVC|VV/.test(c.c)).map((c) => ({ h: c.h, t: t != null ? Math.round(t - c.h / 1e3 * 2) : null }));
    const r = [];
    let lv = 0;
    if (t == null) r.push("\uAE30\uC628 \uC790\uB8CC \uC5C6\uC74C");
    else if (t <= 10 && mBase) {
      r.push("\uACB0\uBE59 \uC870\uAC74 (OAT " + t + "\xB0C \u2264 10\xB0C + \uAC00\uC2DC \uC218\uBD84)");
      lv = 2;
    } else if (t <= 10 && mTempo) {
      r.push("TEMPO \uC2DC\uAC04\uB300\uC5D0 \uACB0\uBE59 \uC870\uAC74 \uAC00\uB2A5");
      lv = 1;
    } else if (t <= 10) r.push("OAT \u2264 10\xB0C \xB7 \uAC00\uC2DC \uC218\uBD84 \uC5C6\uC74C");
    else r.push("OAT " + t + "\xB0C (> 10\xB0C)");
    const cl = low.filter((c) => c.t != null && c.t <= 10);
    if (cl.length) {
      r.push("\uAD6C\uB984\uCE35 " + cl.map((c) => c.h + "ft(\uC57D " + c.t + "\xB0C)").join(", ") + " \uD1B5\uACFC \uC2DC \uACB0\uBE59 \uAC00\uB2A5");
      lv = Math.max(lv, 1);
    }
    if (fz) {
      r.push("\uC5B4\uB294 \uAC15\uC218\xB7\uB208 \u2192 \uC9C0\uC0C1 \uC81C\uBE59\xB7\uBC29\uBE59(De/Anti-icing) \uAC00\uB2A5\uC131");
      lv = 3;
    }
    return { v: r.join(" \xB7 "), c: ["", "ai1", "ai2", "ai3"][lv] };
  }, wComp2 = function(rh, w, s) {
    const a = (w - rh) * Math.PI / 180;
    return { h: Math.round(s * Math.cos(a)), x: Math.round(s * Math.sin(a)) };
  }, rwyVar2 = function(R) {
    const v = R.map((r) => {
      const n = +(r[0].match(/\d+/) || [0])[0] * 10;
      let d = (r[1] - n + 540) % 360 - 180;
      return d;
    });
    if (!v.length) return 0;
    return Math.round(v.reduce((s, x) => s + x, 0) / v.length);
  }, paWxAuto2 = function(x) {
    if (!x) return 0;
    const s = x.wx.join(" ");
    if (/SN|SG|PL/.test(s)) return 7;
    if (/SH/.test(s)) return 6;
    if (/RA/.test(s)) return 5;
    if (/DZ/.test(s)) return 4;
    if (/FG|BR/.test(s)) return 8;
    if (/DU|SA|HZ|FU/.test(s)) return 9;
    if (x.wind && (x.wind.s >= 20 || (x.wind.g || 0) >= 30)) return 10;
    const c = x.cld.map((c2) => c2.c);
    return c.includes("OVC") || c.includes("BKN") ? 3 : c.includes("SCT") ? 2 : c.includes("FEW") ? 1 : 0;
  }, paState2 = function() {
    const o = S.ofp, d = depMs2(), a = etaEff2(), [alK0, alE0] = AIRL[S.fl.slice(0, 2)] || ["", ""], k = "fb_pa2_" + fk2(), st = LS.get(k, {}), w = apWx2(o.dest, a);
    const tod = o.tod != null ? d + o.tod * 6e4 : a - 30 * 6e4;
    return {
      k,
      st,
      o,
      d,
      a,
      w,
      cap: LS.get("fb_pa_cap", "") || "",
      capE: LS.get("fb_pa_capE", "") || "",
      alK: LS.get("fb_pa_al_" + S.fl.slice(0, 2), "") || alK0,
      alE: LS.get("fb_pa_alE_" + S.fl.slice(0, 2), "") || alE0,
      apK: st.apK != null ? st.apK : koName(o.dest),
      apE: st.apE != null ? st.apE : enAp(o.dest),
      city: st.city != null ? st.city : window.KO_OFF && KO_OFF[o.dest] && KO_OFF[o.dest][3] || (AP[o.dest] || [])[4] || o.dest,
      min: st.min != null ? +st.min : Math.min(40, Math.max(10, Math.round((a - tod) / 6e4 / 5) * 5 - 5)),
      wxi: st.wxi != null ? +st.wxi : paWxAuto2(w),
      temp: st.t != null && st.t !== "" ? +st.t : w && w.temp != null ? w.temp : null,
      fm: (a - d) / 6e4
    };
  }, paBuild2 = function(P) {
    const h = Math.floor(P.fm / 60), m = Math.round(P.fm % 60), oD = offOf2(tzOf2(P.o.dep), P.d), oA = offOf2(tzOf2(P.o.dest), P.a), hr = new Date(P.d + oD * 6e4).getUTCHours();
    const lt = P.a - P.min * 6e4, ld = new Date(lt + oA * 6e4), H = ld.getUTCHours(), M = ld.getUTCMinutes();
    const tK = P.temp == null ? "__" : P.temp < 0 ? "\uC601\uD558 " + Math.abs(P.temp) : P.temp, tE = P.temp == null ? "__" : P.temp < 0 ? "minus " + Math.abs(P.temp) : P.temp, tF = P.temp == null ? "__" : Math.round(P.temp * 9 / 5 + 32);
    const W = PAWX[P.wxi] || PAWX[0];
    const welK = [
      "\uC190\uB2D8 \uC5EC\uB7EC\uBD84, \uC548\uB155\uD558\uC2ED\uB2C8\uAE4C? \uC800\uB294 \uC5EC\uB7EC\uBD84\uC744 \uBAA8\uC2DC\uACE0 \uAC00\uB294 \uAE30\uC7A5 " + (P.cap || "______") + " \uC785\uB2C8\uB2E4.",
      "\uC800\uD76C " + josa(P.alK || "______", "\uC744", "\uB97C") + " \uC774\uC6A9\uD574 \uC8FC\uC154\uC11C \uB300\uB2E8\uD788 \uACE0\uB9D9\uC2B5\uB2C8\uB2E4.",
      P.apK + "\uAE4C\uC9C0 \uBE44\uD589\uC2DC\uAC04\uC740 " + h + " \uC2DC\uAC04 " + (m ? m + " \uBD84 " : "") + "\uC73C\uB85C \uC608\uC0C1\uB429\uB2C8\uB2E4.",
      "\uBE44\uD589 \uC911\uC5D0\uB294 \uD56D\uACF5\uAE30\uAC00 \uAC11\uC790\uAE30 \uD754\uB4E4\uB9B4 \uC218\uB3C4 \uC788\uC73C\uB2C8,",
      "\uC790\uB9AC\uC5D0 \uC549\uC544 \uACC4\uC2E4 \uB54C\uC5D0\uB294 \uD56D\uC0C1 \uC88C\uC11D\uBCA8\uD2B8\uB97C \uB9E4\uC8FC\uC2DC\uAE30 \uBC14\uB78D\uB2C8\uB2E4.",
      "\uC800\uB294 \uC5EC\uB7EC\uBD84\uC744 \uC548\uC804\uD558\uAC8C \uBAA8\uC2DC\uAE30 \uC704\uD574 \uCD5C\uC120\uC744 \uB2E4\uD558\uACA0\uC2B5\uB2C8\uB2E4.",
      "\uACE0\uB9D9\uC2B5\uB2C8\uB2E4."
    ].join("\n");
    const welE = [
      "Good " + (hr < 12 ? "morning" : hr < 18 ? "afternoon" : "evening") + ", ladies and gentlemen.",
      "This is captain " + (P.capE || "______") + " speaking.",
      "Welcome aboard " + (P.alE || "______") + ".",
      "This flight is bound for " + P.apE,
      "and our flight time is",
      h + " hour" + (h === 1 ? "" : "s") + (m ? " and " + m + " minute" + (m === 1 ? "" : "s") : "") + ".",
      "For your safety,",
      "keep your seatbelts fastened while you are seated.",
      "Thank you for choosing " + (P.alE || "______") + ".",
      "Please enjoy your flight."
    ].join("\n");
    const arrK = [
      "\uC190\uB2D8 \uC5EC\uB7EC\uBD84, \uC800\uB294 \uAE30\uC7A5\uC785\uB2C8\uB2E4.",
      "\uC6B0\uB9AC \uBE44\uD589\uAE30\uB294 \uC55E\uC73C\uB85C \uC57D " + P.min + "\uBD84 \uD6C4\uC5D0 \uBAA9\uC801\uC9C0 " + josa(P.apK, "\uC5D0", "\uC5D0") + " \uCC29\uB959 \uC608\uC815\uC785\uB2C8\uB2E4.",
      "\uD604\uC7AC \uACF5\uD56D\uC758 \uB0A0\uC528\uB294 " + W[0] + ", \uAE30\uC628\uC740 \uC12D\uC528 " + tK + " \uB3C4 \uC785\uB2C8\uB2E4.",
      "\uC9C0\uAE08 \uC774\uACF3\uC758 \uC2DC\uAC01\uC740 " + (ld.getUTCMonth() + 1) + " \uC6D4 " + ld.getUTCDate() + " \uC77C " + KDAY[ld.getUTCDay()] + " \uC694\uC77C, " + (H < 12 ? "\uC624\uC804 " : "\uC624\uD6C4 ") + (H % 12 || 12) + " \uC2DC " + M + " \uBD84 \uC785\uB2C8\uB2E4.",
      "\uACE0\uB9D9\uC2B5\uB2C8\uB2E4."
    ].join("\n");
    const arrE = [
      "Ladies and gentlemen,",
      "this is the captain speaking.",
      "We expect to land at " + P.apE,
      "in about " + P.min + " minutes.",
      "The current temperature at " + P.city + " is " + tE + " degrees Celsius,",
      "or " + tF + " degrees Fahrenheit",
      "and it is " + W[1] + ".",
      "The current local time is " + (H % 12 || 12) + ":" + p2(M) + (H < 12 ? " a.m.," : " p.m.,"),
      "on " + EDAY[ld.getUTCDay()] + ", " + EMON[ld.getUTCMonth()] + " " + ld.getUTCDate() + ".",
      "Thank you for flying with us today."
    ].join("\n");
    return { welK, welE, arrK, arrE, lt, oA };
  }, tPA2 = function() {
    if (!S) return needS();
    const P = paState2(), T = paBuild2(P), inp = (id, v, ph, w) => '<input type="text" id="' + id + '" value="' + esc(v == null ? "" : v) + '" placeholder="' + esc(ph || "") + '" style="width:' + (w || 140) + 'px">';
    return '<h3>\uAE30\uB0B4 \uBC29\uC1A1(PA) <small class="muted">\uD68C\uC0AC PA \uC591\uC2DD(1.2 WELCOME \xB7 1.3 \uB3C4\uCC29 \uBC29\uC1A1) \xB7 \uCE78\uC744 \uACE0\uCE58\uBA74 \uBB38\uC548\uC774 \uBC14\uB85C \uBC14\uB01D\uB2C8\uB2E4</small></h3><div class="row tin"><label>\uAE30\uC7A5 \uC774\uB984 ' + inp("paCap", P.cap, "\uC608: \uC774\u25CB\u25CB", 110) + "</label><label>Captain (last name) " + inp("paCapE", P.capE, "Lee", 110) + "</label><label>\uD56D\uACF5\uC0AC " + inp("paAl", P.alK, "\uB300\uD55C\uD56D\uACF5", 110) + "</label><label>Airline " + inp("paAlE", P.alE, "Korean Air", 130) + '</label></div><div class="pacard"><div class="pah"><b>\u2460 WELCOME \uBC29\uC1A1</b><button class="btn pri" data-cp2="wel">\u{1F4CB} \uD658\uC601 \uBC29\uC1A1 \uBCF5\uC0AC (\uD55C\uAD6D\uC5B4+\uC601\uC5B4)</button></div><div class="row tin"><label>\uACF5\uD56D\uBA85 ' + inp("paApK", P.apK, "", 220) + "</label><label>Airport " + inp("paApE", P.apE, "", 280) + '</label><span class="muted small">\uBE44\uD589\uC2DC\uAC04 ' + hmStr(P.fm) + " (OFP" + (LS.get(atdKey2(), "") ? "\xB7ATD" : "") + ')</span></div><textarea class="tarea patxa" id="welK" rows="7">' + esc(T.welK) + '</textarea><textarea class="tarea patxa en" id="welE" rows="10">' + esc(T.welE) + '</textarea></div><div class="pacard"><div class="pah"><b>\u2461 \uB3C4\uCC29 \uBC29\uC1A1</b><button class="btn pri" data-cp2="arr">\u{1F4CB} \uB3C4\uCC29 \uBC29\uC1A1 \uBCF5\uC0AC (\uD55C\uAD6D\uC5B4+\uC601\uC5B4)</button></div><div class="row tin"><label>\uCC29\uB959\uAE4C\uC9C0 ' + inp("paMin", P.min, "", 56) + ' \uBD84</label><label>\uB0A0\uC528 <select id="paWx">' + PAWX.map((w, i) => '<option value="' + i + '"' + (i === P.wxi ? " selected" : "") + ">" + w[0] + " / " + w[1] + "</option>").join("") + "</select></label><label>\uAE30\uC628 " + inp("paT", P.temp, "\xB0C", 56) + " \xB0C = " + (P.temp == null ? "\u2014" : Math.round(P.temp * 9 / 5 + 32)) + " \xB0F</label><label>City " + inp("paCity", P.city, "", 120) + '</label></div><div class="muted small">\uAE30\uC0C1 \uADFC\uAC70: ' + esc(P.w ? P.w.src + " \xB7 " + wxSum2(P.w) + (P.w.tempSrc ? " \xB7 \uAE30\uC628 " + P.w.tempSrc : "") : "\uC5C6\uC74C \u2014 \uC704 \u21BB \uCD5C\uC2E0 \uAE30\uC0C1\uC73C\uB85C \uBC1B\uAC70\uB098 \uC9C1\uC811 \uACE0\uB974\uC138\uC694") + " \xB7 \uBC29\uC1A1 \uC2DC\uAC01 " + hhmm(T.lt, T.oA) + " LT (ETA \u2212 " + P.min + '\uBD84)</div><textarea class="tarea patxa" id="arrK" rows="5">' + esc(T.arrK) + '</textarea><textarea class="tarea patxa en" id="arrE" rows="10">' + esc(T.arrE) + '</textarea></div><p class="muted small">\uC774\uB984\xB7\uB0A0\uC528\xB7\uAE30\uC628 \uB4F1\uC744 \uACE0\uCE58\uBA74 \uC774 \uD3B8\uC5D0 \uC800\uC7A5\uB418\uACE0, \uC544\uB798 \uAE00\uC744 \uC9C1\uC811 \uACE0\uCE5C \uB0B4\uC6A9\uC740 \uBCF5\uC0AC\uD560 \uB54C\uB9CC \uC4F0\uC785\uB2C8\uB2E4(\uB2E4\uC2DC \uADF8\uB9AC\uBA74 \uC6D0\uB798\uB300\uB85C).</p>';
  }, bPA2 = function(B) {
    const re = () => {
      const y = $("#toolB").scrollTop;
      toolRender().then(() => $("#toolB").scrollTop = y);
    };
    const pfx = S.fl.slice(0, 2), sv = (f) => {
      const k = "fb_pa2_" + fk2(), o = LS.get(k, {});
      f(o);
      LS.set(k, o);
      re();
    };
    B.querySelector("#paCap").onchange = (e) => {
      LS.set("fb_pa_cap", e.target.value.trim());
      re();
    };
    B.querySelector("#paCapE").onchange = (e) => {
      LS.set("fb_pa_capE", e.target.value.trim());
      re();
    };
    B.querySelector("#paAl").onchange = (e) => {
      LS.set("fb_pa_al_" + pfx, e.target.value.trim());
      re();
    };
    B.querySelector("#paAlE").onchange = (e) => {
      LS.set("fb_pa_alE_" + pfx, e.target.value.trim());
      re();
    };
    B.querySelector("#paApK").onchange = (e) => sv((o) => o.apK = e.target.value.trim());
    B.querySelector("#paApE").onchange = (e) => sv((o) => o.apE = e.target.value.trim());
    B.querySelector("#paCity").onchange = (e) => sv((o) => o.city = e.target.value.trim());
    B.querySelector("#paMin").onchange = (e) => sv((o) => o.min = +e.target.value.replace(/\D/g, "") || 20);
    B.querySelector("#paWx").onchange = (e) => sv((o) => o.wxi = +e.target.value);
    B.querySelector("#paT").onchange = (e) => sv((o) => o.t = e.target.value.replace(/[^\d-]/g, ""));
    B.querySelectorAll("[data-cp2]").forEach((b) => b.onclick = () => {
      const k = b.dataset.cp2;
      copyText2(B.querySelector("#" + k + "K").value + "\n\n" + B.querySelector("#" + k + "E").value, b);
    });
  }, ednState2 = function(k) {
    const e = EDN[k], today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    return { e, due: today >= e.next };
  }, ednBox2 = function(k) {
    const { e, due } = ednState2(k), nm = k === "cta" ? "FAA Cold Temperature Airports" : "FAA Holdover Time Guidelines";
    const st = MEMO["up_" + k];
    return '<div class="ednbox' + (due ? " due" : "") + '" id="edn_' + k + '"><div><b>' + (due ? "\u26A0 " : "\u{1F4C4} ") + nm + "</b> \xB7 \uAE30\uC900\uD310 <b>" + esc(e.label) + '</b> <span class="muted small">(' + esc(e.src) + ')</span></div><div class="small">' + (due ? "<b>\uC0C8 \uD310\uC774 \uB098\uC654\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4 (" + e.next + " \uC774\uD6C4) \u2014 \uC544\uB798 \uC0AC\uC774\uD2B8\uC5D0\uC11C \uD655\uC778\uD558\uACE0, \uC0C8 PDF\uB97C \uBC1B\uC544 \uC62C\uB824 \uC8FC\uC138\uC694.</b>" : "\uB2E4\uC74C \uAC1C\uC815 \uC608\uC0C1: " + e.next + " \uC774\uD6C4" + (k === "hot" ? " \xB7 \uC2DC\uC98C \uC911 \uAC1C\uC815\uD310(Revision)\uC774 \uB098\uC62C \uC218 \uC788\uC73C\uB2C8 \uAC00\uB054 \uD655\uC778\uD558\uC138\uC694" : "")) + "</div><details" + (due ? " open" : "") + '><summary class="small">\uD655\uC778\uD560 \uC0AC\uC774\uD2B8 \xB7 \uC0C8 PDF \uC62C\uB9AC\uAE30</summary><ul class="small">' + EDN_URL[k].map((u) => '<li><a href="' + u[1] + '" target="_blank" rel="noopener">' + esc(u[0]) + '</a><br><span class="mono muted">' + esc(u[1]) + "</span></li>").join("") + '</ul><div class="row tin"><label class="btn copy" for="up_' + k + '">\u21E7 \uBC1B\uC740 PDF \uC62C\uB9AC\uAE30</label><input type="file" id="up_' + k + '" data-up="' + k + '" accept="application/pdf,.pdf" hidden>' + (e.src !== "\uC571 \uB0B4\uC7A5" ? '<button class="btn copy" data-uprst="' + k + '">\uAE30\uBCF8 \uC790\uB8CC\uB85C \uB418\uB3CC\uB9AC\uAE30</button>' : "") + "</div>" + (st ? '<div class="upst ' + (st.err ? "bad" : st.ok ? "ok" : "") + '">' + st.html + "</div>" : "") + "</details></div>";
  }, parseCTA2 = function(pages) {
    const all = pages.map((p) => p.map((r) => r.t).join("\n")).join("\n"), em = /Effective\s+(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/.exec(all);
    if (!em) throw new Error("\u201CEffective \uB0A0\uC9DC\u201D\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. FAA Cold Temperature Airports PDF\uAC00 \uB9DE\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    const out = {};
    let state = "";
    for (const rows of pages) {
      let cols = null, pend = null, last2 = null, identX = null;
      for (const r of rows) {
        if (!r.tok) {
          const T = [];
          r.it.forEach((i) => {
            const str = i.s, cw = str.length ? (i.w || str.length * r.fs * 0.5) / str.length : 0;
            for (const m of str.matchAll(/\S+/g)) T.push({ x: i.x + m.index * cw, w: m[0].length * cw, s: m[0] });
          });
          const M = [];
          T.forEach((t) => {
            const p = M[M.length - 1];
            if (p && t.x - (p.x + p.w) < r.fs * 0.12 && !(/^X$/.test(t.s) || /^X$/.test(p.s))) {
              p.s += t.s;
              p.w = t.x + t.w - p.x;
            } else M.push(Object.assign({}, t));
          });
          r.it = M;
          r.tok = 1;
        }
        if (/Initial/.test(r.t) && /Intermediate/.test(r.t)) {
          cols = ["Initial", "Intermediate", "Final", "Missed"].map((n2) => {
            const i = r.it.find((i2) => i2.s === n2) || r.it.find((i2) => i2.s.includes(n2));
            return i ? [n2, i.x + (i.w || 0) / 2] : null;
          }).filter(Boolean);
          continue;
        }
        if (!cols) continue;
        const Xs = r.it.filter((i) => /^X$/.test(i.s.trim())).map((i) => i.x + (i.w || 0) / 2);
        const segOf = (xs) => [...new Set(xs.map((x) => cols.reduce((a, c) => Math.abs(c[1] - x) < Math.abs(a[1] - x) ? c : a)[0]))].sort((a, b) => ["Initial", "Intermediate", "Final", "Missed"].indexOf(a) - ["Initial", "Intermediate", "Final", "Missed"].indexOf(b));
        const id = r.it[0] && /^[A-Z0-9]{3,4}$/.test(r.it[0].s.trim()) ? r.it[0].s.trim() : null, ti = r.it.findIndex((i) => /^[+-]?\d{1,2}\s?C?$/.test(i.s.trim()));
        if (id && ti > 0) {
          const nm = r.it.slice(1, ti).map((i) => i.s.trim()).join(" "), tp = parseInt(r.it[ti].s.replace(/[^\d+-]/g, ""), 10);
          let seg = segOf(Xs);
          if (!seg.length && pend) {
            seg = segOf(pend);
            pend = null;
          }
          if (/Military|Additional Information/i.test(state)) state = "Military";
          if (identX == null || r.it[0].x < identX) identX = r.it[0].x;
          out[id] = [tp, seg, nm, state];
          last2 = id;
          continue;
        }
        const txt = r.it.filter((i) => i.s.trim() !== "X").map((i) => i.s.trim()).join(" ").trim();
        if (Xs.length && !id) pend = Xs;
        if (r.it[0] && (identX == null || r.it[0].x < identX + r.fs * 2) && /^[A-Z][A-Za-z ]+?(\s*\(cont\))?$/.test(txt) && txt.length < 28 && !/Identifier|Airport|Temperature|Segment/.test(txt)) {
          state = txt.replace(/\s*\(cont\)/, "");
          last2 = null;
        } else if (last2 && txt && !Xs.length && !/^\d/.test(txt) && txt.length < 40) out[last2][2] += " " + txt;
      }
      if (/military airfields/i.test(rows.map((r) => r.t).join(" "))) state = "Military";
    }
    const n = Object.keys(out).length;
    if (n < 80) throw new Error("\uACF5\uD56D\uC744 " + n + "\uACF3\uBC16\uC5D0 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uD30C\uC77C \uD615\uC2DD\uC774 \uBC14\uB00C\uC5C8\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4.");
    const eff = ymdOf(em[1], em[2], em[3]);
    return { meta: { label: "Effective " + p2(+em[1]) + " " + em[2].slice(0, 3).toUpperCase() + " " + em[3], eff, next: addYear(eff), src: "\uC62C\uB9B0 \uD30C\uC77C" }, data: out, n };
  }, parseHOT2 = function(pages) {
    const C9 = ["FZFG", "SN_FZFG", "VLSN", "LSN", "MSN", "FZDZ", "LFZRA", "SNRA", "ROCSW"], C7 = ["FZFG", "SN_FZFG", "SN", "FZDZ", "LFZRA", "SNRA", "ROCSW"];
    const BAND = /(-?\d+(?:\.\d)?) °C and above|below (-?\d+(?:\.\d)?) to (-?\d+(?:\.\d)?) °C|below (-?\d+(?:\.\d)?) °C/g, TIME = /(\d{1,2}:\d\d)\s*-\s*(\d{1,2}:\d\d)/g, mins = (s) => {
      const [h, m] = s.split(":");
      return +h * 60 + +m;
    };
    const p1 = pages.slice(0, 3).map((p) => p.map((r) => r.t).join("\n")).join("\n"), sm = /WINTER\s+(\d{4})\s*-\s*(\d{4})/i.exec(p1);
    if (!sm) throw new Error("\u201CWINTER 20xx-20xx\u201D \uC2DC\uC98C\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. FAA Holdover Time Guidelines PDF\uAC00 \uB9DE\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.");
    const im = /(ORIGINAL ISSUE|REVISION\s*\d*)\s*:?\s*([A-Z]+)\s+(\d{1,2}),\s*(\d{4})/i.exec(p1);
    let issue = im ? { k: im[1].replace(/\s+/g, " "), d: ymdOf(im[3], im[2], im[4]) } : null;
    const out = [], bad = [];
    pages.forEach((rows) => {
      const lines = rows.map((r) => r.t), txt = lines.join("\n");
      lines.forEach((l) => {
        const m2 = /(Revision\s*\d+)\s+Page\s+\d+\s+of\s+\d+\s+([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})/i.exec(l);
        if (m2) {
          const d = ymdOf(m2[3], m2[2], m2[4]);
          if (d && (!issue || d > issue.d)) issue = { k: m2[1], d };
        }
      });
      const m = /TABLE (\d+)\s*:\s*(?:GENERIC HOLDOVER TIMES FOR SAE TYPE (II|IV) FLUIDS|TYPE (II|IV) HOLDOVER TIMES FOR ([^\n]+)|HOLDOVER TIMES FOR SAE TYPE I FLUID ON CRITICAL AIRCRAFT SURFACES)/.exec(txt);
      if (!m || /CONT/.test(txt.slice(m.index, m.index + 30))) return;
      const no = +m[1];
      let typ, name, comp = false;
      if (!m[2] && !m[3]) {
        typ = "I";
        comp = /COMPOSED PREDOMINANTLY OF COMPOSITES/.test(txt);
        name = "Type I " + (comp ? "Composite" : "Aluminum");
      } else if (m[2]) {
        typ = m[2];
        name = "Generic Type " + typ;
      } else {
        typ = m[3];
        name = m[4].replace(/\d+$/, "").replace(/\s+/g, " ").trim();
      }
      const body = txt.split(/\nNOTES\b/)[0], cols = /Very Light/.test(body) ? C9 : C7, labels = [], rws = [];
      body.split("\n").forEach((l) => {
        for (const b of l.matchAll(BAND)) {
          if (b[1] != null) labels.push([99, +b[1], b[0]]);
          else if (b[2] != null) labels.push([+b[2], +b[3], b[0]]);
          else labels.push([+b[4], -99, b[0]]);
        }
        const tm = [...l.matchAll(TIME)];
        if (tm.length) {
          const c = /\b(100\/0|75\/25|50\/50)\b/.exec(l);
          rws.push([c ? c[1] : "100/0", tm.map((x) => [mins(x[1]), mins(x[2])])]);
        }
      });
      const bands = [];
      rws.forEach(([c, v]) => {
        if (typ === "I" || c === "100/0" || !bands.length) bands.push({ rows: {} });
        bands[bands.length - 1].rows[c] = v.concat(Array(Math.max(0, cols.length - v.length)).fill(null));
      });
      if (labels.length !== bands.length || !bands.length) {
        bad.push("Table " + no);
        return;
      }
      bands.forEach((b, i) => {
        b.hi = labels[i][0];
        b.lo = labels[i][1];
        b.label = labels[i][2];
      });
      out.push({ no, type: typ, name, cols, bands, comp });
    });
    const need = [out.some((t) => t.type === "I" && t.comp), out.some((t) => t.type === "I" && !t.comp), out.some((t) => /^Generic Type II$/.test(t.name)), out.some((t) => /^Generic Type IV$/.test(t.name))];
    if (out.length < 20 || need.includes(false)) throw new Error("HOT \uD45C\uB97C \uCDA9\uBD84\uD788 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (" + out.length + "\uAC1C" + (bad.length ? ", \uC2E4\uD328: " + bad.join(", ") : "") + "). \uD30C\uC77C \uD615\uC2DD\uC774 \uBC14\uB00C\uC5C8\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4.");
    const season = sm[1] + "-" + sm[2], iss = issue ? issue.k.replace(/^ORIGINAL ISSUE$/i, "Original Issue") + " (" + issue.d + ")" : "";
    return { meta: { label: "Winter " + season + (iss ? " \xB7 " + iss : ""), season, issued: issue ? issue.d : "", next: sm[2] + "-08-01", src: "\uC62C\uB9B0 \uD30C\uC77C" }, data: out, n: out.length, bad };
  }, ednBind2 = function(B) {
    B = B || $("#toolB");
    if (!B) return;
    B.querySelectorAll("[data-up]").forEach((i) => i.onchange = () => {
      const f = i.files[0];
      i.value = "";
      if (f) ednUpload(i.dataset.up, f);
    });
    B.querySelectorAll("[data-upok]").forEach((b) => b.onclick = async () => {
      const k = b.dataset.upok, R = MEMO["pend_" + k];
      if (!R) return;
      await IDB.put(k + "_user", JSON.stringify({ meta: R.meta, data: R.data }));
      EDN[k] = R.meta;
      if (k === "cta") CTA = R.data;
      else HOT = R.data;
      MEMO["pend_" + k] = null;
      MEMO["up_" + k] = { html: "\u2713 " + esc(R.meta.label) + " \uC790\uB8CC\uB85C \uBC14\uAFE8\uC2B5\uB2C8\uB2E4. \uC774 \uAE30\uAE30\uC5D0 \uC800\uC7A5\uB418\uC5B4 \uACC4\uC18D \uC4F0\uC785\uB2C8\uB2E4.", ok: true };
      toast2("\uAE30\uC900 \uC790\uB8CC\uB97C \uBC14\uAFE8\uC2B5\uB2C8\uB2E4");
      toolRender();
    });
    B.querySelectorAll("[data-upno]").forEach((b) => b.onclick = () => {
      const k = b.dataset.upno;
      MEMO["pend_" + k] = null;
      MEMO["up_" + k] = null;
      toolRender();
    });
    B.querySelectorAll("[data-uprst]").forEach((b) => b.onclick = async () => {
      const k = b.dataset.uprst;
      if (!b.classList.contains("arm")) {
        b.classList.add("arm");
        b.textContent = "\uD55C \uBC88 \uB354 \uB204\uB974\uBA74 \uB418\uB3CC\uB9BD\uB2C8\uB2E4";
        return;
      }
      await IDB.del(k + "_user");
      EDN[k] = EDN_BASE[k];
      if (k === "cta") CTA = null;
      else HOT = null;
      MEMO["up_" + k] = { html: "\uC571 \uB0B4\uC7A5 \uC790\uB8CC\uB85C \uB418\uB3CC\uB838\uC2B5\uB2C8\uB2E4.", ok: true };
      toolRender();
    });
  }, snowInt2 = function(vis, t, day2) {
    if (vis == null) return null;
    const cold = t != null && t <= -1;
    const R = [[600, "H", "H", "H", "H"], [1e3, "M", "H", "H", "H"], [1400, "M", "M", "M", "H"], [2600, "L", "L", "M", "M"], [3e3, "VL", "L", "L", "L"], [4400, "VL", "VL", "L", "L"], [5200, "VL", "VL", "VL", "L"], [1e9, "VL", "VL", "VL", "VL"]];
    return R.find((x) => vis <= x[0])[day2 ? cold ? 1 : 2 : cold ? 3 : 4];
  }, pcpAuto2 = function(x, ic, t) {
    if (!x) return { c: "NONE", why: "\uAE30\uC0C1 \uC790\uB8CC \uC5C6\uC74C" };
    const s = x.wx.join(" "), T = x.temp, a = AP[ic], day2 = a ? sunEl2(t, a[0], a[1]) > -0.833 : true;
    if (/FZRA/.test(s.replace(/-FZRA/g, ""))) return { c: "OTHER", why: "Moderate/Heavy FZRA" };
    if (/PL|GR/.test(s)) return { c: "OTHER", why: "Ice Pellets / Hail" };
    if (/\+SN/.test(s)) return { c: "OTHER", why: "Heavy Snow" };
    if (/FZDZ/.test(s)) return { c: "FZDZ", why: "FZDZ" };
    if (/-FZRA/.test(s)) return { c: "LFZRA", why: "-FZRA" };
    if (/SN|SG|GS/.test(s)) {
      const I = snowInt2(x.vis, T, day2), why = "\uC2DC\uC815 " + (x.vis != null ? x.vis + "m" : "?") + " \xB7 " + (day2 ? "\uB0AE" : "\uBC24") + " \xB7 " + (T != null ? T + "\xB0C" : "") + " \u2192 Table 57 " + ({ H: "Heavy", M: "Moderate", L: "Light", VL: "Very Light" }[I] || "?");
      if (I === "H") return { c: "OTHER", why: why + " (Heavy)" };
      if (/RA|DZ/.test(s)) return I === "M" ? { c: "SNRA", why: why + " \xB7 \uBE44 \uC11E\uC784" } : { c: "LFZRA", why: why + " \xB7 \uC57D\uD55C \uB208+\uBE44 \u2192 Light FZRA HOT \uC801\uC6A9" };
      if (/FZFG/.test(s)) return { c: "SN_FZFG", why: why + " \xB7 FZFG" };
      return { c: { M: "MSN", L: "LSN", VL: "VLSN" }[I] || "LSN", why };
    }
    if (/FZFG/.test(s) || /BR|FG/.test(s) && T != null && T <= 0) return { c: "FZFG", why: /FZFG/.test(s) ? "FZFG" : "0\xB0C \uC774\uD558 BR/FG \u2192 Freezing Mist" };
    if (/RA|DZ/.test(s) && T != null && T > 0) return { c: "NONE", why: "\uBE44 (\uB0A0\uAC1C\uAC00 \uCC28\uAC11\uAC8C \uC2DD\uC5B4 \uC788\uC73C\uBA74 Rain on Cold Soaked Wing \uC120\uD0DD)" };
    return { c: "NONE", why: "\uAC15\uC218 \uC5C6\uC74C (\uC11C\uB9AC \uC0DD\uAE30\uB294 \uC911\uC774\uBA74 Active Frost \uC120\uD0DD)" };
  }, hotCalc2 = function(fl, conc, pc, t) {
    if (t == null || isNaN(t)) return { err: "\uC678\uAE30\uC628\uB3C4(OAT)\uB97C \uB123\uC5B4 \uC8FC\uC138\uC694" };
    if (pc === "NONE") return { err: "\uAC15\uC218 \uD615\uD0DC\uB97C \uACE0\uB974\uC138\uC694" };
    if (pc === "OTHER") return { err: "Heavy Snow, Ice Pellets, Moderate/Heavy Freezing Rain, Hail(Small Hail \uC81C\uC678)\uC740 Holdover Time\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 \u2014 \uD68C\uC0AC \uADDC\uC815\uC0C1 \uACF5\uD56D\uC5D0 \uB0B4\uB9AC\uBA74 \uC774\uB959 \uAE08\uC9C0 (Ice Pellets\xB7Small Hail\uC740 FAA Allowance Time \uD45C \uCC38\uACE0)", bad: 1 };
    const T = HOT.find((x) => x.no === +fl);
    if (!T) return { err: "\uC561\uCCB4 \uD45C\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4" };
    if (pc === "FROST") {
      if (T.type === "I") return { r: [T.comp ? 35 : 45, T.comp ? 35 : 45], src: "Table 1 Active Frost \xB7 Type I " + (T.comp ? "Composite" : "Aluminum") };
      const b = FROST.find((f) => t >= f[0] && t < f[1] || f[1] === 99 && t >= f[0]);
      if (!b) return { err: "\u221225\xB0C \uBBF8\uB9CC: Frost Holdover Time \uC5C6\uC74C", bad: 1 };
      const v2 = b[2][T.type] && b[2][T.type][conc];
      if (v2 == null) return { err: "\uC774 \uC628\uB3C4\uC5D0\uC11C " + conc + " \uB18D\uB3C4\uC758 Frost HOT \uC5C6\uC74C", bad: 1 };
      return { r: [v2, v2], src: "Table 1 Active Frost \xB7 Type " + T.type + " " + conc };
    }
    const band = T.bands.find((b) => b.hi === 99 ? t >= b.lo : t < b.hi && (b.lo === -99 || t >= b.lo));
    if (!band) return { err: "\uC774 \uC628\uB3C4(" + t + "\xB0C)\uB294 \uD45C\uC758 \uBC94\uC704 \uBC16\uC785\uB2C8\uB2E4 (LOUT \uD655\uC778)", bad: 1 };
    const row = band.rows[T.type === "I" ? "100/0" : conc];
    if (!row) return { err: band.label + "\uC5D0\uC11C " + conc + " \uB18D\uB3C4\uC758 HOT \uC5C6\uC74C", bad: 1 };
    let col = pc;
    if (T.cols.indexOf(col) < 0 && /SN$/.test(pc)) col = "SN";
    let v = row[T.cols.indexOf(col)];
    if ((pc === "FZDZ" || pc === "LFZRA") && t < -10 && T.type !== "I") v = null;
    if ((pc === "SNRA" || pc === "ROCSW") && t <= 0) v = null;
    if (!v) return { err: band.label + " \xB7 " + PCPK[pc] + ": Holdover Time Guidelines \uC5C6\uC74C", bad: 1 };
    return { r: v, src: "Table " + T.no + " \xB7 " + T.name + " \xB7 " + band.label + (T.type === "I" ? "" : " \xB7 " + conc) };
  }, hotAfter2 = function(type, pc) {
    if (/FROST|FZFG|SN/.test(pc) && pc !== "SNRA") return type === "I" ? "Cabin Check \xB7 External Check \xB7 Secondary De/Anti-Icing \uC911 \uD558\uB098" : "Cabin Check \xB7 External Check \xB7 Secondary De/Anti-Icing \uC911 \uD558\uB098";
    if (type === "I") return pc === "FZDZ" ? "Secondary De/Anti-Icing \uD558\uB7EC \uBCF5\uADC0 (Cabin\xB7External Check \uBD88\uC778\uC815)" : "Takeoff Not Authorized (\uC774\uB959 \uBD88\uAC00)";
    return "External Check \uB610\uB294 Secondary De/Anti-Icing (Cabin Check \uBD88\uC778\uC815 \u2014 Clear Ice \uC2DD\uBCC4 \uBD88\uAC00)";
  }, aiRows2 = function() {
    return legs2().map((l) => {
      const x = apWx2(l.ic, l.t), r = icing2(x);
      return '<tr class="' + r.c + '"><td>' + l.r + '</td><td class="mono"><b>' + esc(l.ic) + '</b> <span class="muted">' + esc(koName(l.ic)) + '</span></td><td class="mono">' + hhmm(l.t) + 'Z</td><td class="mono">' + (x && x.temp != null ? x.temp + "\xB0C" : "\u2014") + '<div class="muted small">' + esc(x ? x.tempSrc || "" : "") + '</div></td><td class="mono small">' + esc(x ? [windTxt(x.wind), x.vis != null ? x.vis >= 9999 ? "9999" : x.vis : "", ...x.wx, ...x.cld.map((c) => c.c + p3(c.h / 100))].filter(Boolean).join(" ") : "\u2014") + (x && x.tempo && x.tempo.length ? '<div class="muted">TEMPO ' + esc(x.tempo.map((t) => t.raw).join(" / ")) + "</div>" : "") + '<div class="muted">' + esc(x ? x.src : "") + "</div></td><td>" + esc(r.v) + "</td></tr>";
    }).join("");
  }, hotForm2 = function() {
    return LS.get("fb_hot_" + fk2(), {});
  }, tAI2 = function() {
    if (!S) return needS();
    const o = S.ofp, H = hotForm2(), dep = o.dep, d = depMs2(), tw = Math.abs(Date.now() - d) < 6 * 36e5 ? Date.now() : d, x = apWx2(dep, tw), au = pcpAuto2(x, dep, tw);
    const ty = H.ty || "IV", list = HOT.filter((t) => t.type === ty), fl = H.fl && list.some((t) => t.no === +H.fl) ? +H.fl : ty === "I" ? (list.find((t) => !!t.comp === composite()) || list[0] || {}).no : list[0] && list[0].no;
    const T = HOT.find((t) => t.no === fl), concs = T ? [...new Set(T.bands.flatMap((b) => Object.keys(b.rows)))] : ["100/0"], conc = ty === "I" ? "100/0" : concs.includes(H.conc) ? H.conc : "100/0";
    const oat = H.t != null && H.t !== "" ? +H.t : x && x.temp != null ? x.temp : null, pc = H.pc || au.c;
    const R = T ? hotCalc2(fl, conc, pc, oat) : { err: "\uD45C \uC5C6\uC74C" }, oD = offOf2(tzOf2(dep), Date.now());
    const st = H.st || "", sm = /^(\d{1,2}):?(\d{2})$/.exec(st);
    let res = "";
    if (R.err) res = '<div class="hotres ' + (R.bad ? "bad" : "") + '">' + esc(R.err) + "</div>";
    else {
      let tl = "";
      if (sm) {
        const base = new Date(Date.now() + oD * 6e4);
        let t0 = Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), +sm[1], +sm[2]) - oD * 6e4;
        if (t0 - Date.now() > 6 * 36e5) t0 -= 864e5;
        const a = t0 + R.r[0] * 6e4, b = t0 + R.r[1] * 6e4, now = Date.now();
        const cls = now < a ? "ok" : now < b ? "mid" : "bad", left = now < a ? "\uC9E7\uC740 \uC2DC\uAC04\uAE4C\uC9C0 " + hmm(Math.round((a - now) / 6e4)) + " \uB0A8\uC74C" : now < b ? "\uC9E7\uC740 \uC2DC\uAC04 \uC9C0\uB0A8 \xB7 \uAE34 \uC2DC\uAC04\uAE4C\uC9C0 " + hmm(Math.round((b - now) / 6e4)) + " \uB0A8\uC74C" : "Holdover Time \uCD08\uACFC";
        tl = '<div class="hotline"><span>\uC2DC\uC791(Final Step) <b class="mono">' + hhmm(t0, oD) + " LT</b> (" + hhmm(t0) + 'Z)</span><span>\uC9E7\uC740 \uC2DC\uAC04 <b class="mono">' + hhmm(a, oD) + " LT</b> (" + hhmm(a) + 'Z)</span><span>\uAE34 \uC2DC\uAC04 <b class="mono">' + hhmm(b, oD) + " LT</b> (" + hhmm(b) + 'Z)</span></div><div class="hotleft ' + cls + '" id="hotLeft" data-a="' + a + '" data-b="' + b + '">' + left + "</div>";
        MEMO.hotRes = { t0, a, b, oD };
      } else MEMO.hotRes = null;
      res = '<div class="hotres"><div class="hotbig mono">' + hmm(R.r[0]) + (R.r[1] !== R.r[0] ? " \u2013 " + hmm(R.r[1]) : "") + '</div><div class="muted small">' + esc(R.src) + "</div>" + tl + '<div class="small" style="margin-top:6px"><b>\uCD08\uACFC \uC2DC \uC870\uCE58</b>: ' + esc(hotAfter2(T.type, pc)) + "</div>" + (R.r[0] !== R.r[1] ? '<div class="muted small">\uC2DC\uAC04 \uBC94\uC704: \uC9E7\uC740 \uC2DC\uAC04 = \uAC15\uC218\uAC00 \uB354 \uC13C \uC870\uAC74, \uAE34 \uC2DC\uAC04 = \uC57D\uD55C \uC870\uAC74. \uC9E7\uC740 \uC2DC\uAC04\uC744 \uB118\uC9C0 \uC54A\uC558\uACE0 Jet blast \uB4F1 \uB2E4\uB978 \uC694\uC778\uC774 \uC5C6\uC73C\uBA74 Cockpit \uC678 \uC810\uAC80 \uC0DD\uB7B5 \uAC00\uB2A5 (OM 4.2.3.4)</div>' : "") + "</div>";
    }
    const lg = LS.get("fb_hotlog", []);
    return ednBox2("hot") + '<h3>Holdover Time \uACC4\uC0B0 <small class="muted">FAA HOT \xB7 ' + esc(EDN.hot.label) + " \xB7 " + esc(dep) + " " + esc(koName(dep)) + '</small></h3><div class="hotgrid"><div class="apcard"><div class="row tin"><label>\uC678\uAE30\uC628\uB3C4 OAT <input type="text" inputmode="numeric" id="hT" value="' + (oat != null ? oat : "") + '" style="width:64px"> \xB0C</label><span class="muted small">' + esc(H.t != null && H.t !== "" ? "\uC9C1\uC811 \uC785\uB825" : x ? x.src + (x.tempSrc ? " \xB7 " + x.tempSrc : "") : "\uAE30\uC0C1 \uC5C6\uC74C") + '</span></div><div class="row tin"><label>\uAC15\uC218 \uD615\uD0DC <select id="hP">' + PCP.map((p) => '<option value="' + p[0] + '"' + (p[0] === pc ? " selected" : "") + ">" + p[1] + "</option>").join("") + '</select></label></div><div class="muted small">\uC790\uB3D9 \uD310\uB2E8: ' + esc(PCPK[au.c]) + " \u2014 " + esc(au.why) + (x && x.raw ? '<br><span class="mono">' + esc(x.raw) + "</span>" : "") + '</div><div class="row tin"><div class="seg2">' + ["I", "II", "IV"].map((t) => '<button data-hty="' + t + '" class="' + (t === ty ? "on" : "") + '">Type ' + t + "</button>").join("") + "</div>" + (ty === "I" ? '<span class="muted small">' + (T && T.comp ? "Composite \uD45C\uBA74" : "Aluminum \uD45C\uBA74") + " (Table " + fl + ") \xB7 " + esc(o.acType || "") + "</span>" : '<label>\uB18D\uB3C4 <select id="hC">' + concs.map((c) => "<option" + (c === conc ? " selected" : "") + ">" + c + "</option>").join("") + "</select></label>") + '</div><div class="row tin"><label>\uC561\uCCB4 \uBE0C\uB79C\uB4DC <select id="hF" style="max-width:340px">' + list.map((t) => '<option value="' + t.no + '"' + (t.no === fl ? " selected" : "") + ">" + esc(t.name) + " (Table " + t.no + ")</option>").join("") + '</select></label></div><div class="row tin"><label>Final Step \uC2DC\uC791 <input type="text" inputmode="numeric" id="hS" value="' + esc(st) + '" placeholder="HH:MM" style="width:80px"> \uD604\uC9C0</label><button class="btn copy" id="hNow">\uC9C0\uAE08</button></div>' + res + '</div><div class="apcard"><b>De/Anti-icing Code Report \uAE30\uB85D</b><div class="muted small">\uC9C0\uC0C1\uC694\uC6D0\uC774 \uC778\uD130\uD3F0\uC73C\uB85C \uBD88\uB7EC \uC900 \uB0B4\uC6A9\uC744 \uC801\uACE0 Read back \uD558\uC138\uC694 (OM 4.2.3.3 d)</div><div class="row tin"><label>A/C No <input type="text" id="lgReg" value="' + esc(H.reg || o.reg || "") + '" style="width:90px"></label><div class="seg2"><button data-lgm="One" class="' + ((H.m || "One") === "One" ? "on" : "") + '">One Step</button><button data-lgm="Two" class="' + (H.m === "Two" ? "on" : "") + '">Two Step</button></div></div><div class="row tin"><label>Station <input type="text" id="lgSt" value="' + esc(H.stn || (AP[dep] || [])[3] || dep) + '" style="width:70px"></label><label>Signature(\uC9C0\uC0C1\uC694\uC6D0) <input type="text" id="lgSg" value="' + esc(H.sg || "") + '" style="width:120px"></label></div><button class="btn pri" id="lgSave">\u{1F4D2} \uAE30\uB85D \uC800\uC7A5</button></div></div><details class="sub" open><summary><b>De/Anti-icing \uAE30\uB85D ' + lg.length + '\uAC74</b></summary><div class="scroll"><table class="ttab"><tr><th>No</th><th>Date</th><th>Station</th><th>A/C</th><th>Method</th><th>Fluid Type & Brand</th><th>%</th><th>Final Step</th><th>OAT\xB7\uAC15\uC218</th><th>HOT</th><th>Sign</th><th></th></tr>' + lg.slice().reverse().map((r, i) => "<tr><td>" + (lg.length - i) + '</td><td class="mono">' + esc(r.date) + "</td><td>" + esc(r.stn) + '</td><td class="mono">' + esc(r.reg) + "</td><td>" + esc(r.m) + " Step</td><td>" + esc(r.fluid) + "</td><td>" + esc(r.pct) + '</td><td class="mono">' + esc(r.st) + "</td><td>" + esc(r.wx) + '</td><td class="mono">' + esc(r.hot) + "</td><td>" + esc(r.sg) + '</td><td><button class="btn copy" data-lgdel="' + esc(r.id) + '">\xD7</button></td></tr>').join("") + '</table></div><button class="btn copy" id="lgX">\u21EA CSV \uB0B4\uBCF4\uB0B4\uAE30</button></details><h3>\uACB0\uBE59 \uC870\uAC74 \uD655\uC778 <small class="muted">\uCD9C\uBC1C\uC740 ETD, \uB3C4\uCC29\xB7\uAD50\uCCB4\uB294 ETA \uC2DC\uAC01 \uAE30\uC900</small></h3><div class="scroll"><table class="ttab"><tr><th>\uAD6C\uBD84</th><th>\uACF5\uD56D</th><th>\uC2DC\uAC01</th><th>\uAE30\uC628</th><th>\uAE30\uC0C1</th><th>\uD310\uB2E8</th></tr>' + aiRows2() + '</table></div><div class="tipbox"><b>\uADFC\uAC70 (OM 4.2.3 \xB7 4.2.4, FAA HOT Guidelines 2026-27)</b><ul><li>HOT \uC124\uC815 3\uB2E8\uACC4: \u2460 \uC9C0\uC0C1\uC694\uC6D0\uC758 Post De/Anti-icing Report \uD655\uC778 (Fluid \uC885\uB958, \uD76C\uC11D\uBE44 \u2014 Type II\xB7IV\uB9CC \uD574\uB2F9, <b>\uB9C8\uC9C0\uB9C9 Fluid\uB97C \uBFCC\uB9AC\uAE30 \uC2DC\uC791\uD55C \uC2DC\uAC01 = HOT \uC2DC\uC791</b>) \u2461 \uD604\uC7AC \uAE30\uC0C1 \uACB0\uC815 (\uCD5C\uADFC METAR\xB7ATIS\uC758 \uC678\uAE30\uC628\uB3C4\xB7\uAC15\uC218 \uC885\uB958, \uAC15\uC124 \uAC15\uB3C4\uB294 <b>Table 57 \uC2DC\uC815 \uAE30\uC900</b>) \u2462 \uD45C\uC5D0\uC11C \uC2DC\uAC04 \uC0B0\uCD9C.</li><li><b>Heavy Ice Pellets, Heavy Snow, Hail(Small Hail \uC81C\uC678), Moderate\xB7Heavy Freezing Rain</b>\uC774 \uACF5\uD56D\uC5D0 \uB0B4\uB9AC\uBA74 <b>\uC774\uB959 \uAE08\uC9C0</b>.</li><li>Holdover Time\uC740 \uB300\uB7B5\uC801\uC778 \uC2DC\uAC04\uC774\uBA70 Cockpit Check(Pre-takeoff Check)\uC640 \uD568\uAED8 \uC368\uC57C \uD569\uB2C8\uB2E4. \uAE30\uC628 \uD558\uAC15, \uAC15\uC218 \uAC15\uB3C4 \uC99D\uAC00, Jet blast, \uBC14\uB78C \uC99D\uAC00\uB294 HOT\uC744 \uC904\uC785\uB2C8\uB2E4.</li><li>Cabin Check\xB7External Check\uB294 <b>\uC774\uB959 5\uBD84 \uC774\uB0B4</b>. Type I\uC73C\uB85C FZDZ \uC911 HOT \uCD08\uACFC \uC2DC Cabin\xB7External Check \uBD88\uC778\uC815 \u2192 Secondary De/Anti-icing.</li><li>Type I \uD63C\uD569\uC561\uC740 \uC5B4\uB294\uC810\uC774 OAT\uBCF4\uB2E4 10\xB0C \uC774\uC0C1 \uB0AE\uC544\uC57C \uD558\uACE0, \uBAA8\uB4E0 Fluid\uB294 LOUT\uB97C \uC9C0\uCF1C\uC57C \uD569\uB2C8\uB2E4. A350\xB7B787\uC740 Composite \uD45C\uBA74 Type I \uD45C(Table 3)\uB97C \uC501\uB2C8\uB2E4.</li><li>FZDZ\xB7Light FZRA\uB294 \u221210\xB0C \uBBF8\uB9CC(Type II\xB7IV), Snow mixed with Rain\xB7Rain on Cold Soaked Wing\uC740 0\xB0C \uC774\uD558\uC5D0\uC11C HOT \uC5C6\uC74C. Type III\xB7Allowance Time\xB7DSHOT\uC740 \uC774 \uACC4\uC0B0\uC5D0 \uB123\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.</li><li>\uC774 \uACC4\uC0B0\uC740 \uCC38\uACE0\uC6A9\uC785\uB2C8\uB2E4. \uD68C\uC0AC \uADDC\uC815\uACFC FAA HOT \uC6D0\uBB38\uC744 \uC6B0\uC120\uD558\uC138\uC694.</li></ul></div><div class="tipbox"><b>\uACB0\uBE59 \uC870\uAC74(\uC77C\uBC18 \uAE30\uC900 \uC694\uC57D)</b><ul><li>OAT(\uC9C0\uC0C1\xB7\uC774\uB959) \uB610\uB294 TAT(\uBE44\uD589 \uC911) <b>10\xB0C \uC774\uD558</b> + <b>\uAC00\uC2DC \uC218\uBD84</b>(\uAD6C\uB984, \uC2DC\uC815 1,600m \uC774\uD558 \uC548\uAC1C, \uBE44\xB7\uB208\xB7\uC9C4\uB208\uAE68\uBE44\xB7\uBE59\uC815), \uB610\uB294 \uC9C0\uC0C1\uC5D0\uC11C \uB208\xB7\uACE0\uC778 \uBB3C\xB7\uC2AC\uB7EC\uC2DC\uAC00 \uC788\uC744 \uB54C. SAT \u221240\xB0C \uC774\uD558\uC5D0\uC11C\uB294 \uC77C\uBC18\uC801\uC73C\uB85C \uACB0\uBE59 \uC870\uAC74 \uC544\uB2D8. ENG\xB7WING ANTI ICE \uC0AC\uC6A9 \uAE30\uC900\uC740 FCOM\uC744 \uB530\uB974\uC138\uC694.</li></ul></div>';
  }, bAI2 = function(B) {
    ednBind2(B);
    const re = () => {
      const y = $("#toolB").scrollTop;
      toolRender().then(() => $("#toolB").scrollTop = y);
    };
    const sv = (f) => {
      const k = "fb_hot_" + fk2(), o = LS.get(k, {});
      f(o);
      LS.set(k, o);
      re();
    };
    B.querySelector("#hT").onchange = (e) => sv((o) => o.t = e.target.value.replace(/[^\d.-]/g, ""));
    B.querySelector("#hP").onchange = (e) => sv((o) => o.pc = e.target.value);
    B.querySelectorAll("[data-hty]").forEach((b) => b.onclick = () => sv((o) => {
      o.ty = b.dataset.hty;
      o.fl = "";
    }));
    const hc = B.querySelector("#hC");
    if (hc) hc.onchange = (e) => sv((o) => o.conc = e.target.value);
    B.querySelector("#hF").onchange = (e) => sv((o) => o.fl = e.target.value);
    B.querySelector("#hS").onchange = (e) => sv((o) => {
      const v = e.target.value.replace(/\D/g, "");
      o.st = v.length >= 3 ? v.slice(0, -2).padStart(2, "0") + ":" + v.slice(-2) : "";
    });
    B.querySelector("#hNow").onclick = () => sv((o) => {
      o.st = hhmm(Date.now(), offOf2(tzOf2(S.ofp.dep), Date.now()));
    });
    B.querySelector("#lgReg").onchange = (e) => {
      const k = "fb_hot_" + fk2(), o = LS.get(k, {});
      o.reg = e.target.value.trim();
      LS.set(k, o);
    };
    B.querySelector("#lgSt").onchange = (e) => {
      const k = "fb_hot_" + fk2(), o = LS.get(k, {});
      o.stn = e.target.value.trim();
      LS.set(k, o);
    };
    B.querySelector("#lgSg").onchange = (e) => {
      const k = "fb_hot_" + fk2(), o = LS.get(k, {});
      o.sg = e.target.value.trim();
      LS.set(k, o);
    };
    B.querySelectorAll("[data-lgm]").forEach((b) => b.onclick = () => sv((o) => o.m = b.dataset.lgm));
    B.querySelector("#lgSave").onclick = () => {
      const H = hotForm2(), ty = H.ty || "IV", fl = B.querySelector("#hF").value, T = HOT.find((t) => t.no === +fl), conc = ty === "I" ? "" : (B.querySelector("#hC") || {}).value || "100/0";
      const pc = B.querySelector("#hP").value, oat = B.querySelector("#hT").value, R = T ? hotCalc2(+fl, conc || "100/0", pc, oat === "" ? null : +oat) : {};
      const rs = MEMO.hotRes, oD = rs ? rs.oD : offOf2(tzOf2(S.ofp.dep), Date.now()), d0 = new Date((rs ? rs.t0 : Date.now()) + oD * 6e4);
      const r = {
        id: Date.now().toString(36),
        date: p2(d0.getUTCDate()) + " " + EMON[d0.getUTCMonth()].slice(0, 3).toUpperCase() + " " + d0.getUTCFullYear(),
        stn: B.querySelector("#lgSt").value.trim(),
        reg: B.querySelector("#lgReg").value.trim(),
        m: H.m || "One",
        fluid: "Type " + ty + " / " + (T ? T.name : ""),
        pct: ty === "I" ? "" : conc.split("/")[0] + "%",
        st: rs ? hhmm(rs.t0, oD) + " LT (" + hhmm(rs.t0) + "Z)" : H.st || "",
        wx: (oat !== "" ? oat + "\xB0C " : "") + (PCPK[pc] || pc),
        hot: R.r ? hmm(R.r[0]) + (R.r[1] !== R.r[0] ? "\u2013" + hmm(R.r[1]) : "") : R.err || "",
        sg: B.querySelector("#lgSg").value.trim(),
        fl: S.fl
      };
      const L2 = LS.get("fb_hotlog", []);
      L2.push(r);
      LS.set("fb_hotlog", L2);
      toast2("De/Anti-icing \uAE30\uB85D\uC744 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
      re();
    };
    B.querySelectorAll("[data-lgdel]").forEach((b) => b.onclick = () => {
      LS.set("fb_hotlog", LS.get("fb_hotlog", []).filter((r) => r.id !== b.dataset.lgdel));
      re();
    });
    B.querySelector("#lgX").onclick = () => {
      const L2 = LS.get("fb_hotlog", []);
      if (!L2.length) {
        toast2("\uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", 1);
        return;
      }
      saveCsvFile("deicing_log.csv", [["No", "Date", "Station", "A/C No", "Flight", "Method", "Fluid Type & Brand", "% of Fluid", "Beginning Time of Final Step", "OAT\xB7Precip", "HOT", "Signature"]].concat(L2.map((r, i) => [i + 1, r.date, r.stn, r.reg, r.fl, r.m + " Step", r.fluid, r.pct, r.st, r.wx, r.hot, r.sg])), L2.length + "\uAC74\uC744 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
    };
  }, ctTab2 = function(h, row) {
    if (h <= 0) return 0;
    const V = CTT[row];
    if (h <= 1e3) return V[CTH.findIndex((x) => x >= h)];
    const base = [5e3, 4e3, 3e3, 2e3, 1500, 1e3].find((x) => x <= h), rem = h - base;
    return V[CTH.indexOf(base)] + (rem > 0 ? ctTab2(rem, row) : 0);
  }, tCT2 = function() {
    const A = S ? legs2() : [], ex = LS.get("fb_ct_x", []), SEG = ["Procedure Turn / IAF", "FAF", "MDA or DA(DH)", "Missed Approach Alt", "\uAE30\uD0C0 1", "\uAE30\uD0C0 2"];
    const cards = [...A, ...ex.filter((ic) => !A.some((l) => l.ic === ic)).map((ic) => ({ r: "\uCD94\uAC00", ic, t: S ? etaEff2() : Date.now() }))].map((l) => {
      const R = RWY[l.ic] || [], sv = LS.get("fb_ct_" + l.ic, {}), x = apWx2(l.ic, l.t);
      const elev = sv.e != null && sv.e !== "" ? +sv.e : R[0], tt = sv.t != null && sv.t !== "" ? +sv.t : x && x.temp != null ? x.temp : null;
      const alts = sv.a || [], us = /^[KP]/.test(l.ic), cta = (CTA || {})[l.ic], SEGN = ["Initial", "Intermediate", "Final", "Missed"];
      const need = tt == null ? false : us ? cta ? tt <= cta[0] : false : tt <= 0;
      const row = tt != null && need ? ctRow(tt) || "0" : null;
      let body = "";
      const ctaBox = !us ? "" : cta ? '<div class="ctabox">\u2744 <b>FAA Cold Temperature Airport</b> (CTA ' + esc(EDN.cta.label) + " \xB7 " + esc(cta[3]) + " \xB7 " + esc(cta[2]) + ") \u2014 \uAE30\uC900 <b>" + (cta[0] > 0 ? "+" : "") + cta[0] + "\xB0C</b> \xB7 \uBCF4\uC815 \uAD6C\uAC04 <b>" + esc(cta[1].join(", ") || "\u2014") + "</b>" + (tt != null ? need ? "<br>\u26A0 \uACF5\uD56D OAT " + tt + "\xB0C \u2264 \uAE30\uC900 \u2192 <b>\uD45C\uC2DC\uB41C \uAD6C\uAC04\uB9CC</b> \uACE0\uB3C4 \uBCF4\uC815 (Individual Segments Method)" : "<br>\uACF5\uD56D OAT " + tt + "\xB0C > \uAE30\uC900 \u2192 \uACE0\uB3C4 \uBCF4\uC815 \uD544\uC694 \uC5C6\uC74C" : "") + "</div>" : '<div class="ctabox">\uBBF8\uAD6D \uACF5\uD56D \xB7 <b>CTA \uBAA9\uB85D\uC5D0 \uC5C6\uC74C</b> \u2192 IAP\uC5D0 \uD2B9\uBCC4\uD55C Note\uAC00 \uC5C6\uC73C\uBA74 \uACE0\uB3C4 \uBCF4\uC815 \uD544\uC694 \uC5C6\uC74C (OM 4.4.2.2 f). \uC7A5\uC560\uBB3C \uD68C\uD53C\uAC00 \uC758\uC2EC\uB418\uBA74 ATC\uC5D0 \uB354 \uB192\uC740 \uACE0\uB3C4\uB97C \uC694\uAD6C\uD558\uC138\uC694.</div>';
      if (elev == null || tt == null) body = '<div class="muted">\uACF5\uD56D \uD45C\uACE0\uC640 \uAE30\uC628\uC744 \uB123\uC73C\uBA74 \uACC4\uC0B0\uD569\uB2C8\uB2E4.</div>';
      else if (us && !need) body = "";
      else if (row == null) body = '<div class="muted">\uACF5\uD56D OAT ' + tt + "\xB0C \u2014 0\xB0C\uBCF4\uB2E4 \uB192\uC544 \uACE0\uB3C4 \uBCF4\uC815 \uD544\uC694 \uC5C6\uC74C (OM 4.4.2.2 d). \uC7A5\uC560\uBB3C \uD68C\uD53C\uAC00 \uC758\uC2EC\uB418\uBA74 \uB354 \uB192\uC740 \uACE0\uB3C4\uB97C \uC694\uAD6C\uD558\uC138\uC694.</div>";
      else if (row === "X") body = '<div class="ctneed">\u221250\xB0C\uBCF4\uB2E4 \uB0AE\uC544 OM \uD45C \uBC94\uC704 \uBC16\uC785\uB2C8\uB2E4.</div>';
      else {
        body = '<div class="ctneed">\u26A0 \uACF5\uD56D OAT ' + tt + "\xB0C \u2192 \uD45C\uC758 <b>" + row + "\xB0C \uC904</b> \uC801\uC6A9 (Next Colder Temperature) \xB7 \uBCF4\uC815 \uD544\uC694" + (us && cta ? " \xB7 CTA \uAD6C\uAC04: " + esc(cta[1].join(", ")) : "") + '</div><div class="scroll"><table class="ttab ct"><tr><th>Segment</th><th class="n">Charted Alt</th><th class="n">Height Above Altimeter Source</th><th class="n">Correction</th><th class="n">Corrected Indicated Alt</th></tr>' + SEG.map((nm, i) => {
          const v = alts[i] || "", h = v !== "" ? +v - elev : null, cOn = !(us && cta) || i < 4 && cta[1].includes(SEGN[i]), c = h != null && h > 0 && cOn ? ctTab2(h, row) : null;
          return '<tr class="' + (cOn ? "" : "ctoff") + '"><td>' + nm + (us && cta && i < 4 ? ' <small class="muted">(' + SEGN[i] + ")</small>" : "") + (!cOn ? ' <small class="muted">\xB7 \uAD6C\uAC04 \uC678</small>' : "") + '</td><td class="n"><input type="text" inputmode="numeric" data-cta="' + esc(l.ic) + '" data-i="' + i + '" value="' + esc(v) + '" style="width:80px;text-align:right"></td><td class="n">' + (h != null ? h.toLocaleString("en-US") : "") + '</td><td class="n">' + (c != null ? "<b>+" + c + "</b>" : "") + '</td><td class="n"><b class="mono">' + (c != null ? (+v + c).toLocaleString("en-US") : "") + "</b></td></tr>";
        }).join("") + "</table></div>";
      }
      return '<div class="apcard"><div class="aph"><span class="tag">' + l.r + '</span> <b class="mono">' + esc(l.ic) + '</b> <span class="muted">' + esc(koName(l.ic)) + "</span>" + (l.r === "\uCD94\uAC00" ? ' <button class="btn copy" data-ctdel="' + esc(l.ic) + '">\uBE7C\uAE30</button>' : "") + (us && cta ? ' <span class="tag l2">\u2744 CTA ' + (cta[0] > 0 ? "+" : "") + cta[0] + "\xB0C</span>" : "") + '</div><div class="row tin"><label>\uD45C\uACE0 <input type="text" inputmode="numeric" data-cte="' + esc(l.ic) + '" value="' + (elev != null ? elev : "") + '" style="width:80px"> ft</label><label>\uACF5\uD56D OAT <input type="text" inputmode="numeric" data-ctt="' + esc(l.ic) + '" value="' + (tt != null ? tt : "") + '" style="width:64px"> \xB0C</label><span class="muted small">' + esc(sv.t != null && sv.t !== "" ? "\uC9C1\uC811 \uC785\uB825" : x ? (x.tempSrc || "") + " \xB7 " + hhmm(l.t) + "Z" : "\uAE30\uC0C1 \uC5C6\uC74C") + "</span></div>" + ctaBox + body + "</div>";
    }).join("");
    const hi = LS.get("fb_ct_hi", { fl: "", d: "" }), hf = +hi.fl, hd = +hi.d;
    const hiRes = hf && hd < 0 ? (() => {
      const alt = hf * 100, c = alt * 4 * -hd / 1e3, n = Math.ceil((alt + c) / 1e3) * 10;
      return "\u2192 \uC9C4\uACE0\uB3C4 \uBCF4\uC815 \uC57D +" + Math.round(c).toLocaleString("en-US") + "ft \xB7 <b>\uCD5C\uC800 FL" + n + "</b>";
    })() : "";
    return '<h3>Cold Temp \xB7 \uC800\uC628 \uACE0\uB3C4 \uBCF4\uC815 <small class="muted">OM 4.4.2 \uAE30\uC555\uACE0\uB3C4\uACC4 \uBCF4\uC815 \xB7 4.4.2.2 Cold Temperature Corrections</small></h3>' + ednBox2("cta") + (cards || '<div class="muted">PDF\uB97C \uC5F4\uAC70\uB098 \uC544\uB798\uC5D0 \uACF5\uD56D\uC744 \uCD94\uAC00\uD558\uC138\uC694.</div>') + '<div class="row tin"><input type="text" id="ctAdd" maxlength="4" placeholder="ICAO" autocapitalize="characters" style="width:90px"><button class="btn copy" id="ctAddB">\uACF5\uD56D \uCD94\uAC00</button></div><details class="sub"><summary><b>OM \uBCF4\uC815\uD45C (feet)</b> \u2014 Values to be added to minimum promulgated heights/altitudes</summary><div class="scroll"><table class="ttab ct"><tr><th>Airport Temp</th>' + CTH.map((h) => '<th class="n">' + h.toLocaleString("en-US") + "</th>").join("") + "</tr>" + Object.keys(CTT).sort((a, b) => b - a).map((k) => "<tr><td>" + k + "\xB0C</td>" + CTT[k].map((v) => '<td class="n">' + v + "</td>").join("") + "</tr>").join("") + '</table></div><div class="muted small">Height above the elevation of the altimeter setting reference. \uBCF4\uC815\uAC12\uC740 10ft \uB2E8\uC704\uB85C \uC62C\uB9BC. \uAC00\uC7A5 \uAC00\uAE4C\uC6B4 \uBCF4\uACE0 \uC9C0\uC810(\uBCF4\uD1B5 \uACF5\uD56D)\uC758 \uAE30\uC628\uC744 \uC501\uB2C8\uB2E4.</div></details><details class="sub"><summary><b>\uBBF8\uAD6D Cold Temperature Airports (CTA, ' + esc(EDN.cta.label) + ")</b> \u2014 " + Object.keys(CTA || {}).length + '\uACF3</summary><div class="row tin"><input type="text" id="ctaQ" placeholder="ICAO \xB7 \uACF5\uD56D \xB7 \uC8FC \uAC80\uC0C9" style="width:220px"></div><div class="scroll" style="max-height:420px"><table class="ttab" id="ctaT"><tr><th>ICAO</th><th>\uACF5\uD56D</th><th>\uC8FC</th><th class="n">\uAE30\uC900</th><th>\uBCF4\uC815 \uAD6C\uAC04</th></tr>' + Object.entries(CTA || {}).map(([k, v]) => '<tr data-q="' + esc((k + " " + v[2] + " " + v[3]).toUpperCase()) + '"><td class="mono"><b>' + k + "</b></td><td>" + esc(v[2]) + "</td><td>" + esc(v[3]) + '</td><td class="n">' + (v[0] > 0 ? "+" : "") + v[0] + "\xB0C</td><td>" + esc(v[1].join(", ")) + "</td></tr>").join("") + '</table></div><ul class="small"><li>IAP\uC758 \uB208\uC1A1\uC774(\u2744) \uAE30\uD638 \uC606 \uC628\uB3C4\uAC00 \uAE30\uC900\uC785\uB2C8\uB2E4. \uACF5\uD56D OAT\uAC00 \uADF8 \uC628\uB3C4 <b>\uC774\uD558</b>\uC774\uBA74 \uBCF4\uC815\uD569\uB2C8\uB2E4 (AIM 7-3-4).</li><li><b>Individual Segment(s) Method</b>: \uD45C\uC758 X \uAD6C\uAC04(Initial \xB7 Intermediate \xB7 Final \xB7 Missed)\uB9CC \uBCF4\uC815. <b>All Segments Method</b>\uB97C \uC4F0\uBA74 \uBAA8\uB4E0 \uAD6C\uAC04\uC744 \uBCF4\uC815\uD569\uB2C8\uB2E4.</li><li>Intermediate\xB7Missed \uAD6C\uAC04 \uACE0\uB3C4\uB97C \uBCF4\uC815\uD558\uBA74 ATC\uC5D0 \uBCF4\uC815\uAC12\uC744 \uC54C\uB824\uC57C \uD569\uB2C8\uB2E4. Final \uAD6C\uAC04 \uBCF4\uC815\uC740 MDA\xB7DA\uC5D0 \uC801\uC6A9\uD569\uB2C8\uB2E4.</li><li>\uAD70 \uBE44\uD589\uC7A5(Military)\uC740 FAA \uC778\uAC00 \uC6B4\uC601\uC790\uC5D0\uAC8C \uC801\uC6A9\uB418\uB294 \uCC38\uACE0 \uBAA9\uB85D\uC785\uB2C8\uB2E4.</li></ul></details><div class="apcard"><b>\uACE0\uACE0\uB3C4 \uC628\uB3C4\uBCF4\uC815 (OM 4.4.2.2 h)</b><div class="row tin"><label>MEA\xB7\uCD5C\uC800\uACE0\uB3C4 FL <input type="text" inputmode="numeric" id="hiFl" value="' + esc(hi.fl) + '" placeholder="200" style="width:70px"></label><label>ISA \uD3B8\uCC28 <input type="text" inputmode="numeric" id="hiD" value="' + esc(hi.d) + '" placeholder="-30" style="width:70px"> \xB0C</label><span>' + hiRes + '</span></div><div class="muted small">\uACE0\uB3C4\uACC4 \uC624\uCC28 4ft / 1,000ft / \xB0C(ISA \uC774\uD558)\uB85C \uADFC\uC0AC \uACC4\uC0B0 \u2014 \uC608: FL200 \xB7 ISA\u221230\xB0C \u2192 FL230. \uC815\uD655\uD55C \uAC12\uC740 OM\uC758 High Altitude \uADF8\uB798\uD504\uB97C \uD655\uC778\uD558\uC138\uC694.</div></div><div class="tipbox"><b>\uADFC\uAC70 (OM 4.4.2.2)</b><ul><li><b>"WHEN IT IS COLD, LOOK OUT BELOW"</b> \u2014 \uD639\uD55C \uC2DC \uACE0\uB3C4\uACC4 \uC624\uCC28 \uBCF4\uC815\uC740 \uC6B4\uD56D\uC2B9\uBB34\uC6D0 \uCC45\uC784. \uACE0\uB3C4\uACC4 \uC624\uCC28: altimeter setting source \uD45C\uACE0 \uC704 1,000ft\uB2F9, ISA\uBCF4\uB2E4 1\xB0C \uB0AE\uC744 \uB54C\uB9C8\uB2E4 <b>4ft</b>.</li><li>Approach \uC2DC <b>IAF\uBD80\uD130 Missed Approach \uACE0\uB3C4\uAE4C\uC9C0</b> \uBAA8\uB4E0 \uACE0\uB3C4\uB97C \uBCF4\uC815. \uBCF4\uC815\uD55C \uACE0\uB3C4\uB97C \uC720\uC9C0\uD558\uAE30 \uC804\uC5D0 <b>ATC \uC778\uAC00</b> \uD544\uC694 (Profile View\uC758 Minimum \uACE0\uB3C4 \uBCF4\uC815\uC740 \uC778\uAC00 \uBD88\uD544\uC694).</li><li>Chart\uC5D0 <b>"Mandatory"</b>\uB85C \uBA85\uC2DC\uB41C \uACE0\uB3C4\uC640 <b>Missed Approach Altitude</b>\uB294 ATC \uC0AC\uC804 \uC778\uAC00 \uC5C6\uC774 \uBCF4\uC815\uD558\uC9C0 \uC54A\uC74C. Transition Alt/Level \uBBF8\uB9CC QNH \uACE0\uB3C4\uC5D0\uB9CC \uC801\uC6A9.</li><li>\uBCF4\uC815 \uBD88\uD544\uC694: SID Restriction \uACE0\uB3C4, ATC Radar Vector, ATC \uC9C0\uC2DC\uACE0\uB3C4 \uC720\uC9C0, \uACF5\uD56D OAT\uAC00 0\xB0C\uBCF4\uB2E4 \uB192\uAC70\uB098 Approach\uC758 Minimum Published Temperature \uC774\uC0C1\uC77C \uB54C (\uC7A5\uC560\uBB3C \uD68C\uD53C\uAC00 \uC758\uC2EC\uB418\uBA74 \uB354 \uB192\uC740 \uACE0\uB3C4 \uC694\uAD6C).</li><li>IAP\uC5D0 \uC628\uB3C4 \uC81C\uD55C\uCE58(\uC608: Baro-VNAV not authorized below \u221220\xB0C)\uAC00 \uC788\uACE0 OAT\uAC00 \uADF8\uBCF4\uB2E4 \uB192\uC73C\uBA74 VNAV \uC811\uADFC \uC2DC DA\xB7MDA \uC678 \uACE0\uB3C4\uB294 \uBCF4\uC815 \uBD88\uD544\uC694. \uC81C\uD55C\uCE58\uBCF4\uB2E4 \uB0AE\uC73C\uBA74 DA\uB97C \uC4F0\uB294 VNAV \uC808\uCC28 \uC0AC\uC6A9 \uBD88\uAC00 (LNAV MDA\uAE4C\uC9C0\uB9CC \uAC00\uB2A5).</li><li>\uBBF8\uAD6D: "Cold Temperature Altitude Correction Required at or below \u221225\xB0C" Note\uAC00 \uC788\uC73C\uBA74 \uADF8 \uC628\uB3C4 \uC774\uD558\uC5D0\uC11C \uBCF4\uC815. \uD2B9\uBCC4\uD55C Note\uAC00 \uC5C6\uC73C\uBA74 \uBCF4\uC815 \uBD88\uD544\uC694.</li><li><b>\uACC4\uC0B0\uBC95</b>: Published Minimum Altitude \u2212 \uACF5\uD56D \uD45C\uACE0 = Height Above Altimeter Source \u2192 \uD45C\uC5D0\uC11C <b>\uB2E4\uC74C \uB354 \uB0AE\uC740 \uC628\uB3C4</b> \uC904\uACFC <b>\uB2E4\uC74C \uB354 \uB192\uC740 \uB192\uC774</b> \uCE78\uC758 \uAC12. 1,000ft\uB97C \uB118\uB294 \uB192\uC774\uB294 OM \uC608\uC2DC\uCC98\uB7FC \uD070 \uCE78 \uAC12 + \uB098\uBA38\uC9C0 \uB192\uC774 \uAC12\uC744 \uB354\uD568 (\uC608: 1,643ft\xB7\u221218\xB0C \u2192 1,500\uCE78 210 + 200\uCE78 30 = 240).</li><li>Required Obstacle Clearance: PT\xB7Arc\xB7Initial 1,000ft \xB7 Intermediate 500ft \xB7 FAF~MAP 250ft \xB7 Circling A/B/C 500ft, D 600ft.</li></ul></div>';
  }, bCT2 = function(B) {
    ednBind2(B);
    const re = () => {
      const y = $("#toolB").scrollTop;
      toolRender().then(() => $("#toolB").scrollTop = y);
    };
    const sv = (ic, f) => {
      const o = LS.get("fb_ct_" + ic, {});
      f(o);
      LS.set("fb_ct_" + ic, o);
      re();
    };
    B.querySelectorAll("[data-cte]").forEach((i) => i.onchange = () => sv(i.dataset.cte, (o) => o.e = i.value.replace(/[^\d-]/g, "")));
    B.querySelectorAll("[data-ctt]").forEach((i) => i.onchange = () => sv(i.dataset.ctt, (o) => o.t = i.value.replace(/[^\d-]/g, "")));
    B.querySelectorAll("[data-cta]").forEach((i) => i.onchange = () => sv(i.dataset.cta, (o) => {
      o.a = o.a || [];
      o.a[+i.dataset.i] = i.value.replace(/\D/g, "");
    }));
    B.querySelectorAll("[data-ctdel]").forEach((b) => b.onclick = () => {
      LS.set("fb_ct_x", LS.get("fb_ct_x", []).filter((x) => x !== b.dataset.ctdel));
      re();
    });
    const add = () => {
      const v = B.querySelector("#ctAdd").value.trim().toUpperCase();
      if (!/^[A-Z]{4}$/.test(v)) return;
      LS.set("fb_ct_x", [.../* @__PURE__ */ new Set([...LS.get("fb_ct_x", []), v])]);
      re();
    };
    B.querySelector("#ctAddB").onclick = add;
    B.querySelector("#ctAdd").onkeydown = (e) => {
      if (e.key === "Enter") add();
    };
    const cq = B.querySelector("#ctaQ");
    if (cq) cq.oninput = () => {
      const q = cq.value.trim().toUpperCase();
      B.querySelectorAll("#ctaT tr[data-q]").forEach((r) => r.hidden = !!q && !r.dataset.q.includes(q));
    };
    B.querySelector("#hiFl").onchange = B.querySelector("#hiD").onchange = () => {
      LS.set("fb_ct_hi", { fl: B.querySelector("#hiFl").value.replace(/\D/g, ""), d: B.querySelector("#hiD").value.replace(/[^\d-]/g, "") });
      re();
    };
  }, acFam2 = function() {
    const t = (S && (S.ofp.acType || S.ofp.type) || "").toUpperCase();
    const fam = /A35/.test(t) ? "A350" : /A38/.test(t) ? "A380" : /A33/.test(t) ? "A330" : /A32|A21/.test(t) ? "A321" : /BCS|A22/.test(t) ? "A220" : /B74/.test(t) ? "B747" : /B77/.test(t) ? "B777" : /B78/.test(t) ? "B787" : /B73|B3[89]M/.test(t) ? "B737" : "A350";
    const al = /B748/.test(t) ? "B747-8" : /B74/.test(t) ? "B747-400" : /B77W/.test(t) ? "B777-300ER" : /B773/.test(t) ? "B777-300" : /B77F|B77L/.test(t) ? "B777F" : /B772/.test(t) ? "B777-200" : /B788/.test(t) ? "B787-8" : /B78/.test(t) ? "B787" : /B38M/.test(t) ? "B737-8" : /B739/.test(t) ? "B737-900ER" : /B73/.test(t) ? "B737-700/800" : fam;
    const ov = LS.get("fb_wfam", "");
    return { fam: ov || fam, al: ov ? AUTOL[ov] ? ov : ov === fam ? al : null : al, t };
  }, windLegs2 = function() {
    const L2 = legs2().map((l) => Object.assign({}, l, { ph: l.r === "\uCD9C\uBC1C" ? "TO" : "LD" }));
    const E = S && S.ofp.edto;
    if (E && E.suit) {
      const b = new Date(depMs2());
      E.suit.forEach((s) => {
        if (L2.some((l) => l.ic === s.ic)) {
          L2.find((l) => l.ic === s.ic).edto = true;
          return;
        }
        let t = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate(), +s.from.slice(0, 2), +s.from.slice(2));
        if (t < depMs2() - 36e5) t += 864e5;
        L2.push({ r: "EDTO", ic: s.ic, t, ph: "LD", edto: true });
      });
    }
    return L2;
  }, windEval2 = function(e, W, useG) {
    const sp = useG && W.g ? Math.max(W.s, W.g) : W.s;
    if (W.vrb) {
      if (sp < 4) return { h: 0, x: 0, sp, note: "VRB 4kt \uBBF8\uB9CC \u2014 \uC131\uBD84 \uACC4\uC0B0 \uC81C\uC678" };
      return { h: -sp, x: sp, sp, note: "VRB \u2014 \uAC00\uC7A5 \uBD88\uB9AC\uD55C \uBC29\uD5A5 \uC801\uC6A9" };
    }
    let dirs = [W.d];
    if (W.v) {
      const [a, b] = W.v;
      dirs = [];
      for (let k = 0; k <= (b - a + 360) % 360; k += 2) dirs.push((a + k) % 360);
      dirs.push(W.d);
    }
    let h = 99, x = 0, xs = 0;
    dirs.forEach((d) => {
      const c = wComp2(e.h, d, sp);
      if (c.h < h) h = c.h;
      if (Math.abs(c.x) > x) {
        x = Math.abs(c.x);
        xs = c.x;
      }
    });
    return { h, x, xs, sp, note: W.v ? "\uBCC0\uB3D9 " + p3(W.v[0]) + "V" + p3(W.v[1]) + " \uC911 \uAC00\uC7A5 \uBD88\uB9AC\uD55C \uBC29\uD5A5" : "" };
  }, windSvg2 = function(R, W, mag, vr, best) {
    const S0 = 220, c = S0 / 2, rad = (d) => (d - 90) * Math.PI / 180, P = (d, r) => [c + r * Math.cos(rad(d)), c + r * Math.sin(rad(d))];
    let g = '<svg viewBox="0 0 ' + S0 + " " + S0 + '" class="wsvg" role="img" aria-label="\uD65C\uC8FC\uB85C\uC640 \uBC14\uB78C \uBC29\uD5A5">';
    g += '<circle cx="' + c + '" cy="' + c + '" r="98" class="wc"/>';
    for (let d = 0; d < 360; d += 30) {
      const [x1, y1] = P(d, 92), [x2, y2] = P(d, 98);
      g += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="wt"/>';
    }
    const [nx, ny] = P(0, 84);
    g += '<text x="' + nx + '" y="' + (ny + 4) + '" class="wn">N</text>';
    const groups = {};
    R.forEach((r) => {
      const k = Math.round(r[1] / 10);
      (groups[k] = groups[k] || []).push(r);
    });
    Object.values(groups).forEach((G) => G.forEach((r, i) => {
      const off = (i - (G.length - 1) / 2) * 16, h = r[1], pr = (h + 90) * Math.PI / 180, ox = off * Math.cos(rad(h + 90)), oy = off * Math.sin(rad(h + 90));
      const [ax, ay] = P(h + 180, 62), [bx, by] = P(h, 62), on = best && (best === r[0] || best === r[2]);
      g += '<line x1="' + (ax + ox) + '" y1="' + (ay + oy) + '" x2="' + (bx + ox) + '" y2="' + (by + oy) + '" class="wr' + (on ? " on" : "") + '"/>';
      const [lx, ly] = P(h + 180, 76), [hx, hy] = P(h, 76);
      g += '<text x="' + (lx + ox) + '" y="' + (ly + oy + 3) + '" class="wl">' + esc(r[0]) + '</text><text x="' + (hx + ox) + '" y="' + (hy + oy + 3) + '" class="wl">' + esc(r[2]) + "</text>";
    }));
    if (W && !W.vrb && W.d != null) {
      const d = W.d, [sx, sy] = P(d, 104), [tx, ty] = P(d, 30), a1 = P(d - 8, 42), a2 = P(d + 8, 42);
      if (W.v) {
        const [a, b] = W.v, [p1x, p1y] = P(a, 98), [p2x, p2y] = P(b, 98);
        g += '<path d="M' + c + " " + c + " L" + p1x + " " + p1y + " A98 98 0 " + ((b - a + 360) % 360 > 180 ? 1 : 0) + " 1 " + p2x + " " + p2y + ' Z" class="wv"/>';
      }
      g += '<line x1="' + sx + '" y1="' + sy + '" x2="' + tx + '" y2="' + ty + '" class="wa"/><polygon points="' + tx + "," + ty + " " + a1[0] + "," + a1[1] + " " + a2[0] + "," + a2[1] + '" class="wah"/>';
    }
    g += '<text x="' + c + '" y="' + (c + 4) + '" class="ws">' + (W ? (W.vrb ? "VRB" : p3(W.d0)) + "\xB0" + (mag ? "M" : "T") + " " + W.s + (W.g ? "G" + W.g : "") + "kt" : "\uBC14\uB78C \uC5C6\uC74C") + "</text></svg>";
    return g;
  }, tWD2 = function() {
    const F = acFam2(), ph = LS.get("fb_wph", "plan"), L2 = S ? windLegs2() : [], ex = LS.get("fb_wd_x", []);
    const all = [...L2, ...ex.filter((ic) => !L2.some((l) => l.ic === ic)).map((ic) => ({ r: "\uCD94\uAC00", ic, t: S ? etaEff2() : Date.now(), ph: "LD" }))];
    const cards = all.map((l) => {
      const R = (RWY[l.ic] || [])[1] || [], sv = LS.get("fb_wd_" + l.ic, {}), x = apWx2(l.ic, l.t), vr = rwyVar2(R), mag = sv.m === 1, brk = sv.b != null ? +sv.b : 0, pha = sv.ph || l.ph;
      const raw = sv.w != null && sv.w !== "" ? sv.w : x && x.wind ? windTxt(x.wind) + (x.vv ? " " + x.vv : "") : "";
      const mw = /^(VRB|\d{3})(\d{2,3})(?:G(\d{2,3}))?(?:KT)?(?:\s*(\d{3})V(\d{3}))?$/.exec(raw.replace(/\//g, "").toUpperCase().trim());
      const lim = (WLIM[F.fam] || WLIM.A350)[pha][brk], useG = ph === "flight" || l.edto && pha === "LD";
      let W = null, tb = "", best = null;
      if (mw) W = { vrb: mw[1] === "VRB", d0: mw[1] === "VRB" ? null : +mw[1], d: mw[1] === "VRB" ? null : (+mw[1] + (mag ? vr : 0) + 360) % 360, s: +mw[2], g: mw[3] ? +mw[3] : null, v: mw[4] ? [(+mw[4] + (mag ? vr : 0) + 360) % 360, (+mw[5] + (mag ? vr : 0) + 360) % 360] : null };
      const sn = x ? x.wx.join(" ") : "", hint = /SN|FZ|PL|GS|SG/.test(sn) ? "\uB208\xB7\uACB0\uBE59 \uAC15\uC218 \u2014 \uD65C\uC8FC\uB85C \uC0C1\uD0DC(RWYCC)\xB7Braking Action \uD655\uC778" : "";
      if (!R.length) tb = '<div class="muted">\uC774 \uACF5\uD56D\uC758 \uD65C\uC8FC\uB85C \uC790\uB8CC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.</div>';
      else if (!W) tb = '<div class="muted">\uBC14\uB78C\uC744 \uB123\uC73C\uBA74 \uD65C\uC8FC\uB85C\uBCC4 \uC131\uBD84\uACFC \uD55C\uACC4\uB97C \uACC4\uC0B0\uD569\uB2C8\uB2E4 (\uC608: 31015G25, 32012G22 300V030).</div>';
      else {
        const ends = [];
        R.forEach((r) => {
          ends.push({ id: r[0], h: r[1], L: r[3] });
          ends.push({ id: r[2], h: (r[1] + 180) % 360, L: r[3] });
        });
        ends.forEach((e) => {
          e.c = windEval2(e, W, useG);
          e.cx = lim ? e.c.x > lim[0] : true;
          e.ct = lim ? lim[1] == null ? e.c.h < 0 : -e.c.h > lim[1] : true;
          e.ok = !e.cx && !e.ct;
        });
        ends.sort((a, b) => b.ok - a.ok || b.c.h - a.c.h);
        best = ends[0] && ends[0].ok ? ends[0].id : null;
        const al = AUTOL[F.al];
        tb = '<div class="scroll"><table class="ttab"><tr><th>RWY</th><th class="n">\uC9C4\uBC29\uC704</th><th class="n">\uAE38\uC774</th><th class="n">\uC815\uD48D(+)/\uBC30\uD48D(\u2212)</th><th class="n">\uCE21\uD48D</th><th class="n">\uD55C\uACC4 X/T</th><th>\uD310\uC815</th>' + (pha === "LD" && al ? '<th class="n">Autoland CAT I \xB7 II/III</th>' : "") + "</tr>" + ends.map((e, i) => {
          const tw = -e.c.h, alc = al ? al.map((a) => e.c.h <= a[0] && e.c.x <= a[1] && tw <= a[2]) : null;
          return '<tr class="' + (e.ok ? i === 0 ? "wbest" : "" : "wbad") + '"><td class="mono"><b>' + esc(e.id) + "</b>" + (i === 0 && e.ok ? " \u2605" : "") + '</td><td class="n">' + p3(e.h) + '\xB0T</td><td class="n">' + e.L.toLocaleString("en-US") + 'ft</td><td class="n">' + (e.c.h >= 0 ? "+" : "") + e.c.h + '</td><td class="n">' + e.c.x + (e.c.xs ? e.c.xs > 0 ? " R" : " L" : "") + '</td><td class="n">' + (lim ? lim[0] + " / " + (lim[1] == null ? "NA" : lim[1]) : "NA") + "</td><td>" + (e.ok ? "\u2714 \uAC00\uB2A5" + (tw > 10 ? ' \xB7 <b class="amb">\uBC30\uD48D 10kt \uCD08\uACFC \u2192 \uAE30\uC7A5 \uC774\uCC29\uB959</b>' : "") : "\u2716 " + [e.cx ? "\uCE21\uD48D" : "", e.ct ? "\uBC30\uD48D" : ""].filter(Boolean).join("\xB7") + " \uCD08\uACFC") + "</td>" + (pha === "LD" && alc ? '<td class="n">' + alc.map((v) => v ? "\u2714" : "\u2716").join(" \xB7 ") + "</td>" : "") + "</tr>";
        }).join("") + "</table></div>" + (ends[0] && ends[0].c.note ? '<div class="muted small">' + esc(ends[0].c.note) + "</div>" : "");
      }
      return '<div class="apcard"><div class="aph"><span class="tag">' + l.r + (l.edto && l.r !== "EDTO" ? "\xB7EDTO" : "") + '</span> <b class="mono">' + esc(l.ic) + '</b> <span class="muted">' + esc(koName(l.ic)) + " \xB7 " + hhmm(l.t) + "Z</span>" + (l.r === "\uCD94\uAC00" ? ' <button class="btn copy" data-wddel="' + esc(l.ic) + '">\uBE7C\uAE30</button>' : "") + '</div><div class="wgrid"><div>' + windSvg2(R, W, mag, vr, best) + '</div><div><div class="row tin"><label>\uBC14\uB78C <input type="text" class="mono" data-wdw="' + esc(l.ic) + '" value="' + esc(raw) + '" placeholder="31015G25" style="width:150px" autocapitalize="characters"></label><div class="seg2"><button data-wdm="' + esc(l.ic) + '" data-v="0" class="' + (mag ? "" : "on") + '">\uC9C4\uBD81 (METAR\xB7TAF)</button><button data-wdm="' + esc(l.ic) + '" data-v="1" class="' + (mag ? "on" : "") + '">\uC790\uBD81 (ATIS\xB7Tower)</button></div></div><div class="row tin"><div class="seg2">' + ["TO", "LD"].map((p) => '<button data-wph2="' + esc(l.ic) + '" data-v="' + p + '" class="' + (pha === p ? "on" : "") + '">' + (p === "TO" ? "\uC774\uB959" : "\uCC29\uB959") + "</button>").join("") + '</div><label>Braking Action <select data-wbk="' + esc(l.ic) + '">' + BRK.map((b, i) => '<option value="' + i + '"' + (i === brk ? " selected" : "") + ">" + b[0] + "</option>").join("") + '</select></label></div><div class="muted small">' + esc(sv.w != null && sv.w !== "" ? "\uC9C1\uC811 \uC785\uB825" : x ? x.src : "\uAE30\uC0C1 \uC5C6\uC74C") + (mag ? " \xB7 \uC790\uAE30 \uD3B8\uCC28 \uC57D " + (vr >= 0 ? "E" : "W") + Math.abs(vr) + "\xB0 \uC801\uC6A9" : "") + " \xB7 \uC801\uC6A9 \uBC14\uB78C: " + (useG ? "Gust/Max Wind \uC911 \uD070 \uAC12" : "Steady Wind") + (l.edto && pha === "LD" && ph !== "flight" ? " (EDTO \uAD50\uCCB4\uACF5\uD56D \u2192 Gust \uC801\uC6A9)" : "") + (hint ? '<br><b class="amb">' + hint + "</b>" : "") + "</div>" + tb + "</div></div></div>";
    }).join("");
    const T = WLIM[F.fam] || WLIM.A350;
    return '<h3>Wind Limitation <small class="muted">OM 4.5 \xB7 FCRM 1.17 \xB7 \uAE30\uC885 ' + esc(F.fam) + (F.t ? " (" + esc(F.t) + ")" : "") + '</small></h3><div class="row tin"><div class="seg2"><button data-wph="plan" class="' + (ph === "plan" ? "on" : "") + '">\uBE44\uD589 \uACC4\uD68D \uB2E8\uACC4</button><button data-wph="flight" class="' + (ph === "flight" ? "on" : "") + '">\uBE44\uD589 \uB2E8\uACC4</button></div><label>\uAE30\uC885 <select id="wFam">' + ["", ...Object.keys(WLIM)].map((k) => '<option value="' + k + '"' + (LS.get("fb_wfam", "") === k ? " selected" : "") + ">" + (k || "\uC790\uB3D9 (OFP)") + "</option>").join("") + "</select></label></div>" + (cards || '<div class="muted">PDF\uB97C \uC5F4\uAC70\uB098 \uC544\uB798\uC5D0 \uACF5\uD56D\uC744 \uCD94\uAC00\uD558\uC138\uC694.</div>') + '<div class="row tin"><input type="text" id="wdAdd" maxlength="4" placeholder="ICAO" autocapitalize="characters" style="width:90px"><button class="btn copy" id="wdAddB">\uACF5\uD56D \uCD94\uAC00</button></div><details class="sub"><summary><b>' + esc(F.fam) + ' Wind Limit (Cross / Tail, kt)</b></summary><div class="scroll"><table class="ttab"><tr><th></th>' + BRK.map((b) => '<th class="n">' + b[0] + "</th>").join("") + "</tr>" + ["TO", "LD"].map((p) => "<tr><td>" + (p === "TO" ? "Takeoff" : "Landing") + "</td>" + T[p].map((v) => '<td class="n">' + (v ? v[0] + " / " + (v[1] == null ? "NA" : v[1]) : "NA") + "</td>").join("") + "</tr>").join("") + "</table>" + (AUTOL[F.al] ? '<table class="ttab"><tr><th>Auto Land (' + esc(F.al) + ')</th><th class="n">Head</th><th class="n">Cross</th><th class="n">Tail</th></tr>' + ["CAT I or better", "CAT II / CAT III"].map((n, i) => "<tr><td>" + n + "</td>" + AUTOL[F.al][i].map((v) => '<td class="n">' + v + "</td>").join("") + "</tr>").join("") + "</table>" : "") + '</div></details><div class="tipbox"><b>\uADFC\uAC70 (OM 4.5 Wind Limitations \xB7 FCRM 1.17)</b><ul><li>Wind Limits\uB294 <b>Tower\uC5D0\uC11C \uC81C\uACF5\uD55C Wind</b>\uB97C \uC801\uC6A9. \uD55C\uACC4 \uC774\uB0B4\uB77C\uB3C4 \uCC29\uB959\uC758 \uCD5C\uC885 \uACB0\uC815\uC740 \uAE30\uC7A5 \uD310\uB2E8. <b>\uBC30\uD48D 10kt \uCD08\uACFC \uC2DC \uAE30\uC7A5\uC774 \uC774\uCC29\uB959</b>.</li><li><b>\uBE44\uD589 \uACC4\uD68D \uB2E8\uACC4</b>: Steady Wind \uC801\uC6A9 \u2014 \uB2E8, <b>EDTO Alternate</b>\uB294 Max Wind(Gust) \uC801\uC6A9.</li><li><b>\uBE44\uD589 \uB2E8\uACC4</b>: \uC774\uB959 \uACF5\uD56D\uC740 \uC774\uB959 \uC2DC\uC810 \uAE30\uC900, \uCC29\uB959 \uACF5\uD56D\uC740 Tower Contact\uBD80\uD130 1,000ft(HAT/HAA) \uC804\uAE4C\uC9C0 Tower Wind \uAE30\uC900\uC73C\uB85C <b>Gust \uB610\uB294 Max Wind \uC911 \uD070 \uAC12</b>.</li><li>Gust \uBC29\uD5A5\uC774 \uD1B5\uBCF4\uB418\uC9C0 \uC54A\uC73C\uBA74 Steady Wind\uC640 \uAC19\uC740 \uBC29\uD5A5. \uBC29\uD5A5\uC774 Variable\uB85C \uD1B5\uBCF4\uB418\uBA74 \uCE21\uD48D\xB7\uBC30\uD48D \uAC01\uAC01 <b>\uAC00\uC7A5 \uBD88\uB9AC\uD55C \uBC29\uD5A5</b> \uC801\uC6A9 (VRB 4kt \uBBF8\uB9CC \uC81C\uC678).</li><li>Required Field Length \uAD6C\uC5ED \uC911 <b>\uAC00\uC7A5 \uB098\uC05C Braking Action</b> \uC801\uC6A9. \uD65C\uC8FC\uB85C \uC0C1\uD0DC\uC640 Braking Action\uC774 \uB2E4\uB974\uBA74 \uBCF4\uC218\uC801\uC778 \uD55C\uACC4 \uC801\uC6A9. NA = Not Authorized.</li><li>METAR\xB7TAF \uBC14\uB78C\uC740 \uC9C4\uBD81, ATIS\xB7Tower \uBC14\uB78C\uC740 \uC790\uBD81\uC785\uB2C8\uB2E4. \uD65C\uC8FC\uB85C \uBC29\uC704\uB294 \uACF5\uAC1C \uC790\uB8CC(\uC9C4\uBC29\uC704)\uC774\uBA70 \uADF8\uB9BC\uC758 \uAD75\uC740 \uD65C\uC8FC\uB85C = \uAC00\uB2A5\uD55C \uD65C\uC8FC\uB85C \uC911 \uC815\uD48D\uC774 \uAC00\uC7A5 \uC13C \uCABD.</li></ul></div>';
  }, bWD2 = function(B) {
    const re = () => {
      const y = $("#toolB").scrollTop;
      toolRender().then(() => $("#toolB").scrollTop = y);
    };
    const sv = (ic, f) => {
      const o = LS.get("fb_wd_" + ic, {});
      f(o);
      LS.set("fb_wd_" + ic, o);
      re();
    };
    B.querySelectorAll("[data-wdw]").forEach((i) => i.onchange = () => sv(i.dataset.wdw, (o) => o.w = i.value.trim().toUpperCase()));
    B.querySelectorAll("[data-wdm]").forEach((b) => b.onclick = () => sv(b.dataset.wdm, (o) => o.m = +b.dataset.v));
    B.querySelectorAll("[data-wph2]").forEach((b) => b.onclick = () => sv(b.dataset.wph2, (o) => o.ph = b.dataset.v));
    B.querySelectorAll("[data-wbk]").forEach((s) => s.onchange = () => sv(s.dataset.wbk, (o) => o.b = +s.value));
    B.querySelectorAll("[data-wph]").forEach((b) => b.onclick = () => {
      LS.set("fb_wph", b.dataset.wph);
      re();
    });
    B.querySelector("#wFam").onchange = (e) => {
      LS.set("fb_wfam", e.target.value);
      re();
    };
    B.querySelectorAll("[data-wddel]").forEach((b) => b.onclick = () => {
      LS.set("fb_wd_x", LS.get("fb_wd_x", []).filter((x) => x !== b.dataset.wddel));
      re();
    });
    const add = () => {
      const v = B.querySelector("#wdAdd").value.trim().toUpperCase();
      if (!/^[A-Z]{4}$/.test(v)) return;
      LS.set("fb_wd_x", [.../* @__PURE__ */ new Set([...LS.get("fb_wd_x", []), v])]);
      re();
    };
    B.querySelector("#wdAddB").onclick = add;
    B.querySelector("#wdAdd").onkeydown = (e) => {
      if (e.key === "Enter") add();
    };
  }, dryTableHtml2 = function(open) {
    const cur = dryRow();
    return '<details class="sub"' + (open ? " open" : "") + '><summary><b>Dry Ice \uAE30\uC885\uBCC4 \uD5C8\uC6A9 \uD0D1\uC7AC\uB7C9</b> <small class="muted">FOM 13.2.14 \xB7 \uB2E8\uC704 kg' + (cur ? " \xB7 \uC774 \uD3B8 " + esc(cur) : "") + '</small></summary><div class="scroll"><table class="ttab dry"><tr><th>\uAD6C\uBD84</th><th>A/C Type</th><th class="n">\uC2B9\uD654\uC728 3%</th><th class="n">\uC2B9\uD654\uC728 2%</th><th class="n">\uC2B9\uD654\uC728 1% \xB9\u207E</th></tr>' + DRYT.map((r, i) => '<tr class="' + (r[1].replace(/\s.*$/, "") === cur ? "dhit" : "") + '">' + (i === 0 || DRYT[i - 1][0] !== r[0] ? '<td rowspan="' + DRYT.filter((x) => x[0] === r[0]).length + '">' + r[0] + "</td>" : "") + '<td class="mono"><b>' + r[1] + '</b></td><td class="n">' + r[2] + '</td><td class="n">' + r[3] + '</td><td class="n">' + r[4] + "</td></tr>").join("") + '</table></div><ul class="small"><li>Maximum weight per A/C. \uC77C\uBC18\uC801\uC73C\uB85C <b>\uC2B9\uD654\uC728 3%</b>\uB97C \uC801\uC6A9\uD558\uBA70, \uBC31\uC2E0\xB7\uCE58\uB8CC\uC81C\xB7\uC6D0\uB8CC \uB4F1 \uB2E4\uB7C9 \uC218\uC1A1\uC774 \uD544\uC694\uD558\uBA74 0.5%, 1%, 2%\uB97C \uC801\uC6A9\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.</li><li>1) Package\uB2F9 Dry Ice 100lbs(45kg) \uC774\uC0C1 \uB610\uB294 \uBC31\uC2E0 \uC218\uC1A1\uC6A9 \uD2B9\uC218\uC6A9\uAE30 \uC0AC\uC6A9 \uC2DC \uC2B9\uD654\uC728 1% \uC801\uC6A9.</li><li>2) \uD2B9\uC218 \uD3EC\uC7A5 \uBC31\uC2E0\uC740 \uC2B9\uD654\uC728 0.5% \uC801\uC6A9 \uAC00\uB2A5 \u2014 \uCD5C\uB300 B747-8F 19,000 (L/D FWD 4,500 \xB7 AFT 3,600), B747-400F 15,000 (L/D 3,500), B777F 9,000 (L/D 2,000). \uD654\uBB3C\uC6B4\uC1A1\uBD80 \uC2B9\uC778 \uB300\uC0C1\uC5D0 \uD55C\uD568. <b>\uC6D0\uBB38\uC0C1 2025\uB144 12\uC6D4 31\uC77C\uAE4C\uC9C0\uB9CC \uC801\uC6A9</b> \u2014 \uCD5C\uC2E0 \uAC1C\uC815 \uD655\uC778.</li><li>3) B747-400F Main Deck\uC5D0\uB9CC \uD0D1\uC7AC \uC2DC (A/C High Flow Selected, Both Lower A/C Off): \uC2B9\uD654\uC728 2% 5,200kg, 1% 10,500kg.</li><li>4) Lower FWD Cargo Compartment\uC640 Bulk\uC5D0 \uD0D1\uC7AC. &nbsp;5) ( ) \uAC12\uC740 <b>\uD654\uBB3C \uC804\uC6A9 \uC5EC\uAC1D\uAE30</b> \uD3B8\uC5D0\uB9CC \uC801\uC6A9 \u2014 \uAC1D\uC2E4 \uD0D1\uC2B9 \uC778\uC6D0 \uC2B9\uBB34\uC6D0 \uD3EC\uD568 15\uC778 \uC774\uD558 (A350 20\uC778 \xB7 A380 25\uC778).</li><li>Dry Ice\uB294 Live Animal\uACFC \uAC19\uC740 Compartment\uC5D0 \uD0D1\uC7AC \uAE08\uC9C0 (\uBC00\uD3D0 Package \uB0B4 \uB3D9\uBB3C \xB7 \uD654\uBB3C\uC6B4\uC1A1\uBD80 \uC2B9\uC778 \uC2DC \uC608\uC678).</li></ul></details>';
  }, dgCodes2 = function(D) {
    const out = [];
    (D.rows || []).forEach((r, i) => {
      const t = ((r.nm || "") + " " + (r.un || "")).toUpperCase();
      Object.keys(IMPCLS).forEach((k) => {
        if (new RegExp("\\b" + k + "\\b").test(t)) out.push({ i, k, c: IMPCLS[k], pos: r.pos || "" });
      });
    });
    return out;
  }, dgWarn2 = function(D) {
    const C = dgCodes2(D), W = [];
    for (let a = 0; a < C.length; a++) for (let b = a + 1; b < C.length; b++) if (C[a].i !== C[b].i && segNeed(C[a].c, C[b].c)) W.push(C[a].k + "(" + C[a].c + ")" + (C[a].pos ? " @" + C[a].pos : "") + " \u2194 " + C[b].k + "(" + C[b].c + ")" + (C[b].pos ? " @" + C[b].pos : "") + " : \uACA9\uB9AC(Segregation) \uD544\uC694");
    const has = (k) => C.some((x) => x.k === k), any = (re) => C.some((x) => re.test(x.k));
    if (any(/^R[BL][IM]$/) && any(/^(R[CGX]X|RX[BCDEG]|REX|RFL)$/)) W.push("\uB9AC\uD2AC \uBC30\uD130\uB9AC(RBI\xB7RBM\xB7RLI\xB7RLM) \u2194 Class 1\xB73 : \uAC19\uC740 Compartment\uBA74 \uCD5C\uC18C 1 Position \uC774\uACA9");
    if (any(/^RB[IM]$/) && any(/^(RFG|RFS|ROX)$/)) W.push("RBI\xB7RBM \u2194 Div 2.1\xB74.1\xB75.1 : \uAC19\uC740 Compartment\uBA74 \uCD5C\uC18C 1 Position \uC774\uACA9");
    if (has("RCL")) W.push("RCL(\uADF9\uC800\uC628 \uC561\uCCB4): FWD Lower Lobe \uD0D1\uC7AC \uAE08\uC9C0 (AFT\xB7Bulk) \xB7 \uC0DD\uB3D9\uBB3C\xB7Perishable\uACFC \uAC19\uC740 Compartment \uAE08\uC9C0");
    if (has("MAG")) W.push("MAG(\uC790\uC131 \uBB3C\uC9C8): Compass\xB7Compass Detector Unit\uC5D0 \uC601\uD5A5 \uC8FC\uB294 \uD558\uBD80 \uC804\uBC29 \uD654\uBB3C\uC2E4 \uD0D1\uC7AC \uAE08\uC9C0");
    if (has("ICE") && /AVI/.test((D.rows || []).map((r) => r.nm).join(" ").toUpperCase())) W.push("Dry Ice \u2194 AVI(\uC0DD\uB3D9\uBB3C) \uAC19\uC740 Compartment \uAE08\uC9C0 (\uBC00\uD3D0 \uD3EC\uC7A5 \uB3D9\uBB3C\xB7\uD654\uBB3C\uC6B4\uC1A1\uBD80 \uC2B9\uC778 \uC2DC \uC608\uC678)");
    if (any(/^R[BL][IM]$/)) W.push("RBI\xB7RBM\xB7RLI\xB7RLM\uC740 \uC6D0\uCE59\uC801\uC73C\uB85C \uD654\uBB3C\uAE30 Lower Lobe \uD0D1\uC7AC \u2014 \uC5EC\uAC1D\uAE30\uB294 \uD654\uBB3C\uC6B4\uC1A1\uBD80 \uC2B9\uC778 \uC0AC\uB0B4 \uBB3C\uD488(NOTOC\uC5D0 AUTH NBR)\uB9CC");
    if (/\bCAO\b/.test((D.rows || []).map((r) => r.nm).join(" ").toUpperCase())) W.push("CAO(Cargo Aircraft Only) \u2014 \uC5EC\uAC1D\uAE30 \uD0D1\uC7AC \uAE08\uC9C0 \xB7 \uD654\uBB3C\uAE30\uB294 Class C Compartment \uB4F1 FOM 13.2.9 \uAE30\uC900");
    if (W.some((w) => /격리|이격/.test(w))) W.push("\uACA9\uB9AC \uBC29\uBC95 (S13.7): Main deck 1m \uC774\uC0C1 \xB7 Lower deck ULD\uB294 1 Position \uC0AC\uC774 \xB7 Loose\uB294 \uC11C\uB85C \uB2E4\uB978 Hold");
    return W;
  }, tDG2 = function() {
    const k = "fb_dg_" + fk2(), D = LS.get(k, { rows: [], ck: [] }), dr = dryRow(), W = dgWarn2(D);
    const CK = ["Load Master(\uD654\uBB3C\uC6B4\uC1A1 \uB2F4\uB2F9)\uC5D0\uAC8C NOTOC \uC124\uBA85 \uB4E3\uACE0 \uC0C1\uD638 \uC11C\uBA85 \xB7 \uC778\uACC4", "\uBD84\uB958\xB7\uD3EC\uC7A5\xB7\uD45C\uC2DC, \uD3EC\uC7A5 \uC190\uC0C1\xB7\uB0B4\uC6A9\uBB3C \uC720\uCD9C \uC5EC\uBD80 \uD655\uC778", "\uACA9\uB9AC(Segregation)\xB7\uD0D1\uC7AC \uC704\uCE58 \uD655\uC778 (CAO\xB7RCL\xB7MAG\xB7\uB9AC\uD2AC \uBC30\uD130\uB9AC \uB4F1)", "\uC6B4\uD56D\uC2B9\uBB34\uC6D0 \uC804\uC6D0\uC5D0\uAC8C \uBA85\uCE6D\xB7\uC131\uC9C8\xB7\uC218\uB7C9\xB7\uD0D1\uC7AC \uC704\uCE58 \uC8FC\uC9C0", "Emergency Response Drill \uD655\uC778 (\uC544\uB798 \uCC28\uD2B8 \xB7 \uAE30\uB0B4 Emergency Response Guidance)", "\uACBD\uC720\uC9C0\xB7\uB3C4\uCC29: NOTOC \uC6B4\uC1A1 \uB2F4\uB2F9 \uC778\uACC4 (\uC5C6\uC73C\uBA74 \uB2E4\uC74C PIC \uB610\uB294 \uBE44\uD589\xB7\uC815\uBE44\uC77C\uC9C0)"];
    const rows = (D.rows.length ? D.rows : [{}]).map((r, i) => '<tr><td><input type="text" data-dg="' + i + '" data-f="un" value="' + esc(r.un || "") + '" placeholder="UN3480" style="width:90px"></td><td><input type="text" data-dg="' + i + '" data-f="nm" value="' + esc(r.nm || "") + '" placeholder="\uD488\uBA85 / Class / IMP (\uC608: RFL)" style="width:100%;min-width:170px"></td><td><input type="text" data-dg="' + i + '" data-f="q" value="' + esc(r.q || "") + '" placeholder="\uC218\uB7C9\xB7\uBB34\uAC8C\xB7TI" style="width:100px"></td><td><input type="text" data-dg="' + i + '" data-f="pos" value="' + esc(r.pos || "") + '" placeholder="\uC704\uCE58 / ULD" style="width:110px"></td><td><input type="text" data-dg="' + i + '" data-f="dc" value="' + esc(r.dc || "") + '" placeholder="9FZ" style="width:64px" autocapitalize="characters"><div class="small dgdc">' + esc(drillTxt(r.dc)) + '</div></td><td><button class="btn copy" data-dgdel="' + i + '">\xD7</button></td></tr>').join("");
    const drillHit = new Set((D.rows || []).map((r) => (/^(\d{1,2})/.exec(String(r.dc || "")) || [])[1]).filter(Boolean).map(Number));
    return '<div class="row" style="justify-content:flex-end;margin-bottom:-4px"><button class="btn copy" id="dgsGo2">\u{1F50B} \uC2B9\uAC1D \uD734\uB300 \uC704\uD5D8\uBB3C \uAC80\uC0C9 \xB7 Wh \uACC4\uC0B0</button></div>' + (S ? '<h3>\uC774 \uD3B8 NOTOC <small class="muted">(' + esc(S.fl + " " + dmy(S.ofp.etd.getTime())) + " \xB7 \uC774 \uAE30\uAE30\uC5D0 \uC800\uC7A5)</small></h3>" : '<h3>NOTOC \uC785\uB825 <small class="muted">(PDF\uB97C \uC5F4\uBA74 \uD3B8\uB9C8\uB2E4 \uB530\uB85C \uC800\uC7A5)</small></h3>') + '<div class="scroll"><table class="ttab dgt"><tr><th>UN</th><th>\uD488\uBA85 \xB7 Class \xB7 IMP</th><th>\uC218\uB7C9</th><th>\uC704\uCE58</th><th>Drill code</th><th></th></tr>' + rows + '</table></div><div class="row tin"><button class="btn copy" id="dgAdd">\uFF0B \uC904 \uCD94\uAC00</button><label><input type="checkbox" id="dgNone"' + (D.none ? " checked" : "") + "> \uC774 \uD3B8 \uC704\uD5D8\uBB3C \uC5C6\uC74C (NIL NOTOC)</label></div>" + (W.length ? '<div class="warnbox"><b>\uD0D1\uC7AC \uD655\uC778 \uD544\uC694</b><ul>' + W.map((w) => "<li>" + esc(w) + "</li>").join("") + '</ul><div class="muted small">IMP \uCF54\uB4DC\uB97C \uD488\uBA85 \uCE78\uC5D0 \uC801\uC73C\uBA74 FOM 13.2.17 \uACA9\uB9AC\uD45C\uC640 13.2.11~14 \uAE30\uC900\uC73C\uB85C \uC790\uB3D9 \uD655\uC778\uD569\uB2C8\uB2E4.</div></div>' : "") + '<div class="dgck"><b>PIC \uD655\uC778 (FOM 13.2.3)</b>' + CK.map((t, i) => '<label><input type="checkbox" data-dgck="' + i + '"' + (D.ck.includes(i) ? " checked" : "") + "> " + t + "</label>").join("") + '</div><details class="sub" open><summary><b>Aircraft Emergency Response Drills / Codes</b> (FOM S13.3)</summary><div class="tipbox" style="margin-top:6px">1. COMPLETE APPROPRIATE AIRCRAFT EMERGENCY PROCEDURES. 2. CONSIDER LANDING AS SOON AS PRACTICABLE. 3. USE DRILL FROM THE CHART BELOW. \u2014 Drill\uC740 \uBCF4\uC870 \uC9C0\uCE68\uC774\uBA70 Non-normal Checklist(Smoke, Fire \uB4F1)\uB97C \uB300\uC2E0\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.</div><div class="scroll"><table class="ttab drill"><tr><th>No</th><th>Inherent Risk</th><th>Risk to Aircraft</th><th>Risk to Occupants</th><th>Spill or Leak</th><th>Fire-fighting</th><th>Additional</th></tr>' + DRILLS.map((d) => '<tr class="' + (drillHit.has(d[0]) ? "dhit" : "") + '">' + d.map((c, i) => "<td" + (i ? "" : ' class="mono"') + ">" + (i ? esc(c) : "<b>" + c + "</b>") + "</td>").join("") + "</tr>").join("") + '</table></div><table class="ttab"><tr><th>Letter</th><th>Additional Risk</th></tr>' + Object.entries(DRL).map(([a, b]) => '<tr><td class="mono"><b>' + a + "</b></td><td>" + b + "</td></tr>").join("") + '</table></details><details class="sub"><summary><b>\uBE44\uD589 \uC911 \uC704\uD5D8\uBB3C \uC0AC\uACE0 \xB7 \uC190\uC0C1 \xB7 \uB204\uCD9C \uC2DC (FOM 13.2.15)</b></summary><b>In-flight</b><ul><li>Follow the appropriate aircraft emergency procedure for fire or smoke removal</li><li>Consider landing as soon as possible</li><li>Consider turning off non-essential electrical power</li><li>Determine source of smoke / fumes / fire</li><li>Passenger cabin DG incident: cabin crew checklist, coordinate cockpit / cabin crew actions</li><li>Determine emergency response drill code \xB7 use drill chart guidance</li><li>If the situation permits, notify ATC of the dangerous goods being carried</li></ul><b>After Landing</b><ul><li>Disembark passengers and crew before opening any cargo compartment doors</li><li>Inform ground personnel / emergency services of nature of items and where stowed</li><li>Make appropriate entry in maintenance log</li></ul></details><details class="sub"><summary><b>\uACA9\uB9AC\uD45C Segregation (FOM 13.2.17)</b></summary><div class="scroll"><table class="ttab seg"><tr><th></th>' + SEGK.map((k2) => '<th class="n">' + k2 + "</th>").join("") + "</tr>" + SEGK.map((r) => '<tr><td class="mono"><b>' + r + "</b></td>" + [...SEGM[r]].map((c, i) => '<td class="n' + (c === "X" ? " segx" : "") + '">' + (r === "1" && i === 0 ? "Note" : c) + "</td>").join("") + "</tr>").join("") + '</table></div><div class="muted small">X = \uACA9\uB9AC \uD544\uC694, - = \uBD88\uD544\uC694. 1 = 1.4S \uC81C\uC678. 9* = RBI\xB7RBM\xB7RLI\xB7RLM. Division 1.4S\uC640 Class 6\xB77\uC740 \uACA9\uB9AC \uBD88\uD544\uC694. UN3528\uC740 Div 5.1\uACFC \uACA9\uB9AC \uBD88\uD544\uC694.</div>' + S137 + '</details><details class="sub"><summary><b>\uC5EC\uAC1D\uAE30 \uD0D1\uC7AC \uAC00\uB2A5 \uC704\uD5D8\uBB3C \xB7 NOTOC\uC5D0 \uAE30\uC7AC\uB418\uC9C0 \uC54A\uB294 \uC704\uD5D8\uBB3C (FOM 13.2.1 \xB7 13.2.7)</b></summary><b>\uC5EC\uAC1D\uAE30 \uD0D1\uC7AC \uAC00\uB2A5</b><ul><li>Dangerous goods in excepted quantities \xB7 Radioactive materials, excepted packages</li><li>UN3166, UN3528, UN3530 (Engine, Machinery, Vehicle) \xB7 ID8000 (Consumer Commodity)</li><li>UN1845 (Dry Ice) \xB7 UN3373 (Biological substance) \xB7 UN2807 (Magnetized material)</li><li>UN3481/3091/3552 Section II (PI 966, 967, 969, 970, 977, 978)</li><li>\uADF8 \uBC16\uC5D0\uB294 \uD654\uBB3C\uC6B4\uC1A1\uBD80 \uC778\uAC00 \uC2DC\uC5D0\uB9CC \uD0D1\uC7AC</li></ul><b>NOTOC\uC5D0 \uAE30\uC7AC\uB418\uC9C0 \uC54A\uC74C</b><ul><li>Excepted quantities \xB7 UN2807 Magnetized material \xB7 UN2908~2911 Radioactive excepted package</li><li>UN3091 \xB7 UN3480 \xB7 UN3481 \xB7 UN3552 Section II (ELM\xB7ELI)</li><li>UN3164 (PI 208(a)) \xB7 UN3245 GMO \xB7 UN3373 Biological substance, Category B</li><li>\uB2E8, \uB9AC\uD2AC \uBC30\uD130\uB9AC RBI\xB7RBM / RLI\xB7RLM\uACFC Sodium Ion RBI\xB7RLI\uB294 NOTOC\uC5D0 \uAE30\uC7AC\uB418\uC5B4 PIC\uC5D0\uAC8C \uACE0\uC9C0\uB429\uB2C8\uB2E4.</li></ul></details><details class="sub"><summary><b>\uD2B9\uC218 \uD488\uBAA9 \uD0D1\uC7AC \uAE30\uC900 (FOM 13.2.10~14)</b></summary><ul><li><b>\uBC29\uC0AC\uC120 \uBB3C\uC9C8</b>: \uB204\uCD9C(\uC2E4\uC81C\xB7\uC608\uC0C1)\uC740 \uBE44\uC0C1\uC0AC\uD0DC \u2014 \uAC00\uB2A5\uD55C \uBA40\uB9AC \uB300\uD53C, \uAD00\uB828 \uAE30\uAD00 \uD1B5\uBCF4. TI\uB294 NOTOC\uC5D0 \uAE30\uB85D (Cat I White 0 \xB7 Cat II Yellow \u22641.0 \xB7 Cat III Yellow \u226410.0). PIC\uAC00 Label\uC744 \uD655\uC778\uD560 \uD544\uC694\uB294 \uC5C6\uC74C.</li><li><b>\uC790\uC131 \uBB3C\uC9C8(MAG)</b>: Magnetic Compass\xB7Compass Detector Unit\uC5D0 \uC601\uD5A5 \uC8FC\uB294 \uD558\uBD80 \uC804\uBC29 \uD654\uBB3C\uC2E4 \uD0D1\uC7AC \uAE08\uC9C0.</li><li><b>\uB9AC\uD2AC \uBC30\uD130\uB9AC</b>: RBI\xB7RBM / RLI\xB7RLM\uC740 \uD654\uBB3C\uAE30 Lower Lobe \uD0D1\uC7AC (\uD654\uBB3C\uC6B4\uC1A1\uBD80 \uC2B9\uC778 \uC0AC\uB0B4 \uBB3C\uD488 RLI\xB7RLM\uC740 \uC5EC\uAC1D\uAE30 \uAC00\uB2A5, NOTOC\uC5D0 AUTH NBR). RBI\xB7RBM \u2194 Class 1\xB73\xB7Div 2.1\xB74.1\xB75.1, RLI\xB7RLM \u2194 Class 1\xB73\uC740 \uAC19\uC740 Compartment\uBA74 \uCD5C\uC18C 1 Position \uC774\uACA9.</li><li><b>\uADF9\uC800\uC628 \uC561\uCCB4(RCL)</b>: FWD Lower Lobe \uAE08\uC9C0 \u2192 AFT Lower Lobe \uB610\uB294 Bulk. \uC0DD\uB3D9\uBB3C\xB7Perishable\uACFC \uAC19\uC740 Compartment \uAE08\uC9C0.</li><li><b>Dry Ice(ICE)</b>: \uC0DD\uB3D9\uBB3C\uACFC \uAC19\uC740 Compartment \uAE08\uC9C0 (\uBC00\uD3D0 \uD3EC\uC7A5 \uB3D9\uBB3C\xB7\uC2B9\uC778 \uC2DC \uC608\uC678). \uAE30\uC885\uBCC4 \uCD5C\uB300 \uD0D1\uC7AC\uB7C9\uC740 \uC544\uB798 <b>Dry Ice \uAE30\uC885\uBCC4 \uD5C8\uC6A9 \uD0D1\uC7AC\uB7C9</b> \uD45C.</li><li><b>\uB9AC\uD2AC\uBC30\uD130\uB9AC \uC704\uD0C1\uC218\uD558\uBB3C</b>\uC774 \uD655\uC778\uB418\uBA74 \uC544\uB798 S13.6 \uC808\uCC28.</li></ul></details>' + dryTableHtml2(false) + S136 + '<details class="sub"><summary><b>Class \xB7 IMP \uCF54\uB4DC (FOM S13.2)</b></summary><div class="scroll"><table class="ttab"><tr><th>Class</th><th>Name</th><th>IMP</th><th>Meaning</th></tr>' + DGIMP.map((g) => g[2].map((c, i) => "<tr>" + (i ? "" : '<td rowspan="' + g[2].length + '" class="mono"><b>' + g[0] + '</b></td><td rowspan="' + g[2].length + '">' + g[1] + "</td>") + '<td class="mono"><b>' + c[0] + "</b></td><td>" + c[1] + "</td></tr>").join("")).join("") + '</table></div><div class="muted small" style="margin-top:6px">Other Special Loads: ' + DGSPECIAL.map((c) => '<b class="mono">' + c[0] + "</b> " + c[1]).join(" \xB7 ") + '</div><div class="muted small">Packing Group: I \uC704\uD5D8\uB3C4 \uB192\uC74C \xB7 II \uC911\uAC04 \xB7 III \uB0AE\uC74C (Class 3\xB74\xB75\xB76\xB78\xB79).</div></details><div class="apcard" style="margin-top:12px"><b>\uC2B9\uAC1D\xB7\uC2B9\uBB34\uC6D0 \uD734\uB300 \uC704\uD5D8\uBB3C (FOM 13.2.8 \xB7 S13.1)</b><div class="muted small">36\uAC1C \uD56D\uBAA9\uC744 \uAC80\uC0C9\uD558\uACE0 \uC6B4\uC601\uC790 \uC2B9\uC778\xB7\uC704\uD0C1\xB7\uAE30\uB0B4\xB7\uAE30\uC7A5 \uACE0\uC9C0 \uC5EC\uBD80\uC640 \uC6D0\uBB38\xB7\uD574\uC11D\uC744 \uBD05\uB2C8\uB2E4. \uBCF4\uC870\uBC30\uD130\uB9AC Wh \uACC4\uC0B0\uB3C4 \uC788\uC2B5\uB2C8\uB2E4.</div><button class="btn pri" id="dgsGo" style="margin-top:8px">\u{1F50B} \uC704\uD5D8\uBB3C \uAC80\uC0C9 \xB7 \uBCF4\uC870\uBC30\uD130\uB9AC Wh \uACC4\uC0B0</button></div>';
  }, bDG2 = function(B) {
    const k = "fb_dg_" + fk2(), get = () => LS.get(k, { rows: [], ck: [] }), put = (D) => LS.set(k, D);
    const re = () => {
      const y = $("#toolB").scrollTop;
      toolRender().then(() => $("#toolB").scrollTop = y);
    };
    B.querySelectorAll("[data-dg]").forEach((i) => i.onchange = () => {
      const D = get();
      while (D.rows.length <= +i.dataset.dg) D.rows.push({});
      D.rows[+i.dataset.dg][i.dataset.f] = i.value.trim();
      put(D);
      re();
      chkPaint2();
    });
    B.querySelectorAll("[data-dgdel]").forEach((b) => b.onclick = () => {
      const D = get();
      D.rows.splice(+b.dataset.dgdel, 1);
      put(D);
      re();
    });
    B.querySelector("#dgAdd").onclick = () => {
      const D = get();
      if (!D.rows.length) D.rows.push({});
      D.rows.push({});
      put(D);
      re();
    };
    B.querySelector("#dgsGo").onclick = B.querySelector("#dgsGo2").onclick = dgsOpen2;
    B.querySelector("#dgNone").onchange = (e) => {
      const D = get();
      D.none = e.target.checked;
      put(D);
      chkPaint2();
    };
    B.querySelectorAll("[data-dgck]").forEach((c) => c.onchange = () => {
      const D = get(), i = +c.dataset.dgck;
      D.ck = c.checked ? [.../* @__PURE__ */ new Set([...D.ck, i])] : D.ck.filter((x) => x !== i);
      put(D);
      chkPaint2();
    });
  }, dgsMatch2 = function(r, f) {
    const v = r[3];
    if (f === "F") return v === "F";
    if (!Array.isArray(v)) return f === "C" && v === "P";
    return f === "A" ? v[0] === 1 : f === "K" ? v[1] === 1 : f === "C" ? v[2] === 1 : v[3] === 1;
  }, dgsCard2 = function(r) {
    const v = r[3], L2 = ["\uC6B4\uC601\uC790 \uC2B9\uC778", "\uC704\uD0C1", "\uAE30\uB0B4", "\uAE30\uC7A5 \uACE0\uC9C0"];
    const cells = v === "F" ? '<div class="dgsban">\uC6B4\uC1A1 \uAE08\uC9C0 (FORBIDDEN)</div>' : v === "P" ? `<div class="dgsban p">\uBAB8\uC5D0 \uC9C0\uB2CC \uC0C1\uD0DC\uB85C\uB9CC (On one's person)</div>` : v === "-" ? '<div class="dgsban n">\uB2E4\uB978 \uD56D\uBAA9 \uCC38\uC870</div>' : '<div class="dgsf">' + L2.map((t, i) => '<div class="' + (v[i] ? "y" : "") + '"><span>' + t + "</span><b>" + (v[i] ? "\u25CB" : "\xD7") + "</b></div>").join("") + "</div>";
    return '<div class="dgsc"><div class="dgsh"><div><b>' + esc(r[1]) + '</b><div class="muted small">' + esc(r[2]) + '</div></div><span class="muted small">No.' + r[0] + "</span></div>" + cells + '<div class="dgsd">' + esc(r[4]) + "</div>" + (r[0] === 10 ? dryTableHtml2(false) : "") + (r[0] === 6 || r[0] === 22 || r[0] === 24 ? '<div class="muted small">\uC704\uD0C1\uC218\uD558\uBB3C\uC5D0\uC11C \uD655\uC778\uB418\uBA74 \u2192 \uC704 \uBCF4\uC870\uBC30\uD130\uB9AC \uADDC\uC815 \uCE74\uB4DC\uC758 S13.6 \uC808\uCC28</div>' : "") + '<div class="muted small">FOM 13.2.8 \xB7 ' + r[5] + ' \xB7 Rev.36 2024.06.26</div><details><summary>\uC6D0\uBB38 \xB7 \uD574\uC11D \uBCF4\uAE30</summary><div class="dgslbl">EN (\uC6D0\uBB38)</div><div class="dgsen">' + esc(r[6]) + '</div><div class="dgslbl">KO (\uD574\uC11D)</div><div class="dgsko">' + esc(r[7]) + "</div></details></div>";
  }, dgsOpen2 = function() {
    let ov = $("#dgsOv");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "dgsOv";
      ov.innerHTML = '<div class="melbar"><b>\u{1F50B} \uC704\uD5D8\uBB3C \uAC80\uC0C9 \xB7 \uBCF4\uC870\uBC30\uD130\uB9AC Wh \uACC4\uC0B0</b><span class="muted" style="font-size:12px">FOM S13.1</span><button class="btn copy" id="dgsX">\u2715 \uB2EB\uAE30</button></div><div id="dgsB"><div class="tpad"><h3>FOM 13.2.8 \xB7 S13.1 \uC2B9\uAC1D\xB7\uC2B9\uBB34\uC6D0 \uD734\uB300 \uC704\uD5D8\uBB3C \uAC80\uC0C9 <small class="muted">Provision for Dangerous Goods Carried by Passengers or Crew</small></h3><div class="muted small">\uAE30\uC900: \uBE44\uD589 \uC6B4\uC601 \uAD50\uBC94 \uC81C13\uC7A5 Supplement S13.1 (S13-1~S13-6, Rev.36 2024.06.26)</div><div class="warnbox" style="margin:8px 0">\uCC38\uACE0\uC6A9 \uAC80\uC0C9 \uB3C4\uAD6C\uC785\uB2C8\uB2E4. \uCD5C\uC885 \uD310\uB2E8\uC740 FOM \uC6D0\uBB38\uACFC \uCD5C\uC2E0 \uAC1C\uC815\uBCF8\uC73C\uB85C \uD655\uC778\uD558\uC138\uC694.</div><input type="search" id="dgsQ" class="dgsq" placeholder="\uC608: \uBCF4\uC870\uBC30\uD130\uB9AC, \uB178\uD2B8\uBD81, \uB77C\uC774\uD130, \uD5A5\uC218, \uD720\uCCB4\uC5B4, power bank"><div class="row tin" id="dgsChips">' + DGSF.map((f) => '<button class="chipb" data-f="' + f[0] + '">' + f[1] + "</button>").join("") + '</div><details class="sub" id="dgsCalc"><summary><b>\uBCF4\uC870\uBC30\uD130\uB9AC Wh \uACC4\uC0B0</b></summary><div class="row tin"><label>\uC6A9\uB7C9 (mAh) <input type="text" inputmode="numeric" id="whA" placeholder="20000" style="width:120px"></label><label>\uC804\uC555 (V) <input type="text" inputmode="decimal" id="whV" value="3.7" style="width:80px"></label><span class="muted small">\uBC30\uD130\uB9AC\uC5D0 Wh\uAC00 \uC801\uD600 \uC788\uC73C\uBA74 \uADF8 \uAC12\uC744 \uC4F0\uC138\uC694. \uBCF4\uD1B5 \uB9AC\uD2AC\uC774\uC628 \uC140 3.6~3.85V</span></div><div id="whR"></div><div class="muted small">\uACC4\uC0B0\uC2DD: mAh \xD7 V \xF7 1000 = Wh. \uAE30\uC900\uC740 No.6(100Wh \uC774\uD558, 1\uC778 20\uAC1C)\xB7No.24(100~160Wh, \uAE30\uB0B4\uB9CC 2\uAC1C, \uC6B4\uC601\uC790 \uC2B9\uC778)\uC785\uB2C8\uB2E4.</div></details><div class="dgsrule"><b>\uBCF4\uC870\uBC30\uD130\uB9AC (Power bank) \uADDC\uC815</b> <span class="muted small">FOM S13.1 No.6 \xB7 22 \xB7 24 \xB7 S13.6</span><ul><li>\uC804\uC6D0 \uACF5\uAE09\uC774 \uC8FC \uBAA9\uC801\uC778 \uBB3C\uD488(\uBCF4\uC870\uBC30\uD130\uB9AC)\uC740 <b>\uC608\uBE44 \uBC30\uD130\uB9AC</b>\uB85C \uBCF4\uBA70 <b>\uAE30\uB0B4 \uD734\uB300\uB9CC</b> \uAC00\uB2A5\uD569\uB2C8\uB2E4 (\uC704\uD0C1 \uBD88\uAC00).</li><li>\uB9AC\uD2AC\uC774\uC628 <b>100Wh \uC774\uD558</b> (\uB9AC\uD2AC\uAE08\uC18D 2g \uC774\uD558): 1\uC778 \uCD5C\uB300 <b>20\uAC1C</b>, \uC6B4\uC601\uC790 \uC2B9\uC778 \uC2DC \uCD08\uACFC \uAC00\uB2A5.</li><li><b>100Wh \uCD08\uACFC 160Wh \uC774\uD558</b>: \uC6B4\uC601\uC790 \uC2B9\uC778, \uAE30\uB0B4\uB9CC 1\uC778 <b>2\uAC1C</b>.</li><li>160Wh \uCD08\uACFC: S13.1 \uD45C\uC5D0 \uC2B9\uAC1D \uD734\uB300 \uD5C8\uC6A9 \uAE30\uC900\uC774 \uC5C6\uC2B5\uB2C8\uB2E4 (\uC6D0\uBB38 \uD655\uC778).</li><li>\uB2E8\uB77D \uBC29\uC9C0\uB97C \uC704\uD574 <b>\uAC1C\uBCC4 \uBCF4\uD638</b>(\uB2E8\uC790 \uD14C\uC774\uD504\xB7\uAC1C\uBCC4 \uD30C\uC6B0\uCE58 \uB4F1).</li></ul><div class="dgslbl">\uC704\uD0C1\uC218\uD558\uBB3C \uC811\uC218 (S13.6.1.1)</div><ul><li>\uC218\uC18D\uCE74\uC6B4\uD130: \uBCF4\uC548 \uC9C8\uC758 \uC548\uB0B4\uBB38\uC5D0 \u201C\uC5EC\uBD84/\uBCF4\uC870 \uB9AC\uD2AC\uBC30\uD130\uB9AC \uC704\uD0C1 \uBD88\uAC00\u201D \uBB38\uAD6C</li><li>\uD0D1\uC2B9\uAD6C: Gate Bag \uC811\uC218 \uC2DC \uB9AC\uD2AC\uBC30\uD130\uB9AC \uC9C0\uC785 \uC5EC\uBD80 \uC7AC\uD655\uC778</li></ul><div class="dgslbl">Pushback \uC804 \uD655\uC778 \uC2DC (S13.6.1.2)</div><ul><li>\uAC1D\uC2E4\uC2B9\uBB34\uC6D0: \uD0C1\uC1A1\uD55C \uB9AC\uD2AC\uBC30\uD130\uB9AC \uD2B9\uC9D5(\uC885\uB958\xB7\uC218\uB7C9\xB7\uB2E8\uB77D\uC870\uCE58) \uD655\uC778 \uD6C4 \uAE30\uC7A5 \uBCF4\uACE0</li><li>\uC6B4\uD56D\uC2B9\uBB34\uC6D0: \uAC1D\uC2E4 \uC0AC\uBB34\uC7A5 \uBCF4\uACE0 \uB0B4\uC6A9\uC744 \uC885\uD569\uD1B5\uC81C\uC13C\uD130\uB85C \uC804\uB2EC</li><li>\uC885\uD569\uD1B5\uC81C\uC13C\uD130: Push Back \uC804 \uD574\uB2F9 \uC218\uD558\uBB3C \uD558\uAE30 \uC6D0\uCE59</li></ul><div class="dgslbl">Pushback \uD6C4 \uD655\uC778 \uC2DC (S13.6.1.3)</div><ul><li>\uAC1D\uC2E4\uC2B9\uBB34\uC6D0 \u2192 \uAE30\uC7A5 \uBCF4\uACE0, \uC6B4\uD56D\uC2B9\uBB34\uC6D0 \u2192 \uC885\uD569\uD1B5\uC81C\uC13C\uD130 \uC804\uB2EC</li><li>\uC885\uD569\uD1B5\uC81C\uC13C\uD130: \uAC1C\uC778 \uC6A9\uB3C4 \uD734\uB300\uD3F0\xB7\uB178\uD2B8\uBD81\xB7\uCE74\uBA54\uB77C \uB4F1 \uBCF4\uC870\uBC30\uD130\uB9AC\uBA74 <b>\uD68C\uD56D / Ramp Return \uBD88\uC694</b> \uACB0\uC815, \uD0D1\uC7AC \uC704\uCE58 \uD655\uC778 \uD6C4 \uC6B4\uD56D\uC2B9\uBB34\uC6D0 \uD1B5\uBCF4, \uBE44\uD589 \uAC10\uC2DC \uAC15\uD654</li><li>\uC5EC\uAC1D \uCD9C\uBC1C \uC9C0\uC810: \uD0D1\uC7AC \uC704\uCE58 \uD655\uC778 \uD6C4 \uD1B5\uC81C \uBD80\uBB38 \uC815\uBCF4 \uC81C\uACF5</li><li>\uC6B4\uD56D\uC2B9\uBB34\uC6D0: \uBD88\uC694 \uD1B5\uBCF4 \uBC1B\uC73C\uBA74 \uBE44\uC815\uC0C1\uC0C1\uD669\uC5D0 \uB300\uBE44\uD558\uBA70 \uC6B4\uD56D \uC9C0\uC18D</li></ul><div class="muted small">DGHM \uC81C11\uC7A5 \uC704\uD5D8\uBB3C \uAE34\uAE09\uC0C1\uD669 \uCC98\uB9AC\uC808\uCC28 \uAE30\uC900 \xB7 FOM S13.6</div></div><div class="muted small" id="dgsN"></div><div id="dgsL"></div></div></div>';
      document.body.appendChild(ov);
      const st = { f: null };
      const draw = () => {
        const q = $("#dgsQ").value.trim().toLowerCase(), qs = q.split(/\s+/).filter(Boolean);
        const L2 = DGS.filter((r) => (!st.f || dgsMatch2(r, st.f)) && qs.every((w) => (r[1] + " " + r[2] + " " + r[4] + " " + r[6] + " " + r[7] + " " + r[8]).toLowerCase().includes(w)));
        $("#dgsN").textContent = L2.length + "\uAC1C \uD56D\uBAA9" + (st.f ? " (" + DGSF.find((f) => f[0] === st.f)[1] + ")" : q ? "" : " (\uC804\uCCB4)");
        $("#dgsL").innerHTML = L2.map(dgsCard2).join("") || '<div class="muted">\uCC3E\uB294 \uD56D\uBAA9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uB2E4\uB978 \uB9D0\uB85C \uAC80\uC0C9\uD574 \uBCF4\uC138\uC694.</div>';
        ov.querySelectorAll("#dgsChips .chipb").forEach((b) => b.classList.toggle("on", b.dataset.f === st.f));
      };
      $("#dgsQ").oninput = draw;
      $("#dgsChips").onclick = (e) => {
        const b = e.target.closest("[data-f]");
        if (!b) return;
        st.f = st.f === b.dataset.f ? null : b.dataset.f;
        draw();
      };
      const wh = () => {
        const a = +$("#whA").value.replace(/[^\d.]/g, ""), v = +$("#whV").value.replace(/[^\d.]/g, ""), R = $("#whR");
        if (!a || !v) {
          R.innerHTML = "";
          return;
        }
        const w = a * v / 1e3, ws = Math.round(w * 10) / 10, cls = w <= 100 ? "ok" : w <= 160 ? "mid" : "bad";
        R.innerHTML = '<div class="whbig">' + ws + ' Wh</div><div class="muted small">' + a.toLocaleString("en-US") + " mAh \xD7 " + v + " V \xF7 1000 = " + ws + ' Wh</div><div class="hotleft ' + cls + '">' + (w <= 100 ? "100Wh \uC774\uD558: \uAE30\uB0B4 \uD734\uB300 \uAC00\uB2A5 (No.6, 1\uC778 \uCD5C\uB300 20\uAC1C, \uB2E8\uB77D \uBC29\uC9C0 \uAC1C\uBCC4 \uBCF4\uD638) \xB7 \uC704\uD0C1 \uBD88\uAC00" : w <= 160 ? "100Wh \uCD08\uACFC 160Wh \uC774\uD558: \uC6B4\uC601\uC790 \uC2B9\uC778 \uD544\uC694, \uAE30\uB0B4 \uD734\uB300\uB9CC 1\uC778 2\uAC1C (No.24) \xB7 \uC704\uD0C1 \uBD88\uAC00" : "160Wh \uCD08\uACFC: S13.1 \uD45C\uC5D0 \uC2B9\uAC1D \uD734\uB300 \uD5C8\uC6A9 \uAE30\uC900 \uC5C6\uC74C \u2014 \uC6D0\uBB38 \uD655\uC778 \uD544\uC694") + "</div>";
      };
      $("#whA").oninput = $("#whV").oninput = wh;
      $("#dgsX").onclick = () => {
        ov.classList.remove("open");
        if (!($("#toolOv") && $("#toolOv").classList.contains("open"))) document.body.style.overflow = "";
      };
      draw();
    }
    ov.classList.add("open");
    document.body.style.overflow = "hidden";
  }, fplEquip2 = function(f) {
    if (!f) return null;
    const t = f.replace(/\s+/g, " ");
    const m = /-([A-Z0-9]{2,4})\/([HMLJ])-([A-Z0-9]+)\/([A-Z0-9]*)\s*-/.exec(t);
    if (!m) return null;
    const tok = (s) => (s.match(/[A-Z]\d?/g) || []).reduce((a, x, i, arr) => {
      if (/^[A-Z]$/.test(x) || /^[A-Z]\d$/.test(x)) a.push(x);
      return a;
    }, []);
    const i18 = (/-(PBN\/.*?|[A-Z]{3,4}\/.*?)\s-E\//.exec(t) || /-((?:[A-Z]{3,4}\/)[^)]*?)\)?$/.exec(t) || [])[1] || "";
    const F = {};
    i18.replace(/\b([A-Z]{3,4})\/(.*?)(?=\s[A-Z]{3,4}\/|$)/g, (_, k, v) => {
      F[k] = (F[k] ? F[k] + " " : "") + v.trim();
    });
    const i19 = (/-(E\/.*?)\)?\s*$/.exec(t) || [])[1] || "";
    const G = {};
    i19.replace(/\b([EPRSJDANC])\/(.*?)(?=\s[EPRSJDANC]\/|\)|$)/g, (_, k, v) => {
      G[k] = v.trim();
    });
    return { type: m[1], wake: m[2], a: tok(m[3]), b: m[4].match(/[A-Z]\d?/g) || [], F, G, raw: f };
  }, eqRegions2 = function() {
    const o = S.ofp, firs = (o.eet || []).map((e) => e.fir || "").join(" ") + " " + ((fplEquip2(o.fpl) || { F: {} }).F.EET || "");
    const R = [];
    if (/\b[EL][A-Z]{3}\b/.test(firs)) R.push(["\uC720\uB7FD \uACF5\uC5ED", ["W", "Y", "PBN:B", "SUR:S"]]);
    if (/\b(CZQX|EGGX|BIRD|ENOB|LPPO|KZWY|BGGL|CZQM)\b/.test(firs)) R.push(["\uBD81\uB300\uC11C\uC591 (NAT HLA)", ["W", "X", "PBN:A1|L1"]]);
    if (/\b(KZAK|PAZA|RJJJ|NZZO|KZOA|PAZN|UHMM|NFFF|AYPM|YBBB|NTTT|PHZH)\b/.test(firs)) R.push(["\uD0DC\uD3C9\uC591 \uD574\uC591 \uACF5\uC5ED", ["W", "PBN:A1|L1", "J5|J2", "D1"]]);
    if (/\bZ[A-Z]{3}\b/.test(firs)) R.push(["\uC911\uAD6D \uACF5\uC5ED", ["W", "PBN:B|D1"]]);
    if (/\bU[A-Z]{3}\b/.test(firs)) R.push(["\uB7EC\uC2DC\uC544\xB7CIS \uACF5\uC5ED", ["W", "PBN:B"]]);
    return R;
  }, eqCheck2 = function(E, need) {
    const has = (c) => E.a.includes(c) || E.b.includes(c);
    const pbn = (E.F.PBN || "").match(/[A-Z]\d/g) || [];
    return need.map((n) => {
      let ok;
      if (n.startsWith("PBN:")) ok = n.slice(4).split("|").some((x) => pbn.some((p) => p === x || p[0] === x));
      else if (n === "SUR:S") ok = E.b.some((x) => /^[EHLS]$/.test(x));
      else ok = n.split("|").some(has);
      return [n.replace("PBN:", "PBN ").replace("SUR:S", "Mode S").replace(/\|/g, "/"), ok];
    });
  }, eqpHtml2 = function() {
    const o = S.ofp, E = fplEquip2(o.fpl);
    if (!E) return o.fpl ? '<details class="sub" style="margin-top:14px"><summary>ATS FPL</summary><pre>' + esc(o.fpl) + "</pre></details>" : "";
    const chip = (c, d, cls) => '<span class="eqc' + (cls ? " " + cls : "") + '"><b>' + esc(c) + "</b>" + (d ? " (" + esc(d) + ")" : "") + "</span>";
    const grp = { \uD1B5\uC2E0: [], \uD56D\uBC95: [], \uC2B9\uC778: [], PBN: [], \uAC10\uC2DC: [], \uAE30\uD0C0: [] };
    E.a.forEach((c) => {
      const d = EQ10[c];
      if (d) grp[d[1]].push(chip(c, d[0]));
      else grp.\uAE30\uD0C0.push(chip(c, ""));
    });
    ((E.F.PBN || "").match(/[A-Z]\d/g) || []).forEach((c) => grp.PBN.push(chip(c, PBNC[c] || "")));
    E.b.forEach((c) => grp.\uAC10\uC2DC.push(chip(c, EQ10B[c] || "")));
    if (/TCAS/.test(E.F.RMK || "")) grp.\uAC10\uC2DC.push(chip((/TCAS\s*II?/.exec(E.F.RMK) || ["TCAS"])[0], "", "k"));
    if (/CANMANDATE/.test(E.F.SUR || "")) E.F.SUR = E.F.SUR.replace(/\s*CANMANDATE/, "");
    const raw18 = E.F;
    if (E.F.COM) grp.\uAE30\uD0C0.push(chip("COM/" + E.F.COM, ""));
    if (E.F.NAV) grp.\uAE30\uD0C0.push(chip("NAV/" + E.F.NAV, ""));
    if (E.F.SUR) grp.\uAE30\uD0C0.push(chip("SUR/" + E.F.SUR, /RSP\s?180/.test(E.F.SUR) ? "RSP 180" : ""));
    if (E.F.DAT) grp.\uAE30\uD0C0.push(chip("DAT/" + E.F.DAT, ""));
    if (/CANMANDATE/.test(o.fpl)) grp.\uAE30\uD0C0.push(chip("CANMANDATE", "\uCE90\uB098\uB2E4 \uB370\uC774\uD130\uB9C1\uD06C \uC758\uBB34 \uD45C\uAE30"));
    if (E.a.includes("P2") && E.b.includes("D1")) grp.\uAE30\uD0C0.splice(0, 0, chip("PBCS", "RCP240 \xB7 RSP180"));
    const regs = eqRegions2().map(([n, need]) => {
      const r = eqCheck2(E, need), ok = r.every((x) => x[1]);
      return '<div class="eqreg ' + (ok ? "ok" : "bad") + '">' + (ok ? "\u2713" : "\u26A0") + " \uC9C0\uC5ED \uC7A5\uBE44 \uC694\uAC74 " + (ok ? "\uCDA9\uC871" : "\uD655\uC778 \uD544\uC694") + ": <b>" + n + '</b> <span class="muted small">(' + r.map((x) => (x[1] ? "" : "\u2717 ") + x[0]).join(" \xB7 ") + " \xB7 \uD1B5\uACFC FIR \uAE30\uC900 \xB7 \uCC38\uACE0\uC6A9)</span></div>";
    }).join("");
    const G = E.G, R = G.R || "", Sv = G.S || "", J = G.J || "", D = (G.D || "").split(/\s+/);
    const nm = (s, map2) => [...s.replace(/\s/g, "")].map((c) => c + (map2[c] ? "(" + map2[c] + ")" : "")).join(" ");
    const rows = [
      ["\uCCB4\uACF5\uC2DC\uAC04", G.E ? G.E.slice(0, 2) + ":" + G.E.slice(2) : ""],
      ["\uBE44\uC0C1 \uBB34\uC120", nm(R, { U: "UHF", V: "VHF", E: "ELT" })],
      ["\uC0DD\uC874 \uC7A5\uBE44", nm(Sv, { P: "\uADF9\uC9C0", D: "\uC0AC\uB9C9", M: "\uD574\uC0C1", J: "\uC815\uAE00" })],
      ["\uAD6C\uBA85\uC870\uB07C", nm(J, { L: "\uC870\uBA85", F: "\uD615\uAD11", U: "UHF", V: "VHF" })],
      ["\uAD6C\uBA85\uBCF4\uD2B8", G.D ? (D[0] || "") + "\uAC1C \xB7 \uC815\uC6D0 " + (D[1] || "?") + "\uBA85" + (D[2] === "C" ? " \xB7 \uB36E\uAC1C\uD615" : "") + (D.slice(D[2] === "C" ? 3 : 2).join(" ") ? " \xB7 " + D.slice(D[2] === "C" ? 3 : 2).join(" ") : "") : ""],
      ["\uAE30\uCCB4 \uC0C9", G.A || ""],
      ["\uD0D1\uC2B9 \uC778\uC6D0", G.P ? G.P === "TBN" ? "\uBBF8\uC815 (TBN)" : G.P + "\uBA85" : ""],
      ["\uAE30\uD0C0", G.N || ""]
    ].filter((r) => r[1]);
    const fk = "fb_eqp_" + fk2(), closed = LS.get(fk, false);
    return '<details class="sub eqp" id="i_eqp" style="margin-top:14px"' + (closed ? "" : " open") + '><summary><b>\u2708 \uD56D\uACF5\uAE30 \uC7A5\uBE44 \xB7 \uBE44\uC0C1 \uC7A5\uBE44</b> <span class="mono muted eqsum">' + esc([o.acType || E.type, o.reg, o.engine, o.selcal ? "SELCAL " + o.selcal : E.F.SEL ? "SELCAL " + E.F.SEL : "", E.F.CODE ? "Mode S " + E.F.CODE : ""].filter(Boolean).join("  ")) + '</span><span class="eqhint">' + (closed ? "\uD655\uC778\uD568 \xB7 \uB20C\uB7EC\uC11C \uD3BC\uCE58\uAE30" : "\uD655\uC778 \uD6C4 \uC811\uAE30") + "</span></summary>" + regs + '<div class="eqg">' + Object.entries(grp).filter(([, v]) => v.length).map(([k, v]) => '<div class="eqk">' + k + '</div><div class="eqv">' + v.join("") + "</div>").join("") + "</div>" + (rows.length ? '<h3 style="margin-top:12px">\u{1F6DF} \uBE44\uC0C1 \uC7A5\uBE44 <small class="muted">\uD56D\uBAA9 19</small></h3><table class="eqt">' + rows.map((r) => "<tr><td>" + r[0] + "</td><td><b>" + esc(r[1]) + "</b></td></tr>").join("") + "</table>" : "") + '<details style="margin-top:8px"><summary>ATS FPL \uC6D0\uBB38</summary><pre>' + esc(o.fpl) + '</pre></details><div class="muted small">ATS FPL(\uC81C\uCD9C \uC0AC\uBCF8) \uAE30\uC900 \xB7 \uCC38\uACE0\uC6A9</div></details>';
  }, goEl2 = function(sel) {
    const a = document.querySelector('.top nav a[href="' + sel + '"]');
    if (a) {
      a.click();
      return;
    }
    const el = document.querySelector(sel);
    if (!el) return;
    const c = el.closest(".card");
    if (c && c.classList.contains("closed")) {
      c.classList.remove("closed");
      const fb = c.querySelector(".fold");
      if (fb) fb.textContent = "\uC811\uAE30";
      LS.set("fb_cards", [...document.querySelectorAll(".card.closed")].map((x) => x.id));
    }
    if (el.tagName === "DETAILS") el.open = true;
    const go = () => {
      const y = el.getBoundingClientRect().top + window.pageYOffset - hdrH2() - 10;
      window.scrollTo(0, Math.max(0, y));
    };
    go();
    setTimeout(go, 250);
    setTimeout(go, 700);
  }, chkItems2 = function() {
    return CHK.filter((c) => c[0] !== "edto" || S && S.ofp.edto);
  }, chkHint2 = function(id) {
    if (!S) return "";
    const o = S.ofp;
    if (id === "mel") return (o.melcdl || []).length ? o.melcdl.length + "\uAC74" : "\uC5C6\uC74C";
    if (id === "notam") {
      const c = new Set(LS.get(chkKey2(), [])), n = document.querySelectorAll("#keylist .key").length;
      return n ? "\uD655\uC778 " + [...document.querySelectorAll("#keylist .key")].filter((r) => c.has(r.dataset.k)).length + " / " + n : "";
    }
    if (id === "fir") return S.slSeg && S.slSeg.length ? "\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00 " + S.slSeg.length + "\uAD6C\uAC04" : "";
    if (id === "edto") return o.edto ? o.edto.min + "\uBD84" : "";
    if (id === "dg") {
      const D = LS.get("fb_dg_" + fk2(), { rows: [] });
      return D.none ? "NIL" : D.rows.filter((r) => r.un || r.nm).length ? D.rows.filter((r) => r.un || r.nm).length + "\uAC74" : "";
    }
    if (id === "ai" && (ednState2("hot").due || ednState2("cta").due)) return "\u26A0 HOT\xB7CTA \uC790\uB8CC \uD310 \uD655\uC778";
    if (id === "crew") return crewPlan2() ? FMT[CR.fmt].t : "";
    if (id === "fuel") {
      const w = o.wt || {};
      return w.TOW && w.MTOW ? "TOW \uC5EC\uC720 " + fmtN((w.AGTOW || w.MTOW) - w.TOW) : "";
    }
    return "";
  }, chkPaint2 = function() {
    const el = $("#bchk");
    if (!el || !S) return;
    const done = new Set(LS.get(chkKey22(), [])), it = chkItems2();
    {
      const n2 = document.querySelectorAll("#keylist .key").length, c = new Set(LS.get(chkKey2(), []));
      if (n2 && [...document.querySelectorAll("#keylist .key")].every((r) => c.has(r.dataset.k))) done.add("notam");
    }
    const n = it.filter((c) => done.has(c[0])).length;
    el.querySelector(".bcount").textContent = n + " / " + it.length + (n === it.length ? " \xB7 \uBE0C\uB9AC\uD551 \uC644\uB8CC" : "");
    el.querySelector(".bcount").classList.toggle("all", n === it.length);
    el.querySelector(".bbar i").style.width = 100 * n / it.length + "%";
    el.querySelectorAll("[data-bc]").forEach((r) => {
      const on = done.has(r.dataset.bc);
      r.classList.toggle("done", on);
      r.querySelector(".bcb").textContent = on ? "\u2713" : "";
      const h = r.querySelector(".bh");
      if (h) h.textContent = chkHint2(r.dataset.bc);
    });
  }, logAll2 = function() {
    return LS.get("fb_log", []);
  }, renderBchk2 = function() {
    const el = $("#bchk");
    if (!el) return;
    if (!S) {
      el.innerHTML = '<div class="muted">PDF\uB97C \uC5F4\uBA74 \uBE0C\uB9AC\uD551 \uCCB4\uD06C \uBAA9\uB85D\uC774 \uB098\uC635\uB2C8\uB2E4.</div>';
      return;
    }
    const it = chkItems2(), lg = logAll2(), me = lg.find((r) => r.key === fk2());
    el.innerHTML = '<div class="bhead"><b>\uBE0C\uB9AC\uD551 \uCCB4\uD06C</b> <span class="bcount"></span><span class="bbar"><i></i></span></div><div class="blist">' + it.map((c) => '<div class="bitem" data-bc="' + c[0] + '"><button class="bcb" aria-label="\uD655\uC778"></button><span class="bn">' + c[1] + '</span><span class="bh muted"></span><button class="bgo" data-go2="' + c[2] + '">\uC774\uB3D9 \u203A</button></div>').join("") + '</div><div class="row" style="margin-top:10px"><button class="btn pri" id="bSum">\u{1F4CB} \uBE0C\uB9AC\uD551 \uC694\uC57D \uBCF5\uC0AC</button><button class="btn copy" id="bLog">\u{1F4D2} \uBE44\uD589 \uAE30\uB85D ' + (me ? "\uACE0\uCE58\uAE30" : "\uC800\uC7A5") + '</button><button class="btn copy" id="bLogX">\u21EA \uBE44\uD589 \uAE30\uB85D \uB0B4\uBCF4\uB0B4\uAE30 (CSV \xB7 ' + lg.length + '\uD3B8)</button><button class="btn copy" id="bReset">\uCCB4\uD06C \uBAA8\uB450 \uD574\uC81C</button></div><details class="sub" id="logBox" style="margin-top:8px"><summary style="font-size:13px">\uC800\uC7A5\uB41C \uBE44\uD589 \uAE30\uB85D ' + lg.length + '\uD3B8</summary><div class="scroll"><table class="ttab"><tr><th>\uB0A0\uC9DC</th><th>\uD3B8\uBA85</th><th>\uAD6C\uAC04</th><th>\uAE30\uC885</th><th>\uB4F1\uB85D</th><th class="n">\uCD9C\uBC1CZ</th><th class="n">\uB3C4\uCC29Z</th><th class="n">\uBE44\uD589</th><th class="n">\uC57C\uAC04</th><th></th></tr>' + lg.slice().reverse().map((r) => '<tr><td class="mono">' + esc(r.date) + '</td><td class="mono">' + esc(r.fl) + '</td><td class="mono">' + esc(r.dep + "-" + r.dest) + "</td><td>" + esc(r.type) + '</td><td class="mono">' + esc(r.reg) + '</td><td class="n">' + esc(r.off) + '</td><td class="n">' + esc(r.on) + '</td><td class="n">' + esc(r.blk) + '</td><td class="n">' + esc(r.night) + '</td><td><button class="btn copy" data-logdel="' + esc(r.key) + '">\xD7</button></td></tr>').join("") + '</table></div><div class="muted small">\uCD9C\uBC1C\uC740 ATD(\uB123\uC740 \uACBD\uC6B0) \uB610\uB294 ETD, \uB3C4\uCC29\uC740 \uADF8 \uAE30\uC900\uC758 \uC608\uC815 \uC2DC\uAC01\uC785\uB2C8\uB2E4. \uB0B4\uBCF4\uB0B8 CSV\uB97C \uAD6C\uAE00 \uC2DC\uD2B8\uC5D0 \uBD99\uC774\uBA74 \uB85C\uADF8\uBD81\uC73C\uB85C \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4.</div></details>';
    el.querySelectorAll(".bcb").forEach((b) => b.onclick = () => {
      const id = b.closest("[data-bc]").dataset.bc, s = new Set(LS.get(chkKey22(), []));
      s.has(id) ? s.delete(id) : s.add(id);
      LS.set(chkKey22(), [...s]);
      chkPaint2();
    });
    el.querySelectorAll(".bn").forEach((b) => b.onclick = () => b.parentElement.querySelector(".bcb").click());
    el.querySelectorAll("[data-go2]").forEach((b) => b.onclick = () => {
      const g = b.dataset.go2;
      if (g.startsWith("tool:")) toolOpen2(g.slice(5));
      else goEl2(g);
    });
    $("#bSum").onclick = (e) => copyText2(briefText2(), e.currentTarget);
    $("#bLog").onclick = () => {
      logSave2();
      renderBchk2();
      toast2("\uBE44\uD589 \uAE30\uB85D\uC744 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
    };
    $("#bLogX").onclick = logExport2;
    $("#bReset").onclick = (e) => {
      const b = e.currentTarget;
      if (!b.classList.contains("arm")) {
        b.classList.add("arm");
        b.textContent = "\uD55C \uBC88 \uB354 \uB204\uB974\uBA74 \uD574\uC81C";
        setTimeout(() => {
          b.classList.remove("arm");
          b.textContent = "\uCCB4\uD06C \uBAA8\uB450 \uD574\uC81C";
        }, 2500);
        return;
      }
      LS.set(chkKey22(), []);
      renderBchk2();
    };
    el.querySelectorAll("[data-logdel]").forEach((b) => b.onclick = () => {
      LS.set("fb_log", logAll2().filter((r) => r.key !== b.dataset.logdel));
      renderBchk2();
      $("#logBox").open = true;
    });
    chkPaint2();
  }, briefText2 = function() {
    const o = S.ofp, d = depMs2(), a = etaEff2(), F = (k) => (o.fuel || []).find((x) => x.k === k) || {}, w = o.wt || {};
    const L2 = [];
    L2.push("[" + S.fl + " " + dmy(o.etd.getTime()) + "] " + o.dep + "\u2192" + o.dest + " \xB7 " + (o.acType || o.type) + " " + o.reg);
    L2.push("\uCD9C\uBC1C " + hhmm(d) + "Z (" + hhmm(d, offOf2(tzOf2(o.dep), d)) + " LT)" + (LS.get(atdKey2(), "") ? " ATD" : " ETD") + " / \uB3C4\uCC29 " + hhmm(a) + "Z (" + hhmm(a, offOf2(tzOf2(o.dest), a)) + " LT) \xB7 \uBE44\uD589 " + hmStr((a - d) / 6e4));
    L2.push("\uC21C\uD56D " + ((o.levels || []).join(", ") || "FL" + o.crz + "0") + " \xB7 \uAD50\uCCB4 " + (o.alts || []).map((x) => x.icao + " " + x.time.replace(".", ":")).join(", ") + (o.rifApt ? " \xB7 REFILE " + o.rifPoint + "\u2192" + o.rifApt : ""));
    L2.push("\uC5F0\uB8CC(" + (o.unit || "LBS") + ") TRIP " + fmtN(F("TRIP").v) + " \xB7 PLN T/O " + fmtN(F("PLN TAKEOFF").v) + " \xB7 RAMP " + fmtN(F("RAMP OUT").v || F("BLOCK").v));
    L2.push("\uC911\uB7C9 TOW " + fmtN(w.TOW) + " / " + fmtN(w.AGTOW || w.MTOW) + " \xB7 LDW " + fmtN(w.LDW) + " / " + fmtN(w.MLDW) + " \xB7 ZFW " + fmtN(w.ZFW) + " / " + fmtN(w.MZFW));
    if ((o.melcdl || []).length) L2.push("MEL/CDL: " + o.melcdl.join(" / "));
    if (o.edto) L2.push("EDTO " + o.edto.min + "\uBD84");
    legs2().forEach((l) => {
      const x = apWx2(l.ic, l.t);
      L2.push(l.r + " " + l.ic + " \uAE30\uC0C1(" + hhmm(l.t) + "Z): " + (x ? [windTxt(x.wind), x.vis != null ? x.vis >= 9999 ? "9999" : x.vis : "", ...x.wx, ...x.cld.map((c) => c.c + p3(c.h / 100)), x.temp != null ? x.temp + "\xB0C" : ""].filter(Boolean).join(" ") + (x.tempo.length ? " TEMPO " + x.tempo.map((t) => t.raw).join(" / ") : "") : "\uC5C6\uC74C"));
    });
    const K = S.N.list.filter((n) => !n.dup && n.level === 3).sort((p, q) => order2(p) - order2(q)).slice(0, 12);
    if (K.length) L2.push("\uC911\uC694 NOTAM\n" + K.map((n) => "- " + (SEC[n.sec] || n.sec) + " " + n.loc + " " + n.sum + " (" + n.id + ")").join("\n"));
    if (S.slSeg && S.slSeg.length) L2.push("\uC2A4\uD0C0\uB9C1\uD06C \uBD88\uAC00: " + S.slSeg.map((x) => hhmm(d + x.a * 6e4) + "\u2013" + hhmm(d + x.b * 6e4) + "Z").join(", "));
    const su = sunInfo2();
    if (su) L2.push("\uC77C\uCD9C\xB7\uC77C\uBAB0: " + (su.ev.map((e) => (e.k === "rise" ? "\uC77C\uCD9C " : "\uC77C\uBAB0 ") + hhmm(e.t) + "Z").join(", ") || (su.startDay ? "\uBE44\uD589 \uB0B4\uB0B4 \uB0AE" : "\uBE44\uD589 \uB0B4\uB0B4 \uBC24")) + " \xB7 \uC57C\uAC04 " + hmStr(su.night));
    const ct = crewText2();
    if (ct) L2.push(ct);
    return L2.join("\n");
  }, logSave2 = function() {
    const o = S.ofp, d = depMs2(), a = etaEff2(), su = sunInfo2(), f = ROS.cur || rosterMatch2();
    const crew = f ? f.crew.filter((c) => c.duty === "FLY").map((c) => (c.code || c.rank) + " " + dispName(c)).join(" / ") : Object.keys(ROLE).map((k) => (names[k] || "").trim() ? ROLE[k][1] + " " + names[k].trim() : "").filter(Boolean).join(" / ");
    const r = { key: fk2(), date: new Date(d).toISOString().slice(0, 10), fl: S.fl, dep: o.dep, dest: o.dest, type: o.acType || o.type, reg: o.reg, off: hhmm(d), on: hhmm(a), blk: hmStr((a - d) / 6e4), night: su ? hmStr(su.night) : "", atd: LS.get(atdKey2(), "") ? "ATD" : "ETD", crew, edto: o.edto ? o.edto.min : "" };
    const L2 = logAll2().filter((x) => x.key !== r.key);
    L2.push(r);
    L2.sort((p, q) => p.date < q.date ? -1 : 1);
    LS.set("fb_log", L2);
  }, logExport2 = function() {
    const L2 = logAll2();
    if (!L2.length) {
      toast2("\uC800\uC7A5\uB41C \uBE44\uD589 \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", 1);
      return;
    }
    saveCsvFile("flight_log.csv", [["\uB0A0\uC9DC(UTC)", "\uD3B8\uBA85", "\uCD9C\uBC1C", "\uB3C4\uCC29", "\uAE30\uC885", "\uB4F1\uB85D\uBD80\uD638", "\uCD9C\uBC1C(Z)", "\uB3C4\uCC29 \uC608\uC815(Z)", "\uAE30\uC900", "\uBE44\uD589\uC2DC\uAC04", "\uC57C\uAC04", "EDTO", "\uC6B4\uD56D\uC2B9\uBB34\uC6D0"]].concat(L2.map((r) => [r.date, r.fl, r.dep, r.dest, r.type, r.reg, r.off, r.on, r.atd, r.blk, r.night, r.edto, r.crew])), L2.length + "\uD3B8\uC744 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
  };
  var loadDB = loadDB2, offMin = offMin2, tzOf = tzOf2, offOf = offOf2, hdrH = hdrH2, keepDetails = keepDetails2, foldKey = foldKey2, saveFold = saveFold2, openCard = openCard2, loadScript = loadScript2, getPdfjs = getPdfjs2, getLeaflet = getLeaflet2, applyTheme = applyTheme2, msg = msg2, flOf = flOf2, lvSummary = lvSummary2, metricFt = metricFt2, gateKey = gateKey2, apRow = apRow2, tafDate = tafDate2, tafHtml = tafHtml2, wxHi = wxHi2, xfKey = xfKey2, xfGet = xfGet2, xfBurn = xfBurn2, pacotsInfo = pacotsInfo2, renderInfo = renderInfo2, atdKey = atdKey2, atdMs = atdMs2, depMs = depMs2, briefKey = briefKey2, briefMin = briefMin2, etaEff = etaEff2, toast = toast2, briefBind = briefBind2, edtoType = edtoType2, edtoDist = edtoDist2, geoCircle = geoCircle2, edtoRows = edtoRows2, edtoHtml = edtoHtml2, eraListHtml = eraListHtml2, apLine = apLine2, wxHead = wxHead2, wxEntry = wxEntry2, wxBind = wxBind2, renderWxOnly = renderWxOnly2, renderAtis = renderAtis2, atisGuruParse = atisGuruParse2, copyText = copyText2, gateTags = gateTags2, liveRender = liveRender2, melType = melType2, cdlOpt = cdlOpt2, openMel = openMel2, vText = vText2, ntCard = ntCard2, abbrHtml = abbrHtml2, starKey = starKey2, stars = stars2, chkKey = chkKey2, chks = chks2, setChk = setChk2, keyChkPaint = keyChkPaint2, toggleStar = toggleStar2, renderNotam = renderNotam2, backBtn = backBtn2, stkPx = stkPx2, setStk = setStk2, placeIdx = placeIdx2, order = order2, renderNList = renderNList2, ammRefs = ammRefs2, ammNeeded = ammNeeded2, ammPaneHtml = ammPaneHtml2, ammInit = ammInit2, ammWifiMsg = ammWifiMsg2, ammDragInit = ammDragInit2, showAmm = showAmm2, ammLabels = ammLabels2, styleWorld = styleWorld2, ensureMap = ensureMap2, renderMap = renderMap2, gpsBtn = gpsBtn2, gpsToggle = gpsToggle2, gpsDraw = gpsDraw2, zoomLabels = zoomLabels2, showOnMap = showOnMap2, rosterParse = rosterParse2, rosterMatch = rosterMatch2, rosterApply = rosterApply2, rosterKeep2 = rosterKeep22, rosterMonths = rosterMonths2, csvCell = csvCell2, csvParse = csvParse2, knRows = knRows2, knImport = knImport2, rosterPanel = rosterPanel2, crewFromOfp = crewFromOfp2, crewPlan = crewPlan2, renderCrew = renderCrew2, basisOff = basisOff2, renderCrewOut = renderCrewOut2, crewCanvas = crewCanvas2, showCrewImg = showCrewImg2, crewText = crewText2, openHelp = openHelp2, memoFk = memoFk2, memoTk = memoTk2, memoIk = memoIk2, memoSync = memoSync2, memoBuild = memoBuild2, memoTop = memoTop2, memoOpen = memoOpen2, memoSaveTxt = memoSaveTxt2, inkSave = inkSave2, inkBar = inkBar2, inkCol = inkCol2, inkDraw = inkDraw2, inkStroke = inkStroke2, inkInit = inkInit2, legs = legs2, wxTok = wxTok2, tafGroups = tafGroups2, tafAt = tafAt2, apWx = apWx2, wxKo = wxKo2, wxEn = wxEn2, sunEl = sunEl2, routeTrack = routeTrack2, sunInfo = sunInfo2, apSun = apSun2, llTxt = llTxt2, sunLine = sunLine2, progUpd = progUpd2, toolOpen = toolOpen2, wxSum = wxSum2, jbText = jbText2, tJB = tJB2, bJB = bJB2, icing = icing2, wComp = wComp2, rwyVar = rwyVar2, paWxAuto = paWxAuto2, paState = paState2, paBuild = paBuild2, tPA = tPA2, bPA = bPA2, ednState = ednState2, ednBox = ednBox2, parseCTA = parseCTA2, parseHOT = parseHOT2, ednBind = ednBind2, snowInt = snowInt2, pcpAuto = pcpAuto2, hotCalc = hotCalc2, hotAfter = hotAfter2, aiRows = aiRows2, hotForm = hotForm2, tAI = tAI2, bAI = bAI2, ctTab = ctTab2, tCT = tCT2, bCT = bCT2, acFam = acFam2, windLegs = windLegs2, windEval = windEval2, windSvg = windSvg2, tWD = tWD2, bWD = bWD2, dryTableHtml = dryTableHtml2, dgCodes = dgCodes2, dgWarn = dgWarn2, tDG = tDG2, bDG = bDG2, dgsMatch = dgsMatch2, dgsCard = dgsCard2, dgsOpen = dgsOpen2, fplEquip = fplEquip2, eqRegions = eqRegions2, eqCheck = eqCheck2, eqpHtml = eqpHtml2, goEl = goEl2, chkItems = chkItems2, chkHint = chkHint2, chkPaint = chkPaint2, logAll = logAll2, renderBchk = renderBchk2, briefText = briefText2, logSave = logSave2, logExport = logExport2;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s != null ? s : "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const APP_VER = "v4.92";
  const SLNO = (f) => /^(Z[^M]|VH|VM|VA|VE|VI|VO|OP|OA|OS|UM|U[EHILNORSUW])/.test(f || "");
  const KEEP = ["fb_adb_key", "fb_wx_key", "fb_atis_px", "fb_kname"];
  const IDB = {
    db: null,
    open() {
      if (this.db) return this.db;
      this.db = new Promise((res, rej) => {
        try {
          const r = indexedDB.open("flightbrief", 1);
          r.onupgradeneeded = () => r.result.createObjectStore("kv");
          r.onsuccess = () => res(r.result);
          r.onerror = () => rej(r.error);
        } catch (e) {
          rej(e);
        }
      });
      return this.db;
    },
    async put(k, v) {
      try {
        const d = await this.open();
        d.transaction("kv", "readwrite").objectStore("kv").put(v, k);
      } catch (e) {
      }
    },
    async get(k) {
      try {
        const d = await this.open();
        return await new Promise((res) => {
          const r = d.transaction("kv").objectStore("kv").get(k);
          r.onsuccess = () => res(r.result);
          r.onerror = () => res(void 0);
        });
      } catch (e) {
        return void 0;
      }
    },
    async del(k) {
      try {
        const d = await this.open();
        d.transaction("kv", "readwrite").objectStore("kv").delete(k);
      } catch (e) {
      }
    },
    async all() {
      try {
        const d = await this.open();
        return await new Promise((res) => {
          const o = {}, st = d.transaction("kv").objectStore("kv"), c = st.openCursor();
          c.onsuccess = () => {
            const x = c.result;
            if (x) {
              o[x.key] = x.value;
              x.continue();
            } else res(o);
          };
          c.onerror = () => res(o);
        });
      } catch (e) {
        return {};
      }
    }
  };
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
      const j = JSON.stringify(v);
      if (KEEP.includes(k)) IDB.put(k, j);
      try {
        localStorage.setItem(k, j);
        return true;
      } catch (e) {
        try {
          if (k !== "fb_last") {
            localStorage.removeItem("fb_last");
            localStorage.setItem(k, j);
            return true;
          }
        } catch (e2) {
        }
        return false;
      }
    }
  };
  try {
    navigator.storage && navigator.storage.persist && navigator.storage.persist();
  } catch (e) {
  }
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
  hdrH2();
  window.addEventListener("resize", hdrH2);
  window.addEventListener("orientationchange", () => setTimeout(hdrH2, 300));
  document.querySelectorAll('.top nav a[href^="#s"]').forEach((a) => a.addEventListener("click", (e) => {
    const el = document.querySelector(a.getAttribute("href"));
    if (!el) return;
    e.preventDefault();
    const go = () => {
      const y = el.getBoundingClientRect().top + window.pageYOffset - hdrH2() - 10;
      window.scrollTo(0, Math.max(0, y));
    };
    go();
    setTimeout(go, 250);
    setTimeout(go, 700);
    try {
      history.replaceState(null, "", a.getAttribute("href"));
    } catch (er) {
    }
  }));
  document.querySelectorAll(".card .fold").forEach((b) => b.addEventListener("click", () => {
    const c = b.closest(".card");
    c.classList.toggle("closed");
    b.textContent = c.classList.contains("closed") ? "\uD3BC\uCE58\uAE30" : "\uC811\uAE30";
    LS.set("fb_cards", [...document.querySelectorAll(".card.closed")].map((x) => x.id));
    if (!c.classList.contains("closed") && c.id === "s4" && map) setTimeout(() => {
      map.invalidateSize();
      if (MAPFIT) {
        map.fitBounds(MAPFIT, { padding: [20, 20] });
        MAPFIT = null;
      }
    }, 60);
  }));
  for (const id of LS.get("fb_cards", [])) {
    const c = document.getElementById(id);
    if (c) {
      c.classList.add("closed");
      c.querySelector(".fold").textContent = "\uD3BC\uCE58\uAE30";
    }
  }
  const DET = LS.get("fb_det", {});
  const detKey = (d) => (d.dataset.dk || (d.querySelector("summary") || {}).textContent || "").replace(/[\d()·:,]/g, "").replace(/\s+/g, " ").trim().slice(0, 30);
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
    STARS = null;
    NF.star = false;
    AMM.auto = false;
    for (const k in FOLD) delete FOLD[k];
    for (const k in GOPEN) delete GOPEN[k];
    {
      const fl0 = (AIRLINE[ofp.flight.slice(0, 3)] || ofp.flight.slice(0, 3)) + ofp.flight.slice(3).replace(/^0+/, "");
      const sv = LS.get("fb_fold_" + fl0 + "_" + dmy(ofp.etd.getTime()), null);
      if (sv) {
        Object.assign(FOLD, sv.f || {});
        Object.assign(GOPEN, sv.g || {});
      }
    }
    const fl = (AIRLINE[ofp.flight.slice(0, 3)] || ofp.flight.slice(0, 3)) + ofp.flight.slice(3).replace(/^0+/, "");
    S.fl = fl;
    window.__fbS = S;
    setTimeout(() => {
      try {
        memoSync2();
      } catch (e) {
      }
      try {
        renderBchk2();
        progUpd2();
      } catch (e) {
        console.error(e);
      }
    }, 0);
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
    rosterApply2(true);
    renderInfo2();
    renderNotam2();
    renderCrew2();
    if (await getLeaflet2()) renderMap2();
    else $("#map").innerHTML = '<div style="padding:20px" class="muted">\uC9C0\uB3C4 \uC5D4\uC9C4\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC778\uD130\uB137 \uC5F0\uACB0 \uD6C4 \uB2E4\uC2DC \uC5F4\uC5B4 \uC8FC\uC138\uC694.</div>';
  }
  const WD = ["\uC77C", "\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0"];
  const koName = (i) => window.KO_OFF && KO_OFF[i] && KO_OFF[i][0] || window.KO_AP && KO_AP[i] && KO_AP[i].replace(/([^\s])(국제공항|공항)$/, "$1 $2") || AP[i] && AP[i][5] || i;
  const enName = (i) => window.KO_OFF && KO_OFF[i] && KO_OFF[i][1] || "";
  const ltFull = (ms, off) => {
    const d = new Date(ms + off * 6e4);
    return p2(d.getUTCMonth() + 1) + "/" + p2(d.getUTCDate()) + "(" + WD[d.getUTCDay()] + ") " + p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes());
  };
  const zFull = (ms, off) => hhmm(ms) + 'Z <span class="muted">(' + utcLbl(off) + ")</span>";
  const M2F = { 13100: 430, 12500: 411, 12200: 401, 11900: 391, 11600: 381, 11300: 371, 11e3: 361, 10700: 351, 10400: 341, 10100: 331, 9800: 321, 9500: 311, 9200: 301, 8900: 291, 8400: 276, 8100: 266, 7800: 256, 7500: 246, 7200: 236, 6900: 226, 6600: 217, 6300: 207, 6e3: 197, 5700: 187, 5400: 177, 5100: 167, 4800: 157, 4500: 148, 4200: 138, 3900: 128, 3600: 118, 3300: 108, 3e3: 98, 2700: 89, 2400: 79, 2100: 69, 1800: 59, 1500: 49, 1200: 39, 900: 30, 600: 20, 300: 10 };
  const EDTO_TBL = {
    "B777-200": { th: 422, d: { 120: 820, 180: 1206, 207: 1375 }, d2: { 120: 816, 180: 1201, 207: 1371 } },
    "B777-300": { th: 422, d: { 120: 810, 180: 1193 } },
    "B777-300ER": { th: 432, d: { 120: 857, 180: 1274, 207: 1460 } },
    "B777F": { th: 432, d: { 120: 857, 180: 1274, 207: 1460 } },
    "B787-9": { th: 451, d: { 120: 827, 180: 1227, 207: 1405 } },
    "B787-10": { th: 453, d: { 120: 832, 180: 1234, 207: 1413 } },
    "A220": { th: 396, d: { 120: 740 } },
    "A330": { th: 420, d: { 120: 828, 180: 1235 }, d2: { 120: 825, 180: 1232 } },
    "A350": { th: 422, d: { 120: 829, 180: 1235, 207: 1419 } },
    "A321": { th: 414, th2: 397, d: { 120: 789 }, d2: { 120: 777 } },
    "B737-800/900ER": { th: 408, d: { 120: 750 } },
    "B737-8": { th: 408, d: { 120: 754, 180: 1119 } },
    "B737-8 (HL8566)": { th: 418, d: { 120: 754, 180: 1119 } },
    "B737-900": { th: 398, d: { 120: 750 } },
    "B737-700": { th: 438, d: { 120: 767, 180: 1138 } }
  };
  const EDTO_NEW = Date.UTC(2026, 11, 17);
  const WXU = LS.get("fb_wxu", {});
  let WXKEY = LS.get("fb_wx_key", "");
  const tafNorm = (t) => t.replace(/\s+/g, " ").trim().replace(/\s+(BECMG|TEMPO|PROB\d{2}|FM\d{6})\b/g, "\n$1").replace(/(PROB\d{2})\nTEMPO/g, "$1 TEMPO");
  async function awc(kind, icao) {
    const r = await fetch("https://aviationweather.gov/api/data/" + kind + "?ids=" + icao + "&format=raw" + (kind === "metar" ? "&hours=3" : ""));
    if (!r.ok) throw new Error("HTTP " + r.status);
    return (await r.text()).trim();
  }
  async function cwx(kind, icao) {
    const r = await fetch("https://api.checkwx.com/" + kind + "/" + icao, { headers: { "X-API-Key": WXKEY } });
    if (!r.ok) throw new Error("CheckWX HTTP " + r.status);
    const j = await r.json();
    return (j && j.data || [])[0] || "";
  }
  async function wxFetch(icao) {
    if (navigator.onLine === false) throw new Error("\uC778\uD130\uB137 \uC5F0\uACB0 \uC5C6\uC74C");
    const out = { at: Date.now() };
    try {
      out.taf = await awc("taf", icao);
      out.metar = (await awc("metar", icao)).split("\n")[0];
      out.src = "NOAA";
    } catch (e) {
      if (!WXKEY) throw new Error("\uAE30\uC0C1 \uC11C\uBC84(NOAA)\uC5D0 \uC811\uC18D\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uC544\uB798 ATIS \uCE78\uC5D0\uC11C CheckWX \uD0A4\uB97C \uB123\uC73C\uBA74 \uADF8 \uC11C\uBC84\uB85C \uBC1B\uC2B5\uB2C8\uB2E4");
      out.taf = await cwx("taf", icao);
      out.metar = await cwx("metar", icao);
      out.src = "CheckWX";
    }
    if (!out.taf && !out.metar) throw new Error("\uBC1B\uC740 \uC790\uB8CC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4");
    WXU[icao] = out;
    LS.set("fb_wxu", WXU);
    return out;
  }
  let ATPX = LS.get("fb_atis_px", "");
  const ATIS = { list: LS.get("fb_atis", ["", "", ""]), res: {} };
  async function atisFetch(ic) {
    if (/^(K|P[AHG])/.test(ic)) {
      try {
        const r = await fetch("https://datis.clowd.io/api/" + ic);
        if (r.ok) {
          const j = await r.json();
          if (Array.isArray(j) && j.length && j[0].datis) return { kind: "D-ATIS", text: j.map((x) => (x.type && x.type !== "combined" ? x.type.toUpperCase() + ": " : "") + x.datis).join("\n\n") };
        }
      } catch (e) {
      }
    }
    let none = false;
    try {
      const g = await atisGuru(ic);
      if (g && !g.none) return g;
      none = !!(g && g.none);
    } catch (e) {
    }
    const w = await wxFetch(ic);
    return { kind: none ? "METAR (ATIS.guru\uC5D0 \uD604\uC7AC ATIS \uC5C6\uC74C)" : "METAR (ATIS \uB300\uC2E0)", text: w.metar || "(METAR \uC5C6\uC74C)" };
  }
  async function atisGuru(ic) {
    const src = "https://atis.guru/atis/" + ic;
    const tries = [];
    if (ATPX) tries.push(ATPX + (ATPX.indexOf("?") < 0 ? "?icao=" : "&icao=") + ic);
    tries.push(src, "https://api.allorigins.win/raw?url=" + encodeURIComponent(src), "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(src));
    for (const u of tries) {
      let html = "";
      try {
        const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
        const tm = ac ? setTimeout(() => ac.abort(), 9e3) : 0;
        const r = await fetch(u, ac ? { signal: ac.signal } : {});
        clearTimeout(tm);
        if (!r.ok) continue;
        html = await r.text();
      } catch (e) {
        continue;
      }
      if (!/atis/i.test(html)) continue;
      const t = atisGuruParse2(html, ic);
      if (t) return { kind: "D-ATIS (ATIS.guru)", text: t };
      return { none: true };
    }
    return null;
  }
  const hm = (s) => {
    const m = /(\d{1,2})[.:](\d{2})/.exec(s || "");
    return m ? +m[1] * 60 + +m[2] : null;
  };
  const LIVE = { key: LS.get("fb_adb_key", ""), err: "", at: 0, busy: false, timer: null, prev: null, me: null, fk: "" };
  const adbT = (t) => {
    if (!t) return null;
    const m = /(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(t.utc || t);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
  };
  async function adb(path) {
    {
      const ym = (/* @__PURE__ */ new Date()).toISOString().slice(0, 7), u = LS.get("fb_adb_use", { ym, n: 0 });
      if (u.ym !== ym) {
        u.ym = ym;
        u.n = 0;
      }
      u.n++;
      LS.set("fb_adb_use", u);
    }
    const r = await fetch("https://aerodatabox.p.rapidapi.com" + path, { headers: { "X-RapidAPI-Key": LIVE.key, "X-RapidAPI-Host": "aerodatabox.p.rapidapi.com" } });
    if (r.status === 204) return [];
    if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? "\uD0A4\uAC00 \uB9DE\uC9C0 \uC54A\uAC70\uB098 AeroDataBox \uAD6C\uB3C5\uC774 \uD544\uC694\uD569\uB2C8\uB2E4 (HTTP " + r.status + ")" : r.status === 429 ? "\uC774\uBC88 \uB2EC \uBB34\uB8CC \uC0AC\uC6A9 \uD55C\uB3C4\uB97C \uB118\uC5C8\uC2B5\uB2C8\uB2E4 (HTTP 429) \xB7 \uAC00\uC785\uD55C \uB0A0\uC9DC\uC5D0 \uB2E4\uC2DC \uCC44\uC6CC\uC9D1\uB2C8\uB2E4" : "\uC751\uB2F5 \uC624\uB958 HTTP " + r.status);
    return r.json();
  }
  const ymd = (ms, off) => {
    const d = new Date(ms + off * 6e4);
    return d.getUTCFullYear() + "-" + p2(d.getUTCMonth() + 1) + "-" + p2(d.getUTCDate());
  };
  async function liveFetch(force) {
    if (!S || !LIVE.key || LIVE.busy) {
      liveRender2();
      return;
    }
    if (navigator.onLine === false) {
      LIVE.err = "\uC778\uD130\uB137 \uC5F0\uACB0 \uC5C6\uC74C";
      liveRender2();
      return;
    }
    const o = S.ofp, t0 = o.etd.getTime(), fk = S.fl + t0;
    if (LIVE.fk !== fk) {
      const c = LS.get("fb_live_" + fk, null);
      LIVE.prev = c ? c.prev : null;
      LIVE.me = c ? c.me : null;
      LIVE.at = c ? c.at : 0;
      LIVE.fk = c ? fk : "";
      LIVE.err = "";
    }
    if (!force && LIVE.fk === fk) {
      liveRender2();
      return;
    }
    LIVE.busy = true;
    LIVE.err = "";
    liveRender2();
    try {
      const dOff = offOf2(tzOf2(o.dep), t0);
      const fl = await adb("/flights/number/" + encodeURIComponent(S.fl) + "/" + ymd(t0, dOff) + "?withAircraftImage=false&withLocation=false");
      const arr0 = Array.isArray(fl) ? fl : [];
      const me = arr0.find((f) => f.departure && f.departure.airport && f.departure.airport.icao === o.dep) || arr0[0] || null;
      LIVE.me = me;
      if (me) {
        const set = (ic, mv) => {
          const k = gateKey2(ic);
          if (LS.get(k + "_m", false)) return;
          const g = mv && mv.gate ? String(mv.gate).toUpperCase() : "";
          if (g) {
            LS.set(k, g);
            const inp = document.querySelector('[data-gate="' + ic + '"]');
            if (inp) inp.value = g;
          }
        };
        set(o.dep, me.departure);
        set(o.dest, me.arrival);
        gateTags2();
      }
      let prev = null;
      for (let back = 0; back < 1 && !prev; back++) {
        const to = t0 - 30 * 6e4, from = to - 12 * 36e5;
        const r = await adb("/flights/reg/" + encodeURIComponent(o.reg) + "/" + ymd(from, 0) + "T" + hhmm(from) + "/" + ymd(to, 0) + "T" + hhmm(to) + "?withLocation=true&withAircraftImage=false");
        const L2 = (Array.isArray(r) ? r : []).filter((f) => f.departure && adbT(f.departure.scheduledTime) != null && adbT(f.departure.scheduledTime) < t0 - 30 * 6e4);
        L2.sort((a, b) => adbT(b.departure.scheduledTime) - adbT(a.departure.scheduledTime));
        prev = L2[0] || null;
      }
      LIVE.prev = prev;
      LIVE.at = Date.now();
      LIVE.fk = fk;
      try {
        for (const k of Object.keys(localStorage)) if (k.startsWith("fb_live_") && k !== "fb_live_" + fk) localStorage.removeItem(k);
      } catch (e) {
      }
      LS.set("fb_live_" + fk, { prev: LIVE.prev, me: LIVE.me, at: LIVE.at });
    } catch (e) {
      LIVE.fk = fk;
      LIVE.err = e instanceof TypeError ? "\uC678\uBD80 \uC811\uC18D\uC774 \uB9C9\uD600 \uC788\uC2B5\uB2C8\uB2E4 (\uC6F9 \uB9C1\uD06C \uBC84\uC804\uC740 \uD648 \uD654\uBA74 \uC571\uC5D0\uC11C\uB9CC \uB3D9\uC791)" : e.message || String(e);
    }
    LIVE.busy = false;
    liveRender2();
  }
  const MELD = { p: null };
  const b64u8 = (b) => {
    const s = atob(b), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  };
  async function melData(type) {
    let full = null;
    try {
      const g = localStorage.getItem("melF_" + type);
      if (g && window.fflate) full = JSON.parse(fflate.strFromU8(fflate.gunzipSync(b64u8(g))));
    } catch (e) {
    }
    if (!MELD.p) MELD.p = fetch("data/mel_a350.b64").then((r) => r.ok ? r.text() : null).then((t) => t && window.fflate ? JSON.parse(fflate.strFromU8(fflate.gunzipSync(b64u8(t.trim())))) : null).catch(() => null);
    const base = await MELD.p, b = base && base.type === type ? base : null;
    let U2 = {};
    try {
      U2 = ((JSON.parse(localStorage.getItem("melU") || "null") || { types: {} }).types || {})[type] || {};
    } catch (e) {
    }
    if (!full && !b && !(U2.mel && Object.keys(U2.mel).length)) return null;
    const items = (k) => {
      const src = full && full[k] || b && b[k];
      const m = new Map((src && src.items || []).map((x) => [x.no, x]));
      for (const n in U2[k] || {}) m.set(n, U2[k][n]);
      return [...m.values()];
    };
    return { mel: items("mel"), cdl: items("cdl"), rev: (full && full.mel || b && b.mel || {}).rev || "", crev: (full && full.cdl || b && b.cdl || {}).rev || "" };
  }
  async function renderMel() {
    const el = $("#melPart");
    if (!el || !S) return;
    const o = S.ofp, lines = o.melcdl || [], txt = lines.join("\n").toUpperCase();
    const M = [...new Set(txt.match(/\b\d\d-\d\d-\d\d[A-Z]?\b/g) || [])], C = [...new Set([...txt.matchAll(/CDL\s*(\d\d-\d\d)([A-Z])?(?![\d-])/g)].map((m) => m[1] + (m[2] || "")))];
    try {
      localStorage.setItem("melOt", lines.join("\n"));
    } catch (e) {
    }
    const type = melType2(), D = await melData(type);
    let h = '<div class="melh"><h3>MEL / CDL</h3><span class="tag l2">MEL ' + M.length + '</span><span class="tag">CDL ' + C.length + "</span>" + (D ? '<span class="muted" style="font-size:12px">' + esc(type) + " \xB7 " + esc(D.rev) + (D.crev ? " \xB7 " + esc(D.crev) : "") + "</span>" : "") + '<button class="btn copy" id="melOpen">MEL \uC571 \uC5F4\uAE30</button></div>';
    if (!lines.length) h += '<div class="muted">\uC774 OFP\uC5D0\uB294 MEL\xB7CDL \uD56D\uBAA9\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.</div>';
    else h += '<ul class="melraw">' + lines.map((l) => '<li class="mono">' + esc(l) + "</li>").join("") + "</ul>";
    if (lines.length && !D) h += '<div class="muted">' + esc(type) + " \uAE30\uC885 MEL \uC790\uB8CC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. MEL \uC571\uC758 \uC785\uB825\xB7\uBC31\uC5C5 \uD0ED\uC5D0\uC11C PDF\uB97C \uBD88\uB7EC\uC624\uBA74 \uC5EC\uAE30\uC11C\uB3C4 \uC790\uB3D9\uC73C\uB85C \uCC3E\uC2B5\uB2C8\uB2E4.</div>";
    if (D) {
      for (const id of M) {
        const it = D.mel.find((x) => x.no === id.slice(0, 8)), ss = it ? (it.subs || []).filter((s) => id.length === 8 || s.id === id) : [];
        h += ss.length ? '<div class="melc"><div class="mt2"><span class="tag l2">MEL</span> <b class="mono">' + esc(id) + "</b> " + esc(it.title) + "</div>" + ss.map((s) => '<div class="mels">' + (s.desc ? "<div>" + esc(s.desc) + "</div>" : "") + '<div class="kvs"><span>\uC218\uB9AC \uAE30\uD55C <b>' + esc(s.ri || "-") + "</b></span><span>\uC124\uCE58 <b>" + esc(s.inst || "-") + "</b></span><span>\uC694\uAD6C <b>" + esc(s.req || "-") + "</b></span><span>\uD50C\uB798\uCE74\uB4DC <b>" + esc(s.plc || "-") + "</b></span></div>" + (s.rem ? "<pre>" + esc(s.rem) + "</pre>" : "") + (s.ops ? "<details><summary>\uC6B4\uD56D \uC808\uCC28 (O)</summary><pre>" + esc(s.ops) + "</pre></details>" : '<div class="muted" style="font-size:12px">\uC6B4\uD56D \uC808\uCC28 \uC5C6\uC74C</div>') + "</div>").join("") + "</div>" : '<div class="melc miss">MEL ' + esc(id) + " \u2014 \uC790\uB8CC\uC5D0\uC11C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uBC88\uD638\xB7\uAC1C\uC815\uD310\uC744 \uD655\uC778\uD558\uC138\uC694</div>";
      }
      for (const n of C) {
        const it = D.cdl.find((x) => x.no === n.slice(0, 5)), op = it ? cdlOpt2(it.text, n[5]) : "";
        h += it ? '<div class="melc"><div class="mt2"><span class="tag">CDL</span> <b class="mono">' + esc(n) + "</b> " + esc(it.title) + "</div>" + (op ? '<div class="muted" style="font-size:12px">OFP \uC9C0\uC815 \uC870\uAC74 ' + esc(n[5].toLowerCase()) + ')</div><pre class="cdlop">' + esc(op) + "</pre>" : "") + "<details><summary>CDL \uC6D0\uBB38" + (op ? " (\uC804\uCCB4 \uC870\uAC74)" : "") + "</summary><pre>" + esc(it.text) + '</pre></details><div class="muted" style="font-size:12px">\uC131\uB2A5 \uAC10\uC18C \uC5EC\uBD80\uB294 OFP\xB7CDL \uC6D0\uBB38\uC73C\uB85C \uD655\uC778\uD558\uC138\uC694</div></div>' : '<div class="melc miss">CDL ' + esc(n) + " \u2014 \uC790\uB8CC\uC5D0\uC11C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4</div>";
      }
    }
    el.innerHTML = h;
    $("#melOpen").onclick = () => openMel2();
  }
  const NF = { lv: LS.get("fb_nf_lv", [3, 2, 1]), hideOut: LS.get("fb_nf_out", false), sec: "ALL", q: "" };
  const ST = { active: ["\uBE44\uD589 \uC911 \uC720\uD6A8", "st-active"], outside: ["\uBE44\uD589 \uC2DC\uAC04 \uC678", "st-outside"], check: ["D) \uC2DC\uAC04 \uD655\uC778", "st-check"] };
  const LVL = { 3: ["\uC911\uC694", "l3"], 2: ["\uC8FC\uC758", "l2"], 1: ["\uCC38\uACE0", "l1"] };
  const FOLD = {}, GOPEN = {};
  const isFold = (n) => FOLD[n.key] != null ? FOLD[n.key] : !(n.sec === "DEP" || n.sec === "DEST");
  let STARS = null;
  const isStar = (n) => stars2().has(n.key);
  window.addEventListener("resize", () => setStk2());
  const SECRANK = ["DEP", "DEST", "ALTN", "REFILE", "FIR", "EDTO", "ETOPS", "ERA"];
  const secRank = (sec) => {
    const i = SECRANK.indexOf(sec);
    return i < 0 ? 50 : i;
  };
  const AMM_SEC = ["DEP", "DEST", "ALTN", "REFILE", "ERA"];
  const AMM = { cache: {}, map: null, icao: null, sel: null, lay: null, retries: 0 };
  const STOP = /* @__PURE__ */ new Set(["CL", "ON", "OF", "TO", "AT", "IS", "IN", "BY", "FM", "AND", "BTN", "LTD", "FOR", "NR", "U", "S", "AS", "OR", "NO", "THE", "WI", "DUE", "MAX", "EXC", "ALL", "PPR", "CLSD", "AVBL"]);
  const ammMeta = () => LS.get("fb_amm_meta", {});
  const ammMo = () => Math.max(1, +LS.get("fb_amm_mo", 12) || 12);
  const mb = (b) => b / 1048576 >= 0.1 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
  async function ammHave(icao) {
    let has = !!AMM.cache[icao];
    if (!has) try {
      const c = await caches.open("fb-amm");
      has = !!await c.match("amm-" + icao);
    } catch (e) {
      return false;
    }
    if (!has) return false;
    const m = ammMeta();
    let t = m[icao] && m[icao].t;
    if (!t) {
      t = Date.now();
      m[icao] = Object.assign(m[icao] || {}, { t });
      LS.set("fb_amm_meta", m);
    }
    return Date.now() - t > ammMo() * 30.44 * 864e5 ? "old" : "ok";
  }
  async function ammForget(icao) {
    delete AMM.cache[icao];
    try {
      const c = await caches.open("fb-amm");
      await c.delete("amm-" + icao);
    } catch (e) {
    }
    const m = ammMeta();
    delete m[icao];
    LS.set("fb_amm_meta", m);
  }
  async function ammStatus() {
    const el = $("#ammSt");
    if (!el) return;
    const need = ammNeeded2(), N = need.length, hv = [];
    for (const [i, r] of need) hv.push([i, r, await ammHave(i)]);
    const k = hv.filter((x) => x[2]).length, old = hv.filter((x) => x[2] === "old").length, m = ammMeta();
    const got = $("#ammGot");
    if (got) got.innerHTML = '<span class="muted">\uACF5\uD56D</span> ' + hv.map(([i, r, h]) => '<button class="ammap' + (h === "ok" ? " ok" : h === "old" ? " old" : "") + '" data-amm="' + esc(i) + '" title="' + esc(SEC[r] || r) + (m[i] && m[i].t ? " \xB7 " + new Date(m[i].t).toISOString().slice(0, 10) + " \uBC1B\uC74C" : " \xB7 \uC544\uC9C1 \uC548 \uBC1B\uC74C") + (h === "old" ? " \xB7 \uC624\uB798\uB41C \uC790\uB8CC, \uB204\uB974\uBA74 \uB2E4\uC2DC \uBC1B\uAE30" : "") + '">' + esc(i) + "</button>").join("") + '<span class="ammmo">\uB2E4\uC2DC \uBC1B\uAE30 \uAE30\uC900 <input type="number" id="ammMo" min="1" max="120" value="' + ammMo() + '"> \uAC1C\uC6D4</span>' + (old ? '<button class="btn copy" id="ammOld">\uC624\uB798\uB41C ' + old + "\uACF3 \uB2E4\uC2DC \uBC1B\uAE30</button>" : "");
    if (got) {
      got.querySelectorAll("[data-amm]").forEach((b) => b.onclick = async () => {
        const i = b.dataset.amm;
        if (b.classList.contains("old")) {
          if (AMM.busy) return;
          await ammForget(i);
          AMM.paused = false;
          ammGo(true);
        } else {
          $("#ammSel").value = i;
          ammShow(i, null);
        }
      });
      const mo = $("#ammMo");
      if (mo) mo.onchange = () => {
        LS.set("fb_amm_mo", Math.max(1, Math.round(+mo.value || 12)));
        ammStatus();
      };
      const ob = $("#ammOld");
      if (ob) ob.onclick = async () => {
        if (AMM.busy) return;
        for (const [i, , h] of hv) if (h === "old") await ammForget(i);
        AMM.paused = false;
        ammGo(true);
      };
    }
    const tot = Object.values(m).reduce((a, x) => a + (x.b || 0), 0), xf = LS.get("fb_amm_xfer", 0);
    const us = $("#ammUse");
    if (us) us.innerHTML = "\uC804\uC1A1 " + (AMM.sess ? "\uC774\uBC88 " + mb(AMM.sess) + " \xB7 " : "") + "\uB204\uC801 " + mb(xf) + " \xB7 \uC800\uC7A5 " + mb(tot) + " (" + Object.keys(m).length + "\uACF3)";
    const db = $("#ammDl"), sb = $("#ammStop");
    if (db) {
      db.textContent = AMM.busy ? "AMM \uB2E4\uC6B4\uB85C\uB4DC \uC911..." : "AMM \uB2E4\uC6B4\uB85C\uB4DC";
      db.disabled = !!AMM.busy;
    }
    if (sb) sb.hidden = !AMM.busy;
    if (AMM.busy) {
      el.textContent = k + "/" + N + " \uBC1B\uB294 \uC911";
      el.className = "ammst amb";
    } else if (k === N) {
      el.textContent = k + "/" + N + " \uBC1B\uAE30 \uC644\uB8CC" + (old ? " \xB7 \uC624\uB798\uB41C " + old : "");
      el.className = "ammst " + (old ? "amb" : "grn");
    } else if (k === 0) {
      el.textContent = "0/" + N + " \uBC1B\uC740 \uACF5\uD56D \uC5C6\uC74C" + (AMM.paused ? " \xB7 \uC911\uC9C0\uB428" : "");
      el.className = "ammst amb";
    } else {
      el.textContent = k + "/" + N + (AMM.paused ? " \xB7 \uC911\uC9C0\uB428" : AMM.rt ? " \xB7 \uB04A\uAE40, \uACE7 \uC774\uC5B4 \uBC1B\uC74C" : navigator.onLine === false ? " \xB7 \uC778\uD130\uB137 \uC5F0\uACB0 \uB300\uAE30" : " \uC77C\uBD80\uB9CC \uBC1B\uC74C");
      el.className = "ammst amb";
    }
  }
  async function ammGo(user) {
    if (AMM.busy || !AMM.dl) return;
    if (AMM.paused && !user) return;
    const need = ammNeeded2();
    let miss = 0;
    for (const [i] of need) if (!await ammHave(i)) miss++;
    if (!miss) {
      ammStatus();
      return;
    }
    if (navigator.onLine === false) {
      ammStatus();
      return;
    }
    if (user) AMM.retries = 0;
    AMM.dl();
  }
  async function ammData(icao) {
    if (AMM.blocked) throw new Error("AMM \uC790\uB8CC\uB97C \uBC1B\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (\uC774 \uD654\uBA74\uC5D0\uC11C\uB294 \uC678\uBD80 \uC811\uC18D\uC774 \uB9C9\uD600 \uC788\uC2B5\uB2C8\uB2E4)");
    if (AMM.cache[icao]) return AMM.cache[icao];
    try {
      const c = await caches.open("fb-amm");
      const r = await c.match("amm-" + icao);
      if (r) return AMM.cache[icao] = await r.json();
    } catch (e) {
    }
    const a = AP[icao];
    if (!a) throw new Error("\uACF5\uD56D \uC88C\uD45C \uC5C6\uC74C");
    const dl = 0.06, dn = 0.06 / Math.cos(a[0] * Math.PI / 180);
    const bb = [a[0] - dl, a[1] - dn, a[0] + dl, a[1] + dn].map((x) => x.toFixed(4)).join(",");
    const q = '[out:json][timeout:60];(way["aeroway"~"^(runway|taxiway|taxilane|apron|parking_position|stand|terminal)$"](' + bb + ');node["aeroway"~"^(gate|parking_position|holding_position)$"](' + bb + "););out geom;";
    let err = "";
    for (const url of ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
      try {
        const r = await fetch(url, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } });
        if (r.status === 429 || r.status === 504) {
          err = "HTTP " + r.status;
          await new Promise((z) => setTimeout(z, 4e3));
          continue;
        }
        if (!r.ok) {
          err = "HTTP " + r.status;
          continue;
        }
        const tx = await r.text(), j = JSON.parse(tx);
        AMM.sess = (AMM.sess || 0) + tx.length;
        LS.set("fb_amm_xfer", LS.get("fb_amm_xfer", 0) + tx.length);
        const d = { icao, f: j.elements.map((e) => ({ k: e.tags && e.tags.aeroway, r: (e.tags && (e.tags.ref || e.tags.name) || "").toUpperCase(), g: e.geometry ? e.geometry.map((p) => [+p.lat.toFixed(6), +p.lon.toFixed(6)]) : [[+e.lat.toFixed(6), +e.lon.toFixed(6)]] })).filter((x) => x.k) };
        {
          const js = JSON.stringify(d);
          try {
            const c = await caches.open("fb-amm");
            await c.put("amm-" + icao, new Response(js));
          } catch (e) {
          }
          const m = ammMeta();
          m[icao] = { t: Date.now(), b: js.length };
          LS.set("fb_amm_meta", m);
        }
        return AMM.cache[icao] = d;
      } catch (e) {
        err = e.message;
      }
    }
    throw new Error("AMM \uC790\uB8CC\uB97C \uBC1B\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (\uC778\uD130\uB137 \uC5F0\uACB0\uC774 \uD544\uC694\uD558\uACE0, \uBBF8\uB9AC\uBCF4\uAE30 \uB9C1\uD06C\uC5D0\uC11C\uB294 \uB9C9\uD600 \uC788\uC2B5\uB2C8\uB2E4) " + err);
  }
  const rwyHit = (ref, set) => ref.split(/[\/;\s-]+/).some((x) => set.has(x));
  const refHit = (ref, set) => ref.split(/[;,\s]+/).some((x) => set.has(x));
  async function ammShow(icao, sel) {
    const info = $("#ammInfo");
    if (!window.L) {
      info.textContent = "\uC9C0\uB3C4 \uC5D4\uC9C4\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.";
      return;
    }
    if (!AMM.map) {
      AMM.map = L.map("ammMap", { preferCanvas: false, zoomSnap: 0.25, attributionControl: false, maxZoom: 19 }).setView([0, 0], 2);
      AMM.map.createPane("albl");
      AMM.map.getPane("albl").style.zIndex = 650;
      AMM.map.getPane("albl").style.pointerEvents = "none";
      AMM.map.on("zoomend", () => ammLabels2());
    }
    setTimeout(() => AMM.map.invalidateSize(), 30);
    info.innerHTML = '<span class="muted">' + esc(icao) + " \uC9C0\uB3C4 \uBD88\uB7EC\uC624\uB294 \uC911\u2026</span>";
    let d;
    try {
      d = await ammData(icao);
      ammStatus();
    } catch (e) {
      info.innerHTML = '<span style="color:var(--red)">' + esc(e.message) + "</span>";
      if (AMM.lay) AMM.lay.clearLayers();
      return;
    }
    if (AMM.lay) AMM.map.removeLayer(AMM.lay);
    AMM.lay = L.layerGroup().addTo(AMM.map);
    AMM.lbl = [];
    const dark = !day(), col = dark ? { apron: "#24364f", rwy: "#5d6f88", twy: "#c9a227", std: "#7f93ad", lbl: "#e6eef8" } : { apron: "#d9dee6", rwy: "#3c4a5e", twy: "#d4a80f", std: "#7a8aa0", lbl: "#14213a" };
    const nots = S.N.list.filter((n) => n.place === icao && AMM_SEC.includes(n.sec) && !n.coad && ammRefs2(n).n);
    const lvC = (n) => n.status === "outside" ? "#8aa0b6" : n.level === 3 ? "#ff4d5e" : n.level === 2 ? "#ff9f43" : "#3ad1ff";
    const hitBy = (f) => {
      const out = [];
      for (const n of nots) {
        const R2 = ammRefs2(n);
        if (f.k === "runway" && rwyHit(f.r, R2.rwy) || (f.k === "taxiway" || f.k === "taxilane") && refHit(f.r, R2.twy) || (f.k === "parking_position" || f.k === "stand" || f.k === "gate") && refHit(f.r, R2.std)) out.push(n);
      }
      return out;
    };
    const lbl = (ll, t, cls) => {
      const m = L.marker(ll, { pane: "albl", interactive: false, icon: L.divIcon({ className: "albl " + cls, html: "<span>" + esc(t) + "</span>", iconSize: null }) });
      AMM.lbl.push([m, cls]);
      return m;
    };
    const order3 = { apron: 0, terminal: 0, runway: 1, taxiway: 2, taxilane: 2, parking_position: 3, stand: 3, gate: 4, holding_position: 4 };
    const fs = d.f.slice().sort((a, b) => (order3[a.k] || 0) - (order3[b.k] || 0));
    const selB = L.latLngBounds([]), allB = L.latLngBounds([]);
    for (const f of fs) {
      const hits = hitBy(f), isSel = sel && hits.includes(sel), top = hits.sort((a, b) => b.level - a.level)[0];
      const c = top ? lvC(top) : null;
      let l = null;
      if (f.k === "apron" || f.k === "terminal") l = L.polygon(f.g, { stroke: false, fillColor: f.k === "terminal" ? dark ? "#33475f" : "#b9c3d0" : col.apron, fillOpacity: 1, interactive: false });
      else if (f.k === "runway") {
        L.polyline(f.g, { color: c || col.rwy, weight: isSel ? 16 : 12, opacity: 1, lineCap: "butt", interactive: !!top }).addTo(AMM.lay);
        l = L.polyline(f.g, { color: "#ffffff", weight: 1, dashArray: "8 8", opacity: 0.8, interactive: false });
        const ds = f.r.split("/");
        if (ds[0]) lbl(f.g[0], ds[0], "rw").addTo(AMM.lay);
        if (ds[1]) lbl(f.g[f.g.length - 1], ds[1], "rw").addTo(AMM.lay);
      } else if (f.k === "taxiway" || f.k === "taxilane") {
        l = L.polyline(f.g, { color: c || col.twy, weight: top ? isSel ? 7 : 5 : f.k === "taxilane" ? 1 : 2, opacity: top ? 1 : 0.8, interactive: !!top });
        if (f.r) lbl(f.g[Math.floor(f.g.length / 2)], f.r, top ? "hit" : "tw").addTo(AMM.lay);
      } else if (f.g.length > 1) {
        l = L.polyline(f.g, { color: c || col.std, weight: top ? 4 : 1, interactive: !!top });
        if (f.r) lbl(f.g[0], f.r, top ? "hit" : "sd").addTo(AMM.lay);
      } else if (f.k !== "holding_position") {
        l = L.circleMarker(f.g[0], { radius: top ? 6 : 2, color: c || col.std, weight: 1, fillOpacity: 1, interactive: !!top });
        if (f.r) lbl(f.g[0], f.r, top ? "hit" : "sd").addTo(AMM.lay);
      }
      if (!l) continue;
      if (top) l.bindPopup(() => hits.map((n) => '<b class="mono">' + esc(n.id) + "</b> " + esc(n.sum)).join("<hr>"));
      l.addTo(AMM.lay);
      f.g.forEach((p) => allB.extend(p));
      if (isSel) f.g.forEach((p) => selB.extend(p));
    }
    for (const n of nots) for (const p of ammRefs2(n).pts) {
      L.circleMarker(p, { radius: n === sel ? 8 : 5, color: lvC(n), weight: 2, fillOpacity: 0.5 }).bindPopup('<b class="mono">' + esc(n.id) + "</b> " + esc(n.sum)).addTo(AMM.lay);
      if (n === sel) selB.extend(p);
    }
    if (!d.f.length) {
      info.innerHTML = '<span class="muted">\uC774 \uACF5\uD56D\uC758 \uC9C0\uB3C4 \uC790\uB8CC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.</span>';
      return;
    }
    if (selB.isValid()) AMM.map.fitBounds(selB.pad(0.6), { maxZoom: 16 });
    else if (allB.isValid()) AMM.map.fitBounds(allB, { padding: [10, 10] });
    ammLabels2();
    const R = sel ? ammRefs2(sel) : null;
    const miss = R ? [...R.rwy].filter((x) => !d.f.some((f) => f.k === "runway" && rwyHit(f.r, /* @__PURE__ */ new Set([x])))).concat([...R.twy].filter((x) => !d.f.some((f) => (f.k === "taxiway" || f.k === "taxilane") && refHit(f.r, /* @__PURE__ */ new Set([x])))), [...R.std].filter((x) => !d.f.some((f) => /parking|stand|gate/.test(f.k) && refHit(f.r, /* @__PURE__ */ new Set([x]))))) : [];
    info.innerHTML = (sel ? '<div><span class="tag ' + LVL[sel.level][1] + '">' + LVL[sel.level][0] + '</span> <b class="mono">' + esc(sel.id) + "</b> " + esc(sel.sum) + '</div><div class="mono" style="font-size:12px;margin-top:4px">' + [R.rwy.size ? "\uD65C\uC8FC\uB85C " + [...R.rwy].join(", ") : "", R.twy.size ? "\uC720\uB3C4\uB85C " + [...R.twy].join(", ") : "", R.std.size ? "\uC8FC\uAE30\uC7A5/\uAC8C\uC774\uD2B8 " + [...R.std].join(", ") : "", R.pts.length ? "\uC88C\uD45C " + R.pts.length + "\uACF3" : ""].filter(Boolean).join(" \xB7 ") + "</div>" + (miss.length ? '<div class="muted" style="font-size:12px">\uC9C0\uB3C4\uC5D0\uC11C \uBABB \uCC3E\uC740 \uD56D\uBAA9: ' + esc(miss.join(", ")) + "</div>" : "") + (!R.n ? '<div class="muted" style="font-size:12px">\uC774 NOTAM\uC5D0\uC11C\uB294 \uC9C0\uB3C4\uC5D0 \uD45C\uC2DC\uD560 \uC704\uCE58\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.</div>' : "") : "") + '<div class="muted" style="font-size:11px;margin-top:6px">' + esc(icao) + " \uAD00\uB828 NOTAM " + nots.length + "\uAC74 \uC0C9 \uD45C\uC2DC (\uBE68\uAC15 \uC911\uC694 \xB7 \uC8FC\uD669 \uC8FC\uC758 \xB7 \uD30C\uB791 \uCC38\uACE0 \xB7 \uD68C\uC0C9 \uC2DC\uAC04 \uC678) \xB7 OpenStreetMap \uC790\uB8CC \uAE30\uBC18 \uCC38\uACE0\uC6A9, \uACF5\uC2DD \uACF5\uD56D\uB3C4 \uC544\uB2D8</div>";
  }
  let MAPFIT = null, map = null, worldP = null, LY = {}, refLon = 0, WL = [];
  const day = () => document.documentElement.dataset.fb === "day";
  const MP = () => day() ? { land: "#f4f1e8", landLn: "#9fb3c8", bord: "#b3c2d3", grat: "#bfd2e4", case: "#ffffff", route: "#0b8aa0", wFill: "#ffffff", wLn: "#0b6070", ap: "#ffffff" } : { land: "#1c3050", landLn: "#3a5a84", bord: "#4a6a96", grat: "#1a2c45", case: "#0b1220", route: "#2fd0e6", wFill: "#0b1220", wLn: "#bfefff", ap: "#0b1220" };
  const MF = { lbl: LS.get("fb_mf_lbl", true), near: LS.get("fb_mf_near", true), out: LS.get("fb_mf_out", false), pts: false, turb: true, fir: true, era: LS.get("fb_mf_era", true), edto: LS.get("fb_mf_edto", true), edc: LS.get("fb_mf_edc", true), sl: LS.get("fb_mf_sl", true) };
  const U = (lon) => {
    while (lon - refLon > 180) lon -= 360;
    while (lon - refLon < -180) lon += 360;
    return lon;
  };
  const GPS = { watch: null, l: null, last: null, first: true };
  const FMT = {
    "2P": { t: "2P \xB7 \uAE30\uC7A5+\uBD80\uAE30\uC7A5", crew: ["A", "C"] },
    "3P": { t: "3P \xB7 \uAE30\uC7A52+\uBD80\uAE30\uC7A51", crew: ["A", "B", "C"], ends: ["A", "C"], mid: [["B", "C"], ["A", "B"]] },
    "2SET": { t: "2SET \xB7 \uAE30\uC7A52+\uBD80\uAE30\uC7A52", crew: ["A", "B", "C", "D"], ends: ["A", "C"], mid: [["B", "D"]] },
    "5P": { t: "5P \xB7 \uAE30\uC7A53+\uBD80\uAE30\uC7A52", crew: ["A", "B", "E", "C", "D"], ends: ["A", "C"], mid: [["B", "D"], ["E", "B"], ["A", "D"], ["E", "C"]] }
  };
  const ROLE = { A: ["A \xB7 PIC \uAE30\uC7A5 \xB7 \uB0B4 \uC774\uB984 (\uACC4\uC18D \uC720\uC9C0)", "\uAE30\uC7A5 A"], B: ["B \xB7 \uAD50\uB300 \uAE30\uC7A5", "\uAE30\uC7A5 B"], E: ["E \xB7 \uAE30\uC7A5 3", "\uAE30\uC7A5 E"], C: ["C \xB7 \uBD80\uAE30\uC7A5 (\uC774\uCC29\uB959)", "\uBD80\uAE30\uC7A5 C"], D: ["D \xB7 \uBD80\uAE30\uC7A5 2", "\uBD80\uAE30\uC7A5 D"] };
  const CR = { fmt: LS.get("fb_cr_fmt", "3P"), rounds: LS.get("fb_cr_rounds", 1), swap: false, basis: LS.get("fb_cr_basis", "dep"), t0: "", dur: "" };
  let names = { A: LS.get("fb_nameA", "") }, adj = [];
  const KNAME = LS.get("fb_kname", {});
  const ROS = { flights: LS.get("fb_roster", []), cur: null, msg: "" };
  ROS.flights = rosterKeep22(ROS.flights);
  const CODE2ROLE = { P1: "A", P2: "B", P3: "E", F1: "C", F2: "D", F3: "D" };
  const dispName = (c) => KNAME[c.id] || c.name;
  async function rosterLoad(file) {
    const m = $("#rosMsg");
    m.textContent = "\uBA85\uB2E8 \uC77D\uB294 \uC911\u2026";
    try {
      const pdfjs = await getPdfjs2();
      const pages = await PdfText.extractPdf(pdfjs, new Uint8Array(await file.arrayBuffer()));
      const F = rosterParse2(pages);
      if (!F.length) {
        ROS.msg = "\uC774 PDF\uC5D0\uC11C \uBE44\uD589 \uC77C\uC815\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (cwpCrewRosterReport \uD615\uC2DD\uC778\uC9C0 \uD655\uC778)";
        renderCrew2();
        return;
      }
      const key = (f) => f.fl + f.std;
      const old = ROS.flights.filter((x) => !F.some((y) => key(y) === key(x)));
      ROS.flights = rosterKeep22(old.concat(F));
      LS.set("fb_roster", ROS.flights);
      const ok = rosterApply2(true);
      ROS.msg = F.length + "\uAC1C \uBE44\uD589 \uC77D\uC74C \xB7 " + (ok ? ROS.cur.fl + " " + ROS.cur.from + "\u2192" + ROS.cur.to + " " + ROS.cur.std.slice(5) + " \uC870\uC885\uC0AC " + ROS.cur.crew.filter((c) => c.duty === "FLY").length + "\uBA85 \u2192 " + FMT[CR.fmt].t : S ? "\uC774 OFP \uBE44\uD589(" + S.fl + ")\uACFC \uB9DE\uB294 \uB0A0\uC9DC\xB7\uAD6C\uAC04\uC744 \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4" : "OFP\uB97C \uC5F4\uBA74 \uB9DE\uB294 \uBE44\uD589\uC744 \uCC3E\uC544 \uB123\uC2B5\uB2C8\uB2E4");
    } catch (e) {
      ROS.msg = "\uBA85\uB2E8\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: " + e.message;
    }
    renderCrew2();
  }
  async function knExport() {
    const rows = knRows2();
    if (!rows.length) {
      toast2("\uC800\uC7A5\uB41C \uD55C\uAE00 \uC774\uB984\uC774 \uC5C6\uC2B5\uB2C8\uB2E4", 1);
      return;
    }
    const nm = "crew_korean_names.csv";
    const txt = "\uFEFF" + [["\uC0AC\uBC88", "\uC601\uBB38 \uC774\uB984", "\uD55C\uAE00 \uC774\uB984"]].concat(rows).map((r) => r.map(csvCell2).join(",")).join("\r\n") + "\r\n";
    const blob = new Blob([txt], { type: "text/csv;charset=utf-8" });
    if (window.showSaveFilePicker && !(navigator.maxTouchPoints > 1)) {
      try {
        const h = await window.showSaveFilePicker({ suggestedName: nm, types: [{ description: "CSV", accept: { "text/csv": [".csv"] } }] });
        const w = await h.createWritable();
        await w.write(blob);
        await w.close();
        toast2(rows.length + "\uBA85\uC744 " + h.name + "\uC5D0 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    try {
      const f = new File([blob], nm, { type: "text/csv" });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 1) {
        await navigator.share({ files: [f], title: nm });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nm;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(a.href);
    }, 3e3);
    toast2(rows.length + "\uBA85\uC744 " + nm + "\uB85C \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4");
  }
  const who = (k) => (names[k] || "").trim() || ROLE[k][1];
  async function copyCrew(btn) {
    const cv = crewCanvas2();
    if (!cv) return;
    const txt = crewText2(), o0 = btn.textContent;
    const done = (m) => {
      btn.textContent = m;
      setTimeout(() => btn.textContent = o0, 1800);
    };
    const blobP = new Promise((r) => cv.toBlob(r, "image/png"));
    try {
      if (!window.ClipboardItem || !navigator.clipboard || !navigator.clipboard.write) throw new Error("no");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blobP, "text/plain": new Blob([txt], { type: "text/plain" }) })]);
      done("\uADF8\uB9BC+\uAE00\uC790 \uBCF5\uC0AC\uB428");
    } catch (e) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blobP })]);
        done("\uADF8\uB9BC \uBCF5\uC0AC\uB428");
      } catch (e2) {
        showCrewImg2(cv, txt);
      }
    }
  }
  renderCrew2();
  $("#melNav").onclick = (e) => {
    e.preventDefault();
    openMel2();
  };
  $("#helpNav").onclick = (e) => {
    e.preventDefault();
    const fresh = LS.get("fb_seen_ver", "") !== APP_VER;
    LS.set("fb_seen_ver", APP_VER);
    $("#newDot").hidden = true;
    openHelp2(fresh ? "new" : "toc");
  };
  $("#newDot").hidden = LS.get("fb_seen_ver", "") === APP_VER;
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
  (async () => {
    const all = await IDB.all();
    let fixed = 0;
    for (const k of KEEP) {
      const have = localStorage.getItem(k);
      if (all[k] != null && (have == null || have === '""' || have === "{}")) {
        try {
          localStorage.setItem(k, all[k]);
        } catch (e) {
        }
        fixed++;
      } else if (have != null && all[k] == null) IDB.put(k, have);
    }
    if (!fixed) return;
    LIVE.key = LS.get("fb_adb_key", "");
    WXKEY = LS.get("fb_wx_key", "");
    ATPX = LS.get("fb_atis_px", "");
    const kn = LS.get("fb_kname", {});
    for (const k in kn) KNAME[k] = kn[k];
    try {
      if (S) {
        renderInfo2();
      }
    } catch (e) {
    }
    toast2("\uC800\uC7A5\uD574 \uB454 API \uD0A4\xB7\uC8FC\uC18C \uC124\uC815\uC744 \uBCF5\uAD6C\uD588\uC2B5\uB2C8\uB2E4");
  })();
  const MEMO = { scope: "fl", mode: LS.get("fb_memo_mode", "txt"), ink: null, page: 0, pen: "auto", tool: "pen", penSeen: false, undo: [], t: 0 };
  async function memoDotUpd() {
    const d = $("#memoDot");
    if (!d) return;
    const fk = memoFk2();
    if (!fk) {
      d.hidden = true;
      return;
    }
    const t = LS.get("fb_memo_" + fk, ""), ik = await IDB.get("ink_" + fk);
    let has = !!(t && t.trim());
    if (!has && ik) {
      try {
        has = JSON.parse(ik).pages.some((p) => p.length);
      } catch (e) {
      }
    }
    d.hidden = !has;
  }
  async function memoLoad() {
    const fk = memoFk2(), sb = $('#mmScope [data-s="fl"]');
    sb.textContent = fk ? "\uC774 \uD3B8 " + S.fl + " \xB7 " + dmy(S.ofp.etd.getTime()) : "\uC774 \uD3B8 \uBA54\uBAA8 (PDF \uC5F4\uBA74)";
    sb.disabled = !fk;
    if (!fk) MEMO.scope = "all";
    $("#mmScope").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.s === MEMO.scope));
    $("#mmMode").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.m === MEMO.mode));
    $("#mmSub").textContent = MEMO.scope === "fl" ? "\uC774 \uD3B8\xB7\uB0A0\uC9DC\uC758 PDF\uB97C \uC5F4 \uB54C\uB9CC \uBCF4\uC774\uB294 \uBA54\uBAA8\uC785\uB2C8\uB2E4." : "\uC5B4\uB290 \uD3B8\uC744 \uC5F4\uC5B4\uB3C4 \uB298 \uBCF4\uC774\uB294 \uBA54\uBAA8\uC785\uB2C8\uB2E4.";
    $("#mmTxtW").hidden = MEMO.mode !== "txt";
    $("#mmInkW").hidden = MEMO.mode !== "ink";
    $("#mmTxt").value = LS.get(memoTk2(), "") || "";
    const raw = await IDB.get(memoIk2());
    let ink = null;
    try {
      ink = raw ? JSON.parse(raw) : null;
    } catch (e) {
    }
    MEMO.ink = ink && ink.pages && ink.pages.length ? ink : { pages: [[]] };
    MEMO.ik = memoIk2();
    MEMO.page = Math.min(MEMO.page, MEMO.ink.pages.length - 1);
    MEMO.undo = [];
    inkBar2();
    if (MEMO.mode === "ink") requestAnimationFrame(inkDraw2);
  }
  $("#memoNav").onclick = (e) => {
    e.preventDefault();
    const ov = $("#memoOv");
    if (ov && ov.classList.contains("open")) $("#mmX").click();
    else memoOpen2();
  };
  memoDotUpd();
  let RWY = null;
  async function rwyLoad() {
    if (RWY) return RWY;
    try {
      RWY = await (await fetch("data/rwy.json")).json();
    } catch (e) {
      RWY = {};
    }
    return RWY;
  }
  const fk2 = () => S ? S.fl + "_" + dmy(S.ofp.etd.getTime()) : "none";
  const hmT = (s) => {
    const m = /^(\d+)[.:](\d{2})$/.exec(String(s || ""));
    return m ? +m[1] * 60 + +m[2] : 0;
  };
  const AIRL = { OZ: ["\uC544\uC2DC\uC544\uB098\uD56D\uACF5", "Asiana Airlines"], KE: ["\uB300\uD55C\uD56D\uACF5", "Korean Air"], BX: ["\uC5D0\uC5B4\uBD80\uC0B0", "Air Busan"], RS: ["\uC5D0\uC5B4\uC11C\uC6B8", "Air Seoul"], LJ: ["\uC9C4\uC5D0\uC5B4", "Jin Air"], "7C": ["\uC81C\uC8FC\uD56D\uACF5", "Jeju Air"], TW: ["\uD2F0\uC6E8\uC774\uD56D\uACF5", "T'way Air"], ZE: ["\uC774\uC2A4\uD0C0\uD56D\uACF5", "Eastar Jet"], YP: ["\uC5D0\uC5B4\uD504\uB808\uBBF8\uC544", "Air Premia"] };
  const WXRE = /^(\+|-|VC)?(MI|BC|PR|DR|BL|SH|TS|FZ)?(DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PO|SQ|FC|SS|DS)+$|^(TS|SH)$/;
  const windTxt = (w) => !w ? "\u2014" : (w.d == null ? "VRB" : p3(w.d)) + p2(w.s) + (w.g ? "G" + w.g : "") + "KT";
  const p3 = (n) => String(n).padStart(3, "0");
  const isNight = (t, lat, lon) => sunEl2(t, lat, lon) < -0.833 && sunEl2(t - 30 * 6e4, lat, lon) < -0.833 && sunEl2(t + 30 * 6e4, lat, lon) < -0.833;
  setInterval(progUpd2, 3e4);
  const TOOL = { tab: LS.get("fb_tool_tab", "jb") };
  const TABS = [["jb", "Joint Brief"], ["pa", "PA"], ["ai", "Anti-Ice"], ["ct", "Cold Temp"], ["wd", "Wind"], ["dg", "\uC704\uD5D8\uBB3C(DG)"]];
  async function toolRender() {
    const B = $("#toolB");
    if (!B) return;
    $("#toolTabs").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.tt === TOOL.tab));
    $("#toolSub").textContent = S ? S.fl + " " + S.ofp.dep + "\u2192" + S.ofp.dest + " \xB7 " + dmy(S.ofp.etd.getTime()) : "PDF\uB97C \uC5F4\uBA74 \uBE44\uD589 \uC815\uBCF4\uAC00 \uCC44\uC6CC\uC9D1\uB2C8\uB2E4";
    $("#toolWx").hidden = !S;
    await rwyLoad();
    await hotLoad();
    await ctaLoad();
    const f = { jb: tJB2, pa: tPA2, ai: tAI2, ct: tCT2, wd: tWD2, dg: tDG2 }[TOOL.tab] || tJB2;
    try {
      B.innerHTML = '<div class="tpad">' + f() + "</div>";
    } catch (e) {
      B.innerHTML = '<div class="tpad warnbox">\uD45C\uC2DC \uC911 \uC624\uB958: ' + esc(e.message) + "</div>";
    }
    B.querySelectorAll("[data-cp]").forEach((b) => b.onclick = () => {
      const t = B.querySelector("#" + b.dataset.cp);
      copyText2(t.value != null && t.tagName === "TEXTAREA" ? t.value : t.innerText, b);
    });
    ({ jb: bJB2, pa: bPA2, ai: bAI2, ct: bCT2, wd: bWD2, dg: bDG2 }[TOOL.tab] || (() => {
    }))(B);
  }
  const needS = () => '<div class="warnbox">\uBE0C\uB9AC\uD551 PDF\uB97C \uBA3C\uC800 \uC5F4\uC5B4 \uC8FC\uC138\uC694.</div>';
  const tzTxt = (m) => "UTC" + (m >= 0 ? "+" : "\u2212") + Math.floor(Math.abs(m) / 60) + (Math.abs(m) % 60 ? ":" + p2(Math.abs(m) % 60) : "");
  const KDAY = ["\uC77C", "\uC6D4", "\uD654", "\uC218", "\uBAA9", "\uAE08", "\uD1A0"], EDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], EMON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const PAWX = [["\uB9D1\uC73C\uBA70", "clear"], ["\uB300\uCCB4\uB85C \uB9D1\uC73C\uBA70", "mostly clear"], ["\uB2E4\uC18C \uD750\uB9AC\uBA70", "partly cloudy"], ["\uD750\uB9AC\uBA70", "cloudy"], ["\uC774\uC2AC\uBE44\uAC00 \uB0B4\uB9AC\uBA70", "drizzling"], ["\uBE44\uAC00 \uB0B4\uB9AC\uBA70", "raining"], ["\uC18C\uB098\uAE30\uAC00 \uB0B4\uB9AC\uBA70", "raining"], ["\uB208\uC774 \uC624\uACE0 \uC788\uC73C\uBA70", "snowing"], ["\uC548\uAC1C\uAC00 \uB07C\uC5B4 \uC788\uC73C\uBA70", "foggy"], ["\uD669\uC0AC\uAC00 \uC788\uC73C\uBA70", "hazy or smoggy"], ["\uBC14\uB78C\uC774 \uBD88\uACE0 \uC788\uC73C\uBA70", "windy"]];
  const josa = (w, a, b) => {
    const c = (w || "").trim().slice(-1).charCodeAt(0);
    return w + (c >= 44032 && c <= 55203 && (c - 44032) % 28 ? a : b);
  };
  const enAp = (ic) => (enName(ic) || ((AP[ic] || [])[5] || ic)).replace(/Int['’]l/g, "International");
  const EDN_BASE = {
    cta: { label: "Effective 04 SEP 2026", eff: "2026-09-04", next: "2027-09-01", src: "\uC571 \uB0B4\uC7A5" },
    hot: { label: "Winter 2026-2027 \xB7 Original Issue (2026-08-11)", season: "2026-2027", issued: "2026-08-11", next: "2027-08-01", src: "\uC571 \uB0B4\uC7A5" }
  };
  const EDN_URL = {
    cta: [["FAA Terminal Procedures \uAC80\uC0C9 \uD398\uC774\uC9C0 (\uB9E8 \uC544\uB798 Cold Temperature Airports PDF)", "https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/dtpp/search/"], ["PDF \uBC14\uB85C\uAC00\uAE30 (\uC8FC\uC18C\uAC00 \uBC14\uB014 \uC218 \uC788\uC74C)", "https://aeronav.faa.gov/d-tpp/Cold_Temp_Airports.pdf"]],
    hot: [["FAA Aircraft Ground Deicing \uD398\uC774\uC9C0 (Holdover Time Guidelines)", "https://www.faa.gov/other_visit/aviation_industry/airline_operators/airline_safety/deicing/"]]
  };
  let EDN = { cta: EDN_BASE.cta, hot: EDN_BASE.hot };
  const MONS = { JANUARY: 0, FEBRUARY: 1, MARCH: 2, APRIL: 3, MAY: 4, JUNE: 5, JULY: 6, AUGUST: 7, SEPTEMBER: 8, OCTOBER: 9, NOVEMBER: 10, DECEMBER: 11, JAN: 0, FEB: 1, MAR: 2, APR: 3, JUN: 5, JUL: 6, AUG: 7, SEP: 8, SEPT: 8, OCT: 9, NOV: 10, DEC: 11 };
  const ymdOf = (d, mo, y) => {
    const m = MONS[String(mo).toUpperCase()];
    return m == null ? null : y + "-" + p2(m + 1) + "-" + p2(+d);
  };
  const addYear = (s) => +s.slice(0, 4) + 1 + s.slice(4);
  async function ednInit() {
    for (const k of ["cta", "hot"]) {
      try {
        const r = await IDB.get(k + "_user");
        if (r) {
          const o = JSON.parse(r);
          if (o && o.meta && o.data) {
            EDN[k] = o.meta;
            if (k === "cta") CTA = o.data;
            else HOT = o.data;
          }
        }
      } catch (e) {
      }
    }
  }
  async function pdfRowsOf(file, onP) {
    const lib = await getPdfjs2(), doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const tc = await (await doc.getPage(p)).getTextContent(), rows = [];
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const t = it.transform, fs = Math.hypot(t[2], t[3]) || 10;
        let r = rows.find((r2) => Math.abs(r2.y - t[5]) < fs * 0.45);
        if (!r) {
          r = { y: t[5], fs, it: [] };
          rows.push(r);
        }
        r.it.push({ x: t[4], w: it.width || 0, s: it.str });
      }
      rows.sort((a, b) => b.y - a.y);
      rows.forEach((r) => {
        r.it.sort((a, b) => a.x - b.x);
        let s = "", end = null;
        r.it.forEach((i) => {
          if (end != null && i.x - end > r.fs * 0.25) s += " ";
          s += i.s;
          end = i.x + i.w;
        });
        r.t = s.replace(/[−–]/g, "-").replace(/\s*°\s*C\b/g, " \xB0C").replace(/\s+/g, " ").trim();
      });
      pages.push(rows);
      if (onP) onP(p, doc.numPages);
    }
    return pages;
  }
  async function ednUpload(k, file) {
    const set = (html, ok, err) => {
      MEMO["up_" + k] = { html, ok, err };
      const b = $("#edn_" + k);
      if (b) {
        const d = b.querySelector(".upst") || b.querySelector("details").appendChild(Object.assign(document.createElement("div"), { className: "upst" }));
        d.className = "upst " + (err ? "bad" : ok ? "ok" : "");
        d.innerHTML = html;
      }
    };
    try {
      set("PDF \uC77D\uB294 \uC911\u2026");
      const pages = await pdfRowsOf(file, (p, n) => {
        if (p % 10 === 0 || p === n) set("PDF \uC77D\uB294 \uC911\u2026 " + p + " / " + n + "\uCABD");
      });
      const R = k === "cta" ? parseCTA2(pages) : parseHOT2(pages);
      MEMO["pend_" + k] = R;
      const old = EDN[k], sample = k === "cta" ? ["PAKN", "PANC", "KJAC"].filter((i) => R.data[i]).map((i) => i + " " + R.data[i][0] + "\xB0C " + R.data[i][1].join("/")).join(" \xB7 ") : (() => {
        const g = R.data.find((t) => t.name === "Generic Type IV"), b = g && g.bands[0], v = b && b.rows["100/0"];
        return g ? "Generic Type IV \xB7 " + b.label + " 100/0 FZFG " + v[0].map((x) => Math.floor(x / 60) + ":" + p2(x % 60)).join("\u2013") : "";
      })();
      set("<b>\uC77D\uAE30 \uC644\uB8CC</b> \u2014 " + esc(R.meta.label) + " \xB7 " + (k === "cta" ? "\uACF5\uD56D " + R.n + "\uACF3" : "\uD45C " + R.n + "\uAC1C" + (R.bad.length ? " (\uC77D\uC9C0 \uBABB\uD55C \uD45C: " + esc(R.bad.join(", ")) + ")" : "")) + '<br><span class="muted">\uC9C0\uAE08 \uC790\uB8CC: ' + esc(old.label) + "</span>" + (sample ? '<br><span class="mono small">\uD655\uC778 \uC608: ' + esc(sample) + "</span>" : "") + '<div class="row tin"><button class="btn pri" data-upok="' + k + '">\uC774 \uC790\uB8CC\uB85C \uBC14\uAFB8\uAE30</button><button class="btn copy" data-upno="' + k + '">\uCDE8\uC18C</button></div><div class="muted small">\uBC14\uAFB8\uAE30 \uC804\uC5D0 \uC6D0\uBB38 PDF\uC758 \uC22B\uC790 \uBA87 \uAC1C\uC640 \uC704 \uD655\uC778 \uC608\uB97C \uB9DE\uCDB0 \uBCF4\uC138\uC694.</div>', true);
      ednBind2();
    } catch (e) {
      set("\u26A0 " + esc(e.message || String(e)), false, true);
    }
  }
  let HOT = null, CTA = null;
  async function ctaLoad() {
    if (CTA) return CTA;
    try {
      const r = await IDB.get("cta_user");
      if (r) {
        const o = JSON.parse(r);
        if (o && o.data) {
          EDN.cta = o.meta;
          return CTA = o.data;
        }
      }
    } catch (e) {
    }
    try {
      CTA = await (await fetch("data/cta.json")).json();
    } catch (e) {
      CTA = {};
    }
    return CTA;
  }
  async function hotLoad() {
    if (HOT) return HOT;
    try {
      const r = await IDB.get("hot_user");
      if (r) {
        const o = JSON.parse(r);
        if (o && o.data) {
          EDN.hot = o.meta;
          return HOT = o.data;
        }
      }
    } catch (e) {
    }
    try {
      HOT = await (await fetch("data/hot.json")).json();
      HOT.forEach((t) => {
        if (t.type === "I" && t.comp == null) t.comp = t.no === 3;
      });
    } catch (e) {
      HOT = [];
    }
    return HOT;
  }
  const PCP = [["NONE", "\uAC15\uC218 \uC5C6\uC74C"], ["FROST", "Active Frost (\uC11C\uB9AC)"], ["FZFG", "Freezing Fog / Freezing Mist / Ice Crystals"], ["SN_FZFG", "Snow mixed with Freezing Fog"], ["VLSN", "Very Light Snow (SN\xB7SG\xB7GS)"], ["LSN", "Light Snow"], ["MSN", "Moderate Snow"], ["FZDZ", "Freezing Drizzle"], ["LFZRA", "Light Freezing Rain"], ["SNRA", "Moderate Snow mixed with Rain"], ["ROCSW", "Rain on Cold Soaked Wing"], ["OTHER", "Heavy Snow \xB7 Ice Pellets \xB7 Mod/Heavy FZRA \xB7 Hail"]];
  const PCPK = Object.fromEntries(PCP);
  const FROST = [
    [-1, 99, { II: { "100/0": 480, "75/25": 300, "50/50": 120 }, IV: { "100/0": 720, "75/25": 300, "50/50": 180 } }],
    [-3, -1, { II: { "100/0": 480, "75/25": 300, "50/50": 90 }, IV: { "100/0": 720, "75/25": 300, "50/50": 180 } }],
    [-10, -3, { II: { "100/0": 480, "75/25": 240 }, IV: { "100/0": 600, "75/25": 300 } }],
    [-14, -10, { II: { "100/0": 360, "75/25": 60 }, IV: { "100/0": 360, "75/25": 60 } }],
    [-21, -14, { II: { "100/0": 180 }, IV: { "100/0": 360 } }],
    [-25, -21, { II: { "100/0": 120 }, IV: { "100/0": 240 } }]
  ];
  const composite = () => S && /A35|B78|A22|BCS/.test(S.ofp.acType || S.ofp.type || "");
  const hmm = (m) => Math.floor(m / 60) + ":" + p2(m % 60);
  setInterval(() => {
    const e = $("#hotLeft");
    if (!e) return;
    const a = +e.dataset.a, b = +e.dataset.b, now = Date.now();
    e.className = "hotleft " + (now < a ? "ok" : now < b ? "mid" : "bad");
    e.textContent = now < a ? "\uC9E7\uC740 \uC2DC\uAC04\uAE4C\uC9C0 " + hmm(Math.round((a - now) / 6e4)) + " \uB0A8\uC74C" : now < b ? "\uC9E7\uC740 \uC2DC\uAC04 \uC9C0\uB0A8 \xB7 \uAE34 \uC2DC\uAC04\uAE4C\uC9C0 " + hmm(Math.round((b - now) / 6e4)) + " \uB0A8\uC74C" : "Holdover Time \uCD08\uACFC";
  }, 2e4);
  const CTH = [200, 300, 400, 500, 600, 700, 800, 900, 1e3, 1500, 2e3, 3e3, 4e3, 5e3];
  const CTT = { 0: [20, 20, 30, 30, 40, 40, 50, 50, 60, 90, 120, 170, 230, 280], "-10": [20, 30, 40, 50, 60, 70, 80, 90, 100, 150, 200, 290, 390, 490], "-20": [30, 50, 60, 70, 90, 100, 120, 130, 140, 210, 280, 420, 570, 710], "-30": [40, 60, 80, 100, 120, 140, 150, 170, 190, 280, 380, 570, 760, 950], "-40": [50, 80, 100, 120, 150, 170, 190, 220, 240, 360, 480, 720, 970, 1210], "-50": [60, 90, 120, 150, 180, 210, 240, 270, 300, 450, 590, 890, 1190, 1500] };
  const ctRow = (t) => t > 0 ? null : t < -50 ? "X" : String(-Math.ceil(-t / 10) * 10 || 0);
  const BRK = [["Good", "Good"], ["Good to Medium", "Good to Medium"], ["Medium", "Medium"], ["Medium to Poor", "Medium to Poor"], ["Poor", "Poor"], ["Nil", "Nil"]];
  const L5 = [[30, 10], [20, 5], [20, 5], [10, null], [10, null], null];
  const WLIM = {
    A350: { TO: L5, LD: L5 },
    A380: { TO: L5, LD: L5 },
    A321: { TO: L5, LD: L5 },
    A330: { TO: L5, LD: [[30, 10], [27, 5], [20, 5], [20, null], [10, null], null] },
    B747: { TO: L5, LD: L5 },
    B777: { TO: L5, LD: L5 },
    B787: { TO: [[30, 15], [20, 5], [20, 5], [10, null], [10, null], null], LD: [[30, 15], [20, 5], [20, 5], [10, null], [10, null], null] },
    B737: { TO: [[30, 10], [20, 5], [20, 5], [8, null], [8, null], null], LD: L5 },
    A220: { TO: [[30, 10], [20, 5], [20, 5], [10, null], [10, null], null], LD: [[29, 10], [20, 5], [20, 5], [10, null], [10, null], null] }
  };
  const AUTOL = {
    A350: [[40, 30, 10], [40, 15, 10]],
    A380: [[38, 30, 10], [38, 15, 10]],
    A330: [[35, 20, 10], [35, 15, 10]],
    A321: [[15, 10, 10], [15, 10, 10]],
    A220: [[29, 24, 10], [25, 15, 10]],
    "B747-8": [[34, 30, 10], [25, 15, 10]],
    "B747-400": [[31, 26, 10], [25, 15, 10]],
    "B777-200": [[33, 27, 10], [25, 15, 10]],
    "B777-300": [[29, 28, 10], [25, 15, 10]],
    "B777-300ER": [[40, 28, 10], [25, 15, 10]],
    B777F: [[30, 27, 10], [25, 15, 10]],
    "B787-8": [[39, 24, 10], [25, 15, 10]],
    B787: [[33, 28, 15], [25, 15, 10]],
    "B737-700/800": [[25, 24, 10], [25, 15, 10]],
    "B737-900": [[32, 24, 10], [25, 15, 10]],
    "B737-900ER": [[32, 27, 10], [25, 15, 10]],
    "B737-8": [[39, 24, 10], [25, 15, 10]]
  };
  const DGIMP = [
    ["1", "Explosive", [["REX", "\uAE08\uC9C0 \uD3ED\uBC1C\uBB3C (1.1\xB71.2\xB71.3\xB71.4F\xB71.5\xB71.6) \uC804\uC6A9 \uCF54\uB4DC"], ["RCX", "Explosives 1.3C"], ["RGX", "Explosives 1.3G"], ["RXB", "Explosives 1.4B"], ["RXC", "Explosives 1.4C"], ["RXD", "Explosives 1.4D"], ["RXE", "Explosives 1.4E"], ["RXG", "Explosives 1.4G"], ["RXS", "Explosives 1.4S"]]],
    ["2.1", "Flammable Gas", [["RFG", "Flammable Gas"]]],
    ["2.2", "Non-flammable, Non-toxic Gas", [["RNG", "Non-flammable Gas"], ["RCL", "Cryogenic Liquid"]]],
    ["2.3", "Toxic Gas", [["RPG", "Toxic Gas"]]],
    ["3", "Flammable Liquids", [["RFL", "Flammable Liquids"]]],
    ["4.1", "Flammable Solid", [["RFS", "Flammable Solid"]]],
    ["4.2", "Spontaneously Combustible", [["RSC", "Spontaneously Combustible"]]],
    ["4.3", "Dangerous When Wet", [["RFW", "Dangerous When Wet"]]],
    ["5.1", "Oxidizer", [["ROX", "Oxidizer"]]],
    ["5.2", "Organic Peroxide", [["ROP", "Organic Peroxide"]]],
    ["6.1", "Toxic", [["RPB", "Toxic substance"]]],
    ["6.2", "Infectious Substance", [["RIS", "Infectious Substance (UN2814 / UN2900)"]]],
    ["7", "Radioactive", [["RRW", "Category I \u2013 White (TI 0)"], ["RRY", "Category II \u2013 Yellow (TI \u22641.0) \xB7 Category III \u2013 Yellow (TI \u226410.0)"], ["RRE", "Radioactive Material \u2013 Excepted Package"]]],
    ["8", "Corrosive", [["RCM", "Corrosive"]]],
    ["9", "Miscellaneous", [["RMD", "Miscellaneous Dangerous Goods"], ["RSB", "Polymeric Beads"], ["ICE", "Carbon Dioxide, solid (Dry Ice)"], ["MAG", "Magnetized Material"], ["RBI \xB7 RLI", "Lithium-Ion / Sodium Ion Batteries (Fully regulated)"], ["RBM \xB7 RLM", "Lithium Metal Batteries (Fully regulated)"]]]
  ];
  const IMPCLS = { REX: "1", RCX: "1", RGX: "1", RXB: "1", RXC: "1", RXD: "1", RXE: "1", RXG: "1", RXS: "1.4S", RFG: "2.1", RNG: "2.2", RCL: "2.2", RPG: "2.3", RFL: "3", RFS: "4.1", RSC: "4.2", RFW: "4.3", ROX: "5.1", ROP: "5.2", RPB: "6.1", RIS: "6.2", RRW: "7", RRY: "7", RRE: "7", RCM: "8", RMD: "9", RSB: "9", ICE: "9", MAG: "9", RBI: "9*", RBM: "9*", RLI: "9*", RLM: "9*" };
  const DGSPECIAL = [["AVI", "Live Animal"], ["FRC", "Frozen Cargo"], ["ICE", "Dry Ice"], ["LHO", "Living Human Organs"], ["PEF", "Flowers"], ["PEM", "Meat"], ["PEP", "Foods & Vegetable"], ["PER", "Perishable"], ["PES", "Fish & Seafood"], ["VAL", "Valuable Cargo"], ["CAO", "Cargo Aircraft Only"]];
  const SEGK = ["1", "2.1", "2.2/2.3", "3", "4.1", "4.2", "4.3", "5.1", "5.2", "8", "9*"];
  const SEGM = {
    "1": "NXXXXXXXXXX".replace("N", "-"),
    // 1↔1 Note
    "2.1": "X---------X",
    "2.2/2.3": "X----------",
    "3": "X------X--X",
    "4.1": "X---------X",
    "4.2": "X------X---",
    "4.3": "X--------X-",
    "5.1": "X--X-X----X",
    "5.2": "X----------",
    "8": "X-----X----",
    "9*": "XX-XX--X---"
  };
  const segKey = (c) => {
    const k = c === "2.2" || c === "2.3" ? "2.2/2.3" : c;
    return SEGK.includes(k) ? k : null;
  };
  const segNeed = (a, b) => {
    const ka = segKey(a), kb = segKey(b);
    if (!ka || !kb) return false;
    const r = SEGM[ka], r2 = SEGM[kb];
    return r[SEGK.indexOf(kb)] === "X" || r2[SEGK.indexOf(ka)] === "X";
  };
  const DRILLS = [
    [1, "Explosion may cause structural failure", "Fire and/or explosion", "As indicated by the drill letter(s)", "Use 100% oxygen; no smoking", "All agents according to availability; use standard fire procedure", "Possible abrupt loss of pressurization"],
    [2, "Gas, non-flammable, pressure may create hazard in fire", "Minimal", "As indicated by the drill letter(s)", 'Use 100% oxygen; establish and maintain maximum ventilation for "A", "I" or "P" drill letter', "All agents according to availability; use standard fire procedure", "Possible abrupt loss of pressurization"],
    [3, "Flammable liquid or solid", "Fire and/or explosion", "Smoke, fumes and heat, and as indicated by the drill letter(s)", "Use 100% oxygen; establish and maintain maximum ventilation; no smoking; minimum electrics", 'All agents according to availability; no water on "W" drill letter', "Possible abrupt loss of pressurization"],
    [4, "Spontaneously combustible or pyrophoric when exposed to air", "Fire and/or explosion", "Smoke, fumes and heat, and as indicated by the drill letter(s)", "Use 100% oxygen; establish and maintain maximum ventilation", 'All agents according to availability; no water on "W" drill letter', 'Possible abrupt loss of pressurization; minimum electrics if "F" or "H" drill letter'],
    [5, "Oxidizer, may ignite other materials, may explode in heat of a fire", "Fire and/or explosion, possible corrosion damage", "Eye, nose and throat irritation; skin damage on contact", "Use 100% oxygen; establish and maintain maximum ventilation", 'All agents according to availability; no water on "W" drill letter', "Possible abrupt loss of pressurization"],
    [6, "Toxic, may be fatal if inhaled, ingested, or absorbed by skin", "Contamination with poisonous liquid or solid", "Acute toxicity, effects may be delayed", "Use 100% oxygen; establish and maintain maximum ventilation; do not touch without gloves", 'All agents according to availability; no water on "W" drill letter', 'Possible abrupt loss of pressurization; minimum electrics if "F" or "H" drill letter'],
    [7, "Radiation from broken/unshielded packages", "Contamination with spilled radioactive material", "Exposure to radiation, and personnel contamination", "Do not move package; avoid contact", "All agents according to availability", "Call for a qualified person to meet the aircraft"],
    [8, "Corrosive, fumes disabling if inhaled or in contact with skin", "Possible corrosion damage", "Eye, nose and throat irritation; skin damage on contact", "Use 100% oxygen; establish and maintain maximum ventilation; do not touch without gloves", 'All agents according to availability; no water on "W" drill letter', 'Possible abrupt loss of pressurization; minimum electrics if "F" or "H" drill letter'],
    [9, "No general inherent risk", "As indicated by the drill letter", "As indicated by the drill letter", 'Use 100% oxygen; establish and maintain maximum ventilation if "A" drill letter', 'All agents according to availability; use water on "Z" drill letter; no water on "W" drill letter', 'None. If "Z" drill letter, consider landing immediately'],
    [10, "Gas, flammable, high fire risk if any ignition source present", "Fire and/or explosion", "Smoke, fumes and heat, and as indicated by the drill letter", "Use 100% oxygen; establish and maintain maximum ventilation; no smoking; minimum electrics", "All agents according to availability", "Possible abrupt loss of pressurization"],
    [11, "Infectious substances may affect humans or animals if inhaled, ingested or absorbed through the mucous membrane or an open wound", "Contamination with infectious substances", "Delayed infection to humans or animals", "Do not touch. Minimum recirculation and ventilation in affected area", 'All agents according to availability. No water on "Y" drill letter', "Call for a qualified person to meet the aircraft"],
    [12, "Fire, heat, smoke, toxic and flammable vapour", "Fire and/or explosion", "Smoke, fumes, heat", "Use 100% oxygen; establish and maintain maximum ventilation", "All agents according to availability. Use water if available", "Possible abrupt loss of pressurization; consider landing immediately"]
  ];
  const DRILL = Object.fromEntries(DRILLS.map((d) => [d[0], d[1]]));
  const DRL = { A: "ANAESTHETIC", C: "CORROSIVE", E: "EXPLOSIVE", F: "FLAMMABLE", H: "HIGHLY IGNITABLE", I: "IRRITANT / TEAR PRODUCING", L: "OTHER RISK LOW OR NONE", M: "MAGNETIC", N: "NOXIOUS", P: "TOXIC (POISON)", S: "SPONTANEOUSLY COMBUSTIBLE OR PYROPHORIC", W: "IF WET GIVES OFF POISONOUS OR FLAMMABLE GAS", X: "OXIDIZER", Y: "DEPENDING ON THE TYPE OF INFECTIOUS SUBSTANCE, THE APPROPRIATE NATIONAL AUTHORITY MAY BE REQUIRED TO QUARANTINE INDIVIDUALS, ANIMALS, CARGO AND THE AIRCRAFT", Z: "AIRCRAFT CARGO FIRE SUPPRESSION SYSTEM MAY NOT EXTINGUISH OR CONTAIN THE FIRE. CONSIDER LANDING IMMEDIATELY" };
  const drillTxt = (c) => {
    const m = /^(\d{1,2})([A-Z]*)$/.exec(String(c || "").toUpperCase().replace(/\s/g, ""));
    if (!m) return "";
    return (DRILL[+m[1]] || "") + [...m[2]].map((x) => " \xB7 " + x + ": " + (DRL[x] || "?")).join("");
  };
  const DRYICE = [["A350", 820, 1230, 2460], ["A380", 1500, 1649, 3298], ["A330-200", 600, 1245, 2491], ["A330-300", 600, 1237, 2474], ["A321-200", 210, 320, 640], ["A220-300", 900, 900, 900], ["B747-8", 650, 960, 1920], ["B777-200", 400, 680, 1360], ["B777-300", 500, 780, 1560], ["B787-9", 380, 570, 1140], ["B787-10", 440, 670, 1350], ["B737-8", 180, 274, 548], ["B737-800/-900", 100, 230, 460], ["B737-900ER", 100, 180, 360], ["B747-8F", 3300, 5350, 10700], ["B747-400F", 2600, 3800, 7600], ["B777F", 1300, 2800, 5600]];
  const dryRow = () => {
    const t = (S && (S.ofp.acType || S.ofp.type) || "").toUpperCase();
    const k = /A35/.test(t) ? "A350" : /A38/.test(t) ? "A380" : /A332/.test(t) ? "A330-200" : /A33/.test(t) ? "A330-300" : /A32|A21/.test(t) ? "A321-200" : /BCS|A22/.test(t) ? "A220-300" : /B748/.test(t) ? "B747-8" : /B772/.test(t) ? "B777-200" : /B77/.test(t) ? "B777-300" : /B789/.test(t) ? "B787-9" : /B78X/.test(t) ? "B787-10" : /B38M/.test(t) ? "B737-8" : /B739/.test(t) ? "B737-900ER" : /B73/.test(t) ? "B737-800/-900" : "";
    return k;
  };
  const DRYT = [
    ["Freighter", "B747-8F \xB2\u207E", "3,300<br><small>L/D: FWD 800 \xB7 AFT+Bulk 700</small>", "5,350<br><small>L/D: FWD 1,200 \xB7 AFT+Bulk 940</small>", "10,700<br><small>L/D: FWD 2,400 \xB7 AFT+Bulk 1,880</small>"],
    ["Freighter", "B747-400F \xB2\u207E\xB3\u207E", "2,600<br><small>L/D 600</small>", "3,800<br><small>L/D 875</small>", "7,600<br><small>L/D 1,750</small>"],
    ["Freighter", "B777F \xB2\u207E", "1,300<br><small>L/D 350</small>", "2,800<br><small>L/D 550</small>", "5,600<br><small>L/D 1,100</small>"],
    ["Passenger", "A321-200", "210", "320 (652)", "640 (1,303)"],
    ["Passenger", "A220-300", "900", "900", "900"],
    ["Passenger", "A330-200 \u2074\u207E", "600", "1,245 (1,550)<br><small>FWD 1,016 (1,265) \xB7 Bulk 229 (285)</small>", "2,491 (3,100)<br><small>FWD 2,033 (2,530) \xB7 Bulk 458 (570)</small>"],
    ["Passenger", "A330-300 \u2074\u207E", "600", "1,237 (1,550)<br><small>FWD 1,008 (1,265) \xB7 Bulk 229 (285)</small>", "2,474 (3,100)<br><small>FWD 2,016 (2,530) \xB7 Bulk 458 (570)</small>"],
    ["Passenger", "A380", "1,500<br><small>FWD 1,200 \xB7 AFT 250 \xB7 Bulk 50</small>", "1,649 (3,200)<br><small>FWD 1,323 (2,569) \xB7 AFT 275 (533) \xB7 Bulk 51 (98)</small>", "3,298 (6,400)<br><small>FWD 2,646 (5,136) \xB7 AFT 549 (1,065) \xB7 Bulk 103 (199)</small>"],
    ["Passenger", "A350", "820", "1,230 (1,820)", "2,460 (3,640)"],
    ["Passenger", "B737-8", "180", "274 (522)", "548 (1,044)"],
    ["Passenger", "B737-800/-900", "100", "230 (510)", "460 (1,020)"],
    ["Passenger", "B737-900ER", "100", "180 (510)", "360 (1,020)"],
    ["Passenger", "B747-8", "650", "960 (1,525)", "1,920 (3,050)"],
    ["Passenger", "B777-200", "400", "680 (1,270)", "1,360 (2,540)"],
    ["Passenger", "B777-300", "500", "780 (1,415)", "1,560 (2,830)"],
    ["Passenger", "B787-9", "380", "570 (997)", "1,140 (1,994)"],
    ["Passenger", "B787-10", "440", "670 (1,120)", "1,350 (2,250)"]
  ];
  const S136 = '<details class="sub"><summary><b>Lithium Battery \uC704\uD0C1\uC218\uD558\uBB3C \uD0D1\uC7AC \uD655\uC778 \uC2DC \uB300\uC751 (FOM S13.6)</b></summary><div class="tipbox" style="margin-top:6px">\uC544\uB798 \uC870\uAC74\uC774\uBA74 <b>\uD68C\uD56D / Ramp Return \uBD88\uC694</b> (DGHM \uC81C11\uC7A5 \uC704\uD5D8\uBB3C \uAE34\uAE09\uC0C1\uD669 \uCC98\uB9AC\uC808\uCC28).</div><div class="s136"><div><b>\u2460 \uC704\uD0C1\uC218\uD558\uBB3C \uC811\uC218 (S13.6.1.1)</b><ul><li><b>\uC218\uC18D\uCE74\uC6B4\uD130</b>: \uBCF4\uC548 \uC9C8\uC758 \uC548\uB0B4\uBB38\uC5D0 \u201C\uC5EC\uBD84/\uBCF4\uC870 \uB9AC\uD2AC\uBC30\uD130\uB9AC \uC704\uD0C1 \uBD88\uAC00\u201D \uBB38\uAD6C</li><li><b>\uD0D1\uC2B9\uAD6C</b>: Gate Bag \uC811\uC218 \uC2DC \uB9AC\uD2AC\uBC30\uD130\uB9AC \uC9C0\uC785 \uC5EC\uBD80 \uC7AC\uD655\uC778</li></ul></div><div><b>\u2461 Pushback \uC804 (S13.6.1.2)</b><ul><li><b>\uAC1D\uC2E4\uC2B9\uBB34\uC6D0</b>: \uC2B9\uAC1D\uC774 \uD0C1\uC1A1\uD55C \uB9AC\uD2AC\uBC30\uD130\uB9AC \uD2B9\uC9D5(\uC885\uB958\xB7\uC218\uB7C9\xB7\uB2E8\uB77D\uC870\uCE58 \uC5EC\uBD80) \uD655\uC778 \u2192 \uAE30\uC7A5 \uBCF4\uACE0</li><li><b>\uC6B4\uD56D\uC2B9\uBB34\uC6D0</b>: \uAC1D\uC2E4 \uC0AC\uBB34\uC7A5 \uBCF4\uACE0 \uB0B4\uC6A9\uC744 \uC885\uD569\uD1B5\uC81C\uC13C\uD130\uB85C \uC804\uB2EC</li><li><b>\uC885\uD569\uD1B5\uC81C\uC13C\uD130</b>: Push Back \uC804 \uD574\uB2F9 \uC218\uD558\uBB3C <b>\uD558\uAE30 \uC6D0\uCE59</b></li></ul></div><div><b>\u2462 Pushback \uD6C4 (S13.6.1.3)</b><ul><li><b>\uAC1D\uC2E4\uC2B9\uBB34\uC6D0</b>: \uB9AC\uD2AC\uBC30\uD130\uB9AC \uD2B9\uC9D5(\uC885\uB958\xB7\uC218\uB7C9\xB7\uB2E8\uB77D\uC870\uCE58 \uC5EC\uBD80) \uD655\uC778 \u2192 \uAE30\uC7A5 \uBCF4\uACE0</li><li><b>\uC6B4\uD56D\uC2B9\uBB34\uC6D0</b>: \uAC1D\uC2E4 \uC0AC\uBB34\uC7A5 \uBCF4\uACE0 \uB0B4\uC6A9\uC744 \uC885\uD569\uD1B5\uC81C\uC13C\uD130\uB85C \uC804\uB2EC</li><li><b>\uC885\uD569\uD1B5\uC81C\uC13C\uD130</b>: \uAC1C\uC778 \uC6A9\uB3C4 \uD734\uB300\uD3F0\xB7\uB178\uD2B8\uBD81\xB7\uCE74\uBA54\uB77C \uB4F1 \uD734\uB300\uC6A9 \uBCF4\uC870\uBC30\uD130\uB9AC \uD655\uC778 \uC2DC <b>\uD68C\uD56D / Ramp Return \uBD88\uC694</b> \uACB0\uC815 \xB7 \uC5EC\uAC1D/\uD0D1\uC7AC \uBD80\uBB38 \uD1B5\uD574 \uD0D1\uC7AC \uC704\uCE58 \uD655\uC778 \uD6C4 \uC6B4\uD56D\uC2B9\uBB34\uC6D0 \uD1B5\uBCF4 \xB7 \uBE44\uD589 \uAC10\uC2DC \uAC15\uD654</li><li><b>\uC5EC\uAC1D \uCD9C\uBC1C \uC9C0\uC810</b>: \uBC30\uD130\uB9AC \uD0D1\uC7AC \uC704\uCE58 \uD655\uC778 \uD6C4 \uD1B5\uC81C \uBD80\uBB38\uC5D0 \uC815\uBCF4 \uC81C\uACF5</li><li><b>\uC6B4\uD56D\uC2B9\uBB34\uC6D0</b>: \uD68C\uD56D/Ramp Return \uBD88\uC694 \uD1B5\uBCF4\uB97C \uBC1B\uC73C\uBA74 \uBC1C\uC0DD\uD560 \uC218 \uC788\uB294 \uBE44\uC815\uC0C1\uC0C1\uD669\uC5D0 \uB300\uBE44\uD558\uC5EC <b>\uC6B4\uD56D \uC9C0\uC18D</b></li></ul></div></div></details>';
  const S137 = '<div class="tipbox"><b>\uC704\uD5D8\uBB3C \uD0D1\uC7AC \uAE30\uC900 (FOM S13.7 \xB7 DGHM \uCC38\uACE0)</b> \u2014 \uACA9\uB9AC\uAC00 \uD544\uC694\uD55C \uC704\uD5D8\uBB3C\uC740 <b>Main deck: 1m \uC774\uC0C1 \uC774\uACA9</b> \xB7 <b>Lower deck: ULD \uB2E8\uC704\uB294 1\uAC1C Position\uC744 \uC0AC\uC774\uC5D0 \uB460, Loose \uB2E8\uC704\uB294 \uC11C\uB85C \uB2E4\uB978 Hold\uC5D0 \uD0D1\uC7AC</b>.</div>';
  const DGS = [
    [1, "\uC54C\uCF54\uC62C \uC74C\uB8CC (24% \uCD08\uACFC 70% \uC774\uD558)", "Alcoholic beverages", [0, 1, 1, 0], "\uC18C\uB9E4 \uD3EC\uC7A5, \uC6A9\uAE30 5L \uC774\uD558, 1\uC778 \uCD1D 5L \uC774\uD558", "S13-1", "Alcoholic beverages, when in retail packaging, containing more than 24% but not more than 70% alcohol by volume, in receptacles not exceeding 5 L, with a total net quantity per person of 5 L.", "\uC18C\uB9E4 \uD3EC\uC7A5\uB41C \uC54C\uCF54\uC62C \uB3C4\uC218 24% \uCD08\uACFC~70% \uC774\uD558 \uC74C\uB8CC. \uC6A9\uAE30 \uD558\uB098 5L \uC774\uD558, 1\uC778 \uCD1D\uB7C9 5L \uC774\uD558.", "\uC220 \uC8FC\uB958 \uC640\uC778 \uC704\uC2A4\uD0A4 \uC18C\uC8FC \uC591\uC8FC liquor"],
    [2, "\uD0C4\uC57D (Div. 1.4S)", "Ammunition", [1, 1, 0, 0], "1.4S(UN0012\xB7UN0014)\uB9CC, 1\uC778 \uCD1D\uC911\uB7C9 5kg \uC774\uD558, \uBCF8\uC778 \uC0AC\uC6A9, \uACAC\uACE0\uD55C \uD3EC\uC7A5 \xB7 \uC704\uD0C1\uB9CC", "S13-1", "Ammunition, securely packaged (in Div. 1.4S, UN 0012 or UN 0014 only), in quantities not exceeding 5 kg gross weight per person for that person's own use. Allowances for more than one person must not be combined into one or more packages.", "Div. 1.4S(UN0012\xB7UN0014) \uD0C4\uC57D\uC744 \uACAC\uACE0\uD558\uAC8C \uD3EC\uC7A5, \uBCF8\uC778 \uC0AC\uC6A9\uBD84 1\uC778 \uCD1D\uC911\uB7C9 5kg \uC774\uD558. \uC5EC\uB7EC \uC0AC\uB78C \uBAAB\uC744 \uD55C \uD3EC\uC7A5\uC73C\uB85C \uD569\uCE60 \uC218 \uC5C6\uC74C.", "\uCD1D\uC54C \uC2E4\uD0C4 \uC0AC\uB0E5 bullet"],
    [3, "\uB208\uC0AC\uD0DC \uAD6C\uC870 \uBC30\uB0AD", "Avalanche rescue backpack", [1, 1, 1, 0], "1\uC778 1\uAC1C, Div 2.2 \uC555\uCD95\uAC00\uC2A4 \uCE74\uD2B8\uB9AC\uC9C0(+1.4S \uAE30\uD3ED\uC7A5\uCE58 200mg \uC774\uD558), \uC624\uC791\uB3D9 \uBC29\uC9C0 \uD3EC\uC7A5", "S13-1", "Avalanche rescue backpack, one (1) per person, containing a cartridge of compressed gas in Div. 2.2. May also be equipped with a pyrotechnic trigger mechanism containing no more than 200 mg net of Div. 1.4S. The backpack must be packed in such a manner that it cannot be accidentally activated. The airbags within the backpacks must be fitted with pressure relief valves.", "1\uC778 1\uAC1C. Div 2.2 \uC555\uCD95\uAC00\uC2A4 \uCE74\uD2B8\uB9AC\uC9C0 \uD3EC\uD568, 1.4S \uAE30\uD3ED\uC7A5\uCE58 200mg \uC774\uD558 \uAC00\uB2A5. \uC2E4\uC218\uB85C \uC791\uB3D9\uD558\uC9C0 \uC54A\uAC8C \uD3EC\uC7A5\uD558\uACE0, \uC5D0\uC5B4\uBC31\uC5D0\uB294 \uC555\uB825 \uBC29\uCD9C \uBC38\uBE0C\uAC00 \uC788\uC5B4\uC57C \uD568.", "\uC5D0\uC5B4\uBC31 \uC2A4\uD0A4 \uB4F1\uC0B0"],
    [4, "\uB9AC\uD2AC\uBC30\uD130\uB9AC \uB0B4\uC7A5 \uAC00\uBC29 (\uBD84\uB9AC \uBD88\uAC00, \uAE30\uC900 \uCD08\uACFC)", "Baggage with installed lithium batteries (exceeding)", "F", "\uBD84\uB9AC\uD560 \uC218 \uC5C6\uB294 \uBC30\uD130\uB9AC\uAC00 \uB9AC\uD2AC\uAE08\uC18D 0.3g \uB610\uB294 \uB9AC\uD2AC\uC774\uC628 2.7Wh \uCD08\uACFC \u2192 \uAE08\uC9C0", "S13-1", "Baggage with installed lithium batteries: non removable batteries exceeding 0.3g lithium metal or 2.7 Wh. FORBIDDEN", "\uBD84\uB9AC\uD560 \uC218 \uC5C6\uB294 \uB0B4\uC7A5 \uBC30\uD130\uB9AC\uAC00 \uB9AC\uD2AC\uAE08\uC18D 0.3g \uB610\uB294 2.7Wh\uB97C \uB118\uB294 \uC2A4\uB9C8\uD2B8 \uAC00\uBC29\uC740 \uC6B4\uC1A1 \uAE08\uC9C0.", "\uC2A4\uB9C8\uD2B8 \uCE90\uB9AC\uC5B4 smart bag \uC5EC\uD589\uAC00\uBC29"],
    [5, "\uB9AC\uD2AC\uBC30\uD130\uB9AC \uB0B4\uC7A5 \uAC00\uBC29", "Baggage with installed lithium batteries", [0, 1, 1, 0], "\uBD84\uB9AC \uBD88\uAC00 \uBC30\uD130\uB9AC 0.3g\xB72.7Wh \uC774\uD558 / \uBD84\uB9AC\uD615\uC740 \uC704\uD0C1 \uC2DC \uBC30\uD130\uB9AC\uB97C \uBE7C\uC11C \uAE30\uB0B4 \uD734\uB300", "S13-1", "Baggage with installed lithium batteries: non removable batteries. Batteries must contain no more than 0.3g lithium metal or for lithium ion must not exceed 2.7 Wh; removable batteries. Batteries must be removed if baggage is to be checked in. Removed batteries must be carried in the cabin.", "\uBD84\uB9AC \uBD88\uAC00 \uBC30\uD130\uB9AC\uB294 \uB9AC\uD2AC\uAE08\uC18D 0.3g\xB7\uB9AC\uD2AC\uC774\uC628 2.7Wh \uC774\uD558. \uBD84\uB9AC\uD615 \uBC30\uD130\uB9AC\uB294 \uAC00\uBC29\uC744 \uC704\uD0C1\uD560 \uB54C \uBE7C\uC57C \uD558\uACE0, \uBE80 \uBC30\uD130\uB9AC\uB294 \uAE30\uB0B4\uC5D0 \uD734\uB300.", "\uC2A4\uB9C8\uD2B8 \uCE90\uB9AC\uC5B4 smart bag \uC5EC\uD589\uAC00\uBC29"],
    [6, "\uC608\uBE44 \uBC30\uD130\uB9AC \xB7 \uBCF4\uC870\uBC30\uD130\uB9AC (Power bank)", "Batteries, spare/loose", [0, 0, 1, 0], "\uAE30\uB0B4\uB9CC. \uB9AC\uD2AC\uC774\uC628 100Wh\xB7\uB9AC\uD2AC\uAE08\uC18D 2g \uC774\uD558, 1\uC778 20\uAC1C(\uC6B4\uC601\uC790 \uC2B9\uC778 \uC2DC \uCD08\uACFC \uAC00\uB2A5), \uAC1C\uBCC4 \uB2E8\uB77D \uBC29\uC9C0", "S13-1~2", "Batteries, spare/loose, including lithium batteries, non-spillable batteries, nickel-metal hydride batteries and dry batteries for portable electronic devices must be carried in carry-on baggage only. Articles which have the primary purpose as a power source, e.g., power banks are considered as spare batteries. These batteries must be individually protected to prevent short circuits. Lithium metal batteries: the lithium metal content must not exceed 2 g. Lithium-ion batteries: the Watt-hour rating must not exceed 100 Wh. Each person is limited to a maximum of 20 spare batteries. *The operator may approve the carriage of more than 20 batteries. Non-spillable batteries: must be 12 V or less and 100 Wh or less. Each person is limited to a maximum of 2 spare batteries", "\uD734\uB300\uC6A9 \uC804\uC790\uAE30\uAE30\uC6A9 \uC608\uBE44 \uBC30\uD130\uB9AC(\uB9AC\uD2AC\xB7\uBE44\uBD84\uC0B0\uD615\xB7\uB2C8\uCF08\uC218\uC18C\xB7\uAC74\uC804\uC9C0)\uB294 \uAE30\uB0B4 \uD734\uB300\uB9CC. \uBCF4\uC870\uBC30\uD130\uB9AC\uCC98\uB7FC \uC804\uC6D0 \uACF5\uAE09\uC774 \uC8FC \uBAA9\uC801\uC778 \uBB3C\uD488\uC740 \uC608\uBE44 \uBC30\uD130\uB9AC\uB85C \uBD04. \uB2E8\uB77D \uBC29\uC9C0 \uAC1C\uBCC4 \uBCF4\uD638. \uB9AC\uD2AC\uAE08\uC18D 2g\xB7\uB9AC\uD2AC\uC774\uC628 100Wh \uC774\uD558, 1\uC778 20\uAC1C(\uC6B4\uC601\uC790 \uC2B9\uC778 \uC2DC \uCD08\uACFC \uAC00\uB2A5). \uBE44\uBD84\uC0B0\uD615\uC740 12V\xB7100Wh \uC774\uD558, 1\uC778 2\uAC1C.", "\uBCF4\uC870\uBC30\uD130\uB9AC \uD30C\uC6CC\uBC45\uD06C power bank \uC608\uBE44 \uBC30\uD130\uB9AC spare battery \uCDA9\uC804\uAE30 \uAC74\uC804\uC9C0"],
    [7, "\uCEA0\uD551 \uC2A4\uD1A0\uBE0C \xB7 \uC5F0\uB8CC \uC6A9\uAE30 (\uBE48 \uAC83)", "Camping stoves and fuel containers", [1, 1, 0, 0], "\uC778\uD654\uC131 \uC561\uCCB4 \uC5F0\uB8CC\uB97C \uB2F4\uC558\uB358 \uAC83, \uC5F0\uB8CC \uD0F1\uD06C\xB7\uC6A9\uAE30\uB97C \uBE44\uC6B4 \uC0C1\uD0DC \xB7 \uC704\uD0C1\uB9CC", "S13-2", "Camping stoves and fuel containers that have contained a flammable liquid fuel, with empty fuel tank and/or fuel container.", "\uC778\uD654\uC131 \uC561\uCCB4 \uC5F0\uB8CC\uB97C \uC37C\uB358 \uCEA0\uD551 \uC2A4\uD1A0\uBE0C\xB7\uC5F0\uB8CC \uC6A9\uAE30\uB294 \uBE44\uC6B4 \uC0C1\uD0DC\uB85C \uC704\uD0C1\uB9CC \uAC00\uB2A5(\uC6B4\uC601\uC790 \uC2B9\uC778).", "\uBC84\uB108 \uCEA0\uD551 \uAC00\uC2A4 stove"],
    [8, "\uD654\uD559\uC791\uC6A9\uC81C \uAC10\uC2DC\uC7A5\uBE44 (OPCW)", "Chemical Agent Monitoring Equipment", [1, 1, 1, 0], "OPCW \uC9C1\uC6D0 \uACF5\uBB34 \uC5EC\uD589 \uC2DC", "S13-2", "Chemical Agent Monitoring Equipment, when carried by staff members of the Organization for the Prohibition of Chemical Weapons on official travel.", "\uD654\uD559\uBB34\uAE30\uAE08\uC9C0\uAE30\uAD6C(OPCW) \uC9C1\uC6D0\uC774 \uACF5\uBB34\uB85C \uD734\uB300\uD558\uB294 \uACBD\uC6B0.", "OPCW"],
    [9, "\uD638\uC2E0\uC6A9 \uC2A4\uD504\uB808\uC774 \xB7 \uCD5C\uB8E8 \uC7A5\uCE58", "Disabling devices (mace, pepper spray)", "F", "\uBAB8\xB7\uC704\uD0C1\xB7\uAE30\uB0B4 \uBAA8\uB450 \uAE08\uC9C0", "S13-2", "Disabling devices such as mace, pepper spray, etc. containing an irritant or incapacitating substance are forbidden on the person, in checked and carry-on baggage.", "\uCD5C\uB8E8\xB7\uC790\uADF9 \uBB3C\uC9C8\uC774 \uB4E0 \uD638\uC2E0\uC6A9 \uC2A4\uD504\uB808\uC774 \uB4F1\uC740 \uBAB8\uC5D0 \uC9C0\uB2C8\uAC70\uB098 \uC704\uD0C1\xB7\uAE30\uB0B4 \uBAA8\uB450 \uAE08\uC9C0.", "\uD6C4\uCD94 \uC2A4\uD504\uB808\uC774 \uAC00\uC2A4\uCD1D \uD638\uC2E0"],
    [10, "\uB4DC\uB77C\uC774\uC544\uC774\uC2A4 (2.5kg \uC774\uD558)", "Dry ice", [1, 1, 1, 0], "1\uC778 2.5kg \uC774\uD558, \uBE44\uC704\uD5D8 Perishable \uD3EC\uC7A5\uC6A9, CO\u2082 \uBC30\uCD9C \uAC00\uB2A5 \uD3EC\uC7A5, \uC704\uD0C1 \uC2DC \uD45C\uC2DC", "S13-2", 'Dry ice (carbon dioxide, solid), in quantities not exceeding 2.5 kg per person when used to pack perishables not subject to these Regulations in checked or carry-on baggage, provided the baggage (package) permits the release of carbon dioxide gas. Checked baggage must be marked "dry ice" or "carbon dioxide, solid" and with the net weight of dry ice or an indication that there is 2.5 kg or less dry ice.', '\uBD80\uD328\uD558\uAE30 \uC26C\uC6B4 \uBB3C\uD488 \uD3EC\uC7A5\uC6A9 \uB4DC\uB77C\uC774\uC544\uC774\uC2A4 1\uC778 2.5kg \uC774\uD558. \uAC00\uC2A4\uAC00 \uBE60\uC9C8 \uC218 \uC788\uB294 \uD3EC\uC7A5. \uC704\uD0C1 \uC2DC "dry ice" \uD45C\uC2DC\uC640 \uBB34\uAC8C(\uB610\uB294 2.5kg \uC774\uD558) \uD45C\uC2DC.', "\uB4DC\uB77C\uC774 \uC544\uC774\uC2A4 \uC544\uC774\uC2A4\uBC15\uC2A4"],
    [11, "\uC804\uC790\uB2F4\uBC30", "e-cigarettes", [0, 0, 1, 0], "\uAE30\uB0B4\uB9CC, \uC791\uB3D9 \uBC29\uC9C0 \uAC1C\uBCC4 \uBCF4\uD638", "S13-2", "e-cigarettes (including e-cigars, e-pipes, other personal vaporizers) containing batteries must be individually protected to prevent accidental activation.", "\uC804\uC790\uB2F4\uBC30(\uC804\uC790\uC2DC\uAC00\xB7\uC804\uC790\uD30C\uC774\uD504\xB7\uBCA0\uC774\uD37C \uD3EC\uD568)\uB294 \uAE30\uB0B4 \uD734\uB300\uB9CC, \uC2E4\uC218\uB85C \uCF1C\uC9C0\uC9C0 \uC54A\uAC8C \uAC1C\uBCC4 \uBCF4\uD638.", "\uBCA0\uC774\uD504 vape \uC544\uC774\uCF54\uC2A4 \uC561\uC0C1"],
    [12, "\uC804\uAE30\uCDA9\uACA9\uAE30 (\uD14C\uC774\uC800 \uB4F1)", "Electro shock weapons (Tasers)", "F", "\uBAB8\xB7\uC704\uD0C1\xB7\uAE30\uB0B4 \uBAA8\uB450 \uAE08\uC9C0", "S13-2~3", "Electro shock weapons (e.g., Tasers) containing dangerous goods such as explosives, compressed gases, lithium batteries, etc. are forbidden in carry-on baggage or checked baggage or on the person.", "\uD3ED\uBC1C\uBB3C\xB7\uC555\uCD95\uAC00\uC2A4\xB7\uB9AC\uD2AC\uBC30\uD130\uB9AC \uB4F1\uC744 \uD3EC\uD568\uD55C \uC804\uAE30\uCDA9\uACA9\uAE30\uB294 \uBAA8\uB450 \uAE08\uC9C0.", "\uD14C\uC774\uC800 \uC2A4\uD134\uAC74 taser"],
    [13, "\uC5F0\uB8CC\uC804\uC9C0 (\uAE30\uAE30 \uC7A5\uCC29)", "Fuel cells containing fuel", [0, 0, 1, 0], "\uCE74\uBA54\uB77C\xB7\uD734\uB300\uD3F0\xB7\uB178\uD2B8\uBD81 \uB4F1 \uC804\uC6D0\uC6A9 \xB7 \uAE30\uB0B4\uB9CC", "S13-3", "Fuel cells containing fuel, powering portable electronic devices (e.g., cameras, cellular phones, laptop computers and camcorders).", "\uD734\uB300\uC6A9 \uC804\uC790\uAE30\uAE30 \uC804\uC6D0\uC6A9 \uC5F0\uB8CC\uC804\uC9C0(\uC5F0\uB8CC \uD3EC\uD568)\uB294 \uAE30\uB0B4 \uD734\uB300\uB9CC.", "fuel cell"],
    [14, "\uC5F0\uB8CC\uC804\uC9C0 \uCE74\uD2B8\uB9AC\uC9C0 (\uC608\uBE44)", "Fuel cell cartridges, spare", [0, 1, 1, 0], "\uD734\uB300\uC6A9 \uC804\uC790\uAE30\uAE30\uC6A9", "S13-3", "Fuel cell cartridges, spare for portable electronic devices.", "\uD734\uB300\uC6A9 \uC804\uC790\uAE30\uAE30\uC6A9 \uC608\uBE44 \uC5F0\uB8CC\uC804\uC9C0 \uCE74\uD2B8\uB9AC\uC9C0.", "fuel cell"],
    [15, "\uC18C\uD615 \uAC00\uC2A4 \uCE74\uD2B8\uB9AC\uC9C0 (\uAD6C\uBA85\uC870\uB07C \uB4F1)", "Gas cartridges, small, non-flammable", [1, 1, 1, 0], "CO\u2082 \uB4F1 Div 2.2, \uAD6C\uBA85\uC870\uB07C\uC6A9 2\uAC1C + \uC608\uBE44 2\uAC1C, 1\uC778 \uAE30\uAE30 2\uAC1C / \uAE30\uD0C0 \uAE30\uAE30 50mL \uC774\uD558 4\uAC1C", "S13-3", "Gas cartridges, small, non-flammable containing carbon dioxide or other suitable gas in Division 2.2. Up to two (2) small cartridges fitted into a self-inflating personal safety device, intended to be worn by a person, such as a life jacket or vest. Not more than two (2) devices per passenger and up to two (2) spare small cartridges per device, not more than four (4) cartridges up to 50 mL water capacity for other devices.", "\uC790\uB3D9 \uD33D\uCC3D \uAD6C\uBA85\uC870\uB07C \uB4F1\uC5D0 \uB07C\uC6B4 \uC18C\uD615 \uCE74\uD2B8\uB9AC\uC9C0 2\uAC1C\uAE4C\uC9C0, 1\uC778 \uAE30\uAE30 2\uAC1C, \uAE30\uAE30\uB2F9 \uC608\uBE44 2\uAC1C. \uB2E4\uB978 \uAE30\uAE30\uC6A9\uC740 50mL \uC774\uD558 4\uAC1C\uAE4C\uC9C0.", "\uAD6C\uBA85\uC870\uB07C CO2 \uCE74\uD2B8\uB9AC\uC9C0 life jacket"],
    [16, "\uC758\uC218\xB7\uC758\uC871\uC6A9 \uAC00\uC2A4 \uC2E4\uB9B0\uB354", "Gas cylinders for mechanical limbs", [0, 1, 1, 0], "\uBE44\uC778\uD654\uC131\xB7\uBE44\uB3C5\uC131, \uC5EC\uC815\uC5D0 \uD544\uC694\uD55C \uC608\uBE44 \uD3EC\uD568", "S13-3", "Gas cylinders, non-flammable, non-toxic worn for the operation of mechanical limbs. Also, spare cylinders of a similar size if required to ensure an adequate supply for the duration of the journey.", "\uC758\uC218\xB7\uC758\uC871 \uC791\uB3D9\uC6A9 \uBE44\uC778\uD654\uC131\xB7\uBE44\uB3C5\uC131 \uAC00\uC2A4 \uC2E4\uB9B0\uB354. \uC5EC\uC815\uC5D0 \uD544\uC694\uD558\uBA74 \uAC19\uC740 \uD06C\uAE30 \uC608\uBE44 \uD3EC\uD568.", "\uC758\uC871 \uC758\uC218"],
    [17, "\uAC00\uC2A4\uC2DD \uD5E4\uC5B4 \uC2A4\uD0C0\uC77C\uB9C1 \uAE30\uAE30", "Hair styling equipment (hydrocarbon gas)", [0, 1, 1, 0], "1\uC778 1\uAC1C, \uBC1C\uC5F4\uBD80 \uC548\uC804 \uB36E\uAC1C, \uAE30\uB0B4 \uC0AC\uC6A9 \uAE08\uC9C0, \uC608\uBE44 \uAC00\uC2A4 \uCE74\uD2B8\uB9AC\uC9C0 \uAE08\uC9C0", "S13-3", "Hair Styling Equipment, containing a hydrocarbon gas cartridge, up to one (1) per passenger or crew-member, provided that the safety cover is securely fitted over the heating element. This hair styling equipment must not be used on board the aircraft. Spare gas cartridges for such hair styling equipment are not permitted in checked or carry-on baggage.", "\uAC00\uC2A4 \uCE74\uD2B8\uB9AC\uC9C0\uC2DD \uACE0\uB370\uAE30 1\uC778 1\uAC1C, \uBC1C\uC5F4\uBD80\uC5D0 \uC548\uC804 \uB36E\uAC1C. \uAE30\uB0B4 \uC0AC\uC6A9 \uAE08\uC9C0, \uC608\uBE44 \uAC00\uC2A4 \uCE74\uD2B8\uB9AC\uC9C0\uB294 \uAE08\uC9C0.", "\uACE0\uB370\uAE30 \uD5E4\uC5B4 \uC544\uC774\uB860 \uAC00\uC2A4"],
    [18, "\uC561\uCCB4\uC9C8\uC18C \uB2E8\uC5F4 \uC6A9\uAE30 (Dry shipper)", "Insulated packaging with refrigerated liquid nitrogen", [0, 1, 1, 0], "\uB2E4\uACF5\uC131 \uBB3C\uC9C8\uC5D0 \uC644\uC804\uD788 \uD761\uC218\uB41C \uC0C1\uD0DC", "S13-3", "Insulated packaging containing refrigerated liquid nitrogen (dry shipper), fully absorbed in a porous material containing only non-dangerous goods.", "\uC561\uCCB4\uC9C8\uC18C\uAC00 \uB2E4\uACF5\uC131 \uBB3C\uC9C8\uC5D0 \uC644\uC804\uD788 \uD761\uC218\uB41C \uB2E8\uC5F4 \uC6A9\uAE30(dry shipper).", "\uC561\uCCB4\uC9C8\uC18C dry shipper"],
    [19, "\uB0B4\uC5F0\uAE30\uAD00 \xB7 \uC5F0\uB8CC\uC804\uC9C0 \uC5D4\uC9C4", "Internal combustion or fuel cell engines", [0, 1, 0, 0], "Special Provision A70 \uCDA9\uC871 \xB7 \uC704\uD0C1\uB9CC", "S13-3", "Internal combustion or fuel cell engines, must meet A70.", "\uB0B4\uC5F0\uAE30\uAD00\xB7\uC5F0\uB8CC\uC804\uC9C0 \uC5D4\uC9C4\uC740 A70 \uC870\uAC74 \uCDA9\uC871 \uC2DC \uC704\uD0C1\uB9CC.", "\uC5D4\uC9C4 engine"],
    [20, "\uC5D0\uB108\uC9C0 \uD6A8\uC728 \uB7A8\uD504", "Lamps, energy efficient", [0, 1, 1, 0], "\uAC1C\uC778\xB7\uAC00\uC815\uC6A9 \uC18C\uB9E4 \uD3EC\uC7A5", "S13-3", "Lamps, energy efficient when in retail packaging intended for personal or home use.", "\uAC1C\uC778\xB7\uAC00\uC815\uC6A9 \uC18C\uB9E4 \uD3EC\uC7A5\uB41C \uC5D0\uB108\uC9C0 \uD6A8\uC728 \uB7A8\uD504.", "\uC804\uAD6C \uB7A8\uD504"],
    [21, "\uB9AC\uD2AC\uC804\uC9C0 \uB0B4\uC7A5 \uD734\uB300\uC6A9 \uC804\uC790\uAE30\uAE30 (PED)", "Portable electronic devices (PED) with lithium batteries", [0, 1, 1, 0], "\uB9AC\uD2AC\uAE08\uC18D 2g \uC774\uD558, \uB9AC\uD2AC\uC774\uC628 100Wh \uC774\uD558, \uC704\uD0C1 \uC2DC \uC804\uC6D0 OFF, 1\uC778 15\uB300 \uC774\uD558 (\uC6B4\uC601\uC790 \uC2B9\uC778 \uC2DC \uCD08\uACFC \uAC00\uB2A5)", "S13-3~4", "Lithium Batteries: Portable electronic devices (PED) containing lithium metal or lithium-ion cells or batteries, including medical devices such as portable oxygen concentrators (POC) and consumer electronics such as cameras, mobile phones, laptops and tablets. For lithium metal batteries the lithium metal content must not exceed 2 g and for lithium-ion batteries the Watt-hour rating must not exceed 100 Wh. Devices in checked baggage must be completely switched off and must be protected from damage. Each person is limited to a maximum of 15 PED. *The operator may approve the carriage of more than 15 PED", "\uB9AC\uD2AC\uAE08\uC18D \uB610\uB294 \uB9AC\uD2AC\uC774\uC628 \uC140\xB7\uBC30\uD130\uB9AC\uB97C \uD3EC\uD568\uD55C \uD734\uB300\uC6A9 \uC804\uC790\uAE30\uAE30(PED)\uB85C, \uD734\uB300\uC6A9 \uC0B0\uC18C\uB18D\uCD95\uAE30(POC) \uB4F1 \uC758\uB8CC\uAE30\uAE30\uC640 \uCE74\uBA54\uB77C, \uD734\uB300\uD3F0, \uB178\uD2B8\uBD81, \uD0DC\uBE14\uB9BF \uB4F1 \uC18C\uBE44\uC790 \uC804\uC790\uAE30\uAE30\uB97C \uD3EC\uD568. \uB9AC\uD2AC\uAE08\uC18D 2g \uC774\uD558, \uB9AC\uD2AC\uC774\uC628 100Wh \uC774\uD558. \uC704\uD0C1 \uC218\uD558\uBB3C\uC758 \uAE30\uAE30\uB294 \uC644\uC804\uD788 \uB044\uACE0 \uC190\uC0C1\uC744 \uBC29\uC9C0\uD574\uC57C \uD568. 1\uC778 \uCD5C\uB300 15\uB300\uC774\uBA70, \uC6B4\uC601\uC790 \uC2B9\uC778\uC744 \uBC1B\uC73C\uBA74 15\uB300\uB97C \uCD08\uACFC\uD574 \uC6B4\uC1A1 \uAC00\uB2A5.", "\uB178\uD2B8\uBD81 \uD734\uB300\uD3F0 \uD0DC\uBE14\uB9BF \uCE74\uBA54\uB77C POC \uC0B0\uC18C\uB18D\uCD95\uAE30 laptop phone \uC804\uC790\uAE30\uAE30"],
    [22, "\uB9AC\uD2AC \uC608\uBE44 \uBC30\uD130\uB9AC (\uBCF4\uC870\uBC30\uD130\uB9AC \uD3EC\uD568)", "Lithium batteries, spare/loose", "-", "\u2192 No.6 \uC608\uBE44 \uBC30\uD130\uB9AC \uD56D\uBAA9\uC744 \uB530\uB984", "S13-4", "Lithium batteries, spare/loose, including power banks, see Batteries, spare/loose.", '\uBCF4\uC870\uBC30\uD130\uB9AC\uB97C \uD3EC\uD568\uD55C \uB9AC\uD2AC \uC608\uBE44 \uBC30\uD130\uB9AC\uB294 No.6 "Batteries, spare/loose" \uAE30\uC900\uC744 \uB530\uB984.', "\uBCF4\uC870\uBC30\uD130\uB9AC \uD30C\uC6CC\uBC45\uD06C power bank"],
    [23, "\uB9AC\uD2AC\uC804\uC9C0 \uC804\uC790\uAE30\uAE30 (100~160Wh)", "Lithium battery-powered electronic devices (100\u2013160 Wh)", [1, 1, 1, 0], "\uB9AC\uD2AC\uC774\uC628 100Wh \uCD08\uACFC 160Wh \uC774\uD558 / \uC758\uB8CC\uAE30\uAE30\uB294 \uB9AC\uD2AC\uAE08\uC18D 2g \uCD08\uACFC 8g \uC774\uD558, \uC704\uD0C1 \uC2DC \uC804\uC6D0 OFF", "S13-4", "Lithium battery-powered electronic devices. Lithium-ion batteries for portable (including medical) electronic devices, a Wh rating exceeding 100 Wh but not exceeding 160 Wh. For portable medical electronic devices only, lithium metal batteries with a lithium metal content exceeding 2 g but not exceeding 8 g. Devices in checked baggage must be completely switched off and must be protected from damage.", "\uD734\uB300\uC6A9(\uC758\uB8CC \uD3EC\uD568) \uC804\uC790\uAE30\uAE30\uC758 \uB9AC\uD2AC\uC774\uC628 100Wh \uCD08\uACFC~160Wh \uC774\uD558. \uD734\uB300\uC6A9 \uC758\uB8CC\uAE30\uAE30(PMED)\uB9CC \uB9AC\uD2AC\uAE08\uC18D 2g \uCD08\uACFC~8g \uC774\uD558. \uC704\uD0C1 \uC2DC \uC644\uC804\uD788 \uB044\uACE0 \uC190\uC0C1 \uBC29\uC9C0. \uC6B4\uC601\uC790 \uC2B9\uC778 \uD544\uC694.", "\uB300\uC6A9\uB7C9 \uB178\uD2B8\uBD81 \uB4DC\uB860 \uCE74\uBA54\uB77C \uBC30\uD130\uB9AC \uC758\uB8CC\uAE30\uAE30"],
    [24, "\uB9AC\uD2AC \uC608\uBE44 \uBC30\uD130\uB9AC (100~160Wh)", "Lithium batteries, spare/loose (100\u2013160 Wh)", [1, 0, 1, 0], "\uAE30\uB0B4\uB9CC 1\uC778 2\uAC1C, \uB9AC\uD2AC\uC774\uC628 100~160Wh / PMED \uB9AC\uD2AC\uAE08\uC18D 2~8g, \uAC1C\uBCC4 \uB2E8\uB77D \uBC29\uC9C0", "S13-4", "Lithium batteries, spare/loose with a Watt-hour rating exceeding 100 Wh but not exceeding 160 Wh for consumer electronic devices and PMED or with a lithium metal content exceeding 2 g but not exceeding 8 g for PMED only. Maximum of 2 spare batteries in carry-on baggage only. These batteries must be individually protected to prevent short circuits.", "\uC18C\uBE44\uC790 \uC804\uC790\uAE30\uAE30\xB7PMED\uC6A9 100Wh \uCD08\uACFC~160Wh \uC774\uD558 \uC608\uBE44 \uBC30\uD130\uB9AC(\uB610\uB294 PMED\uC6A9 \uB9AC\uD2AC\uAE08\uC18D 2~8g). \uAE30\uB0B4 \uD734\uB300\uB9CC \uCD5C\uB300 2\uAC1C, \uC6B4\uC601\uC790 \uC2B9\uC778, \uAC1C\uBCC4 \uB2E8\uB77D \uBC29\uC9C0.", "\uBCF4\uC870\uBC30\uD130\uB9AC \uD30C\uC6CC\uBC45\uD06C \uB300\uC6A9\uB7C9 \uB4DC\uB860 \uBC30\uD130\uB9AC power bank"],
    [25, "\uC548\uC804\uC131\uB0E5 \xB7 \uC18C\uD615 \uB77C\uC774\uD130", "Matches, safety / small cigarette lighter", "P", "\uBAB8\uC5D0 \uC9C0\uB2CC \uC0C1\uD0DC\uB85C 1\uAC1C\uB9CC (\uC704\uD0C1\xB7\uAE30\uB0B4 \uC218\uD558\uBB3C \uBD88\uAC00), \uB77C\uC774\uD130 \uC5F0\uB8CC\xB7\uB9AC\uD544 \uAE08\uC9C0", "S13-4~5", `Matches, safety (one small packet) or a small cigarette lighter that does not contain unabsorbed liquid fuel, other than liquefied gas, intended for use by an individual when carried on the person. Lighter fuel and lighter refills are not permitted on one's person or in checked or carry-on baggage. * Note: "Strike anywhere" matches, "Blue flame" or "Cigar" lighters, or lighters powered by a lithium battery without a safety cap or means of protection against unintentional activation are forbidden.`, "\uC548\uC804\uC131\uB0E5 1\uAC11 \uB610\uB294 \uC18C\uD615 \uB77C\uC774\uD130 1\uAC1C\uB97C \uBAB8\uC5D0 \uC9C0\uB2CC \uACBD\uC6B0\uB9CC. \uB77C\uC774\uD130 \uC5F0\uB8CC\xB7\uB9AC\uD544\uC740 \uAE08\uC9C0. \uC5B4\uB514\uC11C\uB098 \uCF1C\uC9C0\uB294 \uC131\uB0E5, \uD130\uBCF4(Blue flame)\xB7\uC2DC\uAC00 \uB77C\uC774\uD130, \uC548\uC804\uCEA1 \uC5C6\uB294 \uB9AC\uD2AC \uB77C\uC774\uD130\uB294 \uAE08\uC9C0.", "\uB77C\uC774\uD130 \uC131\uB0E5 lighter \uD130\uBCF4\uB77C\uC774\uD130"],
    [26, "\uBC30\uD130\uB9AC \uAD6C\uB3D9 \uD720\uCCB4\uC5B4 (\uBE44\uBD84\uC0B0\uD615 \uC2B5\uC2DD\xB7Ni-MH\xB7\uAC74\uC804\uC9C0)", "Mobility aids: non-spillable wet, NiMH or dry batteries", [1, 1, 0, 1], "\uBE44\uBD84\uC0B0\uD615 \uBC30\uD130\uB9AC(\uC2B5\uC2DD\xB7Ni-MH\xB7\uAC74\uC804\uC9C0) \uD720\uCCB4\uC5B4\xB7\uC2A4\uCFE0\uD130 \uB4F1, \uC704\uD0C1 \uAC00\uB2A5, \uAE30\uC7A5 \uACE0\uC9C0", "S13-5", "Mobility Aids: Battery-powered wheelchairs or other similar mobility devices with non-spillable wet batteries, nickel-metal hydride batteries or dry batteries.", "\uBE44\uBD84\uC0B0\uD615 \uC2B5\uC2DD\xB7\uB2C8\uCF08\uC218\uC18C\xB7\uAC74\uC804\uC9C0 \uBC30\uD130\uB9AC \uD720\uCCB4\uC5B4 \uB4F1 \uC774\uB3D9 \uBCF4\uC870\uAE30\uAD6C. \uC704\uD0C1, \uC6B4\uC601\uC790 \uC2B9\uC778, \uAE30\uC7A5 \uACE0\uC9C0.", "\uD720\uCCB4\uC5B4 \uC804\uB3D9 \uC2A4\uCFE0\uD130 wheelchair"],
    [27, "\uBC30\uD130\uB9AC \uAD6C\uB3D9 \uD720\uCCB4\uC5B4 (\uBD84\uC0B0\uD615 \uB610\uB294 \uB9AC\uD2AC\uC804\uC9C0)", "Mobility aids: spillable or lithium batteries", [1, 1, 0, 1], "\uBD84\uC0B0\uD615 \uBC30\uD130\uB9AC \uB610\uB294 \uB9AC\uD2AC\uC804\uC9C0 \uD720\uCCB4\uC5B4 \uB4F1, \uC704\uD0C1 \uAC00\uB2A5, \uAE30\uC7A5 \uACE0\uC9C0", "S13-5", "Mobility Aids: Battery-powered wheelchairs or other similar mobility devices with spillable batteries or with lithium batteries", "\uBD84\uC0B0\uD615 \uBC30\uD130\uB9AC \uB610\uB294 \uB9AC\uD2AC\uC804\uC9C0 \uD720\uCCB4\uC5B4 \uB4F1 \uC774\uB3D9 \uBCF4\uC870\uAE30\uAD6C. \uC704\uD0C1, \uC6B4\uC601\uC790 \uC2B9\uC778, \uAE30\uC7A5 \uACE0\uC9C0.", "\uD720\uCCB4\uC5B4 \uC804\uB3D9 \uC2A4\uCFE0\uD130 wheelchair"],
    [28, "\uBC30\uD130\uB9AC \uAD6C\uB3D9 \uD720\uCCB4\uC5B4 (\uB9AC\uD2AC\uC774\uC628, \uBC30\uD130\uB9AC \uBCF4\uD638 \uC548 \uB428)", "Mobility aids: lithium-ion, battery not protected", [1, 0, 1, 1], "\uC124\uACC4\uC0C1 \uBC30\uD130\uB9AC\uAC00 \uBCF4\uD638\uB418\uC9C0 \uC54A\uB294 \uACBD\uC6B0 \u2192 \uBC30\uD130\uB9AC\uB97C \uBD84\uB9AC\uD574 \uAE30\uB0B4 \uD734\uB300, \uAE30\uC7A5 \uACE0\uC9C0", "S13-5", "Mobility Aids: Battery-powered wheelchairs or other similar mobility devices with lithium-ion batteries where the design of the mobility aid does not provide adequate protection for the battery(ies)", "\uB9AC\uD2AC\uC774\uC628 \uBC30\uD130\uB9AC \uD720\uCCB4\uC5B4 \uC911 \uC124\uACC4\uC0C1 \uBC30\uD130\uB9AC \uBCF4\uD638\uAC00 \uCDA9\uBD84\uD558\uC9C0 \uC54A\uC740 \uACBD\uC6B0. \uBC30\uD130\uB9AC\uB294 \uAE30\uB0B4\uB85C(\uC6B4\uC601\uC790 \uC2B9\uC778, \uAE30\uC7A5 \uACE0\uC9C0).", "\uD720\uCCB4\uC5B4 \uB9AC\uD2AC \uBD84\uB9AC wheelchair"],
    [29, "\uC758\uC57D\uD488 \xB7 \uD654\uC7A5\uD488 \xB7 \uBE44\uC778\uD654\uC131 \uC5D0\uC5B4\uB85C\uC878", "Non-radioactive medicinal or toiletry articles, Div 2.2 aerosols", [0, 1, 1, 0], "1\uC778 \uCD1D 2kg\xB72L \uC774\uD558, \uAC1C\uB2F9 0.5kg\xB70.5L \uC774\uD558, \uBD84\uC0AC \uBC38\uBE0C \uCEA1 \uBCF4\uD638", "S13-5", "Non-radioactive medicinal or toiletry articles (including aerosols) such as hair sprays, perfumes, colognes and medicines containing alcohol; and Non-flammable, non-toxic (Division 2.2) aerosols, with no subsidiary hazard, for sporting or home use. The total net quantity of non-radioactive medicinal or toiletry articles and non-flammable, non-toxic aerosols in Division 2.2 must not exceed 2 kg or 2 L and the net quantity of each single article must not exceed 0.5 kg or 0.5 L. Release valves on aerosols must be protected by a cap or other suitable means to prevent inadvertent release of the contents.", "\uD5E4\uC5B4\uC2A4\uD504\uB808\uC774, \uD5A5\uC218, \uC54C\uCF54\uC62C \uD568\uC720 \uC758\uC57D\uD488 \uB4F1\uACFC \uC2A4\uD3EC\uCE20\xB7\uAC00\uC815\uC6A9 \uBE44\uC778\uD654\uC131 \uC5D0\uC5B4\uB85C\uC878. 1\uC778 \uCD1D 2kg(2L), \uAC1C\uB2F9 0.5kg(0.5L) \uC774\uD558. \uBD84\uC0AC \uBC38\uBE0C\uB294 \uCEA1\uC73C\uB85C \uBCF4\uD638.", "\uD5A5\uC218 \uD5E4\uC5B4\uC2A4\uD504\uB808\uC774 \uD654\uC7A5\uD488 \uC2A4\uD504\uB808\uC774 \uC57D perfume aerosol"],
    [30, "\uC758\uB8CC\uC6A9 \uC0B0\uC18C \xB7 \uACF5\uAE30 \uC2E4\uB9B0\uB354", "Oxygen or air, gaseous, cylinders (medical)", [1, 1, 1, 1], "\uC2E4\uB9B0\uB354 \uCD1D\uC911\uB7C9 5kg \uC774\uD558, \uC561\uCCB4\uC0B0\uC18C \uAE08\uC9C0", "S13-5", "Oxygen or air, gaseous, cylinders required for medical use. The cylinder must not exceed 5 kg gross weight. * Note: Liquid oxygen systems are forbidden for transport.", "\uC758\uB8CC\uC6A9 \uC0B0\uC18C\xB7\uACF5\uAE30 \uC2E4\uB9B0\uB354, \uCD1D\uC911\uB7C9 5kg \uC774\uD558. \uC561\uCCB4\uC0B0\uC18C \uC2DC\uC2A4\uD15C\uC740 \uAE08\uC9C0.", "\uC0B0\uC18C\uD1B5 \uC0B0\uC18C oxygen"],
    [31, "Permeation devices", "Permeation devices", [0, 1, 0, 0], "Special Provision A41 \uCDA9\uC871 \xB7 \uC704\uD0C1\uB9CC", "S13-6", "Permeation devices, must meet A41.", "\uAC80\uAD50\uC815\uC6A9 \uD22C\uACFC \uC7A5\uCE58 \uB4F1, A41 \uC870\uAC74 \uCDA9\uC871 \uC2DC \uC704\uD0C1\uB9CC.", ""],
    [32, "\uBC29\uC0AC\uC131 \uB3D9\uC704\uC6D0\uC18C \uC2EC\uC7A5\uBC15\uB3D9\uAE30 \uB4F1", "Radio isotopic cardiac pacemakers", "P", "\uBAB8\uC5D0 \uC774\uC2DD\xB7\uBD80\uCC29\uB41C \uACBD\uC6B0\uB9CC (\uB9AC\uD2AC \uD3EC\uD568)", "S13-6", "Radio isotopic cardiac pacemakers or other devices, including those powered by lithium batteries, implanted into a person or fitted externally.", "\uBAB8\uC5D0 \uC774\uC2DD\uB418\uAC70\uB098 \uC678\uBD80\uC5D0 \uBD80\uCC29\uB41C \uBC29\uC0AC\uC131 \uB3D9\uC704\uC6D0\uC18C \uC2EC\uC7A5\uBC15\uB3D9\uAE30 \uB4F1(\uB9AC\uD2AC \uC804\uC6D0 \uD3EC\uD568).", "\uC2EC\uC7A5\uBC15\uB3D9\uAE30 pacemaker"],
    [33, "\uBCF4\uC548\uD615 \uC11C\uB958\uAC00\uBC29 \xB7 \uD604\uAE08\uD568", "Security-type attach\xE9 cases, cash boxes", "F", "\uB9AC\uD2AC\uBC30\uD130\uB9AC\xB7\uD654\uACF5\uD488 \uD3EC\uD568 \uC2DC \uC644\uC804 \uAE08\uC9C0", "S13-6", "Security-type attach\xE9 cases, cash boxes, cash bags, etc. incorporating dangerous goods, such as lithium batteries and/or pyrotechnic material, except as provided in IATA DGR 2.3.2.6 are totally forbidden.", "\uB9AC\uD2AC\uBC30\uD130\uB9AC\xB7\uD654\uACF5\uD488 \uB4F1 \uC704\uD5D8\uBB3C\uC774 \uB4E4\uC5B4 \uC788\uB294 \uBCF4\uC548\uD615 \uAC00\uBC29\xB7\uD604\uAE08\uD568\uC740 \uC644\uC804 \uAE08\uC9C0(IATA DGR 2.3.2.6 \uC608\uC678 \uC81C\uC678).", "\uBCF4\uC548 \uAC00\uBC29 \uD604\uAE08 \uAC00\uBC29"],
    [34, "\uBE44\uAC10\uC5FC\uC131 \uD45C\uBCF8 (\uC18C\uB7C9 \uC778\uD654\uC131 \uC561\uCCB4)", "Specimens, non-infectious", [0, 1, 1, 0], "Special Provision A180 \uCDA9\uC871", "S13-6", "Specimens, non-infectious packed with small quantities of flammable liquid, must meet A180.", "\uC18C\uB7C9 \uC778\uD654\uC131 \uC561\uCCB4\uB85C \uD3EC\uC7A5\uD55C \uBE44\uAC10\uC5FC\uC131 \uD45C\uBCF8, A180 \uCDA9\uC871.", "\uD45C\uBCF8 \uC0D8\uD50C"],
    [35, "\uC218\uC740 \uCCB4\uC628\uACC4 (\uC758\uB8CC\uC6A9)", "Thermometer, medical or clinical (mercury)", [0, 1, 0, 0], "1\uC778 1\uAC1C, \uBCF4\uD638 \uCF00\uC774\uC2A4 \xB7 \uC704\uD0C1\uB9CC", "S13-6", "Thermometer, medical or clinical, which contains mercury, one (1) per person for personal use, when in its protective case.", "\uC218\uC740 \uC758\uB8CC\uC6A9 \uCCB4\uC628\uACC4 1\uC778 1\uAC1C, \uBCF4\uD638 \uCF00\uC774\uC2A4\uC5D0 \uB123\uC5B4 \uC704\uD0C1\uB9CC.", "\uCCB4\uC628\uACC4 \uC218\uC740"],
    [36, "\uC218\uC740 \uC628\uB3C4\uACC4 \xB7 \uAE30\uC555\uACC4 (\uAE30\uC0C1 \uACF5\uBB34)", "Thermometer or barometer, mercury (weather bureau)", [1, 0, 1, 1], "\uC815\uBD80 \uAE30\uC0C1\uCCAD \uB4F1 \uACF5\uBB34\uC6D0\uC774 \uD734\uB300 \xB7 \uAE30\uB0B4\uB9CC, \uAE30\uC7A5 \uACE0\uC9C0", "S13-6", "Thermometer or barometer, mercury filled carried by a representative of a government weather bureau or similar official agency.", "\uC815\uBD80 \uAE30\uC0C1\uCCAD \uB4F1 \uACF5\uBB34 \uB2F4\uB2F9\uC790\uAC00 \uD734\uB300\uD558\uB294 \uC218\uC740 \uC628\uB3C4\uACC4\xB7\uAE30\uC555\uACC4. \uAE30\uB0B4, \uC6B4\uC601\uC790 \uC2B9\uC778, \uAE30\uC7A5 \uACE0\uC9C0.", "\uAE30\uC555\uACC4 \uC218\uC740 barometer"]
  ];
  const DGSF = [["F", "\uAE08\uC9C0 \uD56D\uBAA9"], ["C", "\uAE30\uB0B4 \uAC00\uB2A5"], ["K", "\uC704\uD0C1 \uAC00\uB2A5"], ["P", "\uAE30\uC7A5 \uACE0\uC9C0"], ["A", "\uC6B4\uC601\uC790 \uC2B9\uC778"]];
  const EQ10 = {
    S: ["VHF\xB7VOR\xB7ILS \uD45C\uC900", "\uD56D\uBC95"],
    A: ["GBAS", "\uD56D\uBC95"],
    B: ["LPV (SBAS)", "\uD56D\uBC95"],
    C: ["LORAN C", "\uD56D\uBC95"],
    D: ["DME", "\uD56D\uBC95"],
    E1: ["FMC WPR ACARS", "\uD1B5\uC2E0"],
    E2: ["D-FIS ACARS", "\uD1B5\uC2E0"],
    E3: ["PDC ACARS", "\uD1B5\uC2E0"],
    F: ["ADF", "\uD56D\uBC95"],
    G: ["GNSS", "\uD56D\uBC95"],
    H: ["HF", "\uD1B5\uC2E0"],
    I: ["INS/IRS", "\uD56D\uBC95"],
    J1: ["CPDLC ATN VDL Mode 2", "\uD1B5\uC2E0"],
    J2: ["CPDLC FANS 1/A HFDL", "\uD1B5\uC2E0"],
    J3: ["CPDLC FANS 1/A VDL Mode A", "\uD1B5\uC2E0"],
    J4: ["CPDLC FANS 1/A VDL Mode 2", "\uD1B5\uC2E0"],
    J5: ["CPDLC FANS 1/A \uC704\uC131(INMARSAT)", "\uD1B5\uC2E0"],
    J6: ["CPDLC FANS 1/A \uC704\uC131(MTSAT)", "\uD1B5\uC2E0"],
    J7: ["CPDLC FANS 1/A \uC704\uC131(Iridium)", "\uD1B5\uC2E0"],
    K: ["MLS", "\uD56D\uBC95"],
    L: ["ILS", "\uD56D\uBC95"],
    M1: ["SATVOICE (INMARSAT)", "\uD1B5\uC2E0"],
    M2: ["SATVOICE (MTSAT)", "\uD1B5\uC2E0"],
    M3: ["SATVOICE (Iridium)", "\uD1B5\uC2E0"],
    O: ["VOR", "\uD56D\uBC95"],
    P1: ["CPDLC RCP 400", "\uD1B5\uC2E0"],
    P2: ["CPDLC RCP 240", "\uD1B5\uC2E0"],
    P3: ["SATVOICE RCP 400", "\uD1B5\uC2E0"],
    R: ["PBN \uC2B9\uC778", "\uC2B9\uC778"],
    T: ["TACAN", "\uD56D\uBC95"],
    U: ["UHF", "\uD1B5\uC2E0"],
    V: ["VHF", "\uD1B5\uC2E0"],
    W: ["RVSM", "\uC2B9\uC778"],
    X: ["NAT HLA/MNPS", "\uC2B9\uC778"],
    Y: ["8.33kHz", "\uD1B5\uC2E0"],
    Z: ["\uD56D\uBAA9 18 \uCC38\uC870", "\uAE30\uD0C0"]
  };
  const EQ10B = { N: "None", A: "Mode A", C: "Mode A\xB7C", E: "Mode S \uD655\uC7A5(ES)", H: "Mode S \uD655\uC7A5 \uAC10\uC2DC", I: "Mode S (ID, \uACE0\uB3C4 \uC5C6\uC74C)", L: "Mode S \uD655\uC7A5", P: "Mode S (\uACE0\uB3C4, ID \uC5C6\uC74C)", S: "Mode S", X: "Mode S (ID\xB7\uACE0\uB3C4 \uC5C6\uC74C)", B1: "ADS-B 1090 Out", B2: "ADS-B 1090 Out/In", U1: "ADS-B UAT Out", U2: "ADS-B UAT Out/In", V1: "ADS-B VDL4 Out", V2: "ADS-B VDL4 Out/In", D1: "ADS-C FANS 1/A", G1: "ADS-C ATN" };
  const PBNC = { A1: "RNAV10 (RNP10)", B1: "RNAV5 \uC804\uCCB4", B2: "RNAV5 GNSS", B3: "RNAV5 DME/DME", B4: "RNAV5 VOR/DME", B5: "RNAV5 INS/IRS", B6: "RNAV5 LORAN C", C1: "RNAV2 \uC804\uCCB4", C2: "RNAV2 GNSS", C3: "RNAV2 DME/DME", C4: "RNAV2 DME/DME/IRU", D1: "RNAV1 \uC804\uCCB4", D2: "RNAV1 GNSS", D3: "RNAV1 DME/DME", D4: "RNAV1 DME/DME/IRU", L1: "RNP4", O1: "RNP1 \uC804\uCCB4", O2: "RNP1 GNSS", O3: "RNP1 DME/DME", O4: "RNP1 DME/DME/IRU", S1: "RNP APCH", S2: "RNP APCH + BARO-VNAV", T1: "RNP AR APCH (RF)", T2: "RNP AR APCH (RF \uC5C6\uC74C)" };
  const CHK = [
    ["ofp", "OFP \xB7 \uB514\uC2A4\uD328\uCE58 \uB9B4\uB9AC\uC988", "#s2"],
    ["fuel", "\uC5F0\uB8CC \xB7 \uC911\uB7C9 (TOW\xB7LDW \uD55C\uACC4)", "#i_fw"],
    ["mel", "MEL / CDL", "#melPart"],
    ["wx", "\uAE30\uC0C1 (\uCD9C\uBC1C\xB7\uB3C4\uCC29\xB7\uAD50\uCCB4\xB7ERA)", "#i_wx"],
    ["notam", "NOTAM \uD575\uC2EC \uCCB4\uD06C", "#s3"],
    ["edto", "EDTO", "#i_edto"],
    ["fir", "FIR \uD1B5\uACFC \xB7 \uC2A4\uD0C0\uB9C1\uD06C", "#i_fir"],
    ["map", "ROUTE MAP", "#s4"],
    ["crew", "CREW REST \uAD50\uB300\uD45C", "#s5"],
    ["ai", "Anti-Ice \xB7 Cold Temp", "tool:ai"],
    ["wd", "Wind (\uD65C\uC8FC\uB85C)", "tool:wd"],
    ["dg", "\uC704\uD5D8\uBB3C (NOTOC)", "tool:dg"],
    ["jb", "Joint Brief", "tool:jb"],
    ["pa", "PA", "tool:pa"]
  ];
  const chkKey22 = () => "fb_bchk_" + fk2();
  async function saveCsvFile(nm, rowsArr, okMsg) {
    const txt = "\uFEFF" + rowsArr.map((r) => r.map(csvCell2).join(",")).join("\r\n") + "\r\n", blob = new Blob([txt], { type: "text/csv;charset=utf-8" });
    if (window.showSaveFilePicker && !(navigator.maxTouchPoints > 1)) {
      try {
        const h = await window.showSaveFilePicker({ suggestedName: nm, types: [{ description: "CSV", accept: { "text/csv": [".csv"] } }] });
        const w = await h.createWritable();
        await w.write(blob);
        await w.close();
        toast2(okMsg + " (" + h.name + ")");
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    try {
      const f = new File([blob], nm, { type: "text/csv" });
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints > 1) {
        await navigator.share({ files: [f], title: nm });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nm;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(a.href);
    }, 3e3);
    toast2(okMsg);
  }
  $("#toolNav").onclick = (e) => {
    e.preventDefault();
    const ov = $("#toolOv");
    if (ov && ov.classList.contains("open")) $("#toolX").click();
    else toolOpen2();
  };
}
