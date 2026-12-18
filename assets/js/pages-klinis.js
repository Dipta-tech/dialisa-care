/* =====================================================================
   HALAMAN KLINIS: Beranda, Pasien, Penilaian, Diagnosa, Verifikasi, Laporan
   ===================================================================== */
(function () {
  const { esc, ico, $, $$, tgl, jam, pct, num, lvlBadge, dsBadge, toast, modal, konfirmasi } = UI;
  const E = Engine, KB = window.KB;
  const S = () => Store.S;
  const A = () => S().pengaturan.ambang;

  /* ---------------- helper bersama ---------------- */
  const H = window.H = {
    pasien: id => S().pasien.find(p => p.id === id),
    user: id => S().users.find(u => u.id === id) || { nama: "-" },
    penilaianPasien: pid => S().penilaian.filter(p => p.pasienId === pid).sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    diagnosaPasien: pid => S().diagnosa.filter(d => d.pasienId === pid).sort((a, b) => b.tanggal.localeCompare(a.tanggal)),
    skor(pn) { return { hars: E.skorHARS(pn.hars, A()), bdi: E.skorBDI(pn.bdi, A()), mspss: E.skorMSPSS(pn.mspss, A()) }; },
    umur: p => E.umurDari(p.tglLahir),
    labTerakhir: p => (p.lab || []).slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal))[0],
    solusi: kode => S().solusi.find(s => s.kode === kode) || { kode, teks: "(solusi tidak ditemukan)" },
    finalAtauPrediksi: d => d.final || d.prediksi,
    statusBadge(d) {
      return d.status === "terverifikasi" ? `<span class="b ok">${ico("check", 12)} Terverifikasi</span>` : d.status === "ditolak" ? `<span class="b bad">Ditolak</span>` : `<span class="b warn">Menunggu pakar</span>`;
    },
    rfBadge: rf => rf ? `<span class="b ${rf.level === "darurat" ? "bad" : "warn"}">${ico("alert", 12)} ${rf.level === "darurat" ? "Red flag" : "Waspada"}</span>` : "",
    head: (judul, desk, aksi = "") => `<div class="pagehead"><div><h1>${judul}</h1>${desk ? `<p>${desk}</p>` : ""}</div><span class="sp"></span><div class="row no-print">${aksi}</div></div>`,
    ok() { Store.save(); }
  };

  /* ===================================================== BERANDA */
  Pages.beranda = {
    judul: "Beranda",
    render(v, { u }) {
      const s = S();
      const menunggu = s.diagnosa.filter(d => d.status === "menunggu");
      const rf = s.diagnosa.filter(d => d.redFlag && d.status === "menunggu");
      const ver = s.diagnosa.filter(d => d.status === "terverifikasi");
      const conc = ver.length ? ver.filter(d => d.sesuai).length / ver.length : null;
      const kasusAktif = s.kasus.filter(k => k.status !== "arsip");
      const hari = KB.opsi.hari[(new Date().getDay() + 6) % 7];
      const jadwal = s.pasien.filter(p => (p.jadwal || []).includes(hari));
      const labKritis = [];
      s.pasien.forEach(p => { const l = H.labTerakhir(p); if (!l) return; KB.lab.forEach(d => { const f = E.flagLab(d.key, l[d.key]); if (f && f.s === "kritis" || (d.key === "kalium" && l.kalium > 6)) labKritis.push({ p, d, v: l[d.key] }); }); });
      const durasi = ver.filter(d => d.diverifikasi).map(d => { const pn = s.penilaian.find(x => x.id === d.penilaianId); return pn && pn.mulai ? (new Date(d.diverifikasi) - new Date(pn.mulai)) / 36e5 : null; }).filter(x => x != null);
      const cnt = (dim) => KB.level.map(l => kasusAktif.filter(k => k.label[dim] === l).length);
      v.innerHTML = H.head(`Selamat datang, ${esc(u.nama.split(",")[0])}`, `Ringkasan unit hemodialisis per ${tgl(new Date().toISOString())}. Sistem bekerja dengan prinsip <i>solicited advice</i>: rekomendasi muncul setelah data dimasukkan, keputusan akhir tetap pada tenaga kesehatan.`,
        `<a class="btn" href="#/pasien/baru">${ico("plus", 15)} Pasien baru</a><a class="btn pri" href="#/penilaian/baru">${ico("clip", 15)} Penilaian baru</a>`) +
        (rf.length ? `<div class="alert bad">${ico("alert", 20)}<div><b>Peringatan otomatis (unsolicited alert): ${rf.length} pasien dengan indikasi risiko menyakiti diri</b>${rf.map(d => `<a href="#/diagnosa/${d.id}">${esc(H.pasien(d.pasienId).nama)}</a> – ${esc(d.redFlag.pesan)}`).join("<br>")}<br><small>Jalankan protokol krisis dan rujukan psikiatri darurat sebelum melanjutkan terapi reguler.</small></div></div>` : "") +
        (labKritis.length ? `<div class="alert warn">${ico("flask", 20)}<div><b>Nilai laboratorium perlu perhatian</b>${labKritis.map(x => `<a href="#/pasien/${x.p.id}">${esc(x.p.nama)}</a>: ${x.d.nama} ${x.v} ${x.d.satuan}`).join("<br>")}</div></div>` : "") +
        `<div class="grid g4" style="margin-bottom:16px">
          <div class="stat"><div class="k">Pasien terdaftar</div><div class="v">${s.pasien.length}</div><div class="s">${s.pasien.filter(p => p.statusPasien === "Traveling").length} pasien traveling</div></div>
          <div class="stat ${menunggu.length ? "hot" : ""}"><div class="k">Menunggu verifikasi</div><div class="v">${menunggu.length}</div><div class="s">${rf.length} dengan red flag</div></div>
          <div class="stat"><div class="k">Basis kasus aktif</div><div class="v">${kasusAktif.length}</div><div class="s">${kasusAktif.filter(k => k.sumber === "retain").length} hasil retain</div></div>
          <div class="stat"><div class="k">Concordance rate</div><div class="v">${conc == null ? "–" : pct(conc)}</div><div class="s">${ver.length} keputusan pakar · rata-rata ${durasi.length ? num(durasi.reduce((a, b) => a + b, 0) / durasi.length, 1) + " jam" : "–"} asesmen→terapi</div></div>
        </div>
        <div class="grid g-21">
          <div class="card"><div class="hd"><h3>Distribusi tingkat gangguan pada basis kasus</h3><span class="sp"></span><a class="btn sm" href="#/dataset">Lihat dataset</a></div>
            ${UI.grouped(KB.level, [{ nama: "Kecemasan (HARS)", warna: "#b7791f", nilai: cnt("kecemasan") }, { nama: "Depresi (BDI)", warna: "#0f6d64", nilai: cnt("depresi") }])}
          </div>
          <div class="card"><h3>${ico("cal")} Jadwal HD hari ini (${hari})</h3>
            ${jadwal.length ? `<table class="tbl-compact"><tbody>${jadwal.map(p => `<tr class="click" onclick="location.hash='#/pasien/${p.id}'"><td><b>${esc(p.nama)}</b><br><small>${esc(p.shift)} · ${esc(p.akses)}</small></td><td>${p.statusPasien === "Traveling" ? '<span class="b info">Traveling</span>' : ""}</td></tr>`).join("")}</tbody></table>` : '<p class="muted">Tidak ada pasien terjadwal hari ini.</p>'}
          </div>
        </div>
        <div class="grid g2">
          <div class="card"><div class="hd"><h3>Diagnosa terbaru</h3><span class="sp"></span><a class="btn sm" href="#/diagnosa">Semua</a></div>${tabelDiagnosa(s.diagnosa.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal)).slice(0, 6))}</div>
          <div class="card"><div class="hd"><h3>Aktivitas terakhir</h3><span class="sp"></span>${u.level !== "paramedis" ? '<a class="btn sm" href="#/audit">Jejak audit</a>' : ""}</div>
            <table class="tbl-compact"><tbody>${s.audit.slice(0, 8).map(a => `<tr><td style="white-space:nowrap"><small>${jam(a.waktu)}</small></td><td><b>${esc(a.aksi)}</b><br><small>${esc(a.user)} · ${esc(a.detail)}</small></td></tr>`).join("")}</tbody></table></div>
        </div>`;
    }
  };

  function tabelDiagnosa(list) {
    if (!list.length) return '<p class="muted">Belum ada diagnosa.</p>';
    return `<div class="tbl-wrap"><table><thead><tr><th>Tanggal</th><th>Pasien</th><th>Kecemasan</th><th>Depresi</th><th class="num">Sim.</th><th>Status</th></tr></thead><tbody>${list.map(d => {
      const f = H.finalAtauPrediksi(d), p = H.pasien(d.pasienId) || {};
      return `<tr class="click" onclick="location.hash='#/diagnosa/${d.id}'"><td><small>${tgl(d.tanggal)}</small></td><td><b>${esc(p.nama)}</b> ${H.rfBadge(d.redFlag)}</td><td>${lvlBadge(f.kecemasan)}</td><td>${lvlBadge(f.depresi)}</td><td class="num">${d.top ? pct(d.top.nilai) : "-"}</td><td>${H.statusBadge(d)}</td></tr>`;
    }).join("")}</tbody></table></div>`;
  }
  H.tabelDiagnosa = tabelDiagnosa;

  /* ===================================================== PASIEN */
  Pages.pasien = {
    judul: "Data Pasien",
    render(v, { seg, q, u }) {
      if (seg[1] === "baru" || seg[2] === "ubah") return formPasien(v, seg[1] === "baru" ? null : H.pasien(seg[1]), u);
      if (seg[1]) return detailPasien(v, H.pasien(seg[1]), q.tab || "profil", u);
      const ubah = u.level !== "pakar" || true;
      v.innerHTML = H.head("Data Pasien", "Biodata pasien gagal ginjal kronis yang menjalani hemodialisis (Tabel 4.10 tesis), ditambah data klinis dan laboratorium untuk integrasi rekam medis elektronik.",
        `<button class="btn" id="fhirBtn">${ico("up", 15)} Impor dari RME (FHIR)</button><a class="btn pri" href="#/pasien/baru">${ico("plus", 15)} Tambah pasien</a>`) +
        `<div class="card"><div class="row" style="margin-bottom:12px"><input id="cari" placeholder="Cari nama, kode, atau no. RM…" style="max-width:320px"><select id="fStatus" style="max-width:180px"><option value="">Semua status</option><option>Tetap</option><option>Traveling</option></select></div><div id="tbl"></div></div>`;
      const draw = () => {
        const k = $("#cari").value.toLowerCase(), st = $("#fStatus").value;
        const list = S().pasien.filter(p => (!k || (p.nama + p.kode + p.rm).toLowerCase().includes(k)) && (!st || p.statusPasien === st));
        $("#tbl").innerHTML = `<div class="tbl-wrap"><table><thead><tr><th>Kode / RM</th><th>Nama</th><th>JK / Umur</th><th>Terapi HD</th><th>Status</th><th>Penilaian terakhir</th><th>Diagnosa terakhir</th></tr></thead><tbody>${list.map(p => {
          const pn = H.penilaianPasien(p.id)[0], d = H.diagnosaPasien(p.id)[0], sk = pn && H.skor(pn), f = d && H.finalAtauPrediksi(d);
          return `<tr class="click" onclick="location.hash='#/pasien/${p.id}'"><td><code>${esc(p.kode)}</code><br><small>${esc(p.rm)}</small></td><td><b>${esc(p.nama)}</b><br><small>${esc(p.pendidikan)} · ${esc(p.pekerjaan)}</small></td><td>${p.jk} / ${H.umur(p)} th</td><td>${p.lamaHD} bln · ${esc(p.frekuensi)}<br><small>${(p.jadwal || []).join(", ")} ${esc(p.shift || "")}</small></td><td>${p.statusPasien === "Traveling" ? '<span class="b info">Traveling</span>' : '<span class="b grey">Tetap</span>'}</td><td>${pn ? `<small>${tgl(pn.tanggal)}</small><br>BDI ${sk.bdi.total} · HARS ${sk.hars.total}` : '<span class="muted">Belum ada</span>'}</td><td>${d ? `${lvlBadge(f.depresi)} ${lvlBadge(f.kecemasan)}<br>${H.statusBadge(d)} ${H.rfBadge(d.redFlag)}` : '<span class="muted">–</span>'}</td></tr>`;
        }).join("") || '<tr><td colspan="7" class="muted">Tidak ada data.</td></tr>'}</tbody></table></div>`;
      };
      $("#cari").oninput = draw; $("#fStatus").onchange = draw; draw();
      $("#fhirBtn").onclick = () => imporFHIR();
    }
  };

  function formPasien(v, p, u) {
    const baru = !p; const s = S();
    p = p || { id: Store.nextId("PS", s.pasien), kode: `P-${new Date().getFullYear()}-${String(s.pasien.length + 1).padStart(3, "0")}-HD`, rm: "RM-" + (100000 + Math.floor(Math.random() * 899999)), jadwal: [], lab: [], statusPasien: "Tetap", frekuensi: "2x seminggu", durasi: 4, jaminan: "BPJS" };
    const sel = (n, arr, val) => `<select name="${n}">${arr.map(o => `<option ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
    const o = KB.opsi;
    v.innerHTML = H.head(baru ? "Tambah Pasien" : "Ubah Data Pasien", "Kode pasien dan nomor rekam medis dibuat otomatis (uji black box Tabel 5.1). Kolom bertanda * wajib diisi.") +
      `<form id="fp" class="card"><fieldset><legend>Identitas & demografi</legend><div class="form">
        <label class="f">Kode pasien<input name="kode" value="${esc(p.kode)}" readonly></label>
        <label class="f">No. rekam medis *<input name="rm" value="${esc(p.rm)}" required></label>
        <label class="f full">Nama pasien *<input name="nama" value="${esc(p.nama || "")}" required></label>
        <label class="f">Jenis kelamin<select name="jk"><option value="L" ${p.jk === "L" ? "selected" : ""}>Laki-laki</option><option value="P" ${p.jk === "P" ? "selected" : ""}>Perempuan</option></select></label>
        <label class="f">Tanggal lahir *<input type="date" name="tglLahir" value="${esc(p.tglLahir || "")}" required><span class="hint" id="umurH"></span></label>
        <label class="f">Pendidikan terakhir${sel("pendidikan", o.pendidikan, p.pendidikan)}</label>
        <label class="f">Pekerjaan${sel("pekerjaan", o.pekerjaan, p.pekerjaan)}</label>
        <label class="f">Status pernikahan${sel("status", o.status, p.status)}</label>
        <label class="f">Jaminan kesehatan${sel("jaminan", o.jaminan, p.jaminan)}</label>
        <label class="f full">Alamat<input name="alamat" value="${esc(p.alamat || "")}"></label>
        <label class="f">No. HP<input name="hp" value="${esc(p.hp || "")}"></label>
        <label class="f">Kontak keluarga<input name="keluarga" value="${esc(p.keluarga || "")}"></label>
      </div></fieldset>
      <fieldset><legend>Terapi hemodialisis</legend><div class="form">
        <label class="f">Status pasien${sel("statusPasien", o.statusPasien, p.statusPasien)}<span class="hint">Traveling = pasien tidak tetap (saran koordinator perawat HD)</span></label>
        <label class="f">Mulai HD<input type="date" name="mulaiHD" value="${esc(p.mulaiHD || "")}"></label>
        <label class="f">Lama menjalani HD (bulan) *<input type="number" min="0" name="lamaHD" value="${p.lamaHD ?? ""}" required></label>
        <label class="f">Frekuensi terapi${sel("frekuensi", o.frekuensi, p.frekuensi)}</label>
        <label class="f">Durasi per sesi (jam)<input type="number" step="0.5" name="durasi" value="${p.durasi ?? 4}"></label>
        <label class="f">Akses vaskular${sel("akses", o.akses, p.akses)}</label>
        <label class="f">Shift${sel("shift", o.shift, p.shift)}</label>
        <label class="f">Pendamping saat terapi${sel("pendamping", o.pendamping, p.pendamping)}</label>
        <div class="f full"><span style="font-size:12.5px;color:var(--ink-2);font-weight:500">Jadwal HD</span><div class="opts">${o.hari.map(h => `<label class="opt"><input type="checkbox" name="jadwal" value="${h}" ${(p.jadwal || []).includes(h) ? "checked" : ""}><span>${h}</span></label>`).join("")}</div></div>
      </div></fieldset>
      <fieldset><legend>Riwayat klinis</legend><div class="form">
        <label class="f">Etiologi GGK${sel("etiologi", o.etiologi, p.etiologi)}</label>
        <label class="f">Komorbid<input name="komorbid" value="${esc(p.komorbid || "")}"></label>
        <label class="f">Berat badan kering (kg)<input type="number" step="0.1" name="bbKering" value="${p.bbKering ?? ""}"></label>
        <label class="f full">Obat yang sedang dikonsumsi<input name="obat" value="${esc(p.obat || "")}"></label>
        <label class="f full">Riwayat gangguan psikiatri<input name="riwayatPsikiatri" value="${esc(p.riwayatPsikiatri || "")}"></label>
      </div></fieldset>
      <div class="row"><button class="btn pri">${ico("check", 15)} Simpan</button><a class="btn" href="#/pasien${baru ? "" : "/" + p.id}">Batal</a></div></form>`;
    const f = $("#fp");
    const upd = () => { const um = E.umurDari(f.tglLahir.value); $("#umurH").textContent = um != null ? "Umur " + um + " tahun" : ""; if (f.mulaiHD.value) { const m = Math.max(0, Math.round((Date.now() - new Date(f.mulaiHD.value)) / 2629746000)); f.lamaHD.value = m; } };
    f.tglLahir.oninput = upd; f.mulaiHD.oninput = upd; upd();
    f.onsubmit = e => {
      e.preventDefault();
      const d = UI.formData(f); d.jadwal = [].concat(d.jadwal || []); d.lamaHD = +d.lamaHD; d.durasi = +d.durasi; d.bbKering = d.bbKering ? +d.bbKering : null;
      Object.assign(p, d);
      if (baru) S().pasien.push(p);
      Store.log(baru ? "Tambah pasien" : "Ubah pasien", p.kode + " " + p.nama); H.ok();
      toast("Data pasien tersimpan"); App.go("pasien/" + p.id);
    };
  }

  function detailPasien(v, p, tab, u) {
    if (!p) { v.innerHTML = '<div class="card">Pasien tidak ditemukan.</div>'; return; }
    const pn = H.penilaianPasien(p.id), dg = H.diagnosaPasien(p.id);
    v.innerHTML = H.head(esc(p.nama), `<code>${esc(p.kode)}</code> · ${esc(p.rm)} · ${p.jk === "L" ? "Laki-laki" : "Perempuan"}, ${H.umur(p)} tahun · HD ${p.lamaHD} bulan (${esc(p.frekuensi)}) ${p.statusPasien === "Traveling" ? '<span class="b info">Traveling</span>' : ""}`,
      `<a class="btn" href="#/pasien/${p.id}/ubah">${ico("edit", 15)} Ubah</a><button class="btn" id="fhirX">${ico("dl", 15)} Ekspor FHIR</button><a class="btn pri" href="#/penilaian/baru?pasien=${p.id}">${ico("clip", 15)} Penilaian baru</a>`) +
      `<div class="tabs">${[["profil", "Profil"], ["lab", "Klinis & Laboratorium"], ["riwayat", "Riwayat Penilaian & Diagnosa"]].map(t => `<button data-t="${t[0]}" class="${tab === t[0] ? "on" : ""}">${t[1]}</button>`).join("")}</div><div id="tb"></div>`;
    $$(".tabs button").forEach(b => b.onclick = () => App.go(`pasien/${p.id}?tab=${b.dataset.t}`));
    $("#fhirX").onclick = () => { UI.download(p.kode + "-fhir.json", JSON.stringify(keFHIR(p), null, 2)); Store.log("Ekspor FHIR", p.kode); H.ok(); };
    const tb = $("#tb");
    if (tab === "profil") {
      const row = (k, val) => `<tr><th style="width:38%;position:static">${k}</th><td>${esc(val ?? "-") || "-"}</td></tr>`;
      tb.innerHTML = `<div class="grid g2"><div class="card"><h3>Identitas</h3><table class="tbl-compact"><tbody>${row("Tanggal lahir", tgl(p.tglLahir))}${row("Pendidikan", p.pendidikan)}${row("Pekerjaan", p.pekerjaan)}${row("Status pernikahan", p.status)}${row("Alamat", p.alamat)}${row("No. HP", p.hp)}${row("Jaminan", p.jaminan)}${row("Kontak keluarga", p.keluarga)}</tbody></table></div>
        <div class="card"><h3>Terapi & klinis</h3><table class="tbl-compact"><tbody>${row("Mulai HD", tgl(p.mulaiHD))}${row("Lama HD", p.lamaHD + " bulan")}${row("Frekuensi / durasi", p.frekuensi + " · " + p.durasi + " jam")}${row("Jadwal", (p.jadwal || []).join(", ") + " – " + (p.shift || ""))}${row("Akses vaskular", p.akses)}${row("Pendamping terapi", p.pendamping)}${row("Etiologi / komorbid", (p.etiologi || "-") + " / " + (p.komorbid || "-"))}${row("Berat badan kering", p.bbKering ? p.bbKering + " kg" : "-")}${row("Obat", p.obat)}${row("Riwayat psikiatri", p.riwayatPsikiatri)}</tbody></table></div></div>`;
    } else if (tab === "lab") {
      const labs = (p.lab || []).slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      const L = labs[0];
      const kart = L ? (() => {
        const u1 = E.urr(L.ureumPre, L.ureumPost), k1 = E.ktv(L.ureumPre, L.ureumPost, p.durasi, L.uf, L.bbPost), i1 = E.idwg(L.bbPre, p.bbKering);
        return `<div class="grid g3" style="margin-bottom:14px">
          <div class="stat"><div class="k">URR</div><div class="v">${u1 == null ? "–" : num(u1, 0) + "%"}</div><div class="s">Target ≥ 65% ${u1 != null ? (u1 >= 65 ? '<span class="b ok">adekuat</span>' : '<span class="b bad">kurang</span>') : ""}</div></div>
          <div class="stat"><div class="k">spKt/V (Daugirdas II)</div><div class="v">${k1 == null ? "–" : num(k1, 2)}</div><div class="s">Target ≥ 1,2 ${k1 != null ? (k1 >= 1.2 ? '<span class="b ok">adekuat</span>' : '<span class="b bad">kurang</span>') : ""}</div></div>
          <div class="stat"><div class="k">IDWG</div><div class="v">${i1 == null ? "–" : num(i1, 1) + "%"}</div><div class="s">Kenaikan BB antar-dialisis; batas ± 4% BB kering ${i1 != null ? (i1 <= 4 ? '<span class="b ok">baik</span>' : '<span class="b warn">berlebih</span>') : ""}</div></div></div>`;
      })() : "";
      tb.innerHTML = `<div class="alert info">${ico("info", 18)}<div>Data lab (ureum, kreatinin, dll.) biasanya ditarik otomatis dari RME melalui HL7/FHIR sehingga tidak perlu diketik ulang. Gunakan tombol <b>Impor dari RME</b> di halaman Data Pasien atau tambah manual di bawah.</div></div>${kart}
        <div class="card"><div class="hd"><h3>Hasil laboratorium & sesi HD</h3><span class="sp"></span><button class="btn sm pri" id="addLab">${ico("plus", 14)} Tambah hasil</button></div>
        ${labs.length ? `<div class="tbl-wrap"><table class="tbl-compact"><thead><tr><th>Tanggal</th>${KB.lab.map(l => `<th class="num">${l.nama}<br><small>${l.satuan}</small></th>`).join("")}<th class="num">BB pra/pasca</th><th>TD</th></tr></thead><tbody>${labs.map(r => `<tr><td>${tgl(r.tanggal)}</td>${KB.lab.map(l => { const f = E.flagLab(l.key, r[l.key]); return `<td class="num">${r[l.key] ?? "-"}${f && f.s !== "normal" ? ` <span class="b ${f.s === "kritis" ? "bad" : "warn"}" title="${f.t}">${f.s === "rendah" ? "↓" : "↑"}</span>` : ""}</td>`; }).join("")}<td class="num">${r.bbPre ?? "-"} / ${r.bbPost ?? "-"}</td><td>${esc(r.td || "-")}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">Belum ada data laboratorium.</p>'}</div>
        ${labs.length > 1 ? `<div class="grid g2"><div class="card"><h3>Tren hemoglobin</h3>${UI.line(labs.slice().reverse().map(r => ({ x: tgl(r.tanggal).slice(0, 6), y: r.hb })), { bands: [{ from: 10, to: 11.5, warna: "#2c7a4b" }] })}</div><div class="card"><h3>Tren kalium</h3>${UI.line(labs.slice().reverse().map(r => ({ x: tgl(r.tanggal).slice(0, 6), y: r.kalium })), { bands: [{ from: 3.5, to: 5.5, warna: "#2c7a4b" }] })}</div></div>` : ""}`;
      $("#addLab").onclick = () => modal({
        judul: "Tambah hasil laboratorium & sesi HD", lebar: true,
        isi: `<form id="fl" class="form"><label class="f">Tanggal<input type="date" name="tanggal" value="${new Date().toISOString().slice(0, 10)}"></label>${KB.lab.map(l => `<label class="f">${l.nama} <small>(${l.satuan})</small><input type="number" step="0.1" name="${l.key}"></label>`).join("")}<label class="f">BB pra-HD (kg)<input type="number" step="0.1" name="bbPre"></label><label class="f">BB pasca-HD (kg)<input type="number" step="0.1" name="bbPost"></label><label class="f">Ultrafiltrasi (L)<input type="number" step="0.1" name="uf"></label><label class="f">Tekanan darah<input name="td" placeholder="140/90"></label></form>`,
        tombol: [{ teks: "Batal" }, { teks: "Simpan", kelas: "pri", aksi: bg => { const d = UI.formData($("#fl", bg)); Object.keys(d).forEach(k => { if (k !== "tanggal" && k !== "td") d[k] = d[k] === "" ? null : +d[k]; }); p.lab = p.lab || []; p.lab.push(d); Store.log("Tambah lab", p.kode + " " + d.tanggal); H.ok(); App.render(); } }]
      });
    } else {
      const tren = pn.slice().reverse().map(x => { const s = H.skor(x); return { x: tgl(x.tanggal).slice(0, 6), bdi: s.bdi.total, hars: s.hars.total, ds: s.mspss.rata }; });
      tb.innerHTML = (tren.length > 1 ? `<div class="card"><h3>Tren skor</h3>${UI.line(null, { seri: [{ nama: "BDI (depresi)", warna: "#0f6d64", data: tren.map(t => ({ x: t.x, y: t.bdi })) }, { nama: "HARS (kecemasan)", warna: "#b7791f", data: tren.map(t => ({ x: t.x, y: t.hars })) }], min: 0 })}</div>` : "") +
        `<div class="card"><h3>Penilaian</h3>${pn.length ? `<div class="tbl-wrap"><table><thead><tr><th>Tanggal</th><th>Dukungan sosial (MSPSS)</th><th>Depresi (BDI)</th><th>Kecemasan (HARS)</th><th>Oleh</th><th></th></tr></thead><tbody>${pn.map(x => { const s = H.skor(x); const ada = S().diagnosa.find(d => d.penilaianId === x.id); return `<tr><td>${tgl(x.tanggal)}</td><td>${num(s.mspss.rata, 2)} ${dsBadge(s.mspss.level)}</td><td>${s.bdi.total} ${lvlBadge(s.bdi.level)}</td><td>${s.hars.total} ${lvlBadge(s.hars.level)}</td><td><small>${esc(H.user(x.oleh).nama)}</small></td><td>${ada ? `<a class="btn sm" href="#/diagnosa/${ada.id}">Lihat diagnosa</a>` : `<a class="btn sm pri" href="#/diagnosa/baru?penilaian=${x.id}">Diagnosa</a>`}</td></tr>`; }).join("")}</tbody></table></div>` : '<p class="muted">Belum ada penilaian.</p>'}</div>
        <div class="card"><h3>Diagnosa</h3>${tabelDiagnosa(dg)}</div>`;
    }
  }

  /* ---------------- FHIR (interoperabilitas RME) ---------------- */
  const LOINC = { "3094-0": ["ureumPre", 2.14, "Urea nitrogen (BUN) → ureum"], "2160-0": ["kreatinin", 1], "718-7": ["hb", 1], "2823-3": ["kalium", 1], "2951-2": ["natrium", 1], "1751-7": ["albumin", 1], "2777-1": ["fosfat", 1], "17861-6": ["kalsium", 1] };
  function contohFHIR() {
    const d = new Date().toISOString().slice(0, 10);
    const obs = (code, disp, v, unit) => ({ resource: { resourceType: "Observation", status: "final", code: { coding: [{ system: "http://loinc.org", code, display: disp }] }, subject: { reference: "Patient/rme-7781" }, effectiveDateTime: d, valueQuantity: { value: v, unit } } });
    return { resourceType: "Bundle", type: "collection", entry: [
      { resource: { resourceType: "Patient", id: "rme-7781", identifier: [{ type: { coding: [{ code: "MR" }] }, value: "RM-207781" }], name: [{ text: "Wulan Sari" }], gender: "female", birthDate: "1983-09-09", telecom: [{ system: "phone", value: "0812-0000-7781" }], address: [{ text: "Depok, Sleman" }] } },
      obs("3094-0", "Urea nitrogen [Mass/volume] in Serum", 84, "mg/dL"), obs("2160-0", "Creatinine", 9.4, "mg/dL"), obs("718-7", "Hemoglobin", 9.8, "g/dL"), obs("2823-3", "Potassium", 5.1, "mmol/L"), obs("1751-7", "Albumin", 3.4, "g/dL")
    ] };
  }
  function imporFHIR() {
    modal({
      judul: "Impor data dari Rekam Medis Elektronik (HL7 FHIR R4)", lebar: true,
      isi: `<p class="muted">Tempel <i>Bundle</i> FHIR berisi resource <code>Patient</code> dan <code>Observation</code> (kode LOINC). Sistem memetakan identitas, nomor RM dan hasil lab (ureum/BUN, kreatinin, Hb, kalium, natrium, albumin, fosfat, kalsium) secara otomatis.</p>
        <div class="row" style="margin-bottom:8px"><button class="btn sm" id="ctFhir">Muat contoh bundle</button></div><textarea id="fhirTxt" style="min-height:260px;font-family:var(--mono);font-size:12px"></textarea><div id="fhirOut"></div>`,
      onOpen: bg => { $("#ctFhir", bg).onclick = () => $("#fhirTxt", bg).value = JSON.stringify(contohFHIR(), null, 2); },
      tombol: [{ teks: "Batal" }, {
        teks: "Impor", kelas: "pri", aksi: bg => {
          try {
            const b = JSON.parse($("#fhirTxt", bg).value);
            const res = (b.entry || []).map(e => e.resource);
            const pt = res.find(r => r.resourceType === "Patient"); if (!pt) throw new Error("Resource Patient tidak ditemukan");
            const s = S();
            const rm = ((pt.identifier || []).find(i => (i.type?.coding || []).some(c => c.code === "MR")) || pt.identifier?.[0] || {}).value || "RM-" + Date.now().toString().slice(-6);
            let p = s.pasien.find(x => x.rm === rm);
            const baru = !p;
            if (!p) { p = { id: Store.nextId("PS", s.pasien), kode: `P-${new Date().getFullYear()}-${String(s.pasien.length + 1).padStart(3, "0")}-HD`, rm, lab: [], jadwal: [], statusPasien: "Tetap", frekuensi: "2x seminggu", durasi: 4, lamaHD: 0, pendidikan: "SMA", pekerjaan: "Lainnya", status: "Menikah", jaminan: "BPJS" }; s.pasien.push(p); }
            p.nama = pt.name?.[0]?.text || [pt.name?.[0]?.given?.join(" "), pt.name?.[0]?.family].filter(Boolean).join(" ") || p.nama;
            p.jk = pt.gender === "female" ? "P" : "L"; p.tglLahir = pt.birthDate || p.tglLahir; p.hp = pt.telecom?.[0]?.value || p.hp; p.alamat = pt.address?.[0]?.text || p.alamat;
            const lab = { tanggal: new Date().toISOString().slice(0, 10) }; let n = 0;
            res.filter(r => r.resourceType === "Observation").forEach(o => { const c = o.code?.coding?.find(x => LOINC[x.code]); if (!c) return; const [k, f] = LOINC[c.code]; lab[k] = +(o.valueQuantity.value * f).toFixed(1); lab.tanggal = (o.effectiveDateTime || lab.tanggal).slice(0, 10); n++; });
            if (n) p.lab.push(lab);
            Store.log("Impor FHIR", `${p.kode} ${p.nama} (${n} observasi)`); H.ok();
            toast(`${baru ? "Pasien baru dibuat" : "Pasien diperbarui"}: ${p.nama}, ${n} hasil lab diimpor`);
            App.go("pasien/" + p.id + "?tab=lab");
          } catch (e) { $("#fhirOut", bg).innerHTML = `<div class="alert bad" style="margin-top:10px">${esc(e.message)}</div>`; return false; }
        }
      }]
    });
  }
  function keFHIR(p) {
    const ent = [{ resource: { resourceType: "Patient", id: p.id, identifier: [{ type: { coding: [{ code: "MR" }] }, value: p.rm }, { system: "urn:dialisa-care:kode", value: p.kode }], name: [{ text: p.nama }], gender: p.jk === "P" ? "female" : "male", birthDate: p.tglLahir, telecom: p.hp ? [{ system: "phone", value: p.hp }] : [], address: p.alamat ? [{ text: p.alamat }] : [] } }];
    (p.lab || []).forEach(l => Object.entries(LOINC).forEach(([code, [k, f]]) => { if (l[k] != null) ent.push({ resource: { resourceType: "Observation", status: "final", code: { coding: [{ system: "http://loinc.org", code }] }, subject: { reference: "Patient/" + p.id }, effectiveDateTime: l.tanggal, valueQuantity: { value: +(l[k] / f).toFixed(2) } } }); }));
    H.penilaianPasien(p.id).forEach(pn => { const s = H.skor(pn); ent.push({ resource: { resourceType: "QuestionnaireResponse", status: "completed", subject: { reference: "Patient/" + p.id }, authored: pn.tanggal, item: [{ linkId: "BDI-total", answer: [{ valueInteger: s.bdi.total }] }, { linkId: "HARS-total", answer: [{ valueInteger: s.hars.total }] }, { linkId: "MSPSS-mean", answer: [{ valueDecimal: s.mspss.rata }] }] } }); });
    return { resourceType: "Bundle", type: "collection", timestamp: new Date().toISOString(), entry: ent };
  }

  /* ===================================================== PENILAIAN */
  Pages.penilaian = {
    judul: "Input Penilaian",
    render(v, { seg, q, u }) {
      if (seg[1] === "baru") return formPenilaian(v, q.pasien, u, false);
      const list = S().penilaian.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      v.innerHTML = H.head("Input Penilaian", "Penilaian dukungan sosial (MSPSS), depresi (BDI) dan kecemasan (HARS). Hasilnya dipakai sebagai data pendukung pada proses diagnosa (Gambar 5.16 & 5.34).", `<a class="btn pri" href="#/penilaian/baru">${ico("plus", 15)} Penilaian baru</a>`) +
        `<div class="card"><div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Tanggal</th><th>Pasien</th><th>MSPSS</th><th>BDI</th><th>HARS</th><th>Red flag</th><th></th></tr></thead><tbody>${list.map(x => { const s = H.skor(x), p = H.pasien(x.pasienId) || {}, d = S().diagnosa.find(d => d.penilaianId === x.id); return `<tr><td><code>${x.id}</code></td><td>${jam(x.tanggal)}</td><td><b>${esc(p.nama)}</b><br><small>${esc(p.kode)}</small></td><td>${num(s.mspss.rata, 2)} ${dsBadge(s.mspss.level)}</td><td>${s.bdi.total} ${lvlBadge(s.bdi.level)}</td><td>${s.hars.total} ${lvlBadge(s.hars.level)}</td><td>${H.rfBadge(E.redFlag(x.bdi))}</td><td>${d ? `<a class="btn sm" href="#/diagnosa/${d.id}">Diagnosa</a>` : `<a class="btn sm pri" href="#/diagnosa/baru?penilaian=${x.id}">Diagnosa</a>`}</td></tr>`; }).join("")}</tbody></table></div></div>`;
    }
  };

  /* Form penilaian — dipakai staf & portal pasien (modePasien) */
  function formPenilaian(v, pasienId, u, modePasien) {
    const s = S();
    const st = { pasienId: pasienId || (modePasien ? u.pasienId : ""), mspss: Array(12).fill(null), bdi: Array(21).fill(null), harsSub: KB.hars.map(h => h.sub.map(() => 0)), dicek: new Set(), pengisi: modePasien ? "Pasien sendiri" : "Tenaga Medis", tampilSkor: !modePasien, mulai: new Date().toISOString(), tab: "mspss" };
    const pasienOpt = s.pasien.map(p => `<option value="${p.id}" ${p.id === st.pasienId ? "selected" : ""}>${esc(p.nama)} – ${esc(p.kode)}</option>`).join("");
    v.innerHTML = (modePasien ? `<div class="pagehead"><div><h1>Isi Penilaian Diri</h1><p>Jawab sesuai yang Anda rasakan <b>saat ini</b>. Tidak ada jawaban benar atau salah. Anda dapat ditemani keluarga atau perawat. Pengisian sekitar 15–30 menit.</p></div></div>` :
      H.head("Penilaian Baru", "Isi seluruh pernyataan tanpa terlewat (syarat penginputan pada tesis). Opsi jawaban ditampilkan sebagai pernyataan tanpa angka skor agar pengisi fokus pada perasaannya (rekomendasi antarmuka Bab 5.4.1).")) +
      `<div class="grid g-21"><div>
        ${modePasien ? "" : `<div class="card"><div class="form"><label class="f">Pasien *<select id="selP"><option value="">— pilih pasien —</option>${pasienOpt}</select></label><label class="f">Tanggal penilaian<input type="datetime-local" id="tglP" value="${new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16)}"></label><label class="f">Pengisi kuesioner MSPSS<select id="pengisi">${KB.opsi.hubunganPengisi.map(h => `<option ${h === st.pengisi ? "selected" : ""}>${h}</option>`).join("")}</select><span class="hint">Pada tesis MSPSS diisi keluarga, pengantar atau tenaga medis</span></label></div></div>`}
        <div class="tabs" id="tabsP"></div><div id="isiP"></div>
        <div class="row" style="margin-top:12px"><button class="btn" id="prevT">‹ Sebelumnya</button><button class="btn" id="nextT">Berikutnya ›</button><span class="sp" style="flex:1"></span><button class="btn pri" id="simpanP">${ico("check", 15)} Simpan penilaian</button></div>
      </div>
      <div><div class="card sticky-sum" id="ringkas"></div></div></div>`;
    const TABS = [["mspss", "1. Dukungan Sosial", 12], ["bdi", "2. Gejala Depresi", 21], ["hars", "3. Gejala Kecemasan", 14]];
    const prog = k => k === "mspss" ? st.mspss.filter(x => x != null).length : k === "bdi" ? st.bdi.filter(x => x != null).length : st.dicek.size;
    function tabs() { $("#tabsP").innerHTML = TABS.map(t => `<button data-t="${t[0]}" class="${st.tab === t[0] ? "on" : ""}">${t[1]} <span class="b ${prog(t[0]) === t[2] ? "ok" : "grey"}">${prog(t[0])}/${t[2]}</span></button>`).join(""); $$("#tabsP button").forEach(b => b.onclick = () => { st.tab = b.dataset.t; draw(); }); }
    const opsiHTML = (name, labels, val, startAt = 0) => `<div class="opts ${modePasien ? "big-opts" : ""}">${labels.map((l, i) => `<label class="opt"><input type="radio" name="${name}" value="${i + startAt}" ${val === i + startAt ? "checked" : ""}><span>${st.tampilSkor ? `<b>${i + startAt}</b> · ` : ""}${esc(l)}</span></label>`).join("")}</div>`;
    function draw() {
      tabs();
      const el = $("#isiP");
      if (st.tab === "mspss") {
        el.innerHTML = `<p class="muted">Seberapa setuju ${modePasien ? "Anda" : "pasien"} dengan pernyataan berikut? Sumber dukungan: SO = orang spesial, Fam = keluarga, Fri = teman.</p>` + KB.mspss.map((m, i) => `<div class="q ${st.mspss[i] != null ? "done" : ""}"><div class="qt"><span class="qn">${m.no}</span><span class="qtt">${esc(m.teks)}</span><span class="pill">${m.sumber}</span></div>${opsiHTML("m" + i, KB.mspssSkala, st.mspss[i], 1)}</div>`).join("");
        $$("input", el).forEach(r => r.onchange = () => { st.mspss[+r.name.slice(1)] = +r.value; r.closest(".q").classList.add("done"); tabs(); ringkas(); });
      } else if (st.tab === "bdi") {
        el.innerHTML = `<p class="muted">Pilih pernyataan yang paling sesuai dengan keadaan ${modePasien ? "Anda" : "pasien"} saat ini.</p>` + KB.bdi.map((b, i) => `<div class="q ${st.bdi[i] != null ? "done" : ""}" ${b.no === 9 ? 'style="border-left:3px solid var(--red)"' : ""}><div class="qt"><span class="qn">${b.no}</span><span class="qtt">${esc(b.nama)}</span>${KB.bdiOverlapFisik.includes(b.no) && !modePasien ? '<span class="pill" title="Gejala dapat tumpang tindih dengan keluhan fisik GGK/uremia">overlap fisik</span>' : ""}</div>${opsiHTML("b" + i, KB.bdiSkalaKhusus[b.no] || KB.bdiSkala, st.bdi[i])}</div>`).join("");
        $$("input", el).forEach(r => r.onchange = () => { st.bdi[+r.name.slice(1)] = +r.value; r.closest(".q").classList.add("done"); tabs(); ringkas(); if (+r.name.slice(1) === 8 && +r.value >= 1) alertKrisis(E.redFlag(st.bdi)); });
      } else {
        el.innerHTML = `<p class="muted">Buka setiap kelompok, lalu nilai tiap keluhan: tidak ada, ringan, sedang, berat, atau berat sekali. Kelompok yang sudah dibuka/dinilai ditandai ✓.</p><div class="row" style="margin-bottom:8px"><button class="btn sm" id="semuaCek">Tandai kelompok yang belum dibuka sebagai "tidak ada keluhan"</button></div>` +
          KB.hars.map((h, gi) => `<details class="grp" data-g="${gi}"><summary><span class="qn mono">${h.no}</span><b style="flex:1">${esc(h.nama)}</b><span class="gsk">${grpSkor(gi)}</span><span class="b ${st.dicek.has(gi) ? "ok" : "grey"}" data-ck>${st.dicek.has(gi) ? "✓" : "belum"}</span></summary><div class="body">${h.sub.map((sb, si) => `<div class="sub-row"><span>${esc(sb[0])} ${sb[1] && !modePasien ? `<span class="pill">${sb[1]}</span>` : ""}</span><span class="seg">${KB.harsSkala.map((l, k) => `<label title="${l}"><input type="radio" name="h${gi}_${si}" value="${k}" ${st.harsSub[gi][si] === k ? "checked" : ""}><span>${st.tampilSkor ? k : l.split(" ")[0]}</span></label>`).join("")}</span></div>`).join("")}</div></details>`).join("");
        $$("details.grp", el).forEach(d => d.addEventListener("toggle", () => { if (d.open) { st.dicek.add(+d.dataset.g); const c = $("[data-ck]", d); c.className = "b ok"; c.textContent = "✓"; tabs(); ringkas(); } }));
        $$(".seg input", el).forEach(r => r.onchange = () => { const [g, sI] = r.name.slice(1).split("_").map(Number); st.harsSub[g][sI] = +r.value; st.dicek.add(g); const d = r.closest("details"); $(".gsk", d).textContent = grpSkor(g); tabs(); ringkas(); });
        $("#semuaCek").onclick = () => { KB.hars.forEach((h, g) => st.dicek.add(g)); draw(); ringkas(); };
      }
      $("#prevT").disabled = st.tab === "mspss"; $("#nextT").disabled = st.tab === "hars";
    }
    const grpSkor = gi => st.tampilSkor ? "skor " + E.sum(st.harsSub[gi]) : "";
    function ringkas() {
      const kel = E.kelompokDariSub(st.harsSub);
      const mOk = st.mspss.every(x => x != null), bOk = st.bdi.every(x => x != null), hOk = st.dicek.size === 14;
      const ms = mOk ? E.skorMSPSS(st.mspss, A()) : null, bd = E.skorBDI(st.bdi.map(x => x || 0), A()), ha = E.skorHARS(kel, A());
      const rf = E.redFlag(st.bdi.map(x => x || 0));
      const total = 12 + 21 + 14, done = prog("mspss") + prog("bdi") + prog("hars");
      $("#ringkas").innerHTML = `<h3>Ringkasan</h3><div class="progress"><i style="width:${done / total * 100}%"></i></div><p><small>${done} dari ${total} bagian terisi</small></p>` +
        (modePasien ? `<p class="muted">Hasil akan ditinjau oleh tenaga kesehatan dan pakar sebelum ditampilkan sebagai saran.</p>` :
          `<table class="tbl-compact"><tbody><tr><td>Dukungan sosial</td><td class="num">${ms ? num(ms.rata, 2) : "–"}</td><td>${ms ? dsBadge(ms.level) : ""}</td></tr><tr><td>Depresi (BDI)</td><td class="num">${bd.total}</td><td>${bOk ? lvlBadge(bd.level) : '<small class="muted">belum lengkap</small>'}</td></tr><tr><td>Kecemasan (HARS)</td><td class="num">${ha.total}</td><td>${hOk ? lvlBadge(ha.level) : '<small class="muted">belum lengkap</small>'}</td></tr></tbody></table>
          ${ms ? `<p style="margin-top:8px"><small>SO ${num(ms.SO, 1)} · Keluarga ${num(ms.Fam, 1)} · Teman ${num(ms.Fri, 1)}</small></p>` : ""}
          <label class="row" style="margin-top:10px;font-size:12.5px"><input type="checkbox" id="tglSkor" ${st.tampilSkor ? "checked" : ""}> Tampilkan angka skor</label>`) +
        (rf ? `<div class="alert ${rf.level === "darurat" ? "bad" : "warn"}" style="margin-top:12px">${ico("alert", 18)}<div><b>${rf.level === "darurat" ? "RED FLAG" : "Waspada"}</b>${modePasien ? "Terima kasih sudah jujur. Silakan bicara dengan perawat atau keluarga sekarang. Bantuan: 119 ext 8." : esc(rf.pesan)}</div></div>` : "");
      const t = $("#tglSkor"); if (t) t.onchange = () => { st.tampilSkor = t.checked; draw(); ringkas(); };
    }
    $("#prevT").onclick = () => { st.tab = TABS[Math.max(0, TABS.findIndex(t => t[0] === st.tab) - 1)][0]; draw(); window.scrollTo(0, 0); };
    $("#nextT").onclick = () => { st.tab = TABS[Math.min(2, TABS.findIndex(t => t[0] === st.tab) + 1)][0]; draw(); window.scrollTo(0, 0); };
    if (!modePasien) { $("#selP").onchange = e => st.pasienId = e.target.value; $("#pengisi").onchange = e => st.pengisi = e.target.value; }
    $("#simpanP").onclick = () => {
      if (!st.pasienId) return toast("Pilih pasien terlebih dahulu", "bad");
      const kurang = [];
      if (st.mspss.some(x => x == null)) kurang.push("Dukungan sosial: " + st.mspss.filter(x => x == null).length + " pernyataan");
      if (st.bdi.some(x => x == null)) kurang.push("Depresi: " + st.bdi.filter(x => x == null).length + " butir");
      if (st.dicek.size < 14) kurang.push("Kecemasan: " + (14 - st.dicek.size) + " kelompok belum dinilai");
      if (kurang.length) return modal({ judul: "Data belum lengkap", isi: `<p>Semua data harus diisi agar dapat diproses:</p><ul>${kurang.map(k => `<li>${k}</li>`).join("")}</ul>`, tombol: [{ teks: "Lengkapi", kelas: "pri" }] });
      const rf = E.redFlag(st.bdi);
      const simpan = () => {
        const sx = S();
        const pn = { id: Store.nextId("PN", sx.penilaian), pasienId: st.pasienId, tanggal: modePasien ? new Date().toISOString() : new Date($("#tglP").value).toISOString(), mulai: st.mulai, harsSub: st.harsSub, hars: E.kelompokDariSub(st.harsSub), bdi: st.bdi, mspss: st.mspss, pengisiMSPSS: st.pengisi, oleh: u.id, mandiri: !!modePasien, krisis: st.krisis || null };
        sx.penilaian.push(pn);
        Store.log(modePasien ? "Penilaian mandiri pasien" : "Simpan penilaian", `${pn.id} – ${H.pasien(pn.pasienId).nama}${rf ? " [" + rf.level + "]" : ""}`);
        if (modePasien) { const d = Store.jalankanDiagnosa(pn.id, u.id, S().pengaturan.metode); Store.log("Diagnosa otomatis (menunggu pakar)", d.id); H.ok(); toast("Penilaian terkirim. Hasil akan ditinjau pakar."); App.go("p/hasil"); return; }
        H.ok();
        const sk = H.skor(pn);
        modal({ judul: "Hasil penilaian tersimpan", isi: `<table><tbody><tr><td>Dukungan sosial (MSPSS)</td><td>${num(sk.mspss.rata, 2)}</td><td>${dsBadge(sk.mspss.level)}</td></tr><tr><td>Depresi (BDI)</td><td>${sk.bdi.total}</td><td>${lvlBadge(sk.bdi.level)}</td></tr><tr><td>Kecemasan (HARS)</td><td>${sk.hars.total}</td><td>${lvlBadge(sk.hars.level)}</td></tr></tbody></table><p class="muted" style="margin-top:10px">Lanjutkan ke proses diagnosa CBR untuk mencari kasus termirip dan solusinya.</p>`, tombol: [{ teks: "Nanti", aksi: () => App.go("penilaian") }, { teks: "Lanjut diagnosa", kelas: "pri", aksi: () => App.go("diagnosa/baru?penilaian=" + pn.id) }] });
      };
      if (rf && !st.krisis && !modePasien) return alertKrisis(rf, simpan);
      simpan();
    };
    function alertKrisis(rf, lanjut) {
      if (modePasien) { ringkas(); if (lanjut) lanjut(); return; }
      if (st.krisis && !lanjut) return;
      const langkah = ["Pasien tidak ditinggal sendirian; keluarga/pendamping diberi tahu", "Singkirkan benda berbahaya di sekitar pasien", "Dokter jaga & dokter spesialis kedokteran jiwa dihubungi (rujukan darurat)", "Penilaian risiko bunuh diri terstruktur dilakukan oleh tenaga terlatih", "Kejadian dicatat di rekam medis"];
      modal({
        judul: `${ico("alert", 20)} Peringatan darurat – protokol krisis`, kelas: "crisis", tutupLuar: false,
        isi: `<div class="alert bad"><div><b>${esc(rf.pesan)}</b>Alur rekomendasi biasa ditahan. Tenaga kesehatan wajib menjalankan protokol krisis dan rujukan psikiatri darurat sebelum melanjutkan tahap terapi reguler.</div></div>${langkah.map((l, i) => `<label class="row" style="margin:8px 0"><input type="checkbox" class="ck"> ${l}</label>`).join("")}<p class="muted"><small>Layanan konseling kesehatan jiwa Kemenkes: 119 ext 8.</small></p>`,
        tombol: [{ teks: "Saya telah menjalankan protokol krisis", kelas: "danger", aksi: bg => { if ($$(".ck", bg).some(c => !c.checked)) { toast("Centang semua langkah protokol", "bad"); return false; } st.krisis = { waktu: new Date().toISOString(), oleh: u.id }; Store.log("Protokol krisis dijalankan", (H.pasien(st.pasienId) || {}).nama || "-"); H.ok(); if (lanjut) lanjut(); } }]
      });
    }
    draw(); ringkas();
  }
  H.formPenilaian = formPenilaian;

  /* ===================================================== DIAGNOSA */
  Pages.diagnosa = {
    judul: "Diagnosa CBR",
    render(v, { seg, q, u }) {
      if (seg[1] === "baru") return formDiagnosa(v, q.penilaian, u);
      if (seg[1]) return hasilDiagnosa(v, S().diagnosa.find(d => d.id === seg[1]), u);
      const list = S().diagnosa.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      v.innerHTML = H.head("Diagnosa CBR", "Konsultasi: gejala pasien dibandingkan dengan setiap kasus di basis kasus menggunakan Simple Matching Coefficient. Solusi kasus termirip direkomendasikan, lalu diverifikasi pakar.", `<a class="btn pri" href="#/diagnosa/baru">${ico("brain", 15)} Diagnosa baru</a>`) +
        `<div class="card">${tabelDiagnosa(list)}</div>`;
    }
  };

  function formDiagnosa(v, penilaianId, u) {
    const s = S();
    const belum = s.penilaian.filter(p => !s.diagnosa.some(d => d.penilaianId === p.id));
    if (!penilaianId) {
      v.innerHTML = H.head("Diagnosa Baru", "Pilih data penilaian pasien yang akan didiagnosa.") + `<div class="card">${belum.length ? `<div class="tbl-wrap"><table><thead><tr><th>Penilaian</th><th>Pasien</th><th>BDI</th><th>HARS</th><th>MSPSS</th><th></th></tr></thead><tbody>${belum.map(x => { const k = H.skor(x); return `<tr><td>${x.id}<br><small>${jam(x.tanggal)}</small></td><td><b>${esc(H.pasien(x.pasienId).nama)}</b></td><td>${k.bdi.total} ${lvlBadge(k.bdi.level)}</td><td>${k.hars.total} ${lvlBadge(k.hars.level)}</td><td>${dsBadge(k.mspss.level)}</td><td><a class="btn sm pri" href="#/diagnosa/baru?penilaian=${x.id}">Pilih</a></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="muted">Semua penilaian sudah didiagnosa. <a href="#/penilaian/baru">Buat penilaian baru</a>.</p>`}</div>`;
      return;
    }
    const pn = s.penilaian.find(p => p.id === penilaianId); const p = H.pasien(pn.pasienId); const sk = H.skor(pn);
    const fitur = E.ekstrakFitur(pn, A());
    const grup = [...new Set(KB.fitur.map(f => f.grup))];
    v.innerHTML = H.head("Form Diagnosa", `Data pasien dan hasil penilaian terisi otomatis. Periksa daftar gejala (diturunkan dari kuesioner) dan tambahkan/hapus gejala hasil wawancara bila perlu.`) +
      `<div class="grid g-12"><div class="card"><h3>${esc(p.nama)}</h3><table class="tbl-compact"><tbody>
        <tr><td>Kode</td><td><code>${p.kode}</code></td></tr><tr><td>JK / umur</td><td>${p.jk} / ${H.umur(p)} th</td></tr><tr><td>Lama HD</td><td>${p.lamaHD} bulan · ${p.frekuensi}</td></tr><tr><td>Penilaian</td><td>${pn.id} · ${tgl(pn.tanggal)}</td></tr>
        <tr><td>MSPSS</td><td>${num(sk.mspss.rata, 2)} ${dsBadge(sk.mspss.level)}</td></tr><tr><td>BDI</td><td>${sk.bdi.total} ${lvlBadge(sk.bdi.level)}</td></tr><tr><td>HARS</td><td>${sk.hars.total} ${lvlBadge(sk.hars.level)}</td></tr></tbody></table>
        ${E.gejalaGK(pn.harsSub).length ? `<p style="margin-top:10px"><small class="muted">Gejala kecemasan (Tabel 4.2):</small><br>${E.gejalaGK(pn.harsSub).map(g => `<span class="pill">${g}</span>`).join("")}</p>` : ""}
        <hr><label class="f">Metode similaritas<select id="metode"><option value="smc" ${s.pengaturan.metode === "smc" ? "selected" : ""}>SMC standar (tesis – tanpa bobot)</option><option value="wsmc" ${s.pengaturan.metode === "wsmc" ? "selected" : ""}>SMC berbobot (usulan laporan analisis)</option></select></label>
        <label class="f" style="margin-top:10px">Jumlah tetangga (k)<select id="kk">${[1, 3, 5].map(k => `<option ${s.pengaturan.k === k ? "selected" : ""}>${k}</option>`).join("")}</select><span class="hint">k = 1 sesuai tesis (kasus termirip)</span></label>
        <button class="btn pri" id="proses" style="margin-top:14px;width:100%;justify-content:center">${ico("brain", 16)} Proses diagnosa</button></div>
        <div class="card"><div class="hd"><h3>Gejala / fitur kasus baru</h3><span class="sp"></span><small class="muted">${KB.fitur.length} fitur biner (1 = ada, 0 = tidak ada)</small></div>
        ${grup.map(g => `<fieldset><legend>${g}</legend><div class="feat-grid">${KB.fitur.filter(f => f.grup === g).map(f => `<label class="feat" title="${esc(f.nama)}"><input type="checkbox" data-k="${f.kode}" ${fitur[f.kode] ? "checked" : ""} ${g.startsWith("Dukungan") ? "disabled" : ""}><code>${f.kode}</code> ${esc(f.nama.length > 34 ? f.nama.slice(0, 32) + "…" : f.nama)}</label>`).join("")}</div></fieldset>`).join("")}
        </div></div>`;
    $("#proses").onclick = () => {
      $$("[data-k]").forEach(c => { if (!c.disabled) fitur[c.dataset.k] = c.checked ? 1 : 0; });
      s.pengaturan.k = +$("#kk").value;
      const d = Store.jalankanDiagnosa(pn.id, u.id, $("#metode").value, null, fitur);
      Store.log("Proses diagnosa", `${d.id} – ${p.nama} (${d.metode.toUpperCase()}, sim ${pct(d.top.nilai)})`); H.ok();
      App.go("diagnosa/" + d.id);
    };
  }

  function hasilDiagnosa(v, d, u) {
    if (!d) { v.innerHTML = '<div class="card">Diagnosa tidak ditemukan.</div>'; return; }
    const s = S(), p = H.pasien(d.pasienId), pn = s.penilaian.find(x => x.id === d.penilaianId), sk = H.skor(pn);
    const f = H.finalAtauPrediksi(d), dom = E.utama(f);
    const top = d.top && s.kasus.find(k => k.id === d.top.kasusId);
    const ppdgj = E.aturanPPDGJ(d.fitur);
    const lvDom = dom.level;
    const pakar = u.level === "pakar";
    const peluangBars = dim => UI.hbars(KB.level.map(l => ({ label: l, nilai: +(d.peluang[dim][l] * 100).toFixed(1), warna: UI.WARNA[l] })), { max: 100, fmt: x => x + "%" });
    v.innerHTML = H.head("Hasil Diagnosa " + d.id, `${esc(p.nama)} · ${jam(d.tanggal)} · oleh ${esc(H.user(d.oleh).nama)} · metode ${d.metode === "wsmc" ? "SMC berbobot" : "SMC standar"}, k = ${d.k || 1}`,
      `<button class="btn" onclick="window.print()">${ico("print", 15)} Cetak</button><a class="btn" href="#/laporan?pasien=${p.id}">Laporan pasien</a>`) +
      (d.redFlag ? `<div class="alert ${d.redFlag.level === "darurat" ? "bad" : "warn"}">${ico("alert", 20)}<div><b>${d.redFlag.level === "darurat" ? "RED FLAG – peringatan darurat" : "Perlu kewaspadaan"}</b>${esc(d.redFlag.pesan)} Jalankan protokol krisis dan rujukan psikiatri sebelum terapi reguler.${pn.krisis ? `<br><small>Protokol krisis dicatat oleh ${esc(H.user(pn.krisis.oleh).nama)} pada ${jam(pn.krisis.waktu)}.</small>` : ""}</div></div>` : "") +
      (d.perluRevisi ? `<div class="alert warn">${ico("info", 20)}<div><b>Tidak ada kasus dengan kemiripan ≥ ${A().reuse}</b>Solusi kasus lama tidak langsung dipakai. Sistem menampilkan usulan berbasis aturan; kasus ini wajib direvisi pakar sebelum disimpan sebagai pengetahuan baru (revise → retain).</div></div>` : "") +
      `<div class="verdict"><div class="row" style="align-items:flex-end;gap:24px"><div style="flex:1;min-width:240px"><div class="k">${d.status === "terverifikasi" ? "Keputusan pakar" : "Gambaran diagnosa awal (rekomendasi sistem)"}</div><h2>${dom.gangguan}${dom.level !== "Normal" ? " – " + dom.level : ""}</h2><div>Kecemasan: <b>${f.kecemasan || "—"}</b> · Depresi: <b>${f.depresi || "—"}</b> · Dukungan sosial: <b>${d.dukungan}</b></div></div>
        <div><div class="k">Kemiripan kasus termirip</div><div class="big">${d.top ? pct(d.top.nilai, 1) : "–"}</div><div><small>${top ? `${top.id} (${top.sumber === "penelitian" ? "responden " + top.ref : "kasus retain"})` : ""}</small></div></div>
        <div>${H.statusBadge(d)}</div></div></div>
      <div class="grid g2">
        <div class="card"><h3>Persentase kemungkinan – kecemasan</h3><p class="muted"><small>Similaritas tertinggi kasus berlabel tiap tingkat</small></p>${peluangBars("kecemasan")}</div>
        <div class="card"><h3>Persentase kemungkinan – depresi</h3><p class="muted"><small>Similaritas tertinggi kasus berlabel tiap tingkat</small></p>${peluangBars("depresi")}</div>
      </div>
      <div class="card"><div class="hd"><h3>Solusi penanganan dini</h3><span class="sp"></span><span class="b ${KB.jalurTerapi[lvDom].warna}">Jalur: ${KB.jalurTerapi[lvDom].judul}</span></div>
        <div class="grid g2"><div>${(d.final ? d.final.solusi : d.solusi).map(k => { const so = H.solusi(k); return `<div class="q"><div class="qt"><span class="pill">${so.kode}</span><small class="muted">${esc(so.sumber || "")}</small></div>${esc(so.teks)}</div>`; }).join("")}${d.final && d.final.catatan ? `<div class="alert ok"><div><b>Catatan pakar</b>${esc(d.final.catatan)}</div></div>` : ""}</div>
        <div><h3 style="font-size:15px">Pemetaan terapi sesuai keparahan (laporan analisis)</h3><ul>${KB.jalurTerapi[lvDom].poin.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        ${lvDom === "Berat" || lvDom === "Sedang" ? `<details class="grp"><summary><b>Batasan farmakoterapi pada GGK</b></summary><div class="body"><table class="tbl-compact"><tbody>${KB.catatanObat.map(o => `<tr><td><b>${esc(o.obat)}</b></td><td>${esc(o.catatan)}</td></tr>`).join("")}</tbody></table><p><small class="muted">Pertimbangan bagi dokter, bukan resep. Keputusan dosis oleh psikiater dan nefrolog.</small></p></div></details>` : ""}</div></div>
      </div>
      <div class="card"><div class="hd"><h3>Penjelasan rekomendasi</h3><span class="sp"></span><small class="muted">Interpretability – atribut yang membuat dua kasus dianggap mirip</small></div>
        <div class="grid g2"><div>
          ${top ? `<p><b>Gejala yang sama-sama ada (M11 = ${d.top.m11})</b><br>${KB.fitur.filter(ft => top.fitur[ft.kode] === 1 && d.fitur[ft.kode] === 1).map(ft => `<span class="pill" title="${esc(ft.nama)}">${ft.kode}</span>`).join("") || '<span class="muted">tidak ada</span>'}</p>
          <p><b>Gejala hanya ada di kasus baru (M01 = ${d.top.m01})</b><br>${KB.fitur.filter(ft => top.fitur[ft.kode] === 0 && d.fitur[ft.kode] === 1).map(ft => `<span class="pill" style="background:#fbe9e6;color:var(--red)" title="${esc(ft.nama)}">${ft.kode}</span>`).join("") || '<span class="muted">tidak ada</span>'}</p>
          <p><b>Gejala hanya ada di kasus lama (M10 = ${d.top.m10})</b><br>${KB.fitur.filter(ft => top.fitur[ft.kode] === 1 && d.fitur[ft.kode] === 0).map(ft => `<span class="pill" style="background:#fdf3e1;color:#8a5a12" title="${esc(ft.nama)}">${ft.kode}</span>`).join("") || '<span class="muted">tidak ada</span>'}</p>
          <p><b>Sama-sama tidak ada (M00)</b> = ${d.top.m00} fitur</p>` : ""}
        </div><div>
          <p><b>Cek silang dengan aturan instrumen</b></p>
          <table class="tbl-compact"><tbody>
            <tr><td>HARS ${sk.hars.total} (ambang ${A().hars.join("/")})</td><td>${lvlBadge(sk.hars.level)}</td><td>${sk.hars.level === f.kecemasan ? '<span class="b ok">sesuai</span>' : '<span class="b warn">berbeda</span>'}</td></tr>
            <tr><td>BDI ${sk.bdi.total} (ambang ${A().bdi.join("/")})</td><td>${lvlBadge(sk.bdi.level)}</td><td>${sk.bdi.level === f.depresi ? '<span class="b ok">sesuai</span>' : '<span class="b warn">berbeda</span>'}</td></tr>
            <tr><td>Aturan PPDGJ-III: ${ppdgj.utama.length} gejala utama, ${ppdgj.lain.length} gejala lain</td><td>${lvlBadge(ppdgj.level)}</td><td>${ppdgj.level === f.depresi ? '<span class="b ok">sesuai</span>' : '<span class="b warn">berbeda</span>'}</td></tr>
          </tbody></table>
          <p><small class="muted">${esc(ppdgj.alasan)} Perbedaan antara CBR dan aturan menandakan kasus perlu perhatian pakar.</small></p>
        </div></div></div>
      <div class="card"><div class="hd"><h3>Penelusuran perhitungan similaritas</h3><span class="sp"></span><small class="muted">10 kasus termirip · klik baris untuk rincian</small></div>
        <div class="tbl-wrap"><table><thead><tr><th>#</th><th>Kasus</th><th>Sumber</th><th class="num">M11</th><th class="num">M10</th><th class="num">M01</th><th class="num">M00</th><th>Similaritas</th><th>Kecemasan</th><th>Depresi</th></tr></thead><tbody>${d.peringkat.map((r, i) => { const k = s.kasus.find(x => x.id === r.kasusId) || { label: {} }; return `<tr class="click" data-k="${r.kasusId}"><td>${i + 1}</td><td><code>${r.kasusId}</code></td><td><small>${k.sumber === "penelitian" ? "Tesis " + k.ref : "Retain"}</small></td><td class="num">${r.m11}</td><td class="num">${r.m10}</td><td class="num">${r.m01}</td><td class="num">${r.m00}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><div class="meter ${r.nilai < A().reuse ? "lo" : ""}" style="width:90px"><i style="width:${r.nilai * 100}%"></i></div><b>${num(r.nilai, 3)}</b></div></td><td>${lvlBadge(k.label.kecemasan)}</td><td>${lvlBadge(k.label.depresi)}</td></tr>`; }).join("")}</tbody></table></div>
        <p style="margin-top:10px"><small class="muted">SMC(X,Y) = (M11 + M00) / (M10 + M01 + M11 + M00). Ambang reuse ${A().reuse}; kasus dengan similaritas &lt; ${A().retain} disimpan sebagai pengetahuan baru setelah diverifikasi.</small></p><div id="rinci"></div></div>
      <div id="verif"></div>`;
    $$("tr[data-k]").forEach(tr => tr.onclick = () => rinci(tr.dataset.k));
    function rinci(kid) {
      const k = s.kasus.find(x => x.id === kid); const r = E.smc(k.fitur, d.fitur, d.metode === "wsmc" ? (s.pengaturan.bobot || {}) : null);
      $("#rinci").innerHTML = `<hr><h3>Rincian ${kid} vs kasus baru</h3><div class="legend" style="margin-bottom:8px"><span><i style="background:#b5d9cb"></i>M11 (1,1)</span><span><i style="background:#ecd3a5"></i>M10 (lama 1, baru 0)</span><span><i style="background:#ebc0ba"></i>M01 (lama 0, baru 1)</span><span><i style="background:#fff;border:1px solid #ddd"></i>M00 (0,0)</span></div>
        <div class="feat-grid">${r.detail.map(x => `<div class="feat ${x.tipe}" title="${esc(KB.fitur.find(f => f.kode === x.kode).nama)}"><code>${x.kode}</code> ${x.x ?? "?"}/${x.y ?? "?"}${d.metode === "wsmc" && x.w ? ` <small>w${x.w}</small>` : ""}</div>`).join("")}</div>
        <p style="margin-top:10px" class="mono">SMC = (${r.m11} + ${r.m00}) / (${r.m10} + ${r.m01} + ${r.m11} + ${r.m00}) = ${num(r.sim, 4)}${d.metode === "wsmc" ? ` · SMC berbobot = (${r.w11} + ${r.w00}) / ${r.wTot} = ${num(r.simW, 4)}` : ""}</p>
        <p><small class="muted">Demografi kasus: ${k.demo.jk}, ${k.demo.umur} th, ${esc(k.demo.pendidikan)}, ${esc(k.demo.pekerjaan)}, HD ${k.demo.lamaHD} bln · Solusi: ${k.solusi.join(", ")}</small></p>`;
    }
    if (d.peringkat[0]) rinci(d.peringkat[0].kasusId);
    panelVerifikasi($("#verif"), d, u);
  }

  /* ---------------- Verifikasi pakar (revise & retain) ---------------- */
  function panelVerifikasi(el, d, u) {
    const s = S();
    if (d.status !== "menunggu") {
      el.innerHTML = `<div class="card"><h3>${ico("check")} Hasil verifikasi pakar</h3><p>${d.status === "terverifikasi" ? "Disetujui" : "Ditolak"} oleh <b>${esc(H.user(d.verifikator).nama)}</b> pada ${jam(d.diverifikasi)}. Rekomendasi sistem ${d.sesuai ? '<span class="b ok">sesuai</span>' : '<span class="b warn">direvisi</span>'} dengan keputusan pakar.${d.kasusBaru ? ` Disimpan ke basis kasus sebagai <a href="#/kasus?id=${d.kasusBaru}"><code>${d.kasusBaru}</code></a> (retain).` : d.status === "terverifikasi" ? " Tidak di-retain (kasus serupa sudah ada, similaritas ≥ " + A().retain + ")." : ""}</p></div>`;
      return;
    }
    if (u.level !== "pakar") { el.innerHTML = `<div class="card"><h3>Menunggu verifikasi pakar</h3><p class="muted">Hasil ini merupakan gambaran awal. Dokter spesialis kedokteran jiwa / psikolog klinis wajib memeriksa dan memutuskan sebelum terapi dijalankan dan sebelum kasus disimpan ke basis pengetahuan.</p></div>`; return; }
    const retainDefault = !d.top || d.top.nilai < A().retain;
    el.innerHTML = `<div class="card" style="border-color:var(--teal)"><h3>${ico("check")} Verifikasi pakar (revise → retain)</h3>
      <div class="form"><label class="f">Tingkat kecemasan (final)<select id="vK">${KB.level.map(l => `<option ${l === d.prediksi.kecemasan ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="f">Tingkat depresi (final)<select id="vD">${KB.level.map(l => `<option ${l === d.prediksi.depresi ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <div class="f full"><span style="font-size:12.5px;font-weight:500;color:var(--ink-2)">Solusi</span><div class="feat-grid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr))">${s.solusi.map(so => `<label class="feat" title="${esc(so.teks)}"><input type="checkbox" class="vS" value="${so.kode}" ${d.solusi.includes(so.kode) ? "checked" : ""}> ${so.kode}</label>`).join("")}</div></div>
      <label class="f full">Catatan / penyesuaian untuk kondisi klinis pasien<textarea id="vC" placeholder="mis. penyesuaian jadwal CBT dengan sesi HD, kondisi klinis yang belum tercakup kasus lama…"></textarea></label>
      <label class="row full"><input type="checkbox" id="vR" ${retainDefault ? "checked" : ""}> Simpan ke basis kasus (retain) <small class="muted">– default dicentang bila similaritas &lt; ${A().retain}</small></label></div>
      <div class="row" style="margin-top:12px"><button class="btn pri" id="vOk">${ico("check", 15)} Setujui & simpan</button><button class="btn danger" id="vNo">Tolak</button></div></div>`;
    $("#vOk").onclick = () => {
      d.final = { kecemasan: $("#vK").value, depresi: $("#vD").value, solusi: $$(".vS").filter(c => c.checked).map(c => c.value), catatan: $("#vC").value };
      if (!d.final.solusi.length) return toast("Pilih minimal satu solusi", "bad");
      d.status = "terverifikasi"; d.verifikator = u.id; d.diverifikasi = new Date().toISOString();
      d.sesuai = d.final.kecemasan === d.prediksi.kecemasan && d.final.depresi === d.prediksi.depresi;
      if ($("#vR").checked) Store.retainDari(d);
      Store.log("Verifikasi pakar", `${d.id} disetujui${d.sesuai ? "" : " (direvisi)"}${d.kasusBaru ? ", retain " + d.kasusBaru : ""}`); H.ok();
      toast("Keputusan pakar tersimpan"); App.render();
    };
    $("#vNo").onclick = () => konfirmasi("Tolak hasil diagnosa", "Hasil diagnosa akan ditandai ditolak dan tidak disimpan ke basis kasus.", () => { d.status = "ditolak"; d.verifikator = u.id; d.diverifikasi = new Date().toISOString(); d.sesuai = false; Store.log("Verifikasi pakar", d.id + " ditolak"); H.ok(); App.render(); }, "Tolak", "danger");
  }

  Pages.verifikasi = {
    judul: "Verifikasi Pakar",
    render(v) {
      const s = S();
      const q = s.diagnosa.filter(d => d.status === "menunggu").sort((a, b) => (b.redFlag ? 2 : 0) - (a.redFlag ? 2 : 0) || a.tanggal.localeCompare(b.tanggal));
      const sel = s.diagnosa.filter(d => d.status !== "menunggu").sort((a, b) => (b.diverifikasi || "").localeCompare(a.diverifikasi || ""));
      v.innerHTML = H.head("Verifikasi Pakar", "Setiap kasus baru wajib diperiksa dokter spesialis kedokteran jiwa atau psikolog klinis sebelum disimpan ke basis pengetahuan utama. Antrean diurutkan: red flag lebih dulu.") +
        `<div class="card"><h3>Antrean (${q.length})</h3>${tabelDiagnosa(q)}</div><div class="card"><h3>Riwayat keputusan</h3>${tabelDiagnosa(sel)}</div>`;
    }
  };

  /* ===================================================== LAPORAN */
  Pages.laporan = {
    judul: "Laporan & Cetak",
    render(v, { q }) {
      const s = S();
      const pid = q.pasien || "";
      v.innerHTML = H.head("Laporan & Cetak", "Cetak hasil diagnosa per pasien atau ekspor rekap seluruh diagnosa (Gambar 5.20 Form Cetak Laporan).", `<button class="btn" id="csv">${ico("dl", 15)} Ekspor rekap CSV</button>`) +
        `<div class="card no-print"><div class="row"><label class="f" style="min-width:300px">Pasien<select id="lp"><option value="">— pilih pasien untuk laporan individu —</option>${s.pasien.map(p => `<option value="${p.id}" ${p.id === pid ? "selected" : ""}>${esc(p.nama)} – ${p.kode}</option>`).join("")}</select></label>${pid ? `<button class="btn pri" onclick="window.print()" style="margin-top:18px">${ico("print", 15)} Cetak</button>` : ""}</div></div><div id="lapIsi"></div>`;
      $("#lp").onchange = e => App.go("laporan" + (e.target.value ? "?pasien=" + e.target.value : ""));
      $("#csv").onclick = () => {
        const rows = [["ID", "Tanggal", "Kode pasien", "Nama", "JK", "Umur", "Lama HD", "BDI", "HARS", "MSPSS", "Pred. kecemasan", "Pred. depresi", "Similaritas", "Kasus termirip", "Status", "Final kecemasan", "Final depresi", "Solusi", "Sesuai", "Red flag"]];
        s.diagnosa.forEach(d => { const p = H.pasien(d.pasienId), pn = s.penilaian.find(x => x.id === d.penilaianId), k = H.skor(pn); rows.push([d.id, d.tanggal, p.kode, p.nama, p.jk, H.umur(p), p.lamaHD, k.bdi.total, k.hars.total, k.mspss.rata, d.prediksi.kecemasan, d.prediksi.depresi, d.top ? d.top.nilai.toFixed(4) : "", d.top ? d.top.kasusId : "", d.status, d.final?.kecemasan || "", d.final?.depresi || "", (d.final?.solusi || d.solusi).join(" "), d.sesuai ?? "", d.redFlag ? d.redFlag.level : ""]); });
        UI.download("rekap-diagnosa.csv", UI.toCSV(rows), "text/csv"); Store.log("Ekspor laporan", "rekap-diagnosa.csv"); H.ok();
      };
      const el = $("#lapIsi");
      if (!pid) { el.innerHTML = `<div class="card"><h3>Rekap diagnosa</h3>${tabelDiagnosa(s.diagnosa.slice().sort((a, b) => b.tanggal.localeCompare(a.tanggal)))}</div>`; return; }
      const p = H.pasien(pid), d = H.diagnosaPasien(pid)[0], pn = d ? s.penilaian.find(x => x.id === d.penilaianId) : H.penilaianPasien(pid)[0];
      const k = pn && H.skor(pn), f = d && H.finalAtauPrediksi(d);
      el.innerHTML = `<div class="card"><div class="row" style="border-bottom:2px solid var(--ink);padding-bottom:10px;margin-bottom:14px"><div class="mark" style="width:40px;height:40px;border-radius:10px;background:var(--teal);color:#fff;display:grid;place-items:center">${ico("kidney", 22)}</div><div style="flex:1"><b style="font-family:var(--serif);font-size:18px">Hasil Diagnosa Gangguan Psikologi Pasien GGK – Hemodialisis</b><br><small>${esc(s.pengaturan.unit)} · dicetak ${jam(new Date().toISOString())}</small></div></div>
        <div class="grid g2"><table class="tbl-compact"><tbody><tr><td>Nama</td><td><b>${esc(p.nama)}</b></td></tr><tr><td>Kode / No. RM</td><td>${p.kode} / ${p.rm}</td></tr><tr><td>Jenis kelamin / umur</td><td>${p.jk === "L" ? "Laki-laki" : "Perempuan"} / ${H.umur(p)} tahun</td></tr><tr><td>Pendidikan / pekerjaan</td><td>${esc(p.pendidikan)} / ${esc(p.pekerjaan)}</td></tr><tr><td>Status pernikahan</td><td>${esc(p.status)}</td></tr></tbody></table>
        <table class="tbl-compact"><tbody><tr><td>Lama terapi HD</td><td>${p.lamaHD} bulan</td></tr><tr><td>Frekuensi</td><td>${esc(p.frekuensi)}</td></tr><tr><td>Tanggal penilaian</td><td>${pn ? tgl(pn.tanggal) : "-"}</td></tr><tr><td>Tanggal diagnosa</td><td>${d ? tgl(d.tanggal) : "-"}</td></tr><tr><td>Status</td><td>${d ? H.statusBadge(d) : "-"}</td></tr></tbody></table></div>
        ${pn ? `<h3 style="margin-top:16px">Hasil penilaian</h3><table><thead><tr><th>Instrumen</th><th class="num">Skor</th><th>Kategori</th></tr></thead><tbody><tr><td>Dukungan sosial (MSPSS) – rata-rata</td><td class="num">${num(k.mspss.rata, 2)}</td><td>${dsBadge(k.mspss.level)}</td></tr><tr><td>Depresi (BDI)</td><td class="num">${k.bdi.total}</td><td>${lvlBadge(k.bdi.level)}</td></tr><tr><td>Kecemasan (HARS)</td><td class="num">${k.hars.total}</td><td>${lvlBadge(k.hars.level)}</td></tr></tbody></table>` : '<p class="muted">Belum ada penilaian.</p>'}
        ${d ? `<h3 style="margin-top:16px">Gambaran diagnosa</h3><p>Jenis gangguan dominan: <b>${E.utama(f).gangguan}</b> · Kecemasan: ${lvlBadge(f.kecemasan)} · Depresi: ${lvlBadge(f.depresi)} · Kemiripan kasus: <b>${d.top ? pct(d.top.nilai, 1) : "-"}</b> (${d.top ? d.top.kasusId : ""})</p>
          <h3>Solusi penanganan dini</h3><ol>${(d.final ? d.final.solusi : d.solusi).map(c => `<li>${esc(H.solusi(c).teks)} <small class="muted">(${c})</small></li>`).join("")}</ol>${d.final && d.final.catatan ? `<p><b>Catatan pakar:</b> ${esc(d.final.catatan)}</p>` : ""}
          ${d.redFlag ? `<div class="alert bad"><div><b>Red flag:</b> ${esc(d.redFlag.pesan)}</div></div>` : ""}
          <div class="grid g2" style="margin-top:30px"><div><small>Pemeriksa</small><br><br><br><b>${esc(H.user(d.oleh).nama)}</b></div><div><small>Pakar (verifikator)</small><br><br><br><b>${d.verifikator ? esc(H.user(d.verifikator).nama) : "........................"}</b></div></div>` : ""}
        <p style="margin-top:20px"><small class="muted">Hasil sistem pendukung keputusan klinis ini merupakan gambaran awal dan tidak menggantikan penilaian klinis tenaga kesehatan.</small></p></div>`;
    }
  };
})();
