/* =====================================================================
   PENYIMPANAN DATA (localStorage) + data awal + jejak audit
   Prototipe: data tersimpan di peramban ini saja. Implementasi rumah
   sakit memerlukan server + basis data terenkripsi (AES-256) dan TLS 1.3.
   ===================================================================== */
window.Store = (function () {
  const KEY = "spkk_hd_v1";
  const KB = window.KB, E = window.Engine;
  let S = null;

  const now = () => new Date().toISOString();
  const hariLalu = (n, jam) => { const d = new Date(); d.setDate(d.getDate() - n); if (jam != null) d.setHours(jam, 0, 0, 0); return d.toISOString(); };
  const pad = (n, l = 3) => String(n).padStart(l, "0");

  function nextId(prefix, list, field = "id") {
    let max = 0;
    list.forEach(x => { const m = String(x[field] || "").match(/(\d+)$/); if (m) max = Math.max(max, +m[1]); });
    return prefix + pad(max + 1);
  }

  /* -------- Bangun kasus dari dataset penelitian -------- */
  function kasusDariDataset(A) {
    return window.DATASET_PENELITIAN.map((r, i) => {
      const p = { hars: r.hars, bdi: r.bdi, mspss: r.mspss };
      const kec = r.hars ? E.skorHARS(r.hars, A).level : null;
      const dep = E.skorBDI(r.bdi, A).level;
      const ds = E.skorMSPSS(r.mspss, A).level;
      return {
        id: "K" + pad(i + 1), sumber: "penelitian", ref: r.kode, status: "aktif",
        demo: { jk: r.jk, umur: r.umur, status: r.status, pendidikan: r.pendidikan, pekerjaan: r.pekerjaan, jaminan: r.jaminan, lamaHD: r.lamaHD },
        hars: r.hars, bdi: r.bdi, mspss: r.mspss,
        fitur: E.ekstrakFitur(p, A),
        label: { kecemasan: kec, depresi: dep, dukungan: ds },
        solusi: E.rekomendasiSolusi(kec, dep, ds), catatan: "",
        diverifikasi: "Data tesis RS Condong Catur (label dari skor instrumen)", dibuat: "2017-12-01T00:00:00.000Z"
      };
    });
  }

  /* -------- Distribusi skor kelompok HARS ke sub-gejala (untuk data demo) */
  function subDariKelompok(kel) {
    return KB.hars.map((h, gi) => {
      const arr = h.sub.map(() => 0); let sisa = kel[gi] || 0, j = 0;
      while (sisa > 0) { if (arr[j % arr.length] < 4) { arr[j % arr.length]++; sisa--; } j++; if (j > 400) break; }
      return arr;
    });
  }

  function penilaianDemo(id, pasienId, hari, kel, bdi, mspss, pengisi, oleh) {
    const harsSub = subDariKelompok(kel);
    return { id, pasienId, tanggal: hariLalu(hari, 9), mulai: hariLalu(hari, 9), harsSub, hars: E.kelompokDariSub(harsSub), bdi, mspss, pengisiMSPSS: pengisi, oleh, catatan: "" };
  }

  function seed() {
    const A = JSON.parse(JSON.stringify(KB.ambangDefault));
    const users = [
      { id: "U001", nama: "Admin Unit Hemodialisis", username: "admin", level: "admin", jabatan: "Staf administrasi unit HD" },
      { id: "U002", nama: "Ns. Rina Kartika, S.Kep", username: "perawat", level: "paramedis", jabatan: "Perawat unit hemodialisis" },
      { id: "U003", nama: "dr. Andi Pratama, Sp.PD", username: "dokter", level: "paramedis", jabatan: "Dokter penyakit dalam" },
      { id: "U004", nama: "dr. Sari Wulandari, Sp.KJ", username: "pakar", level: "pakar", jabatan: "Dokter spesialis kedokteran jiwa" },
      { id: "U005", nama: "Dewi Lestari, M.Psi., Psikolog", username: "psikolog", level: "pakar", jabatan: "Psikolog klinis" },
      { id: "U006", nama: "Budi Santoso", username: "pasien", level: "pasien", jabatan: "Pasien HD", pasienId: "PS001" }
    ];
    const pasien = [
      { id: "PS001", kode: "P-2026-001-HD", rm: "RM-102931", nama: "Budi Santoso", jk: "L", tglLahir: "1974-03-12", pendidikan: "SMA", pekerjaan: "Wiraswasta", status: "Menikah", alamat: "Jl. Kaliurang Km 9, Sleman", hp: "0812-0000-1101", jaminan: "BPJS", pendamping: "Istri", statusPasien: "Tetap", mulaiHD: hariLalu(250).slice(0, 10), lamaHD: 8, frekuensi: "2x seminggu", durasi: 4.5, akses: "AV Fistula", jadwal: ["Sen", "Kam"], shift: "Pagi", etiologi: "Hipertensi", komorbid: "Hipertensi", bbKering: 62, obat: "Amlodipine 10 mg, asam folat, CaCO3", riwayatPsikiatri: "Tidak ada", keluarga: "Ny. Sri (istri) – 0812-0000-1102",
        lab: [{ tanggal: hariLalu(40).slice(0, 10), ureumPre: 168, ureumPost: 52, kreatinin: 10.2, hb: 9.1, kalium: 5.3, natrium: 137, albumin: 3.6, fosfat: 5.9, kalsium: 8.6, bbPre: 64.6, bbPost: 62.3, uf: 2.3, td: "158/92" }, { tanggal: hariLalu(9).slice(0, 10), ureumPre: 172, ureumPost: 50, kreatinin: 10.6, hb: 9.6, kalium: 5.6, natrium: 136, albumin: 3.5, fosfat: 5.6, kalsium: 8.8, bbPre: 64.9, bbPost: 62.4, uf: 2.5, td: "150/90" }] },
      { id: "PS002", kode: "P-2026-002-HD", rm: "RM-104410", nama: "Siti Aminah", jk: "P", tglLahir: "1979-08-02", pendidikan: "SMP", pekerjaan: "IRT", status: "Menikah", alamat: "Condongcatur, Depok, Sleman", hp: "0813-0000-2201", jaminan: "BPJS", pendamping: "Suami", statusPasien: "Tetap", mulaiHD: hariLalu(610).slice(0, 10), lamaHD: 20, frekuensi: "2x seminggu", durasi: 4, akses: "AV Fistula", jadwal: ["Sel", "Jum"], shift: "Siang", etiologi: "Diabetes melitus", komorbid: "DM tipe 2", bbKering: 51, obat: "Insulin basal, EPO 2x/minggu", riwayatPsikiatri: "Tidak ada", keluarga: "Tn. Wahid (suami)",
        lab: [{ tanggal: hariLalu(6).slice(0, 10), ureumPre: 190, ureumPost: 70, kreatinin: 8.9, hb: 8.2, kalium: 6.1, natrium: 133, albumin: 3.1, fosfat: 6.3, kalsium: 8.1, bbPre: 54.1, bbPost: 51.4, uf: 2.7, td: "146/84" }] },
      { id: "PS003", kode: "P-2026-003-HD", rm: "RM-105002", nama: "Agus Wijaya", jk: "L", tglLahir: "1962-11-21", pendidikan: "S1", pekerjaan: "Pensiunan", status: "Menikah", alamat: "Ngaglik, Sleman", hp: "0815-0000-3301", jaminan: "BPJS", pendamping: "Anak", statusPasien: "Tetap", mulaiHD: hariLalu(1100).slice(0, 10), lamaHD: 36, frekuensi: "2x seminggu", durasi: 4.5, akses: "AV Graft", jadwal: ["Rab", "Sab"], shift: "Pagi", etiologi: "Glomerulonefritis", komorbid: "-", bbKering: 70, obat: "Bisoprolol, sevelamer", riwayatPsikiatri: "Tidak ada", keluarga: "Andi (anak)", lab: [] },
      { id: "PS004", kode: "P-2026-004-HD", rm: "RM-108877", nama: "Rahmawati", jk: "P", tglLahir: "1987-05-15", pendidikan: "D3", pekerjaan: "PNS", status: "Menikah", alamat: "Kota Magelang (traveling)", hp: "0817-0000-4401", jaminan: "BPJS", pendamping: "Sendirian", statusPasien: "Traveling", mulaiHD: hariLalu(400).slice(0, 10), lamaHD: 13, frekuensi: "2x seminggu", durasi: 4, akses: "Kateter Double Lumen (CDL)", jadwal: ["Sen", "Kam"], shift: "Sore", etiologi: "Lainnya / tidak diketahui", komorbid: "-", bbKering: 48, obat: "-", riwayatPsikiatri: "-", keluarga: "-", lab: [] },
      { id: "PS005", kode: "P-2026-005-HD", rm: "RM-109310", nama: "Hendra Gunawan", jk: "L", tglLahir: "1997-01-30", pendidikan: "SMA", pekerjaan: "Swasta", status: "Belum Menikah", alamat: "Mlati, Sleman", hp: "0819-0000-5501", jaminan: "BPJS", pendamping: "Orang Tua", statusPasien: "Tetap", mulaiHD: hariLalu(95).slice(0, 10), lamaHD: 3, frekuensi: "2x seminggu", durasi: 4, akses: "Kateter Double Lumen (CDL)", jadwal: ["Sel", "Jum"], shift: "Pagi", etiologi: "Hipertensi", komorbid: "Hipertensi", bbKering: 66, obat: "Amlodipine", riwayatPsikiatri: "-", keluarga: "Ibu Yati – 0819-0000-5502", lab: [{ tanggal: hariLalu(3).slice(0, 10), ureumPre: 210, ureumPost: 88, kreatinin: 12.8, hb: 8.8, kalium: 5.4, natrium: 138, albumin: 3.8, fosfat: 5.2, kalsium: 8.9, bbPre: 69.4, bbPost: 66.6, uf: 2.8, td: "170/100" }] }
    ];
    const z = n => Array(n).fill(0);
    const penilaian = [
      penilaianDemo("PN001", "PS001", 30, [1, 3, 0, 4, 2, 2, 1, 1, 1, 1, 2, 0, 1, 0], [1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0], [5, 5, 6, 6, 5, 4, 4, 6, 4, 5, 6, 4], "Istri", "U002"),
      penilaianDemo("PN002", "PS002", 2, [3, 6, 1, 8, 3, 6, 2, 3, 1, 2, 4, 1, 2, 0], [2, 2, 1, 2, 2, 0, 1, 1, 1, 2, 1, 2, 1, 1, 2, 2, 2, 1, 1, 1, 1], [3, 3, 4, 3, 3, 2, 2, 3, 2, 3, 3, 2], "Suami", "U002"),
      penilaianDemo("PN003", "PS005", 1, [4, 8, 3, 9, 3, 2, 3, 2, 4, 3, 3, 0, 3, 3], [1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0], [6, 6, 6, 6, 5, 4, 4, 5, 4, 6, 6, 4], "Orang Tua", "U003")
    ];
    penilaian[0].mulai = hariLalu(30, 8);
    const kasus = kasusDariDataset(A);
    const S0 = { v: 1, pengaturan: { ambang: A, bobot: {}, metode: "smc", k: 1, unit: "Unit Hemodialisis – RS (prototipe)" }, users, pasien, penilaian, diagnosa: [], kasus, solusi: JSON.parse(JSON.stringify(KB.solusi)), gangguan: JSON.parse(JSON.stringify(KB.gangguan)), audit: [], jurnal: [], penerimaan: [], sesi: null };
    // Diagnosa demo: PS001 sudah diverifikasi pakar, PS002 & PS005 menunggu
    S = S0;
    const d1 = jalankanDiagnosa("PN001", "U002", "smc", hariLalu(30, 9));
    Object.assign(d1, { status: "terverifikasi", final: { kecemasan: d1.prediksi.kecemasan, depresi: d1.prediksi.depresi, solusi: d1.solusi.slice(), catatan: "Sesuai rekomendasi sistem. Edukasi relaksasi oleh perawat." }, verifikator: "U004", diverifikasi: hariLalu(29, 11), sesuai: true, disimpanKeBasis: d1.top && d1.top.nilai < A.retain });
    if (d1.disimpanKeBasis) retainDari(d1, hariLalu(29, 11));
    jalankanDiagnosa("PN002", "U002", "smc", hariLalu(2, 10));
    jalankanDiagnosa("PN003", "U003", "smc", hariLalu(1, 10));
    S.jurnal = [6, 5, 4, 3, 2, 1, 0].map((h, i) => ({ id: "J" + pad(i + 1), pasienId: "PS001", tanggal: hariLalu(h).slice(0, 10), mood: [3, 3, 2, 3, 4, 3, 4][i], tidur: [5, 6, 4, 5, 6, 6, 7][i], cairan: [700, 850, 1000, 650, 800, 750, 700][i], bb: [63.1, 63.6, 64.4, 62.5, 63.0, 63.7, 64.1][i], catatan: "" }));
    S.audit = [];
    log("Sistem", "Inisialisasi data awal (42 kasus penelitian, 5 pasien demo)");
    return S;
  }

  /* -------- Diagnosa CBR (dipakai juga oleh halaman) -------- */
  function jalankanDiagnosa(penilaianId, userId, metode, waktu, fiturManual) {
    const A = S.pengaturan.ambang;
    const pn = S.penilaian.find(p => p.id === penilaianId);
    const fitur = fiturManual || E.ekstrakFitur(pn, A);
    const hasil = E.retrieve(fitur, S.kasus, { metode, bobot: S.pengaturan.bobot });
    const k = S.pengaturan.k || 1;
    const prediksi = { kecemasan: E.prediksiKNN(hasil, "kecemasan", k), depresi: E.prediksiKNN(hasil, "depresi", k) };
    const top = hasil[0] ? { kasusId: hasil[0].kasus.id, nilai: hasil[0].nilai, m11: hasil[0].m11, m10: hasil[0].m10, m01: hasil[0].m01, m00: hasil[0].m00 } : null;
    const ds = E.skorMSPSS(pn.mspss, A).level;
    const d = {
      id: nextId("DG", S.diagnosa), pasienId: pn.pasienId, penilaianId, tanggal: waktu || now(), oleh: userId, metode, k,
      fitur, gk: E.gejalaGK(pn.harsSub),
      top, peringkat: hasil.slice(0, 10).map(h => ({ kasusId: h.kasus.id, nilai: h.nilai, m11: h.m11, m10: h.m10, m01: h.m01, m00: h.m00 })),
      peluang: { kecemasan: E.peluangPerLevel(hasil, "kecemasan"), depresi: E.peluangPerLevel(hasil, "depresi") },
      prediksi, dukungan: ds,
      perluRevisi: !top || top.nilai < A.reuse,
      solusi: hasil[0] && hasil[0].nilai >= A.reuse ? hasil[0].kasus.solusi.slice() : E.rekomendasiSolusi(prediksi.kecemasan, prediksi.depresi, ds),
      redFlag: E.redFlag(pn.bdi), status: "menunggu"
    };
    S.diagnosa.push(d);
    return d;
  }

  function retainDari(d, waktu) {
    const pn = S.penilaian.find(p => p.id === d.penilaianId);
    const ps = S.pasien.find(p => p.id === d.pasienId);
    const k = {
      id: nextId("K", S.kasus), sumber: "retain", ref: d.id, status: "aktif",
      demo: { jk: ps.jk, umur: E.umurDari(ps.tglLahir), status: ps.status, pendidikan: ps.pendidikan, pekerjaan: ps.pekerjaan, jaminan: ps.jaminan, lamaHD: ps.lamaHD },
      hars: pn.hars, bdi: pn.bdi, mspss: pn.mspss, fitur: d.fitur,
      label: { kecemasan: d.final.kecemasan, depresi: d.final.depresi, dukungan: d.dukungan },
      solusi: d.final.solusi, catatan: d.final.catatan || "", diverifikasi: (S.users.find(u => u.id === d.verifikator) || {}).nama, dibuat: waktu || now()
    };
    S.kasus.push(k);
    d.kasusBaru = k.id;
    return k;
  }

  /* -------- Persistensi -------- */
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); if (S && S.v === 1) return S; } } catch (e) { console.warn(e); }
    seed(); save(); return S;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.warn("Gagal menyimpan", e); } }
  function reset() { localStorage.removeItem(KEY); seed(); save(); }
  function user() { return S.sesi ? S.users.find(u => u.id === S.sesi.userId) : null; }
  function log(aksi, detail) {
    const u = S && S.sesi ? user() : null;
    S.audit.unshift({ waktu: now(), user: u ? u.nama : "Sistem", level: u ? u.level : "-", aksi, detail: detail || "" });
    if (S.audit.length > 1000) S.audit.length = 1000;
  }
  function rebuildFitur() {
    const A = S.pengaturan.ambang;
    S.kasus.forEach(k => {
      k.fitur = E.ekstrakFitur(k, A);
      if (k.sumber === "penelitian") { k.label.kecemasan = k.hars ? E.skorHARS(k.hars, A).level : null; k.label.depresi = E.skorBDI(k.bdi, A).level; k.label.dukungan = E.skorMSPSS(k.mspss, A).level; }
    });
  }

  return { get S() { return S; }, load, save, reset, seed, user, log, nextId, jalankanDiagnosa, retainDari, kasusDariDataset, rebuildFitur, now, KEY };
})();
