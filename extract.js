(function(g) {
  function itemsToLines(items) {
    const rows = [];
    let vert = 0, hor = 0;
    for (const it of items) if (it.str && it.str.trim()) {
      if (Math.abs(it.transform[1]) > Math.abs(it.transform[0])) vert++;
      else hor++;
    }
    const rot = vert > hor;
    for (const it of items) {
      if (!it.str) continue;
      const t = it.transform;
      let x = t[4], y = t[5];
      if (rot) {
        if (t[1] > 0) {
          x = t[5];
          y = -t[4];
        } else {
          x = -t[5];
          y = t[4];
        }
      }
      const fs = (rot ? Math.hypot(t[0], t[1]) : Math.hypot(t[2], t[3])) || 10;
      let r = null;
      for (const row of rows) if (Math.abs(row.y - y) < fs * 0.45) {
        r = row;
        break;
      }
      if (!r) {
        r = { y, fs, items: [] };
        rows.push(r);
      }
      r.items.push({ x, w: it.width, s: it.str });
    }
    rows.sort((a, b) => b.y - a.y);
    return rows.map((r) => {
      r.items.sort((a, b) => a.x - b.x);
      let cw = 0, n = 0;
      for (const it of r.items) if (it.s.trim().length > 1 && it.w > 0) {
        cw += it.w;
        n += it.s.length;
      }
      cw = n ? cw / n : r.fs * 0.6;
      let out = "", endX = null;
      for (const it of r.items) {
        if (endX === null) out += " ".repeat(Math.max(0, Math.min(60, Math.round(it.x / cw) - 6)));
        else {
          const gap = it.x - endX;
          if (gap > cw * 0.4) out += " ".repeat(Math.max(1, Math.min(40, Math.round(gap / cw))));
        }
        out += it.s;
        endX = it.x + (it.w || it.s.length * cw);
      }
      return out.replace(/\s+$/, "");
    });
  }
  async function extractPdf(pdfjs, data, onProgress) {
    const doc = await pdfjs.getDocument({ data, isEvalSupported: false }).promise;
    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      pages.push(itemsToLines(tc.items));
      if (onProgress) onProgress(p, doc.numPages);
    }
    return pages;
  }
  g.PdfText = { itemsToLines, extractPdf };
})(typeof globalThis !== "undefined" ? globalThis : window);
