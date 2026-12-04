/* PDF → 줄 단위 텍스트 (pdf.js textContent 사용). 브라우저·node 공용 */
(function (g) {
  function itemsToLines(items) {
    const rows = [];
    for (const it of items) {
      if (!it.str) continue;
      const x = it.transform[4], y = it.transform[5];
      const fs = Math.hypot(it.transform[2], it.transform[3]) || 10;
      let r = null;
      for (const row of rows) if (Math.abs(row.y - y) < fs * 0.45) { r = row; break; }
      if (!r) { r = { y, fs, items: [] }; rows.push(r); }
      r.items.push({ x, w: it.width, s: it.str });
    }
    rows.sort((a, b) => b.y - a.y);
    return rows.map(r => {
      r.items.sort((a, b) => a.x - b.x);
      // 글자 폭 추정 (고정폭 OFP 대응)
      let cw = 0, n = 0;
      for (const it of r.items) if (it.s.trim().length > 1 && it.w > 0) { cw += it.w; n += it.s.length; }
      cw = n ? cw / n : r.fs * 0.6;
      let out = '', endX = null;
      for (const it of r.items) {
        if (endX === null) out += ' '.repeat(Math.max(0, Math.min(60, Math.round(it.x / cw) - 6)));
        else {
          const gap = it.x - endX;
          if (gap > cw * 0.4) out += ' '.repeat(Math.max(1, Math.min(40, Math.round(gap / cw))));
        }
        out += it.s;
        endX = it.x + (it.w || it.s.length * cw);
      }
      return out.replace(/\s+$/, '');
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
})(typeof globalThis !== 'undefined' ? globalThis : window);
