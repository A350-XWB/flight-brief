(function(g) {
  const P = g.OFPParser;
  const MIN = 6e4;
  function buildRoute(ofp, AP) {
    var _a;
    const pts = [];
    const dep = AP && AP[ofp.dep];
    if (dep) pts.push({ id: ofp.dep, name: ofp.dep, lat: dep[0], lon: dep[1], el: 0, fl: "CLB", dist: 0 });
    for (const w of ofp.wpts) pts.push(w);
    let prev = null;
    for (const p of pts) {
      p.lonU = p.lon;
      if (prev != null) {
        while (p.lonU - prev > 180) p.lonU -= 360;
        while (p.lonU - prev < -180) p.lonU += 360;
      }
      prev = p.lonU;
    }
    const ll = pts.map((p) => [p.lat, p.lonU]);
    const dense = ll.length > 1 ? P.densify(ll, 10) : [];
    for (const d of dense) {
      const a = pts[d[2]], b = pts[d[2] + 1] || a;
      d.el = a.el != null && b.el != null ? a.el + (b.el - a.el) * d[3] : null;
      const fa = /^\d+$/.test(a.fl) ? +a.fl : null, fb = /^\d+$/.test(b.fl) ? +b.fl : null;
      d.fl = fa != null && fb != null ? Math.round(fa + (fb - fa) * d[3]) : (_a = fa != null ? fa : fb) != null ? _a : null;
      d.phase = a.fl === "CLB" || b.fl === "CLB" ? "CLB" : a.fl === "DSC" || b.fl === "DSC" ? "DSC" : "CRZ";
      d.seg = d[2];
    }
    const cruise = Math.max(0, ...pts.map((p) => /^\d+$/.test(p.fl) ? +p.fl : 0));
    return { pts, dense, cruise };
  }
  function firWindows(ofp, firOrder) {
    const map = {};
    const eet = (ofp.eet || []).slice().sort((a, b) => a.min - b.min);
    const end = ofp.tripMin || (eet.length ? eet[eet.length - 1].min + 60 : 720);
    const first = (firOrder || [])[0];
    if (first && !eet.find((e) => e.fir === first)) (map[first] = map[first] || []).push([0, eet.length ? eet[0].min : end]);
    eet.forEach((e, i) => {
      const nx = eet.slice(i + 1).find((x) => x.min > e.min);
      (map[e.fir] = map[e.fir] || []).push([e.min, nx ? nx.min : end]);
    });
    return map;
  }
  const MONS = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
  function scheduleIntervals(n) {
    const D = (n.D || "").toUpperCase().replace(/DAILY|H24/g, " ").replace(/[,;.]/g, " ").trim();
    if (!D) return null;
    if (/[^A-Z0-9\s\-]/.test(D) || /SR|SS|EXC|MON|TUE|WED|THU|FRI|SAT|SUN|HJ|HN|AND/.test(D)) return "complex";
    const base = n.from || /* @__PURE__ */ new Date();
    let y = base.getUTCFullYear(), mo = base.getUTCMonth();
    const toks = D.split(/\s+/);
    const out = [];
    let days = [], afterTime = false, sawDay = false;
    for (const t of toks) {
      if (MONS[t] != null) {
        if (afterTime) days = [];
        mo = MONS[t];
        afterTime = false;
        continue;
      }
      let m;
      if (m = /^(\d{4})-(\d{4})$/.exec(t)) {
        const s = +t.slice(0, 2) * 60 + +t.slice(2, 4), e0 = +t.slice(5, 7) * 60 + +t.slice(7, 9), e = e0 > s ? e0 : e0 + 1440;
        const ds = days.length ? days : null;
        if (!ds) {
          out.push({ daily: [s, e] });
        } else for (const [yy, mm, dd] of ds) {
          const st = Date.UTC(yy, mm, dd) + s * MIN;
          out.push([st, st + (e - s) * MIN]);
        }
        afterTime = true;
        continue;
      }
      if (m = /^(\d{2})-(\d{2})$/.exec(t)) {
        if (afterTime) days = [];
        for (let d = +m[1]; d <= +m[2]; d++) days.push([y, mo, d]);
        afterTime = false;
        sawDay = true;
        continue;
      }
      if (m = /^(\d{2})$/.exec(t)) {
        if (afterTime) days = [];
        days.push([y, mo, +m[1]]);
        afterTime = false;
        sawDay = true;
        continue;
      }
      return "complex";
    }
    return out.length ? out : "complex";
  }
  function overlaps(n, w0, w1) {
    const a = n.from ? n.from.getTime() : -Infinity, b = n.to ? n.to.getTime() : Infinity;
    if (b < w0 || a > w1) return "outside";
    const iv = scheduleIntervals(n);
    if (iv === "complex") return "check";
    if (!iv) return "active";
    const day0 = Math.floor(w0 / 864e5) - 1, day1 = Math.floor(w1 / 864e5) + 1;
    for (const x of iv) {
      if (x.daily) {
        for (let d = day0; d <= day1; d++) {
          const st = d * 864e5 + x.daily[0] * MIN, en = d * 864e5 + x.daily[1] * MIN;
          if (st <= w1 && en >= w0 && st <= b && en >= a) return "active";
        }
      } else if (x[0] <= w1 && x[1] >= w0) return "active";
    }
    return "outside";
  }
  const RX = {
    rwyClsd: /\bRWY\s*\d{2}[LRC]?(?:\/\d{2}[LRC]?)?[^.]{0,40}\b(CLSD|CLOSED)\b/,
    adClsd: /\b(AD|AERODROME|AIRPORT)\s+(CLSD|CLOSED)\b/,
    appUs: /\b(ILS|LOC|LLZ|GP|GS|GLIDE ?PATH|GLS|PAPI|VASIS)\b[^.]{0,50}\b(U\/S|UNSERVICEABLE|NOT AVBL)\b/,
    fuel: /\bFUEL\b[^.]{0,40}\b(NOT AVBL|U\/S|UNAVBL|SHORTAGE|LTD)\b/,
    twy: /\b(TWY|TAXIWAY)\b[^.]{0,60}\b(CLSD|CLOSED)\b/,
    lgt: /\b(ALS|APCH LGT|APPROACH LIGHT\w*|REDL|RCLL|TDZ\w*|RWY EDGE\w*|RWY CL\w*|PAPI|THR LGT|RWY LGT)\b[^.]{0,40}\bU\/S\b/,
    nav: /\b(VOR|DME|NDB|TACAN|VORTAC|RSR|PSR|SSR|RADAR)\b[^.]{0,50}\b(U\/S|NOT AVBL|LIMITED|LTD)\b/,
    caution: /\b(BIRDS?|CRANE|OBST|SPEED RESTRICTION|CURFEW|DRONE|UAS|UAV|LASER)\b/,
    gnss: /\b(GNSS|GPS|SPOOF|JAMM|INTERFERENCE)\b/,
    area: /\b(PROHIBITED|RESTRICTED|DANGER|MIL(ITARY)?|EXER(CISE)?|FIRING|ROCKET|MISSILE|HPMA|AIR COMBAT|TSA|TRA)\b/,
    cpdlc: /\b(CPDLC|ADS-C|CPDLC\/ADS-C|ADS-C\/CPDLC)\b[^.]{0,40}\bU\/S\b/,
    flow: /\b(FLOW|ATFM|MIT|MINIMUM INTERVAL|SLOT)\b/
  };
  function areaKind(t) {
    const ip = t.search(/PROHIBITED/), ir = t.search(/RESTRICTED/);
    if (ip >= 0 && (ir < 0 || ip < ir)) return "P";
    if (ir >= 0) return "R";
    if (/DANGER/.test(t)) return "D";
    if (/GNSS|GPS|SPOOF|JAMM/.test(t)) return "G";
    if (/DRONE|UAS|UAV|RPAS/.test(t)) return "U";
    if (/MIL|EXER|FIRING|ROCKET|MISSILE|HPMA|AIR COMBAT|SHOOT|LAUNCH/.test(t)) return "M";
    return "O";
  }
  const GLOSS = [
    [/\bNOT AVBL\b/g, "\uC0AC\uC6A9\uBD88\uAC00"],
    [/\bCLSD\b|\bCLOSED\b/g, "\uD3D0\uC1C4"],
    [/\bU\/S\b/g, "\uC0AC\uC6A9\uBD88\uAC00"],
    [/\bAVBL\b/g, "\uAC00\uB2A5"],
    [/\bPPR\b/g, "\uC0AC\uC804\uD5C8\uAC00"],
    [/\bTWY\b/g, "\uC720\uB3C4\uB85C"],
    [/\bRWY\b/g, "\uD65C\uC8FC\uB85C"],
    [/\bTHR\b/g, "\uC2DC\uB2E8"],
    [/\bLGT\b/g, "\uB4F1\uD654"],
    [/\bWIP\b/g, "\uACF5\uC0AC"],
    [/\bMAINT\b/g, "\uC815\uBE44"],
    [/\bDUE TO\b/g, "\uC0AC\uC720"],
    [/\bBTN\b/g, "\uC0AC\uC774"],
    [/\bFLW\b/g, "\uB2E4\uC74C"],
    [/\bSEGMENT\b/g, "\uAD6C\uAC04"],
    [/\bATS RTE\b/g, "\uD56D\uB85C"],
    [/\bACT\b/g, "\uD65C\uC131"],
    [/\bTEMPO\b/g, "\uC784\uC2DC"],
    [/\bAREA\b/g, "\uAD6C\uC5ED"],
    [/\bPROHIBITED\b/g, "\uAE08\uC9C0"],
    [/\bRESTRICTED\b/g, "\uC81C\uD55C"],
    [/\bDANGER\b/g, "\uC704\uD5D8"],
    [/\bLTD\b/g, "\uC81C\uD55C"],
    [/\bACFT\b/g, "\uD56D\uACF5\uAE30"],
    [/\bBIRDS?\b/g, "\uC870\uB958"],
    [/\bCONCENTRATION\b/g, "\uBC00\uC9D1"],
    [/\bVICINITY\b/g, "\uBD80\uADFC"],
    [/\bWI\b/g, "\uB0B4"],
    [/\bEXC\b/g, "\uC81C\uC678"],
    [/\bAS FLW\b/g, "\uB2E4\uC74C\uACFC \uAC19\uC74C"],
    [/\bCHG\b|\bCHANGED\b/g, "\uBCC0\uACBD"],
    [/\bWILL TAKE PLACE\b/g, "\uC2E4\uC2DC"],
    [/\bFIRING\b/g, "\uC0AC\uACA9"],
    [/\bEXERCISE\b/g, "\uD6C8\uB828"],
    [/\bINSTEAD OF\b/g, "\uB300\uC2E0"],
    [/\bMAX\b/g, "\uCD5C\uB300"],
    [/\bSTAND\b/g, "\uC8FC\uAE30\uC7A5"]
  ];
  function koSum(E) {
    let s = (E || "").replace(/\s+/g, " ").trim();
    const cut = s.search(/\.\s|\.$/);
    if (cut > 20) s = s.slice(0, cut);
    if (s.length > 150) s = s.slice(0, 147) + "\u2026";
    for (const [r, k] of GLOSS) s = s.replace(r, k);
    return s;
  }
  function analyze(ofp, N, AP, IATA) {
    var _a;
    const route = buildRoute(ofp, AP);
    const firOrder = (N.places || []).filter((p) => p.sec === "FIR").map((p) => p.icao);
    const fw = firWindows(ofp, firOrder);
    const T0 = ofp.etd ? ofp.etd.getTime() : Date.now();
    const T1 = ofp.eta ? ofp.eta.getTime() : T0 + 12 * 36e5;
    const wps = new Set(ofp.wpts.map((w) => w.id));
    const depI = IATA && IATA[ofp.dep] || "", destI = IATA && IATA[ofp.dest] || "";
    const pair = depI && destI ? depI + "/" + destI : "";
    const altSet = new Set((ofp.alts || []).map((a) => a.icao));
    for (const n of N.list) {
      const txt = (n.E || "") + "\n" + (n.comment || "");
      const T = txt.toUpperCase();
      n.tags = [];
      n.why = [];
      let w0 = T0, w1 = T1, wl = "\uBE44\uD589 \uC804\uCCB4";
      if (n.sec === "DEP") {
        w0 = T0 - 90 * MIN;
        w1 = T0 + 60 * MIN;
        wl = "\uCD9C\uBC1C \xB1";
      } else if (n.sec === "DEST") {
        w0 = T1 - 60 * MIN;
        w1 = T1 + 90 * MIN;
        wl = "\uB3C4\uCC29 \xB1";
      } else if (n.sec === "ALTN") {
        w0 = T1 - 60 * MIN;
        w1 = T1 + 180 * MIN;
        wl = "\uB3C4\uCC29~+3h";
      } else if (n.sec === "FIR") {
        const f = fw[n.place];
        if (f) {
          w0 = T0 + (f[0][0] - 30) * MIN;
          w1 = T0 + (f[f.length - 1][1] + 30) * MIN;
          wl = "FIR \uD1B5\uACFC";
          n.firIn = f;
        } else {
          n.firNotCrossed = true;
          wl = "\uD1B5\uACFC \uC548 \uD558\uB294 FIR";
        }
      }
      n.shapes = P.extractGeom(n);
      if (n.shapes.length && route.dense.length) {
        let best = { d: 1e9, idx: 0 };
        for (const s of n.shapes) {
          const r = P.shapeDist(s, route.dense);
          s.d = r.d;
          if (r.d < best.d) best = r;
        }
        n.dist = best.d;
        const dp = route.dense[best.idx];
        if (dp && dp.el != null) {
          n.etoMin = dp.el;
          n.etoFL = dp.fl;
          n.etoPhase = dp.phase;
        }
        n.akind = areaKind(T);
        if (n.dist < 150 && n.etoMin != null && n.sec === "FIR") {
          w0 = T0 + (n.etoMin - 60) * MIN;
          w1 = T0 + (n.etoMin + 60) * MIN;
          wl = "\uADFC\uC811 \uD1B5\uACFC \xB11h";
        }
      }
      n.win = [w0, w1];
      n.winLabel = wl;
      n.status = overlaps(n, w0, w1);
      const myFL = (_a = n.etoFL) != null ? _a : route.cruise;
      if (n.lo != null && n.hi != null) {
        n.levelHit = n.etoPhase && n.etoPhase !== "CRZ" ? n.lo <= myFL : myFL >= n.lo - 10 && myFL <= n.hi + 10;
      }
      n.segs = [];
      const segRe = [
        /\b([A-Z]{1,2}\d{1,4}[A-Z]?)\s*:\s*([A-Z]{2,5})(?:\s+(?:VOR|NDB|VORTAC)(?:\/DME)?\s*'[A-Z]{2,3}')?\s*-\s*([A-Z]{2,5})\b/g,
        /\bSEGMENT\s+([A-Z]{2,5})\s*-\s*([A-Z]{2,5})\s+OF\s+(?:ATS\s+)?RTE\s+([A-Z]{1,2}\d{1,4}[A-Z]?)/g,
        /\*\s*([A-Z]{1,2}\d{1,4}[A-Z]?)\(([A-Z]{2,5})-([A-Z]{2,5})\)/g
      ];
      for (const m of T.matchAll(segRe[0])) n.segs.push([m[1], m[2], m[3]]);
      for (const m of T.matchAll(segRe[1])) n.segs.push([m[3], m[1], m[2]]);
      for (const m of T.matchAll(segRe[2])) n.segs.push([m[1], m[2], m[3]]);
      n.segs = n.segs.filter((s) => ofp.airways.includes(s[0]) && (wps.has(s[1]) || wps.has(s[2])));
      if (n.segs.length) {
        n.tags.push("\uC6B0\uB9AC \uD56D\uB85C \uAD6C\uAC04");
        n.why.push("\uD56D\uB85C " + n.segs.map((s) => s[0] + " " + s[1] + "-" + s[2]).join(", "));
      }
      if (pair) {
        const cm = new RegExp(pair.replace("/", "\\/") + "\\(([^)]*)\\)").exec(T);
        if (cm) {
          const codes = cm[1].split(/\s*,\s*/);
          if (ofp.route && codes.includes(ofp.route)) {
            n.companyHit = true;
            n.tags.push("\uD68C\uC0AC \uACBD\uB85C " + ofp.route + " \uD574\uB2F9");
          } else {
            n.companyPair = true;
            n.tags.push(pair + " \uB2E4\uB978 \uACBD\uB85C(" + cm[1] + ")");
          }
        }
      }
      n.noCompany = /NO COMPANY RTE/.test(T);
      let lv = 1;
      const ap = ["DEP", "DEST", "ALTN", "REFILE", "ERA", "EDTO", "ETOPS"].includes(n.sec);
      if (ap) {
        if (RX.rwyClsd.test(T) && !/^\s*(TWY|TAXIWAY)/.test(T)) {
          lv = 3;
          n.tags.push("\uD65C\uC8FC\uB85C \uD3D0\uC1C4");
        }
        if (RX.adClsd.test(T)) {
          lv = 3;
          n.tags.push("\uACF5\uD56D \uD3D0\uC1C4");
        }
        if (RX.appUs.test(T)) {
          lv = 3;
          n.tags.push("\uC811\uADFC\uC2DC\uC124");
        }
        if (RX.fuel.test(T)) {
          lv = 3;
          n.tags.push("\uC5F0\uB8CC");
        }
        if (lv < 2 && (RX.twy.test(T) || RX.lgt.test(T) || RX.nav.test(T) || RX.caution.test(T) || RX.gnss.test(T))) lv = 2;
        if (n.sec === "ERA") lv = lv === 3 ? 2 : 1;
        if (n.shapes.length && n.dist != null && n.dist < 15 && lv < 2) lv = 2;
      } else {
        if (n.companyHit) lv = 3;
        if (n.segs.length && n.levelHit !== false) lv = 3;
        else if (n.segs.length) {
          lv = Math.max(lv, 2);
          n.why.push("\uACE0\uB3C4 \uBC94\uC704 \uBC16");
        }
        if (n.shapes.length && n.dist != null) {
          if (n.dist <= 10 && n.levelHit !== false && n.akind !== "O") lv = Math.max(lv, n.akind === "P" || n.akind === "R" || n.akind === "M" ? 3 : 2);
          else if (n.dist <= 50) lv = Math.max(lv, 2);
          n.why.push(n.dist < 1 ? "\uACBD\uB85C\uAC00 \uAD6C\uC5ED \uD1B5\uACFC" : "\uACBD\uB85C\uC5D0\uC11C " + Math.round(n.dist) + "NM");
        }
        if (!n.firNotCrossed && (RX.gnss.test(T) || RX.cpdlc.test(T))) lv = Math.max(lv, 2);
        if (!n.firNotCrossed && RX.flow.test(T) && !n.noCompany) lv = Math.max(lv, 2);
        if (n.noCompany && !n.shapes.length && !n.segs.length && lv > 1) lv = 1;
        if (n.firNotCrossed && lv > 1 && !n.companyHit) lv = 1;
      }
      if (n.coad && lv < 2 && /GPS|GNSS|CURFEW|SECURITY/.test(T)) lv = 2;
      if (n.status === "outside" && lv > 1) {
        n.why.push("\uBE44\uD589 \uC2DC\uAC04 \uC678");
        lv = 1;
      }
      if (n.levelHit === false && lv === 3 && !n.companyHit) lv = 2;
      n.level = lv;
      n.sum = koSum(n.E || n.body);
    }
    return { route, fw, pair };
  }
  g.Analyzer = { analyze, scheduleIntervals, buildRoute, koSum, areaKind };
})(typeof globalThis !== "undefined" ? globalThis : window);
