/* =====================================================================
   UTILITAS ANTARMUKA: escape, format, ikon, modal, toast, grafik
   ===================================================================== */
window.UI = (function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const BLN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const tgl = iso => { if (!iso) return "-"; const d = new Date(iso); return d.getDate() + " " + BLN[d.getMonth()] + " " + d.getFullYear(); };
  const jam = iso => { if (!iso) return "-"; const d = new Date(iso); return tgl(iso) + ", " + String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0"); };
  const pct = (v, d = 0) => (v * 100).toFixed(d) + "%";
  const num = (v, d = 1) => v == null || isNaN(v) ? "-" : Number(v).toFixed(d).replace(".", ",");

  const lvlBadge = l => l ? `<span class="b ${esc(l)}">${esc(l)}</span>` : `<span class="b grey">—</span>`;
  const dsBadge = l => l ? `<span class="b ${l === "Sedang" ? "Sedang-ds" : esc(l)}">${esc(l)}</span>` : "";

  const I = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.6c1.8.8 2.8 2.6 3 5.4"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/>',
    brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3V4z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.5"/><path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H19"/>',
    chart: '<path d="M4 20V4M4 20h16"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    out: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M10 16l-4-4 4-4M6 12h10"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    wind: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 17.5v.5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
    log: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    kidney: '<path d="M10 4C6 4 4 7.5 4 11.5S6 20 9.5 20c2.5 0 3-2.5 3-4.5S11 12.5 13 11s2-5.5-3-7z"/><path d="M14.5 7c3.5-1 6 1.5 6 5.5S18 20 15.5 19"/>'
  };
  const ico = (n, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[n] || ""}</svg>`;

  function toast(msg, tipe) {
    let box = $(".toasts"); if (!box) { box = document.createElement("div"); box.className = "toasts"; document.body.appendChild(box); }
    const t = document.createElement("div"); t.className = "toast " + (tipe || ""); t.textContent = msg; box.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  function modal({ judul, isi, tombol = [], lebar, kelas, tutupLuar = true, onOpen }) {
    const bg = document.createElement("div"); bg.className = "modal-bg";
    bg.innerHTML = `<div class="modal ${lebar ? "wide" : ""} ${kelas || ""}" role="dialog" aria-modal="true"><div class="mh"><h3>${judul}</h3>${tutupLuar ? '<button class="btn ghost sm" data-x aria-label="Tutup">✕</button>' : ""}</div><div class="mb">${isi}</div>${tombol.length ? '<div class="mf"></div>' : ""}</div>`;
    const tutup = () => bg.remove();
    tombol.forEach(t => {
      const b = document.createElement("button"); b.className = "btn " + (t.kelas || ""); b.textContent = t.teks;
      b.onclick = () => { if (t.aksi && t.aksi(bg) === false) return; tutup(); };
      $(".mf", bg).appendChild(b);
    });
    if (tutupLuar) { bg.addEventListener("click", e => { if (e.target === bg || e.target.hasAttribute("data-x")) tutup(); }); }
    document.body.appendChild(bg);
    if (onOpen) onOpen(bg);
    return { el: bg, tutup };
  }
  const konfirmasi = (judul, pesan, aksi, teks = "Ya, lanjutkan", kelas = "pri") => modal({ judul, isi: `<p>${pesan}</p>`, tombol: [{ teks: "Batal" }, { teks, kelas, aksi }] });

  /* ---------- Grafik sederhana (SVG / HTML) ---------- */
  const WARNA = { Normal: "#2c7a4b", Ringan: "#2f5d8a", Sedang: "#b7791f", Berat: "#b3261e", Rendah: "#b3261e", Tinggi: "#2c7a4b" };
  function hbars(data, opt = {}) { // data [{label, nilai, warna}]
    const max = opt.max || Math.max(1, ...data.map(d => d.nilai));
    return data.map(d => `<div class="hbar"><span>${esc(d.label)}</span><div class="tr"><i style="width:${(d.nilai / max * 100).toFixed(1)}%;background:${d.warna || WARNA[d.label] || "#0f6d64"}"></i></div><b class="num">${opt.fmt ? opt.fmt(d.nilai) : d.nilai}</b></div>`).join("");
  }
  function grouped(kategori, seri, opt = {}) { // seri [{nama, warna, nilai:[..]}]
    const W = 560, H = opt.h || 220, pl = 32, pb = 34, pt = 14;
    const max = Math.max(1, ...seri.flatMap(s => s.nilai));
    const gw = (W - pl - 10) / kategori.length, bw = Math.min(26, (gw - 12) / seri.length);
    let g = "";
    for (let i = 0; i <= 4; i++) { const y = pt + (H - pt - pb) * (1 - i / 4); g += `<line x1="${pl}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#ece7dc"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${Math.round(max * i / 4)}</text>`; }
    kategori.forEach((k, i) => {
      const x0 = pl + gw * i + (gw - bw * seri.length) / 2;
      seri.forEach((s, j) => { const v = s.nilai[i], h = (H - pt - pb) * v / max; g += `<rect x="${x0 + j * bw}" y="${H - pb - h}" width="${bw - 3}" height="${h}" rx="3" fill="${s.warna}"><title>${esc(s.nama)} – ${esc(k)}: ${v}</title></rect>`; if (v) g += `<text x="${x0 + j * bw + (bw - 3) / 2}" y="${H - pb - h - 4}" text-anchor="middle" style="font-size:10px">${v}</text>`; });
      g += `<text x="${pl + gw * i + gw / 2}" y="${H - pb + 16}" text-anchor="middle">${esc(k)}</text>`;
    });
    const lg = seri.map(s => `<span><i style="background:${s.warna}"></i>${esc(s.nama)}</span>`).join("");
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img">${g}</svg><div class="legend">${lg}</div>`;
  }
  function line(titik, opt = {}) { // titik [{x:label, y:num}] ; opt.seri for multi
    const seri = opt.seri || [{ nama: opt.nama || "", warna: "#0f6d64", data: titik }];
    const all = seri.flatMap(s => s.data.map(d => d.y)).filter(v => v != null);
    if (!all.length) return '<p class="muted">Belum ada data.</p>';
    const W = 560, H = opt.h || 200, pl = 34, pb = 28, pt = 12;
    const mn = opt.min ?? Math.min(...all), mx = opt.max ?? Math.max(...all), rg = mx - mn || 1;
    const n = Math.max(...seri.map(s => s.data.length));
    const X = i => pl + (W - pl - 14) * (n === 1 ? .5 : i / (n - 1));
    const Y = v => pt + (H - pt - pb) * (1 - (v - mn) / rg);
    let g = "";
    for (let i = 0; i <= 4; i++) { const v = mn + rg * i / 4, y = Y(v); g += `<line x1="${pl}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#ece7dc"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${Math.round(v * 10) / 10}</text>`; }
    (opt.bands || []).forEach(b => { g += `<rect x="${pl}" width="${W - pl - 6}" y="${Y(Math.min(b.to, mx))}" height="${Math.max(0, Y(Math.max(b.from, mn)) - Y(Math.min(b.to, mx)))}" fill="${b.warna}" opacity=".08"/>`; });
    seri[0].data.forEach((d, i) => { g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${esc(d.x)}</text>`; });
    seri.forEach(s => {
      const pts = s.data.map((d, i) => d.y == null ? null : [X(i), Y(d.y)]).filter(Boolean);
      g += `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${s.warna}" stroke-width="2.2"/>`;
      pts.forEach((p, i) => g += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="${s.warna}" stroke-width="2"><title>${s.nama} ${s.data[i].y}</title></circle>`);
    });
    const lg = seri.length > 1 ? `<div class="legend">${seri.map(s => `<span><i style="background:${s.warna}"></i>${esc(s.nama)}</span>`).join("")}</div>` : "";
    return `<svg class="chart" viewBox="0 0 ${W} ${H}">${g}</svg>${lg}`;
  }

  function download(nama, isi, tipe = "application/json") {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([isi], { type: tipe })); a.download = nama; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function toCSV(rows) { return rows.map(r => r.map(v => { const s = String(v ?? ""); return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(",")).join("\n"); }
  function formData(form) { const o = {}; new FormData(form).forEach((v, k) => { if (o[k] !== undefined) { o[k] = [].concat(o[k], v); } else o[k] = v; }); return o; }

  return { esc, $, $$, tgl, jam, pct, num, lvlBadge, dsBadge, ico, toast, modal, konfirmasi, hbars, grouped, line, download, toCSV, formData, WARNA };
})();
