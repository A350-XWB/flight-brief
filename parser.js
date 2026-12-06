(function(g) {
  const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
  const NM = 1852;
  function cleanLines(pages) {
    const out = [];
    for (const p of pages) for (const l of p) {
      if (/^\s*Page\s+\d+\s*$/.test(l) || /^\s*Page\s*-\s*\d+\s+of\s+\d+\s*$/.test(l)) continue;
      out.push(l.replace(/ /g, " "));
    }
    return out;
  }
  const num = (s) => s == null ? null : parseFloat(s);
  const hm = (s) => {
    if (!s) return null;
    const m = /(\d{1,2})[.:](\d{2})/.exec(s);
    return m ? +m[1] * 60 + +m[2] : null;
  };
  function parseOfp(lines) {
    const all = lines.join("\n");
    const o = { raw: {} };
    let s = lines.findIndex((l) => /FLIGHT RELEASE\s+\S+\s+[A-Z]{4}\/[A-Z]{4}/.test(l));
    if (s < 0) return null;
    let e = lines.findIndex((l, i) => i > s && /END OF JEPPESEN DATAPLAN|^\s*\(FPL-/.test(l));
    if (e < 0) e = Math.min(lines.length, s + 1500);
    const L = lines.slice(Math.max(0, s - 3), e);
    const T = L.join("\n");
    let m = /FLIGHT RELEASE\s+([A-Z0-9]{2,3}\d+[A-Z]?)\s+([A-Z]{4})\/([A-Z]{4})\s+ON\s+(\d{2})\/([A-Z]{3})\/(\d{2})/.exec(T);
    if (m) {
      o.flight = m[1];
      o.dep = m[2];
      o.dest = m[3];
      o.date = new Date(Date.UTC(2e3 + +m[6], MON[m[5]], +m[4]));
    }
    m = /CFP PLAN\s+(\d+)/.exec(T);
    if (m) o.plan = m[1];
    const ai = L.findIndex((l) => /A\/C\s+REG/.test(l));
    if (ai >= 0) {
      const t = L[ai + 1].trim().split(/\s+/);
      o.type = t[0];
      o.reg = t[1];
      o.engine = t[2];
      o.selcal = t[3];
      o.route = t[4];
      m = /([PM]\d{3})\/([PM]\d{2})/.exec(L[ai + 1]);
      if (m) {
        o.avgWind = m[1];
        o.avgTemp = m[2];
      }
      m = /(\d+)(LBS|KGS|KG)\b/.exec(L[ai + 1]);
      if (m) {
        o.unitMul = +m[1];
        o.unit = m[2] === "LBS" ? "LBS" : "KG";
      }
    }
    m = /CRZ-\s*([^\s]+(?:\s+\d+)?)/.exec(T);
    if (m) o.crz = m[1].trim();
    m = /SPEED SKD\s+(.+?)\s+IFR/.exec(T);
    if (m) o.speed = m[1].replace(/\s+/g, " ");
    o.fuel = [];
    const fre = /^\s*(TRIP|RESERVE|ALTN\/[A-Z]{4}|FINAL RES|\d+ PCT CONT|REFILE RES|RQD TAKEOFF|DISC|TANKERING|PLN TAKEOFF|TAXI|RAMP OUT|FOD)\s+(\d{4})(?:\s+(\d{2}\.\d{2}))?/;
    for (const l of L) {
      const f = fre.exec(l);
      if (f && !o.fuel.find((x) => x.k === f[1])) o.fuel.push({ k: f[1], v: +f[2] * (o.unitMul || 1), t: f[3] || "" });
    }
    m = /TRIP\s+\d{4}\s+(\d{2})\.(\d{2})\s+(\d{3,5})\s+(\d{3,5})/.exec(T);
    if (m) {
      o.tripMin = +m[1] * 60 + +m[2];
      o.gnd = +m[3];
      o.nam = +m[4];
    }
    o.wt = {};
    for (const k of ["SOW", "PLD", "ZFW", "MZFW", "TOF", "TOW", "MTOW", "TIF", "LDW", "MLDW", "AGTOW", "ACL", "TCAP"]) {
      const r = new RegExp("\\b" + k + "\\s+(\\d{5})").exec(T);
      if (r) o.wt[k] = +r[1] * (o.unitMul || 1);
    }
    m = /APMS\/\s*([PM])\s*(\d+(?:\.\d+)?)\s*PCNT/.exec(T);
    if (m) o.apms = { s: m[1], v: parseFloat(m[2]) };
    {
      const li = lines.findIndex((l) => /RTOW BASED ON/.test(l));
      if (li >= 0) {
        const cond = [lines[li].replace(/.*RTOW BASED ON\s*/, "").trim()], rw = [];
        for (let k = li + 1; k < Math.min(lines.length, li + 12); k++) {
          const l = lines[k].trim(), r = /^RWY\s+(\d{2}[LRC]?)\s+(\d+(?:\.\d+)?)\s*(KLBS|KKGS?|KGS?|LBS|T)\b(.*)$/.exec(l);
          if (r) {
            const mul = /^K[LK]/.test(r[3]) || r[3] === "T" ? 1e3 : 1;
            rw.push({ rwy: r[1], w: Math.round(parseFloat(r[2]) * mul), applied: /APPLIED/.test(r[4]), note: r[4].replace(/[<>]/g, "").trim() });
          } else if (rw.length) break;
          else if (l && !/^Page\b/.test(l) && cond.length < 3) cond.push(l);
        }
        if (rw.length) o.rtow = { cond: cond.join(" / ").replace(/\s+/g, " "), rwys: rw };
      }
    }
    m = /TRIP FUEL INCREASE FOR\s*(\d+)\s*(?:LBS|KGS?)\s*ADDITIONAL TAKE ?OFF WEIGHT\s*:\s*(\d+)/.exec(all);
    if (m) o.burnPer = { w: +m[1], f: +m[2] };
    m = /ETD\s+([A-Z]{4})\s+(\d{4})Z\s+ETA\s+([A-Z]{4})\s+(\d{4})Z/.exec(T);
    if (m) {
      o.etdZ = m[2];
      o.etaZ = m[4];
    }
    m = /HRS\s+UTC([+-]\d{4})/.exec(T);
    if (m) o.destUtc = (m[1][0] === "-" ? -1 : 1) * (+m[1].slice(1, 3) * 60 + +m[1].slice(3));
    if (o.date && o.etdZ) {
      o.etd = new Date(o.date.getTime() + (+o.etdZ.slice(0, 2) * 60 + +o.etdZ.slice(2)) * 6e4);
      o.eta = o.tripMin != null ? new Date(o.etd.getTime() + o.tripMin * 6e4) : null;
    }
    if (o.dep && o.dest) {
      const r = new RegExp("^\\s*" + o.dep + "(\\.\\.|\\s+[A-Z0-9]{2,7}\\s)[\\s\\S]*?(\\.\\.|\\s)" + o.dest + "(?=\\s|$)", "m").exec(T);
      if (r) o.routeStr = r[0].trim().replace(/\s+/g, " ");
    }
    o.airways = o.routeStr ? [...new Set(o.routeStr.split(/\s|\.\./).filter((t) => /^[A-Z]{1,2}\d{1,4}[A-Z]?$/.test(t)))] : [];
    o.altRoutes = {};
    for (const r of all.matchAll(/ROUTE TO ALTN\s*:\s*([A-Z0-9 .\/]+?)\s*$/gm)) {
      const rt = r[1].trim(), en = (rt.match(/([A-Z]{4})$/) || [])[1];
      if (en && !o.altRoutes[en]) o.altRoutes[en] = rt;
    }
    o.alts = [];
    for (const r of T.matchAll(/ALTERNATE\s+-\s*\d+\s+([A-Z]{4})\s+(\d{3})\s+(\d{3})\s+(\d{4})\s+(\d{3})\s+([PM]\d{3})\s+(\d{2}\.\d{2})\s+(\d+)/g))
      o.alts.push({ icao: r[1], dist: +r[4], fl: +r[5], wc: r[6], time: r[7], fuel: +r[8] });
    m = /DISPATCHER:\s*(\S+)/.exec(T);
    if (m) o.dispatcher = m[1];
    o.wpts = parseWaypoints(L);
    o.toc = (o.wpts.find((w) => w.id === "TOC") || {}).el;
    o.tod = (o.wpts.find((w) => w.id === "TOD") || {}).el;
    {
      const ee = {}, ex = {}, etp = {};
      for (const r of all.matchAll(/Entry\s+point\s*(\d+)\s*:\s*([A-Z]{4})/gi)) ee[+r[1]] = r[2];
      for (const r of all.matchAll(/Exit\s+point\s*(\d+)\s*:\s*([A-Z]{4})/gi)) ex[+r[1]] = r[2];
      for (const r of all.matchAll(/^\s*ETP0?(\d+)\s+([A-Z]{4})\/([A-Z]{4})\s+(\d{4})\/(\d{4})\s+([PM]\d{3})\/([PM]\d{3})\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d{2}\.\d{2})\/(\d{2}\.\d{2})/gm))
        if (!etp[+r[1]]) etp[+r[1]] = { a: r[2], b: r[3], da: +r[4], db: +r[5], cfr: +r[8], fob: +r[9], exc: +r[10], ete: r[11], tta: r[12] };
      for (const r of all.matchAll(/([A-Z]{4})\/([A-Z]{4})\s*-\s*EQUAL TIME POINT DATA\s*-\s*ETP0?(\d+)[\s\S]{0,200}?ETP LOCATION\s+([NS])(\d{2})\s?(\d{2}\.\d)\s+([EW])(\d{3})\s?(\d{2}\.\d)(?:\s+ETE\s+(\d{2}\.\d{2}))?/g)) {
        const k = +r[3], e2 = etp[k] || (etp[k] = { a: r[1], b: r[2] });
        if (e2.lat == null) {
          e2.lat = (r[4] === "S" ? -1 : 1) * (+r[5] + parseFloat(r[6]) / 60);
          e2.lon = (r[7] === "W" ? -1 : 1) * (+r[8] + parseFloat(r[9]) / 60);
          if (r[10] && !e2.ete) e2.ete = r[10];
        }
      }
      const suit = [];
      for (const r of all.matchAll(/([A-Z]{4})\s+SUITABLE\s+FROM\s+(\d{4})\s*UTC\s*\/\s*TO\s+(\d{4})\s*UTC/g)) if (!suit.find((x) => x.ic === r[1])) suit.push({ ic: r[1], from: r[2], to: r[3] });
      const mn = /(\d{2,3})\s*MIN\.?\s+EDTO\s+APPLIED/i.exec(all), cr = /MOST CRITICAL FUEL SCENARIO AT\s*:\s*ETP0?(\d+)/.exec(all);
      const pts = o.wpts.some((w) => /^(EEP|EXP|ETP)\d+$/.test(w.id));
      if (pts || Object.keys(ee).length || Object.keys(etp).length) o.edto = { min: mn ? +mn[1] : null, ee, ex, etp, suit, crit: cr ? +cr[1] : null };
    }
    const fi = lines.findIndex((l) => /^\s*\(FPL-/.test(l));
    if (fi >= 0) {
      let fpl = [];
      for (let i = fi; i < Math.min(lines.length, fi + 40); i++) {
        fpl.push(lines[i].trim());
        if (/\)\s*$/.test(lines[i])) break;
      }
      o.fpl = fpl.join("\n");
      const ft = fpl.join(" ");
      const ee = /EET\/((?:\s*[A-Z]{4}\d{4})+)/.exec(ft);
      o.eet = ee ? [...ee[1].matchAll(/([A-Z]{4})(\d{2})(\d{2})/g)].map((x) => ({ fir: x[1], min: +x[2] * 60 + +x[3] })) : [];
      const am = /-([A-Z]{4})(\d{4})\s+([A-Z]{4}(?:\s+[A-Z]{4})*)/.exec(ft);
      if (am) o.fplAlts = am[3].split(/\s+/);
      m = /RIF\/(.+?)\s+(?:RMK|SEL|CODE|PER|$)/.exec(ft);
      if (m) o.rif = m[1];
      if (o.rif) {
        const rt = o.rif.trim().split(/\s+/);
        o.rifPoint = rt[0];
        o.rifApt = /^[A-Z]{4}$/.test(rt[rt.length - 1]) ? rt[rt.length - 1] : "";
      }
      o.levels = [...ft.matchAll(/\b([A-Z]{2,5})\/([NK]\d{4})([FS]\d{3,4})/g)].map((x) => x[1] + " " + x[3]);
      m = /-([NK]\d{4})([FS]\d{3,4})\s/.exec(ft);
      if (m) o.levels.unshift("\uCD08\uAE30 " + m[2]);
      m = /-([A-Z0-9]{4})\/([HMLJ])-/.exec(ft);
      if (m) o.acType = m[1];
    }
    const di = lines.findIndex((l) => /DISPATCH RELEASE INFORMATION/.test(l));
    if (di >= 0) {
      const de = lines.findIndex((l, i) => i > di && /WEATHER BRIEFING|\*\*\* ATTENTION \*\*\*|NOTAM PACKAGE/.test(l));
      const D = lines.slice(di, de > 0 ? de : di + 120);
      o.release = D.map((l) => l.trim()).filter((l, i, a) => l || (a[i - 1] || "")).join("\n").replace(/\n{3,}/g, "\n\n");
      const dt = D.join("\n");
      m = /FIRST\s+(\d+)\/(\d+)\s+BUSINESS\s+(\d+)\/(\d+)\s+ECONOMY\s+(\d+)\/(\d+)/.exec(dt);
      if (m) o.pax = { F: [+m[1], +m[2]], C: [+m[3], +m[4]], Y: [+m[5], +m[6]] };
      m = /PAX:\s*([\d,]+)\s*LBS,\s*CARGO:\s*([\d,]+)\s*LBS/.exec(dt);
      if (m) {
        o.paxWt = m[1];
        o.cargoWt = m[2];
      }
      o.melcdl = [...dt.matchAll(/^\s*-\s*((?:MEL|CDL)\s+[\d-]+[A-Z]?\s*:.*)$/gm)].map((x) => x[1].trim());
      o.turb = [...dt.matchAll(/(?:EXPECTED\s+)?FROM\s+([A-Z0-9]{2,5})\s+TO\s+([A-Z0-9]{2,5})/g)].map((x) => [x[1], x[2]]);
      const tl = /(LGT|MOD|SEV)[-A-Z]*\s+TURBULENCE/.exec(dt);
      o.turbLvl = tl ? tl[0] : "";
    }
    {
      const tr = [];
      for (const m2 of all.matchAll(/\(TDM TRK\s+([A-Z0-9]{1,2})\s+\d{12}\s+(\d{10})\s+(\d{10})\s+([\s\S]*?)\bRTS\//g)) {
        const pts = m2[4].replace(/Page \d+/g, " ").split(/\s+/).filter((t) => /^[A-Z0-9]{2,7}$/.test(t) && !/^\d+$/.test(t));
        const ts = (x) => Date.UTC(2e3 + +x.slice(0, 2), +x.slice(2, 4) - 1, +x.slice(4, 6), +x.slice(6, 8), +x.slice(8, 10));
        if (pts.length >= 3) tr.push({ id: m2[1], from: ts(m2[2]), to: ts(m2[3]), pts });
      }
      o.pacots = tr;
      const f = /-[NMK]\d{4}[FAS]\d{3,4}\s+([\s\S]*?)\n\s*-[A-Z]{4}\d{4}/.exec(all);
      o.fplRoute = f ? f[1].replace(/\s+/g, " ").trim() : "";
    }
    {
      const ri = all.search(/REFILE FLT PLAN/);
      if (ri >= 0) {
        const sec = all.slice(ri, ri + 4e3), um = o.unitMul || 1;
        let r = /CONT\s+\d{4}\s+\d\d\.\d\d\s+RQRD\s+(\d{4})\s+(\d\d\.\d\d)/.exec(sec);
        if (!r) {
          const a = [...sec.matchAll(/RQRD\s+(\d{4})\s+(\d\d\.\d\d)/g)];
          if (a.length > 1) r = a.reduce((p, x) => +x[1] < +p[1] ? x : p);
        }
        if (r) o.rifRqrd = { v: +r[1] * um, t: r[2] };
        const pl = /PLANNED R\/F AT REFILE POINT\s+(\d+)/.exec(sec);
        if (pl) o.rifPlan = +pl[1] * um;
      }
    }
    if (o.rifApt) {
      const ra = new RegExp("ROUTE TO ALTN\\s*:\\s*" + o.rifApt + "[\\s\\S]{0,400}?ALTERNATE\\s+-\\s*\\d+\\s+([A-Z]{4})").exec(all);
      if (ra) o.rifAlt = ra[1];
    }
    o.srSegs = [];
    let cur = null;
    for (const w of o.wpts) {
      const nm = w.id === "FIR" && w.firEntry ? "FIR(" + w.firEntry + ")" : w.id;
      if (w.sr >= 4) {
        if (!cur) {
          cur = { a: nm, b: nm, ea: w.el, eb: w.el, max: w.sr };
          o.srSegs.push(cur);
        } else {
          cur.b = nm;
          cur.eb = w.el;
          cur.max = Math.max(cur.max, w.sr);
        }
      } else cur = null;
    }
    o.wx = parseWx(lines);
    return o;
  }
  function parseWaypoints(L) {
    const w = [];
    let stop = false;
    const re1 = /^\s*(\d{4})\s+([NS])(\d{2})\s?(\d{2}\.\d)\s+(\d{3})\s+(CLB|DSC|\d{3})\s+(.*)$/;
    const re2 = /^\s*([A-Z0-9]{2,7})\s+([EW])(\d{3})\s?(\d{2}\.\d)\s+(\d{3})\s*(.*)$/;
    for (let i = 0; i < L.length - 1 && !stop; i++) {
      if (/ROUTE TO ALTN/.test(L[i])) break;
      const a = re1.exec(L[i]);
      if (!a) continue;
      let j = i + 1;
      while (j < L.length && !L[j].trim()) j++;
      const b = re2.exec(L[j] || "");
      if (!b) continue;
      const lat = (a[2] === "S" ? -1 : 1) * (+a[3] + parseFloat(a[4]) / 60);
      const lon = (b[2] === "W" ? -1 : 1) * (+b[3] + parseFloat(b[4]) / 60);
      const tm = /(\d{2})\.(\d{2})\s+(\d{4})\/?\s*$/.exec(b[6]);
      const rf = /---\/(\d{3})\s+(\d{4})/.exec(a[7]) || /-------\s+(\d{4})/.exec(a[7]);
      const wind = /\s(\d{5})([PM]\d{3}|\s000)\s/.exec(" " + a[7] + " ");
      const p = { id: b[1], lat, lon, dist: +a[1], mc: +a[5], fl: a[6], el: tm ? +tm[1] * 60 + +tm[2] : null, bo: tm ? +tm[3] : null };
      if (rf) {
        p.msa = rf.length === 3 ? +rf[1] : null;
        p.rf = +(rf[2] || rf[1]);
      }
      if (wind) p.wind = wind[1].slice(0, 3) + "/" + wind[1].slice(3);
      const sr = /(?:\d{5}[PM]\d{3}|\d{5}\s000)\s+(\d{2})\s+(\d{3})/.exec(a[7]);
      if (sr) {
        p.sr = +sr[1];
        p.tas = +sr[2];
      }
      let k = j + 1;
      while (k < L.length && !L[k].trim()) k++;
      const c = L[k] || "";
      const fr = /^\s*\/\s*([A-Z]{4})\s+FIR\s+\d{3}\s+(.*)$/.exec(c);
      if (fr) {
        const t = fr[2].trim().split(/\s+/);
        p.firEntry = fr[1];
        p.firName = t.slice(0, -1).join(" ") || t[0];
        p.name = t[t.length - 1];
      } else {
        const cc = /^\s*\d{3}\s+(.+)$/.exec(c);
        if (cc) p.name = cc[1].trim();
      }
      w.push(p);
      i = j;
    }
    return w;
  }
  function parseWx(lines) {
    const s = lines.findIndex((l) => /WEATHER BRIEFING/.test(l));
    if (s < 0) return [];
    const out = [];
    let grp = "", cur = null;
    for (let i = s + 1; i < lines.length; i++) {
      const l = lines[i].trim();
      if (/NOTAM PACKAGE/.test(l)) break;
      let m = /^(DEPARTURE|ARRIVAL|ALTERNATE|ENROUTE|DESTINATION|REFILE|ERA)\s+WEATHER/.exec(l);
      if (m) {
        grp = m[1];
        cur = null;
        continue;
      }
      m = /^(TAF|METAR|SPECI)(\s+AMD|\s+COR)?\s+([A-Z]{4})\s/.exec(l);
      if (m) {
        cur = { grp, kind: m[1], icao: m[3], text: l };
        out.push(cur);
        continue;
      }
      if (!l || /^-+$/.test(l)) {
        cur = null;
        continue;
      }
      if (cur && /^(BECMG|TEMPO|PROB|FM|TN|TX|RMK|\d)/.test(l)) cur.text += "\n" + l;
      else cur = null;
    }
    return out;
  }
  function parseDT(d, t) {
    const m = /(\d{2})([A-Z]{3})(\d{2})/.exec(d);
    if (!m) return null;
    const [h, mi] = (t || "00:00").split(":").map(Number);
    return new Date(Date.UTC(2e3 + +m[3], MON[m[2]], +m[1], h, mi));
  }
  const HDR = /^\s*(?:(\d+)\.\s+)?(\d{2}[A-Z]{3}\d{2})\s+(\d{2}:\d{2})\s*-\s*(UFN|PERM|(\d{2}[A-Z]{3}\d{2})\s+(\d{2}:\d{2})(?:\s*EST)?)\s+([A-Z]{4})\s+(.+?)\s*$/;
  function parseNotams(lines) {
    const s = lines.findIndex((l) => /NOTAM PACKAGE\s+1/.test(l));
    if (s < 0) return { list: [], places: [] };
    let e = -1;
    for (let i = lines.length - 1; i > s; i--) if (/END OF NOTAM PACKAGE/.test(lines[i])) {
      e = i;
      break;
    }
    if (e < 0) e = lines.length;
    const list = [], places = [];
    let place = null, cat = "", cur = null, pkg = 1;
    const flush = () => {
      if (cur) {
        cur.body = cur.body.join("\n").replace(/\s+$/, "");
        list.push(cur);
        cur = null;
      }
    };
    for (let i = s; i < e; i++) {
      const raw = lines[i], l = raw.trim();
      let m = /NOTAM PACKAGE\s+(\d)/.exec(l);
      if (m && !/END OF/.test(l)) {
        flush();
        pkg = +m[1];
        place = null;
        continue;
      }
      if (/END OF (NOTAM )?PACKAGE/.test(l)) {
        flush();
        continue;
      }
      m = /^\[([A-Z]+)\]\s*([A-Z]{4})\/\s*(?:([A-Z0-9]{3})\/)?\s*(.*)$/.exec(l);
      if (m) {
        flush();
        place = { sec: m[1], icao: m[2], iata: m[3] || "", name: m[4].trim(), pkg, info: [], seeRef: "" };
        places.push(place);
        cat = "";
        continue;
      }
      if (!place) continue;
      m = /^[◼■▪●□◼]\s*(.+)$/.exec(l);
      if (m && m[1].length < 40) {
        flush();
        cat = m[1].trim();
        continue;
      }
      m = HDR.exec(raw);
      if (m) {
        flush();
        cur = {
          sec: place.sec,
          place: place.icao,
          placeName: place.name,
          cat: cat || "\uAE30\uD0C0",
          pkg,
          from: parseDT(m[2], m[3]),
          to: m[5] ? parseDT(m[5], m[6]) : null,
          toTxt: m[5] ? "" : m[4],
          est: /EST/.test(raw),
          loc: m[7],
          id: m[8].trim(),
          body: []
        };
        continue;
      }
      if (cur) {
        cur.body.push(l);
        continue;
      }
      if (/SEE THE SAME AIRPORT/.test(l)) place.seeRef = l;
      else if (l) place.info.push(l);
    }
    flush();
    for (const n of list) {
      n.key = n.loc + " " + n.id;
      n.coad = /COAD/.test(n.id);
      const b = n.body;
      const seg = (k, nx) => {
        const r = new RegExp("(?:^|\\n|\\s)" + k + "\\)\\s*([\\s\\S]*?)(?=(?:^|\\n|\\s)(?:" + nx + ")\\)|$)").exec(b);
        return r ? r[1].trim() : "";
      };
      n.D = seg("D", "E");
      n.E = seg("E", "F|G|COMMENT") || (n.coad ? b : b);
      const fg = /F\)\s*(.+?)\s*G\)\s*([^\n]+)/.exec(b);
      if (fg) {
        n.F = fg[1].trim();
        n.G = fg[2].trim().replace(/\)+\s*$/, "");
        n.lo = altFL(n.F);
        n.hi = altFL(n.G);
      }
      n.comment = seg("COMMENT", "ZZZ");
    }
    return { list, places };
  }
  function altFL(s) {
    if (!s) return null;
    s = s.toUpperCase();
    if (/SFC|GND/.test(s)) return 0;
    if (/UNL/.test(s)) return 999;
    let m = /FL\s*(\d{2,3})/.exec(s);
    if (m) return +m[1];
    m = /([\d,]+)\s*FT/.exec(s);
    if (m) return Math.round(+m[1].replace(/,/g, "") / 100);
    m = /([\d,]+)\s*M\b/.exec(s);
    if (m) return Math.round(+m[1].replace(/,/g, "") * 3.28084 / 100);
    return null;
  }
  function toDeg(d, isLat) {
    const [ip, fp] = d.split(".");
    const n = isLat ? 2 : 3;
    const deg = +ip.slice(0, n), min = +ip.slice(n, n + 2) || 0;
    let sec = ip.length > n + 2 ? +(ip.slice(n + 2) + (fp ? "." + fp : "")) : 0;
    let v = deg + min / 60 + sec / 3600;
    if (fp && ip.length === n + 2) v = deg + +(ip.slice(n) + "." + fp) / 60;
    return v;
  }
  const COORD = /(?:([NS])(\d{4}|\d{6})(\.\d+)?\s?([EW])(\d{5}|\d{7})(\.\d+)?(?![\dA-Z]))|(?:(\d{4}|\d{6})(\.\d+)?([NS])\s?(\d{5}|\d{7})(\.\d+)?([EW]))/g;
  function findCoords(text) {
    const t = text.replace(/(\d)\s*\n\s*(?=\d)/g, "$1").replace(/([NSEW])\s*\n\s*(?=\d)/g, "$1 ").replace(/\n/g, " ");
    const out = [];
    COORD.lastIndex = 0;
    let m;
    while (m = COORD.exec(t)) {
      if (!m[1] && m.index > 0 && /[\dA-Z]/.test(t[m.index - 1])) {
        COORD.lastIndex = m.index + 1;
        continue;
      }
      let lat, lon;
      if (m[1]) {
        lat = toDeg(m[2] + (m[3] || ""), true) * (m[1] === "S" ? -1 : 1);
        lon = toDeg(m[5] + (m[6] || ""), false) * (m[4] === "W" ? -1 : 1);
      } else {
        lat = toDeg(m[7] + (m[8] || ""), true) * (m[9] === "S" ? -1 : 1);
        lon = toDeg(m[10] + (m[11] || ""), false) * (m[12] === "W" ? -1 : 1);
      }
      if (Math.abs(lat) > 90 || Math.abs(lon) > 180) continue;
      out.push({ lat, lon, i: m.index, j: m.index + m[0].length });
    }
    return { t, out };
  }
  function extractGeom(n) {
    const src = [n.E, n.comment].filter(Boolean).join("\n");
    const { t, out } = findCoords(src);
    const shapes = [];
    if (!out.length) return shapes;
    const groups = [];
    let gcur = [out[0]];
    for (let k = 1; k < out.length; k++) {
      const gap = t.slice(out[k - 1].j, out[k].i);
      if (/^[\s,;\-–.]*(?:TO|AND|THEN)?[\s,;\-–.]*$/.test(gap) && gap.length < 12) gcur.push(out[k]);
      else {
        groups.push(gcur);
        gcur = [out[k]];
      }
    }
    groups.push(gcur);
    for (const gp of groups) {
      if (gp.length >= 3) {
        shapes.push({ kind: "poly", pts: gp.map((p) => [p.lat, p.lon]) });
      } else {
        for (const p of gp) {
          const before = t.slice(Math.max(0, p.i - 110), p.i), after = t.slice(p.j, p.j + 60);
          let r = /RADIUS\s+(?:OF\s+)?([\d.]+)\s*(NM|KM|M)\b/.exec(before) || /([\d.]+)\s*(NM|KM)\s+RADIUS/.exec(before) || /RADIUS\s+(?:OF\s+)?([\d.]+)\s*(NM|KM|M)\b/.exec(after);
          if (r) {
            let rad = +r[1];
            rad = r[2] === "KM" ? rad / 1.852 : r[2] === "M" ? rad / 1852 : rad;
            shapes.push({ kind: "circle", c: [p.lat, p.lon], r: rad });
          } else shapes.push({ kind: "point", c: [p.lat, p.lon] });
        }
      }
    }
    return shapes;
  }
  const R_NM = 3440.065;
  function hav(a, b) {
    const r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
    const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2;
    return 2 * R_NM * Math.asin(Math.min(1, Math.sqrt(x)));
  }
  function densify(pts, step) {
    const o = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], d = hav(a, b), n = Math.max(1, Math.ceil(d / step));
      for (let k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, i, k / n]);
    }
    const z = pts[pts.length - 1];
    o.push([z[0], z[1], pts.length - 2, 1]);
    return o;
  }
  function inPoly(p, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [yi, xi] = poly[i], [yj, xj] = poly[j];
      if (yi > p[0] !== yj > p[0] && p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function shapeDist(shape, rp) {
    let best = { d: 1e9, idx: 0 };
    if (shape.kind === "poly") {
      const edge = densify(shape.pts.concat([shape.pts[0]]), 8);
      for (let i = 0; i < rp.length; i++) {
        if (inPoly(rp[i], shape.pts)) return { d: 0, idx: i };
        for (const q of edge) {
          const d = hav(rp[i], q);
          if (d < best.d) best = { d, idx: i };
        }
      }
    } else {
      for (let i = 0; i < rp.length; i++) {
        const d = hav(rp[i], shape.c);
        if (d < best.d) best = { d, idx: i };
      }
      if (shape.kind === "circle") best.d = Math.max(0, best.d - shape.r);
    }
    return best;
  }
  g.OFPParser = { cleanLines, parseOfp, parseNotams, extractGeom, altFL, hav, densify, shapeDist, inPoly, hm, findCoords };
})(typeof globalThis !== "undefined" ? globalThis : window);
