/* =====================================================================
   MESIN INFERENSI: skoring instrumen, ekstraksi fitur, CBR (SMC),
   aturan PPDGJ, red flag, evaluasi (LOOCV / hold-out), kalkulator klinis.
   ===================================================================== */
window.Engine = (function () {
  const KB = window.KB;
  const sum = a => a.reduce((x, y) => x + (Number(y) || 0), 0);
  const LV = KB.level; // Normal, Ringan, Sedang, Berat

  function levelDari(nilai, batas) { // batas = [ringan, sedang, berat]
    if (nilai == null || isNaN(nilai)) return null;
    if (nilai >= batas[2]) return "Berat";
    if (nilai >= batas[1]) return "Sedang";
    if (nilai >= batas[0]) return "Ringan";
    return "Normal";
  }

  /* ---------------- Skoring instrumen ---------------- */
  function skorHARS(kelompok, A) {           // kelompok: 14 angka (jumlah sub-gejala)
    if (!kelompok) return null;
    const total = sum(kelompok);
    return { total, level: levelDari(total, A.hars) };
  }
  function kelompokDariSub(sub) {           // sub: array 14 x n skor 0-4
    return sub.map(g => sum(g || []));
  }
  function skorBDI(items, A) {
    const total = sum(items);
    return { total, level: levelDari(total, A.bdi) };
  }
  function skorMSPSS(items, A) {
    const avg = sum(items) / items.length;
    const sub = { SO: [], Fam: [], Fri: [] };
    KB.mspss.forEach((m, i) => sub[m.sumber].push(items[i]));
    const rata = k => sub[k].reduce((a, b) => a + b, 0) / sub[k].length;
    const lv = v => v < A.mspss[0] ? "Rendah" : v < A.mspss[1] ? "Sedang" : "Tinggi";
    return { total: sum(items), rata: +avg.toFixed(2), level: lv(avg), SO: +rata("SO").toFixed(2), Fam: +rata("Fam").toFixed(2), Fri: +rata("Fri").toFixed(2), levelSub: { SO: lv(rata("SO")), Fam: lv(rata("Fam")), Fri: lv(rata("Fri")) } };
  }

  /* ---------------- Ekstraksi fitur biner ---------------- */
  function ekstrakFitur(p, A) {              // p: {hars:[14]|null, bdi:[21], mspss:[12]}
    const f = {};
    KB.hars.forEach((h, i) => { f["KC-" + String(h.no).padStart(2, "0")] = p.hars ? (p.hars[i] >= A.kelompokHadir ? 1 : 0) : null; });
    KB.gejalaDepresi.forEach(g => { f[g.kode] = g.dariBDI.some(n => (p.bdi[n - 1] || 0) >= A.butirBDIHadir) ? 1 : 0; });
    const ds = p.mspss ? skorMSPSS(p.mspss, A).level : null;
    f["DS-R"] = ds ? (ds === "Rendah" ? 1 : 0) : null;
    f["DS-S"] = ds ? (ds === "Sedang" ? 1 : 0) : null;
    f["DS-T"] = ds ? (ds === "Tinggi" ? 1 : 0) : null;
    return f;
  }
  function gejalaGK(harsSub) {               // kode GK yang muncul (sub-gejala skor >= 1)
    const out = [];
    if (!harsSub) return out;
    KB.hars.forEach((h, gi) => h.sub.forEach((s, si) => { if (s[1] && (harsSub[gi] || [])[si] >= 1) out.push(s[1]); }));
    return out.sort();
  }

  /* ---------------- Similaritas (Simple Matching Coefficient) --------- */
  function smc(X, Y, bobot) {                // X = kasus lama, Y = kasus baru
    const r = { m11: 0, m10: 0, m01: 0, m00: 0, w11: 0, w00: 0, wTot: 0, detail: [] };
    KB.fitur.forEach(ft => {
      const x = X[ft.kode], y = Y[ft.kode];
      if (x == null || y == null) { r.detail.push({ kode: ft.kode, x, y, tipe: "na" }); return; }
      const w = bobot ? (bobot[ft.kode] ?? ft.bobot) : 1;
      const tipe = x && y ? "m11" : x && !y ? "m10" : !x && y ? "m01" : "m00";
      r[tipe]++; r.wTot += w;
      if (tipe === "m11") r.w11 += w;
      if (tipe === "m00") r.w00 += w;
      r.detail.push({ kode: ft.kode, x, y, tipe, w });
    });
    const n = r.m11 + r.m10 + r.m01 + r.m00;
    r.n = n;
    r.sim = n ? (r.m11 + r.m00) / n : 0;
    r.simW = r.wTot ? (r.w11 + r.w00) / r.wTot : 0;
    return r;
  }

  function retrieve(fiturBaru, kasus, opt) {  // opt: {metode:'smc'|'wsmc', bobot, k}
    const hasil = kasus.filter(k => k.status !== "arsip").map(k => {
      const s = smc(k.fitur, fiturBaru, opt.metode === "wsmc" ? (opt.bobot || {}) : null);
      return { kasus: k, ...s, nilai: opt.metode === "wsmc" ? s.simW : s.sim };
    });
    hasil.sort((a, b) => b.nilai - a.nilai || b.m11 - a.m11);
    return hasil;
  }

  // Kemungkinan per tingkat: similaritas tertinggi kasus berlabel tingkat tsb.
  function peluangPerLevel(hasil, dim) {
    const out = {};
    LV.forEach(l => out[l] = 0);
    hasil.forEach(h => { const l = h.kasus.label[dim]; if (l && h.nilai > out[l]) out[l] = h.nilai; });
    return out;
  }

  function prediksiKNN(hasil, dim, k) {
    const kand = hasil.filter(h => h.kasus.label[dim]).slice(0, k);
    if (!kand.length) return null;
    if (k === 1) return kand[0].kasus.label[dim];
    const vote = {};
    kand.forEach(h => vote[h.kasus.label[dim]] = (vote[h.kasus.label[dim]] || 0) + h.nilai);
    return Object.entries(vote).sort((a, b) => b[1] - a[1])[0][0];
  }

  /* ---------------- Aturan klinis (cek silang / rule-based) ----------- */
  function aturanPPDGJ(f) {                  // Maslim 2003 (Tabel 4.3 tesis)
    const utama = ["GU-001", "GU-002", "GU-003"].filter(k => f[k] === 1);
    const lain = KB.gejalaDepresi.filter(g => !g.utama && f[g.kode] === 1).map(g => g.kode);
    let level = "Normal", alasan = "Kurang dari 2 gejala utama atau kurang dari 2 gejala lain.";
    if (utama.length === 3 && lain.length >= 4) { level = "Berat"; alasan = "3 gejala utama + ≥4 gejala lain."; }
    else if (utama.length >= 2 && lain.length >= 3) { level = "Sedang"; alasan = "≥2 gejala utama + ≥3 gejala lain."; }
    else if (utama.length >= 2 && lain.length >= 2) { level = "Ringan"; alasan = "≥2 gejala utama + ≥2 gejala lain."; }
    return { level, utama, lain, alasan };
  }

  function redFlag(bdi) {
    const b9 = bdi ? bdi[8] : 0, b2 = bdi ? bdi[1] : 0;
    if (b9 >= 2) return { level: "darurat", pesan: "Pasien menyatakan keinginan/rencana bunuh diri (butir BDI-9 = " + b9 + ")." };
    if (b9 === 1) return { level: "waspada", pesan: "Pasien memiliki pikiran bunuh diri tanpa niat melakukan (butir BDI-9 = 1)." };
    if (b2 === 3) return { level: "waspada", pesan: "Keputusasaan berat terhadap masa depan (butir BDI-2 = 3)." };
    return null;
  }

  function rekomendasiSolusi(kec, dep, ds) {
    const r = new Set();
    const rank = l => LV.indexOf(l || "Normal");
    if (dep === "Berat") { r.add("SL-0010"); r.add("SL-0007"); }
    if (kec === "Berat") { r.add("SL-0007"); r.add("SL-0009"); }
    if (dep === "Sedang") r.add(ds === "Rendah" ? "SL-0003" : ds === "Sedang" ? "SL-0001" : "SL-0002");
    if (kec === "Sedang") { r.add("SL-0002"); r.add("SL-0008"); }
    if (dep === "Ringan") r.add("SL-0004");
    if (kec === "Ringan") r.add(rank(dep) >= 1 ? "SL-0005" : "SL-0008");
    if (!r.size) r.add("SL-0006");
    return [...r];
  }

  function utama(label) {                    // gangguan dominan
    const rk = l => LV.indexOf(l || "Normal");
    const a = rk(label.kecemasan), d = rk(label.depresi);
    if (a === 0 && d === 0) return { gangguan: "Tidak ada gangguan", level: "Normal" };
    return d >= a ? { gangguan: "Depresi", kode: "GP-02", level: label.depresi } : { gangguan: "Kecemasan", kode: "GP-01", level: label.kecemasan };
  }

  /* ---------------- Evaluasi ---------------- */
  function metrik(pairs) {                   // pairs [{y, yhat}]
    const kelas = LV;
    const cm = kelas.map(() => kelas.map(() => 0));
    pairs.forEach(p => { const i = kelas.indexOf(p.y), j = kelas.indexOf(p.yhat); if (i >= 0 && j >= 0) cm[i][j]++; });
    const per = kelas.map((k, i) => {
      const tp = cm[i][i], fn = sum(cm[i]) - tp, fp = sum(cm.map(r => r[i])) - tp;
      const prec = tp + fp ? tp / (tp + fp) : 0, rec = tp + fn ? tp / (tp + fn) : 0;
      return { kelas: k, n: tp + fn, prec, rec, f1: prec + rec ? 2 * prec * rec / (prec + rec) : 0 };
    });
    const ada = per.filter(p => p.n > 0);
    const benar = pairs.filter(p => p.y === p.yhat).length;
    const dekat = pairs.filter(p => Math.abs(kelas.indexOf(p.y) - kelas.indexOf(p.yhat)) <= 1).length;
    return { n: pairs.length, akurasi: pairs.length ? benar / pairs.length : 0, akurasiToleransi: pairs.length ? dekat / pairs.length : 0, macroF1: ada.length ? sum(ada.map(p => p.f1)) / ada.length : 0, per, cm, kelas };
  }

  function loocv(kasus, opt) {
    const aktif = kasus.filter(k => k.status !== "arsip");
    const out = { kecemasan: [], depresi: [] };
    aktif.forEach(k => {
      const sisa = aktif.filter(x => x !== k);
      const h = retrieve(k.fitur, sisa, opt);
      ["kecemasan", "depresi"].forEach(dim => {
        if (!k.label[dim]) return;
        out[dim].push({ id: k.id, y: k.label[dim], yhat: prediksiKNN(h, dim, opt.k || 1), sim: h[0] ? h[0].nilai : 0 });
      });
    });
    return { kecemasan: metrik(out.kecemasan), depresi: metrik(out.depresi), raw: out };
  }

  function holdout(kasus, opt, rasioUji, seed) {
    const aktif = kasus.filter(k => k.status !== "arsip");
    const rnd = mulberry(seed || 7);
    const acak = aktif.map(k => ({ k, r: rnd() })).sort((a, b) => a.r - b.r).map(x => x.k);
    const nUji = Math.max(1, Math.round(acak.length * rasioUji));
    const uji = acak.slice(0, nUji), latih = acak.slice(nUji);
    const out = { kecemasan: [], depresi: [] };
    uji.forEach(k => {
      const h = retrieve(k.fitur, latih, opt);
      ["kecemasan", "depresi"].forEach(dim => { if (k.label[dim]) out[dim].push({ id: k.id, y: k.label[dim], yhat: prediksiKNN(h, dim, opt.k || 1) }); });
    });
    return { nLatih: latih.length, nUji: uji.length, kecemasan: metrik(out.kecemasan), depresi: metrik(out.depresi), raw: out };
  }

  // Bandingkan aturan ambang instrumen vs label (validasi konsistensi)
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- Kalkulator klinis HD [tambahan] ---------------- */
  function urr(pre, post) { if (!pre || post == null) return null; return (pre - post) / pre * 100; }
  function ktv(pre, post, jam, ufL, bbPost) {  // Daugirdas generasi II
    if (!pre || !post || !jam || !bbPost) return null;
    const R = post / pre;
    return -Math.log(R - 0.008 * jam) + (4 - 3.5 * R) * (ufL || 0) / bbPost;
  }
  function idwg(bbPre, bbKering) { if (!bbPre || !bbKering) return null; return (bbPre - bbKering) / bbKering * 100; }
  function flagLab(key, v) {
    const d = KB.lab.find(l => l.key === key);
    if (!d || v === "" || v == null || isNaN(v)) return null;
    v = Number(v);
    if (d.kritis != null && v >= d.kritis) return { s: "kritis", t: "Kritis tinggi" };
    if (d.kritisRendah != null && v <= d.kritisRendah) return { s: "kritis", t: "Kritis rendah" };
    if (d.tinggi != null && v > d.tinggi) return { s: "tinggi", t: "Tinggi" };
    if (d.rendah != null && v < d.rendah) return { s: "rendah", t: "Rendah" };
    return { s: "normal", t: "Dalam target" };
  }
  function umurDari(tgl) { if (!tgl) return null; const d = new Date(tgl), n = new Date(); let u = n.getFullYear() - d.getFullYear(); if (n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) u--; return u; }

  return { sum, levelDari, skorHARS, kelompokDariSub, skorBDI, skorMSPSS, ekstrakFitur, gejalaGK, smc, retrieve, peluangPerLevel, prediksiKNN, aturanPPDGJ, redFlag, rekomendasiSolusi, utama, metrik, loocv, holdout, mulberry, urr, ktv, idwg, flagLab, umurDari };
})();
