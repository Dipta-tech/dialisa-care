/* =====================================================================
   HALAMAN PENGETAHUAN & SISTEM: Basis Kasus, Master Data, Dataset,
   Evaluasi, Pengguna & Backup, Audit, Tentang
   ===================================================================== */
(function () {
  const { esc, ico, $, $$, tgl, jam, pct, num, lvlBadge, dsBadge, toast, modal, konfirmasi } = UI;
  const E = Engine, KB = window.KB, H = window.H;
  const S = () => Store.S;
  const A = () => S().pengaturan.ambang;

  /* ===================================================== BASIS KASUS */
  Pages.kasus = {
    judul: "Basis Kasus",
    render(v, { q, u }) {
      const s = S(); const pakar = u.level === "pakar";
      v.innerHTML = H.head("Basis Kasus", "Setiap kasus terdiri dari 3 bagian (Tabel 4.8): data pasien, gejala (fitur biner yang dipakai saat retrieve), dan jenis gangguan + tingkat + solusi (output). Kasus diindeks menurut jenis kelamin, usia dan lama terapi HD.",
        `<button class="btn" id="ekspK">${ico("dl", 15)} Ekspor JSON</button>${pakar ? `<button class="btn pri" id="tambahK">${ico("plus", 15)} Input data kasus</button>` : ""}`) +
        `<div class="card"><div class="row" style="margin-bottom:12px">
          <select id="fS" style="max-width:170px"><option value="">Semua sumber</option><option value="penelitian">Data tesis</option><option value="retain">Hasil retain</option><option value="manual">Input manual / impor</option></select>
          <select id="fK" style="max-width:170px"><option value="">Kecemasan: semua</option>${KB.level.map(l => `<option>${l}</option>`).join("")}</select>
          <select id="fD" style="max-width:170px"><option value="">Depresi: semua</option>${KB.level.map(l => `<option>${l}</option>`).join("")}</select>
          <select id="fJ" style="max-width:140px"><option value="">JK: semua</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select>
          <select id="fU" style="max-width:170px"><option value="">Umur: semua</option><option value="21-31">21–31</option><option value="32-42">32–42</option><option value="43-53">43–53</option><option value="54-64">54–64</option><option value="65-99">65–75+</option></select>
          <select id="fL" style="max-width:170px"><option value="">Lama HD: semua</option><option value="0-12">≤ 12 bln</option><option value="13-24">13–24 bln</option><option value="25-36">25–36 bln</option><option value="37-999">> 36 bln</option></select>
          <label class="row" style="font-size:13px"><input type="checkbox" id="fA"> tampilkan arsip</label></div><div id="tblK"></div></div>
        <div class="card"><h3>Hasil diagnosa belum ada solusi (perlu revisi)</h3><p class="muted"><small>Konsultasi dengan similaritas di bawah ${A().reuse} atau tidak berhasil didiagnosa (Gambar 5.28).</small></p>${H.tabelDiagnosa(s.diagnosa.filter(d => d.perluRevisi && d.status === "menunggu"))}</div>`;
      const inR = (v, r) => { if (!r) return true; const [a, b] = r.split("-").map(Number); return v >= a && v <= b; };
      const draw = () => {
        const fs = $("#fS").value, fk = $("#fK").value, fd = $("#fD").value, fj = $("#fJ").value, fu = $("#fU").value, fl = $("#fL").value, fa = $("#fA").checked;
        const list = s.kasus.filter(k => (fa || k.status !== "arsip") && (!fs || (fs === "manual" ? !["penelitian", "retain"].includes(k.sumber) : k.sumber === fs)) && (!fk || k.label.kecemasan === fk) && (!fd || k.label.depresi === fd) && (!fj || k.demo.jk === fj) && inR(k.demo.umur, fu) && inR(k.demo.lamaHD, fl));
        $("#tblK").innerHTML = `<p><small class="muted">${list.length} kasus</small></p><div class="tbl-wrap"><table><thead><tr><th>Kasus</th><th>Sumber</th><th>JK / umur / HD</th><th>Gejala aktif</th><th>Kecemasan</th><th>Depresi</th><th>Dukungan</th><th>Solusi</th><th></th></tr></thead><tbody>${list.map(k => {
          const on = KB.fitur.filter(f => k.fitur[f.kode] === 1 && !f.kode.startsWith("DS"));
          return `<tr class="${k.status === "arsip" ? "muted" : ""}"><td><code>${k.id}</code>${k.status === "arsip" ? ' <span class="b grey">arsip</span>' : ""}</td><td><small>${k.sumber === "penelitian" ? "Tesis · " + k.ref : k.sumber === "retain" ? "Retain · " + k.ref : "Manual"}</small></td><td>${k.demo.jk} / ${k.demo.umur ?? "-"} th / ${k.demo.lamaHD ?? "-"} bln</td><td style="max-width:280px">${on.slice(0, 7).map(f => `<span class="pill" title="${esc(f.nama)}">${f.kode}</span>`).join("")}${on.length > 7 ? `<small> +${on.length - 7}</small>` : ""}</td><td>${lvlBadge(k.label.kecemasan)}</td><td>${lvlBadge(k.label.depresi)}</td><td>${dsBadge(k.label.dukungan)}</td><td><small>${k.solusi.join(", ")}</small></td><td style="white-space:nowrap"><button class="btn sm" data-det="${k.id}">Detail</button>${pakar ? ` <button class="btn sm" data-ed="${k.id}">${ico("edit", 13)}</button>` : ""}${u.level !== "paramedis" ? ` <button class="btn sm" data-ar="${k.id}">${k.status === "arsip" ? "Aktifkan" : "Arsip"}</button>` : ""}</td></tr>`;
        }).join("")}</tbody></table></div>`;
        $$("[data-det]").forEach(b => b.onclick = () => detailKasus(s.kasus.find(k => k.id === b.dataset.det)));
        $$("[data-ed]").forEach(b => b.onclick = () => formKasus(s.kasus.find(k => k.id === b.dataset.ed)));
        $$("[data-ar]").forEach(b => b.onclick = () => { const k = s.kasus.find(x => x.id === b.dataset.ar); k.status = k.status === "arsip" ? "aktif" : "arsip"; Store.log(k.status === "arsip" ? "Arsip kasus" : "Aktifkan kasus", k.id); H.ok(); draw(); });
      };
      ["#fS", "#fK", "#fD", "#fJ", "#fU", "#fL", "#fA"].forEach(id => $(id).onchange = draw);
      if (q.id) setTimeout(() => detailKasus(s.kasus.find(k => k.id === q.id)), 0);
      draw();
      $("#ekspK").onclick = () => { UI.download("basis-kasus.json", JSON.stringify(s.kasus, null, 2)); Store.log("Ekspor basis kasus", s.kasus.length + " kasus"); H.ok(); };
      if (pakar) $("#tambahK").onclick = () => formKasus(null);
    }
  };

  function detailKasus(k) {
    if (!k) return;
    const sk = { bdi: E.skorBDI(k.bdi, A()), hars: E.skorHARS(k.hars, A()), mspss: E.skorMSPSS(k.mspss, A()) };
    modal({
      judul: "Kasus " + k.id, lebar: true,
      isi: `<div class="grid g3"><div><b>Data pasien</b><br><small>${k.demo.jk === "L" ? "Laki-laki" : "Perempuan"}, ${k.demo.umur} th<br>${esc(k.demo.status)} · ${esc(k.demo.pendidikan)}<br>${esc(k.demo.pekerjaan)} · ${esc(k.demo.jaminan || "-")}<br>HD ${k.demo.lamaHD} bulan</small></div>
        <div><b>Skor</b><br><small>BDI ${sk.bdi.total} · HARS ${sk.hars ? sk.hars.total : "tidak diisi"} · MSPSS ${num(sk.mspss.rata, 2)}</small><br>${lvlBadge(k.label.kecemasan)} ${lvlBadge(k.label.depresi)} ${dsBadge(k.label.dukungan)}</div>
        <div><b>Sumber</b><br><small>${k.sumber === "penelitian" ? "Responden " + k.ref + " – Lampiran 3–5 tesis" : k.sumber === "retain" ? "Retain dari " + k.ref : "Input manual"}<br>Diverifikasi: ${esc(k.diverifikasi || "-")}<br>${tgl(k.dibuat)}</small></div></div>
        <h3 style="margin-top:14px">Gejala (fitur)</h3><div class="feat-grid">${KB.fitur.map(f => `<div class="feat ${k.fitur[f.kode] === 1 ? "m11" : k.fitur[f.kode] == null ? "na" : ""}" title="${esc(f.nama)}"><code>${f.kode}</code> ${k.fitur[f.kode] ?? "?"}</div>`).join("")}</div>
        <h3 style="margin-top:14px">Solusi</h3>${k.solusi.map(c => `<p><span class="pill">${c}</span> ${esc(H.solusi(c).teks)}</p>`).join("")}${k.catatan ? `<p><b>Catatan:</b> ${esc(k.catatan)}</p>` : ""}
        <details class="grp"><summary><b>Skor butir mentah</b></summary><div class="body mono" style="font-size:12px">BDI: ${k.bdi.join(" ")}<br>HARS: ${k.hars ? k.hars.join(" ") : "-"}<br>MSPSS: ${k.mspss.join(" ")}</div></details>`,
      tombol: [{ teks: "Tutup" }]
    });
  }

  function formKasus(k) {
    const s = S(), baru = !k;
    k = k || { id: Store.nextId("K", s.kasus), sumber: "manual", ref: "-", status: "aktif", demo: { jk: "L", umur: 50, lamaHD: 12, status: "Menikah", pendidikan: "SMA", pekerjaan: "Wiraswasta", jaminan: "BPJS" }, hars: null, bdi: Array(21).fill(0), mspss: Array(12).fill(4), fitur: Object.fromEntries(KB.fitur.map(f => [f.kode, 0])), label: { kecemasan: "Normal", depresi: "Normal", dukungan: "Sedang" }, solusi: [], catatan: "", dibuat: new Date().toISOString() };
    const grup = [...new Set(KB.fitur.map(f => f.grup))];
    modal({
      judul: baru ? "Input data kasus" : "Ubah kasus " + k.id, lebar: true,
      isi: `<form id="fk"><div class="form"><label class="f">JK<select name="jk"><option value="L" ${k.demo.jk === "L" ? "selected" : ""}>L</option><option value="P" ${k.demo.jk === "P" ? "selected" : ""}>P</option></select></label><label class="f">Umur<input type="number" name="umur" value="${k.demo.umur}"></label><label class="f">Lama HD (bln)<input type="number" name="lamaHD" value="${k.demo.lamaHD}"></label>
        <label class="f">Kecemasan<select name="kec">${KB.level.map(l => `<option ${l === k.label.kecemasan ? "selected" : ""}>${l}</option>`).join("")}</select></label><label class="f">Depresi<select name="dep">${KB.level.map(l => `<option ${l === k.label.depresi ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
        ${grup.map(g => `<fieldset style="margin-top:12px"><legend>${g}</legend><div class="feat-grid">${KB.fitur.filter(f => f.grup === g).map(f => `<label class="feat" title="${esc(f.nama)}"><input type="checkbox" data-f="${f.kode}" ${k.fitur[f.kode] === 1 ? "checked" : ""}><code>${f.kode}</code></label>`).join("")}</div></fieldset>`).join("")}
        <fieldset><legend>Solusi</legend><div class="feat-grid">${s.solusi.map(so => `<label class="feat" title="${esc(so.teks)}"><input type="checkbox" data-s="${so.kode}" ${k.solusi.includes(so.kode) ? "checked" : ""}>${so.kode}</label>`).join("")}</div></fieldset>
        <label class="f">Catatan<textarea name="catatan">${esc(k.catatan || "")}</textarea></label></form>`,
      tombol: [{ teks: "Batal" }, {
        teks: "Simpan", kelas: "pri", aksi: bg => {
          const f = $("#fk", bg), d = UI.formData(f);
          Object.assign(k.demo, { jk: d.jk, umur: +d.umur, lamaHD: +d.lamaHD });
          $$("[data-f]", bg).forEach(c => k.fitur[c.dataset.f] = c.checked ? 1 : 0);
          k.label.kecemasan = d.kec; k.label.depresi = d.dep;
          k.label.dukungan = k.fitur["DS-R"] ? "Rendah" : k.fitur["DS-T"] ? "Tinggi" : "Sedang";
          k.solusi = $$("[data-s]", bg).filter(c => c.checked).map(c => c.dataset.s); k.catatan = d.catatan; k.diverifikasi = Store.user().nama;
          if (baru) s.kasus.push(k);
          Store.log(baru ? "Input kasus" : "Ubah kasus", k.id); H.ok(); App.render();
        }
      }]
    });
  }

  /* ===================================================== MASTER DATA */
  Pages.master = {
    judul: "Master Data",
    render(v, { q, u }) {
      const tab = q.tab || "gangguan", s = S();
      const T = [["gangguan", "Jenis Gangguan"], ["gk", "Gejala Kecemasan"], ["gd", "Gejala Depresi"], ["fitur", "Fitur & Bobot"], ["solusi", "Solusi"], ["instrumen", "Pernyataan Kuesioner"], ["ambang", "Ambang & Parameter"]];
      v.innerHTML = H.head("Master Data", "Data pengetahuan yang dikelola pakar: jenis gangguan, gejala, solusi, pernyataan kuesioner (BDI, HARS, MSPSS) serta parameter penalaran.") +
        `<div class="tabs">${T.map(t => `<button data-t="${t[0]}" class="${tab === t[0] ? "on" : ""}">${t[1]}</button>`).join("")}</div><div id="mt"></div>`;
      $$(".tabs button").forEach(b => b.onclick = () => App.go("master?tab=" + b.dataset.t));
      const el = $("#mt");
      if (tab === "gangguan") {
        el.innerHTML = `<div class="card"><div class="hd"><h3>Jenis gangguan psikologi (Tabel 4.1)</h3><span class="sp"></span><button class="btn sm pri" id="addG">${ico("plus", 14)} Tambah</button></div><div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Nama</th><th>Tingkat</th><th>Sumber</th><th>Status</th><th></th></tr></thead><tbody>${s.gangguan.map((g, i) => `<tr><td><code>${g.kode}</code></td><td><b>${esc(g.nama)}</b></td><td>${g.aktif ? "Ringan · Sedang · Berat" : "-"}</td><td><small>${esc(g.sumber)}</small></td><td>${g.aktif ? '<span class="b ok">Aktif di CBR</span>' : '<span class="b grey">Belum ada basis kasus</span>'}</td><td><button class="btn sm" data-tg="${i}">${g.aktif ? "Nonaktifkan" : "Aktifkan"}</button></td></tr>`).join("")}</tbody></table></div><p><small class="muted">Delirium, sindrom disequilibrium dan demensia dialisis adalah saran pengembangan tesis; memerlukan pengumpulan kasus baru sebelum dapat dipakai di CBR.</small></p></div>`;
        $$("[data-tg]").forEach(b => b.onclick = () => { const g = s.gangguan[+b.dataset.tg]; if (!["GP-01", "GP-02"].includes(g.kode) && !g.aktif) { toast("Belum ada kasus berlabel " + g.nama + " di basis kasus", "bad"); } g.aktif = !g.aktif; Store.log("Ubah jenis gangguan", g.kode); H.ok(); App.render(); });
        $("#addG").onclick = () => modal({ judul: "Tambah jenis gangguan", isi: `<div class="form"><label class="f">Kode<input id="gk" value="${Store.nextId("GP-", s.gangguan, "kode").replace("GP-", "GP-").replace(/(\d+)$/, m => m.slice(-2))}"></label><label class="f">Nama<input id="gn"></label></div>`, tombol: [{ teks: "Batal" }, { teks: "Simpan", kelas: "pri", aksi: bg => { const n = $("#gn", bg).value.trim(); if (!n) return false; s.gangguan.push({ kode: $("#gk", bg).value, nama: n, aktif: false, sumber: "Input pakar" }); Store.log("Tambah jenis gangguan", n); H.ok(); App.render(); } }] });
      } else if (tab === "gk") {
        const rows = []; KB.hars.forEach(h => h.sub.forEach(sb => { if (sb[1]) rows.push([sb[1], sb[0], h.no + ". " + h.nama]); }));
        rows.sort((a, b) => a[0].localeCompare(b[0]));
        el.innerHTML = `<div class="card"><h3>Gejala kecemasan (Tabel 4.2, dikutip dari Nursalam 2003)</h3><p class="muted">Tingkat kecemasan menurut HRS-A: ringan = 1 gejala, sedang = separuh gejala, berat = lebih dari separuh gejala yang ada.</p><div class="tbl-wrap"><table class="tbl-compact"><thead><tr><th>Kode</th><th>Gejala</th><th>Kelompok HARS</th></tr></thead><tbody>${rows.map(r => `<tr><td><code>${r[0]}</code></td><td>${esc(r[1])}</td><td><small>${esc(r[2])}</small></td></tr>`).join("")}</tbody></table></div></div>`;
      } else if (tab === "gd") {
        el.innerHTML = `<div class="card"><h3>Gejala depresi (Tabel 4.3, PPDGJ-III / Maslim)</h3><div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Gejala</th><th>Jenis</th><th>Diturunkan dari butir BDI</th></tr></thead><tbody>${KB.gejalaDepresi.map(g => `<tr><td><code>${g.kode}</code></td><td>${esc(g.nama)}${g.kritis ? ' <span class="b bad">kritis</span>' : ""}</td><td>${g.utama ? '<span class="b warn">Gejala utama</span>' : "Gejala lain"}</td><td>${g.dariBDI.map(n => `<span class="pill">BDI-${n} ${esc(KB.bdi[n - 1].nama)}</span>`).join(" ")}</td></tr>`).join("")}</tbody></table></div>
          <h3 style="margin-top:16px">Aturan tingkat depresi</h3><ul><li><b>Ringan</b>: ≥ 2 dari 3 gejala utama + ≥ 2 gejala lain</li><li><b>Sedang</b>: ≥ 2 dari 3 gejala utama + ≥ 3 (sebaiknya 4) gejala lain</li><li><b>Berat</b>: 3 gejala utama + ≥ 4 gejala lain, beberapa berintensitas berat</li></ul></div>`;
      } else if (tab === "fitur") {
        const bw = s.pengaturan.bobot || {};
        el.innerHTML = `<div class="card"><div class="hd"><h3>Fitur kasus & bobot</h3><span class="sp"></span>${u.level === "pakar" ? `<button class="btn sm pri" id="svB">Simpan bobot</button><button class="btn sm" id="rsB">Kembalikan default</button>` : ""}</div>
          <div class="alert info">${ico("info", 18)}<div>SMC standar (tesis) memperlakukan semua gejala setara. Laporan analisis mengusulkan <b>SMC berbobot</b> dengan bobot yang disepakati pakar: gejala inti (hilang minat, ide bunuh diri, cemas) lebih menentukan daripada gejala pendukung. Gejala bertanda <i>overlap fisik</i> mirip keluhan uremia sehingga diberi bobot rendah.</div></div>
          <div class="tbl-wrap"><table class="tbl-compact"><thead><tr><th>Kode</th><th>Fitur</th><th>Kelompok</th><th>Catatan</th><th class="num">Bobot (1–5)</th></tr></thead><tbody>${KB.fitur.map(f => `<tr><td><code>${f.kode}</code></td><td>${esc(f.nama)}</td><td><small>${f.grup}</small></td><td>${f.overlap ? '<span class="pill">overlap fisik</span>' : ""}</td><td class="num"><input type="number" min="0" max="5" step="1" data-w="${f.kode}" value="${bw[f.kode] ?? f.bobot}" style="width:70px" ${u.level === "pakar" ? "" : "disabled"}></td></tr>`).join("")}</tbody></table></div></div>`;
        if (u.level === "pakar") {
          $("#svB").onclick = () => { const b = {}; $$("[data-w]").forEach(i => b[i.dataset.w] = +i.value); s.pengaturan.bobot = b; Store.log("Ubah bobot fitur", "SMC berbobot"); H.ok(); toast("Bobot tersimpan"); };
          $("#rsB").onclick = () => { s.pengaturan.bobot = {}; H.ok(); App.render(); };
        }
      } else if (tab === "solusi") {
        el.innerHTML = `<div class="card"><div class="hd"><h3>Data solusi (Tabel 4.14)</h3><span class="sp"></span><button class="btn sm pri" id="addS">${ico("plus", 14)} Tambah solusi</button></div><div class="tbl-wrap"><table><thead><tr><th>Kode</th><th>Solusi</th><th>Untuk</th><th>Sumber</th><th></th></tr></thead><tbody>${s.solusi.map((so, i) => `<tr><td><code>${so.kode}</code></td><td>${esc(so.teks)}</td><td><small>${(so.untuk || []).join(", ")}</small></td><td><small>${esc(so.sumber || "")}</small></td><td><button class="btn sm" data-es="${i}">${ico("edit", 13)}</button></td></tr>`).join("")}</tbody></table></div></div>`;
        const ed = (so, baru) => modal({ judul: (baru ? "Tambah" : "Ubah") + " solusi " + so.kode, isi: `<label class="f">Teks solusi (maks. 400 karakter)<textarea id="st" maxlength="400" style="min-height:120px">${esc(so.teks || "")}</textarea></label><label class="f" style="margin-top:10px">Untuk (mis. GP-02:Sedang)<input id="su" value="${esc((so.untuk || []).join(", "))}"></label>`, tombol: [{ teks: "Batal" }, { teks: "Simpan", kelas: "pri", aksi: bg => { so.teks = $("#st", bg).value; so.untuk = $("#su", bg).value.split(",").map(x => x.trim()).filter(Boolean); if (baru) { so.sumber = "Input pakar"; s.solusi.push(so); } Store.log(baru ? "Tambah solusi" : "Ubah solusi", so.kode); H.ok(); App.render(); } }] });
        $$("[data-es]").forEach(b => b.onclick = () => ed(s.solusi[+b.dataset.es], false));
        $("#addS").onclick = () => ed({ kode: Store.nextId("SL-", s.solusi, "kode").replace(/SL-(\d+)$/, (m, n) => "SL-" + n.padStart(4, "0")), teks: "", untuk: [] }, true);
      } else if (tab === "instrumen") {
        el.innerHTML = `<div class="grid g3"><div class="card"><h3>BDI – 21 kelompok pernyataan</h3><p class="muted"><small>Skor 0–3 per butir. Teks pernyataan resmi mengikuti formulir BDI berlisensi.</small></p><ol style="padding-left:18px;margin:0">${KB.bdi.map(b => `<li>${esc(b.nama)}</li>`).join("")}</ol></div>
          <div class="card"><h3>HARS – 14 kelompok gejala</h3><p class="muted"><small>Setiap sub-gejala dinilai 0–4 (${KB.harsSkala.join(", ")}).</small></p><ol style="padding-left:18px;margin:0">${KB.hars.map(h => `<li>${esc(h.nama)} <small class="muted">(${h.sub.length})</small></li>`).join("")}</ol></div>
          <div class="card"><h3>MSPSS – 12 pernyataan</h3><p class="muted"><small>Skala 1–7. Kelompok: ${Object.entries(KB.mspssKelompok).map(([k, v]) => k + " = " + v).join("; ")}</small></p><ol style="padding-left:18px;margin:0">${KB.mspss.map(m => `<li>${esc(m.teks)} <span class="pill">${m.sumber}</span></li>`).join("")}</ol></div></div>`;
      } else {
        const a = A();
        el.innerHTML = `<div class="card"><h3>Ambang kategori & parameter penalaran</h3>${u.level !== "pakar" ? '<div class="alert warn"><div>Hanya pakar yang dapat mengubah parameter.</div></div>' : ""}
          <form id="fa" class="form">
          <label class="f">HARS – batas Ringan<input type="number" name="h0" value="${a.hars[0]}"></label><label class="f">HARS – batas Sedang<input type="number" name="h1" value="${a.hars[1]}"></label><label class="f">HARS – batas Berat<input type="number" name="h2" value="${a.hars[2]}"></label>
          <label class="f">BDI – batas Ringan<input type="number" name="b0" value="${a.bdi[0]}"></label><label class="f">BDI – batas Sedang<input type="number" name="b1" value="${a.bdi[1]}"></label><label class="f">BDI – batas Berat<input type="number" name="b2" value="${a.bdi[2]}"></label>
          <label class="f">MSPSS – batas Sedang (rata-rata)<input type="number" step="0.1" name="m0" value="${a.mspss[0]}"></label><label class="f">MSPSS – batas Tinggi<input type="number" step="0.1" name="m1" value="${a.mspss[1]}"></label>
          <label class="f">Ambang reuse (similaritas)<input type="number" step="0.05" name="reuse" value="${a.reuse}"></label><label class="f">Ambang retain<input type="number" step="0.01" name="retain" value="${a.retain}"></label>
          <label class="f">Skor kelompok HARS minimal (fitur KC = 1)<input type="number" name="kh" value="${a.kelompokHadir}"></label><label class="f">Skor butir BDI minimal (gejala depresi = 1)<input type="number" name="bh" value="${a.butirBDIHadir}"></label>
          <label class="f">Metode default<select name="metode"><option value="smc" ${s.pengaturan.metode === "smc" ? "selected" : ""}>SMC standar</option><option value="wsmc" ${s.pengaturan.metode === "wsmc" ? "selected" : ""}>SMC berbobot</option></select></label>
          <label class="f">Nama unit<input name="unit" value="${esc(s.pengaturan.unit)}"></label>
          <div class="full row"><button class="btn pri" ${u.level !== "pakar" ? "disabled" : ""}>Simpan & hitung ulang fitur kasus</button><button type="button" class="btn" id="defA" ${u.level !== "pakar" ? "disabled" : ""}>Kembalikan nilai tesis</button></div></form>
          <p style="margin-top:12px"><small class="muted">Nilai default: HARS normal &lt;7, ringan 7–14, sedang 15–27, berat ≥28; BDI normal 0–4, ringan 5–7, sedang 8–15, berat ≥16; MSPSS rendah 1–2,9, sedang 3–5, tinggi 5,1–7 (Tabel 3.4 & 4.5). Reuse ≥ 0,5 (Bab 4.5), retain &lt; 0,95 (Bab 4.6).</small></p></div>`;
        $("#fa").onsubmit = e => { e.preventDefault(); const d = UI.formData(e.target); Object.assign(a, { hars: [+d.h0, +d.h1, +d.h2], bdi: [+d.b0, +d.b1, +d.b2], mspss: [+d.m0, +d.m1], reuse: +d.reuse, retain: +d.retain, kelompokHadir: +d.kh, butirBDIHadir: +d.bh }); s.pengaturan.metode = d.metode; s.pengaturan.unit = d.unit; Store.rebuildFitur(); Store.log("Ubah parameter", JSON.stringify({ hars: a.hars, bdi: a.bdi, reuse: a.reuse })); H.ok(); toast("Parameter tersimpan, fitur basis kasus dihitung ulang"); };
        $("#defA").onclick = () => { s.pengaturan.ambang = JSON.parse(JSON.stringify(KB.ambangDefault)); Store.rebuildFitur(); H.ok(); App.render(); };
      }
    }
  };

  /* ===================================================== DATASET & PELATIHAN */
  Pages.dataset = {
    judul: "Dataset & Pelatihan",
    render(v, { u }) {
      const s = S(), D = window.DATASET_PENELITIAN, T = window.STATISTIK_TESIS;
      const kasusTesis = s.kasus.filter(k => k.sumber === "penelitian");
      const hit = (arr, dim) => KB.level.map(l => arr.filter(k => k.label[dim] === l).length);
      const umurG = [["21–31", 21, 31], ["32–42", 32, 42], ["43–53", 43, 53], ["54–64", 54, 64], ["65–75", 65, 99]];
      const lamaG = [["5–12", 0, 12], ["13–24", 13, 24], ["25–36", 25, 36], ["37–52", 37, 99]];
      const sev = (k, dim) => k.label[dim] && k.label[dim] !== "Normal";
      v.innerHTML = H.head("Dataset & Pelatihan", "Bagaimana sistem 'belajar'. CBR tidak melatih model seperti jaringan saraf: pengetahuan sistem adalah <b>basis kasus</b>. Data latih = kasus terverifikasi; setiap kasus baru yang disahkan pakar menambah pengetahuan (retain).",
        `<button class="btn" id="dlCSV">${ico("dl", 15)} Unduh dataset CSV</button>${u.level !== "paramedis" ? `<button class="btn pri" id="upCSV">${ico("up", 15)} Impor kasus CSV</button>` : ""}`) +
        `<div class="card"><h3>Alur penyiapan data latih</h3><div class="grid g3">${[
          ["1. Pengumpulan", `${T.responden} responden pasien HD RS Condong Catur. Lengkap: ${T.lengkapHARS} kuesioner HARS, ${T.lengkapBDI} kuesioner BDI. Gugur: ${T.dropout.penurunanKondisi} kondisi menurun, ${T.dropout.tidakMenepatiJadwal} tidak menepati jadwal, ${T.dropout.tidakBersedia} tidak bersedia.`],
          ["2. Persetujuan & protokol", "Lembar persetujuan responden; BDI & HARS diisi pasien di sela cuci darah saat kondisi stabil (15–30 menit); MSPSS diisi keluarga/pengantar/tenaga medis."],
          ["3. Pra-pemrosesan", "Anonimisasi (nama dihapus → R01–R42); nilai kosong 'tidak diisi' dianggap 0 sesuai total di tesis; normalisasi kategori pekerjaan/pendidikan."],
          ["4. Pelabelan", `Label tingkat dari skor instrumen + konfirmasi pakar. HARS: &lt;${A().hars[0]} / ${A().hars[0]}–${A().hars[1] - 1} / ${A().hars[1]}–${A().hars[2] - 1} / ≥${A().hars[2]}. BDI: &lt;${A().bdi[0]} / ${A().bdi[0]}–${A().bdi[1] - 1} / ${A().bdi[1]}–${A().bdi[2] - 1} / ≥${A().bdi[2]}.`],
          ["5. Ekstraksi fitur", `${KB.fitur.length} fitur biner: 14 kelompok gejala HARS (KC), 10 gejala depresi PPDGJ (GU/G) dari butir BDI, 3 tingkat dukungan sosial (DS).`],
          ["6. Indeks & evaluasi", "Kasus diindeks menurut JK, usia, lama HD. Kinerja diuji dengan leave-one-out cross validation dan hold-out pada halaman Evaluasi."]
        ].map(x => `<div class="q"><b>${x[0]}</b><br><small>${x[1]}</small></div>`).join("")}</div></div>
        <div class="grid g2">
          <div class="card"><h3>Distribusi tingkat kecemasan</h3>${UI.grouped(KB.level, [{ nama: "Dilaporkan tesis (N=41)", warna: "#c9b37e", nilai: KB.level.map(l => T.kecemasan[l]) }, { nama: "Basis kasus aplikasi", warna: "#b7791f", nilai: hit(kasusTesis, "kecemasan") }], { h: 200 })}</div>
          <div class="card"><h3>Distribusi tingkat depresi</h3>${UI.grouped(KB.level, [{ nama: "Dilaporkan tesis (N=42)", warna: "#8fc2b8", nilai: KB.level.map(l => T.depresi[l]) }, { nama: "Basis kasus aplikasi", warna: "#0f6d64", nilai: hit(kasusTesis, "depresi") }], { h: 200 })}</div>
          <div class="card"><h3>Gangguan menurut kelompok umur</h3>${UI.grouped(umurG.map(g => g[0]), [{ nama: "Cemas (ringan–berat)", warna: "#b7791f", nilai: umurG.map(g => kasusTesis.filter(k => k.demo.umur >= g[1] && k.demo.umur <= g[2] && sev(k, "kecemasan")).length) }, { nama: "Depresi (ringan–berat)", warna: "#0f6d64", nilai: umurG.map(g => kasusTesis.filter(k => k.demo.umur >= g[1] && k.demo.umur <= g[2] && sev(k, "depresi")).length) }, { nama: "Jumlah responden", warna: "#d9d3c6", nilai: umurG.map(g => kasusTesis.filter(k => k.demo.umur >= g[1] && k.demo.umur <= g[2]).length) }], { h: 200 })}</div>
          <div class="card"><h3>Gangguan menurut lama menjalani HD (bulan)</h3>${UI.grouped(lamaG.map(g => g[0]), [{ nama: "Kecemasan berat", warna: "#b3261e", nilai: lamaG.map(g => kasusTesis.filter(k => k.demo.lamaHD >= g[1] && k.demo.lamaHD <= g[2] && k.label.kecemasan === "Berat").length) }, { nama: "Depresi sedang–berat", warna: "#0f6d64", nilai: lamaG.map(g => kasusTesis.filter(k => k.demo.lamaHD >= g[1] && k.demo.lamaHD <= g[2] && ["Sedang", "Berat"].includes(k.label.depresi)).length) }, { nama: "Jumlah responden", warna: "#d9d3c6", nilai: lamaG.map(g => kasusTesis.filter(k => k.demo.lamaHD >= g[1] && k.demo.lamaHD <= g[2]).length) }], { h: 200 })}<p><small class="muted">Tesis: kecemasan tinggi di awal periode HD; pasien yang lebih lama menjalani HD cenderung lebih adaptif.</small></p></div>
          <div class="card"><h3>Jenis kelamin</h3>${UI.grouped(["Laki-laki", "Perempuan"], [{ nama: "Kecemasan berat", warna: "#b3261e", nilai: ["L", "P"].map(j => kasusTesis.filter(k => k.demo.jk === j && k.label.kecemasan === "Berat").length) }, { nama: "Depresi berat", warna: "#0f6d64", nilai: ["L", "P"].map(j => kasusTesis.filter(k => k.demo.jk === j && k.label.depresi === "Berat").length) }, { nama: "Jumlah", warna: "#d9d3c6", nilai: ["L", "P"].map(j => kasusTesis.filter(k => k.demo.jk === j).length) }], { h: 180 })}</div>
          <div class="card"><h3>Sumber dukungan sosial (Tabel 3.13)</h3>${UI.hbars(Object.entries(T.sumberDukungan).map(([k, n]) => ({ label: k, nilai: n, warna: "#0f6d64" })))}<p><small class="muted">Tenaga medis menjadi sumber dukungan terbesar (28,57%) karena mendampingi pasien selama proses HD.</small></p></div>
        </div>
        <div class="card"><div class="hd"><h3>Data responden (anonim)</h3><span class="sp"></span><label class="row" style="font-size:13px"><input type="checkbox" id="mentah"> tampilkan skor butir</label></div><div id="tblD"></div></div>`;
      const drawT = () => {
        const m = $("#mentah").checked;
        $("#tblD").innerHTML = `<div class="tbl-wrap" style="max-height:520px"><table class="tbl-compact"><thead><tr><th>Kode</th><th>JK</th><th class="num">Umur</th><th>Status</th><th>Pendidikan</th><th>Pekerjaan</th><th>Jaminan</th><th class="num">HD (bln)</th>${m ? "<th>BDI butir 1–21</th><th>HARS kelompok 1–14</th><th>MSPSS 1–12</th>" : ""}<th class="num">BDI</th><th class="num">HARS</th><th class="num">MSPSS</th><th>Depresi</th><th>Kecemasan</th></tr></thead><tbody>${D.map(r => { const b = E.skorBDI(r.bdi, A()), h = E.skorHARS(r.hars, A()), ms = E.skorMSPSS(r.mspss, A()); return `<tr><td><code>${r.kode}</code></td><td>${r.jk}</td><td class="num">${r.umur}</td><td>${r.status}</td><td>${r.pendidikan}</td><td>${r.pekerjaan}</td><td>${r.jaminan}</td><td class="num">${r.lamaHD}</td>${m ? `<td class="mono">${r.bdi.join("")}</td><td class="mono">${r.hars ? r.hars.join(" ") : "–"}</td><td class="mono">${r.mspss.join("")}</td>` : ""}<td class="num">${b.total}</td><td class="num">${h ? h.total : "–"}</td><td class="num">${num(ms.rata, 1)}</td><td>${lvlBadge(b.level)}</td><td>${lvlBadge(h && h.level)}</td></tr>`; }).join("")}</tbody></table></div>`;
      };
      $("#mentah").onchange = drawT; drawT();
      const header = ["kode", "jk", "umur", "status", "pendidikan", "pekerjaan", "jaminan", "lamaHD", ...KB.bdi.map(b => "bdi" + b.no), ...KB.hars.map(h => "hars" + h.no), ...KB.mspss.map(m => "mspss" + m.no)];
      $("#dlCSV").onclick = () => { UI.download("dataset-hd-anonim.csv", UI.toCSV([header, ...D.map(r => [r.kode, r.jk, r.umur, r.status, r.pendidikan, r.pekerjaan, r.jaminan, r.lamaHD, ...r.bdi, ...(r.hars || Array(14).fill("")), ...r.mspss])]), "text/csv"); };
      const up = $("#upCSV");
      if (up) up.onclick = () => modal({
        judul: "Impor kasus dari CSV", lebar: true,
        isi: `<p>Format kolom sama dengan file <b>dataset CSV</b> (header: <code>${header.slice(0, 9).join(",")},…,mspss12</code>). Label dihitung dari skor instrumen dan kasus masuk ke basis kasus sebagai sumber "impor" (perlu ditinjau pakar).</p><input type="file" id="fcsv" accept=".csv,text/csv"><div id="csvOut" style="margin-top:10px"></div>`,
        tombol: [{ teks: "Tutup" }],
        onOpen: bg => $("#fcsv", bg).onchange = async e => {
          const txt = await e.target.files[0].text(); const lines = txt.trim().split(/\r?\n/); const hd = lines[0].split(","); let n = 0, gagal = 0;
          lines.slice(1).forEach(l => { const c = l.split(","); const o = Object.fromEntries(hd.map((h, i) => [h.trim(), c[i]])); try { const bdi = KB.bdi.map(b => +o["bdi" + b.no] || 0), harsRaw = KB.hars.map(h => o["hars" + h.no]), hars = harsRaw.some(x => x === "" || x == null) ? null : harsRaw.map(Number), mspss = KB.mspss.map(m => +o["mspss" + m.no] || 4); const p = { hars, bdi, mspss }; const kec = hars ? E.skorHARS(hars, A()).level : null, dep = E.skorBDI(bdi, A()).level, ds = E.skorMSPSS(mspss, A()).level; s.kasus.push({ id: Store.nextId("K", s.kasus), sumber: "impor", ref: o.kode || "-", status: "aktif", demo: { jk: o.jk, umur: +o.umur, status: o.status, pendidikan: o.pendidikan, pekerjaan: o.pekerjaan, jaminan: o.jaminan, lamaHD: +o.lamaHD }, hars, bdi, mspss, fitur: E.ekstrakFitur(p, A()), label: { kecemasan: kec, depresi: dep, dukungan: ds }, solusi: E.rekomendasiSolusi(kec, dep, ds), catatan: "Impor CSV", diverifikasi: "Belum ditinjau pakar", dibuat: new Date().toISOString() }); n++; } catch (err) { gagal++; } });
          Store.log("Impor kasus CSV", n + " kasus"); H.ok(); $("#csvOut", bg).innerHTML = `<div class="alert ok"><div><b>${n} kasus diimpor</b>${gagal ? gagal + " baris gagal." : ""} Lihat di Basis Kasus.</div></div>`;
        }
      });
    }
  };

  /* ===================================================== EVALUASI */
  Pages.evaluasi = {
    judul: "Evaluasi Sistem",
    render(v, { q }) {
      const s = S();
      const st = { metode: q.metode || s.pengaturan.metode, k: +(q.k || 1), mode: q.mode || "loocv", rasio: +(q.rasio || 0.3), seed: +(q.seed || 7) };
      const opt = { metode: st.metode, k: st.k, bobot: s.pengaturan.bobot };
      const t0 = performance.now();
      const R = st.mode === "loocv" ? E.loocv(s.kasus, opt) : E.holdout(s.kasus, opt, st.rasio, st.seed);
      const dt = performance.now() - t0;
      const ver = s.diagnosa.filter(d => d.status !== "menunggu");
      const conc = ver.length ? ver.filter(d => d.sesuai).length / ver.length : null;
      const durasi = ver.map(d => { const pn = s.penilaian.find(x => x.id === d.penilaianId); return pn && pn.mulai && d.diverifikasi ? (new Date(d.diverifikasi) - new Date(pn.mulai)) / 6e4 : null; }).filter(x => x != null);
      // red flag: aturan vs label pakar (BDI-9 >= 1 pada kasus) — pada data tesis
      const rfKasus = s.kasus.filter(k => k.status !== "arsip");
      const rfPos = rfKasus.filter(k => E.redFlag(k.bdi)).length;
      // perbandingan semua konfigurasi
      const banding = []; ["smc", "wsmc"].forEach(m => [1, 3, 5].forEach(k => { const r = E.loocv(s.kasus, { metode: m, k, bobot: s.pengaturan.bobot }); banding.push({ m, k, a: r.kecemasan, d: r.depresi }); }));
      const cmHTML = (M, judul) => `<h3>${judul}</h3><div class="grid g2"><div><div class="tbl-wrap"><table class="cm tbl-compact"><thead><tr><th>Aktual \\ Prediksi</th>${M.kelas.map(k => `<th>${k}</th>`).join("")}</tr></thead><tbody>${M.cm.map((r, i) => `<tr><th style="position:static">${M.kelas[i]}</th>${r.map((c, j) => `<td class="${i === j ? "diag" : ""}" style="background:${c ? (i === j ? `rgba(15,109,100,${0.12 + c / Math.max(1, ...M.cm.flat()) * 0.5})` : `rgba(179,38,30,${0.08 + c / Math.max(1, ...M.cm.flat()) * 0.4})`) : "transparent"}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>
        <div><table class="tbl-compact"><thead><tr><th>Kelas</th><th class="num">n</th><th class="num">Presisi</th><th class="num">Sensitivitas</th><th class="num">F1</th></tr></thead><tbody>${M.per.map(p => `<tr><td>${lvlBadge(p.kelas)}</td><td class="num">${p.n}</td><td class="num">${pct(p.prec)}</td><td class="num">${pct(p.rec)}</td><td class="num">${num(p.f1, 2)}</td></tr>`).join("")}</tbody></table>
        <p style="margin-top:8px"><b>Akurasi ${pct(M.akurasi, 1)}</b> · toleransi ±1 tingkat ${pct(M.akurasiToleransi, 1)} · macro-F1 ${num(M.macroF1, 2)} · n = ${M.n}</p></div></div>`;
      v.innerHTML = H.head("Evaluasi Sistem", "Tiga indikator dari laporan analisis: (1) akurasi klasifikasi tingkat keparahan & deteksi red flag, (2) concordance rate rekomendasi vs keputusan pakar, (3) efisiensi waktu. Ditambah uji penerimaan pengguna dari tesis.") +
        `<div class="card no-print"><form id="fe" class="row">
          <label class="f">Metode<select name="metode"><option value="smc" ${st.metode === "smc" ? "selected" : ""}>SMC standar</option><option value="wsmc" ${st.metode === "wsmc" ? "selected" : ""}>SMC berbobot</option></select></label>
          <label class="f">k tetangga<select name="k">${[1, 3, 5].map(k => `<option ${k === st.k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
          <label class="f">Skema uji<select name="mode"><option value="loocv" ${st.mode === "loocv" ? "selected" : ""}>Leave-one-out (LOOCV)</option><option value="holdout" ${st.mode === "holdout" ? "selected" : ""}>Hold-out (latih/uji)</option></select></label>
          <label class="f">Porsi data uji<select name="rasio">${[0.2, 0.3, 0.4].map(r => `<option value="${r}" ${r === st.rasio ? "selected" : ""}>${r * 100}%</option>`).join("")}</select></label>
          <label class="f">Seed acak<input type="number" name="seed" value="${st.seed}" style="width:90px"></label>
          <button class="btn pri" style="margin-top:18px">Jalankan</button></form>
          <p style="margin:8px 0 0"><small class="muted">${st.mode === "loocv" ? `Setiap kasus diuji terhadap ${s.kasus.filter(k => k.status !== "arsip").length - 1} kasus lain.` : `Data latih ${R.nLatih} kasus, data uji ${R.nUji} kasus.`} Waktu komputasi ${num(dt, 0)} ms. Label kasus tesis berasal dari skor instrumen, sedangkan prediksi CBR hanya memakai fitur biner, sehingga hasil ini mengukur seberapa baik pola gejala biner merekonstruksi tingkat keparahan.</small></p></div>
        <div class="grid g4">
          <div class="stat"><div class="k">Akurasi kecemasan</div><div class="v">${pct(R.kecemasan.akurasi)}</div><div class="s">±1 tingkat: ${pct(R.kecemasan.akurasiToleransi)}</div></div>
          <div class="stat"><div class="k">Akurasi depresi</div><div class="v">${pct(R.depresi.akurasi)}</div><div class="s">±1 tingkat: ${pct(R.depresi.akurasiToleransi)}</div></div>
          <div class="stat"><div class="k">Concordance rate</div><div class="v">${conc == null ? "–" : pct(conc)}</div><div class="s">${ver.length} keputusan pakar</div></div>
          <div class="stat"><div class="k">Waktu asesmen → terapi</div><div class="v">${durasi.length ? num(durasi.reduce((a, b) => a + b) / durasi.length / 60, 1) + " j" : "–"}</div><div class="s">rata-rata, dari mulai penilaian hingga verifikasi</div></div>
        </div>
        <div class="card" style="margin-top:16px">${cmHTML(R.kecemasan, "Confusion matrix – tingkat kecemasan")}</div>
        <div class="card">${cmHTML(R.depresi, "Confusion matrix – tingkat depresi")}</div>
        <div class="grid g2"><div class="card"><h3>Perbandingan konfigurasi (LOOCV)</h3><div class="tbl-wrap"><table class="tbl-compact"><thead><tr><th>Metode</th><th class="num">k</th><th class="num">Akurasi cemas</th><th class="num">F1 cemas</th><th class="num">Akurasi depresi</th><th class="num">F1 depresi</th></tr></thead><tbody>${banding.map(b => `<tr><td>${b.m === "smc" ? "SMC standar" : "SMC berbobot"}</td><td class="num">${b.k}</td><td class="num">${pct(b.a.akurasi, 1)}</td><td class="num">${num(b.a.macroF1, 2)}</td><td class="num">${pct(b.d.akurasi, 1)}</td><td class="num">${num(b.d.macroF1, 2)}</td></tr>`).join("")}</tbody></table></div><p><small class="muted">Kelemahan yang diantisipasi laporan analisis: <b>cold start</b> (akurasi rendah bila kasus terverifikasi sedikit — basis kasus awal diisi data historis yang ditelaah pakar) dan <b>bobot fitur yang sama rata</b> (diatasi SMC berbobot).</small></p></div>
          <div class="card"><h3>Deteksi red flag</h3><p>Aturan: butir BDI-9 (keinginan bunuh diri) ≥ 1 → waspada, ≥ 2 → darurat; BDI-2 = 3 → waspada.</p><table class="tbl-compact"><tbody><tr><td>Kasus dengan red flag pada basis kasus</td><td class="num"><b>${rfPos}</b> dari ${rfKasus.length}</td></tr><tr><td>Diagnosa dengan red flag</td><td class="num"><b>${s.diagnosa.filter(d => d.redFlag).length}</b> dari ${s.diagnosa.length}</td></tr><tr><td>Red flag yang dikonfirmasi pakar (depresi sedang/berat)</td><td class="num">${s.diagnosa.filter(d => d.redFlag && d.final && ["Sedang", "Berat"].includes(d.final.depresi)).length}</td></tr></tbody></table><p><small class="muted">Presisi & sensitivitas red flag dihitung setelah tersedia cukup diagnosa yang diverifikasi pakar; aturan dirancang sensitif (lebih baik alarm berlebih daripada terlewat), dengan memantau angka alarm palsu.</small></p></div></div>
        ${ujiPenerimaan()}`;
      $("#fe").onsubmit = e => { e.preventDefault(); const d = UI.formData(e.target); App.go("evaluasi?" + new URLSearchParams(d)); };
      bindPenerimaan();
    }
  };

  function ujiPenerimaan() {
    const T = window.STATISTIK_TESIS, s = S();
    const p = arr => (arr[0] * 4 + arr[1] * 3 + arr[2] * 2 + arr[3]) / (4 * arr.reduce((a, b) => a + b, 0));
    const lokal = T.penerimaan.map((x, i) => { const r = [0, 0, 0, 0]; s.penerimaan.forEach(j => r[4 - j.jawab[i]]++); return r; });
    const nLok = s.penerimaan.length;
    return `<div class="card"><div class="hd"><h3>Uji penerimaan pengguna (Tabel 5.2–5.3)</h3><span class="sp"></span><button class="btn sm pri" id="isiUji">${ico("plus", 14)} Isi kuesioner penerimaan</button></div>
      <p class="muted"><small>Skala: SS = 4, S = 3, KS = 2, TS = 1. Nilai penerimaan p = total skor / (4 × jumlah responden). Tesis: 15 narasumber (kepala & koordinator unit HD, staf, pasien, 2 pakar); rata-rata posttest 0,964 (96%).</small></p>
      <div class="tbl-wrap"><table class="tbl-compact"><thead><tr><th>Indikator</th><th class="num">Pretest tesis</th><th class="num">Posttest tesis</th><th class="num">Aplikasi ini (n=${nLok})</th></tr></thead><tbody>${T.penerimaan.map((x, i) => `<tr><td>${esc(x.q)}</td><td class="num">${num(p(x.pre), 2)}</td><td class="num"><b>${num(p(x.post), 2)}</b></td><td class="num">${nLok ? num(p(lokal[i]), 2) : "–"}</td></tr>`).join("")}
      <tr><td><b>Rata-rata</b></td><td class="num">${num(T.penerimaan.reduce((a, x) => a + p(x.pre), 0) / 5, 3)}</td><td class="num"><b>${num(T.penerimaan.reduce((a, x) => a + p(x.post), 0) / 5, 3)}</b></td><td class="num">${nLok ? num(lokal.reduce((a, r) => a + p(r), 0) / 5, 3) : "–"}</td></tr></tbody></table></div></div>`;
  }
  function bindPenerimaan() {
    const b = $("#isiUji"); if (!b) return;
    const T = window.STATISTIK_TESIS;
    b.onclick = () => modal({
      judul: "Kuesioner penerimaan pengguna", lebar: true,
      isi: T.penerimaan.map((x, i) => `<div class="q"><div class="qt"><span class="qn">${i + 1}</span><span class="qtt">Apakah ${esc(x.q.charAt(0).toLowerCase() + x.q.slice(1))}?</span></div><div class="opts">${[[4, "Sangat setuju"], [3, "Setuju"], [2, "Kurang setuju"], [1, "Tidak setuju"]].map(([v, l]) => `<label class="opt"><input type="radio" name="u${i}" value="${v}"><span>${l}</span></label>`).join("")}</div></div>`).join(""),
      tombol: [{ teks: "Batal" }, { teks: "Kirim", kelas: "pri", aksi: bg => { const j = T.penerimaan.map((x, i) => +($(`input[name=u${i}]:checked`, bg) || {}).value); if (j.some(x => !x)) { toast("Jawab semua pertanyaan", "bad"); return false; } S().penerimaan.push({ waktu: new Date().toISOString(), user: Store.user().id, jawab: j }); Store.log("Isi uji penerimaan", j.join(",")); H.ok(); App.render(); } }]
    });
  }

  /* ===================================================== PENGGUNA & BACKUP */
  Pages.pengguna = {
    judul: "Pengguna & Backup",
    render(v) {
      const s = S();
      const hak = [["Input data pasien & penilaian", 1, 1, 1, 1], ["Proses diagnosa CBR", 1, 1, 1, 1], ["Verifikasi pakar (revise/retain)", 0, 0, 1, 0], ["Kelola basis kasus & master data", 1, 0, 1, 0], ["Ubah bobot & ambang", 0, 0, 1, 0], ["Evaluasi sistem", 1, 0, 1, 0], ["Kelola pengguna & backup", 1, 0, 0, 0], ["Lihat hasil terverifikasi milik sendiri", 0, 0, 0, 1]];
      v.innerHTML = H.head("Pengguna & Backup", "Pengelolaan pengguna (Tabel 4.21), pembatasan hak akses berdasarkan peran, serta pencadangan data (Gambar 5.19 Form Backup Data).", `<button class="btn pri" id="addU">${ico("plus", 15)} Tambah pengguna</button>`) +
        `<div class="card"><div class="tbl-wrap"><table><thead><tr><th>ID</th><th>Nama</th><th>Username</th><th>Level</th><th>Jabatan</th><th>Pasien terkait</th><th></th></tr></thead><tbody>${s.users.map(u => `<tr><td><code>${u.id}</code></td><td><b>${esc(u.nama)}</b></td><td>${esc(u.username)}</td><td><span class="b ${u.level === "pakar" ? "ok" : u.level === "admin" ? "grey" : u.level === "pasien" ? "warn" : "info"}">${u.level}</span></td><td>${esc(u.jabatan)}</td><td>${u.pasienId ? esc((H.pasien(u.pasienId) || {}).nama) : "-"}</td><td><button class="btn sm" data-eu="${u.id}">${ico("edit", 13)}</button> ${u.id !== Store.user().id ? `<button class="btn sm" data-du="${u.id}">${ico("trash", 13)}</button>` : ""}</td></tr>`).join("")}</tbody></table></div></div>
        <div class="grid g2"><div class="card"><h3>Matriks hak akses (RBAC)</h3><table class="tbl-compact"><thead><tr><th>Fungsi</th><th>Admin</th><th>Paramedis</th><th>Pakar</th><th>Pasien</th></tr></thead><tbody>${hak.map(h => `<tr><td>${h[0]}</td>${h.slice(1).map(x => `<td>${x ? '<span class="b ok">✓</span>' : '<span class="muted">–</span>'}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <div class="card"><h3>Backup & pemulihan data</h3><p>Seluruh data (pasien, penilaian, diagnosa, basis kasus, master data, audit) disimpan di peramban ini (localStorage).</p><div class="row"><button class="btn pri" id="bk">${ico("dl", 15)} Unduh backup (.json)</button><label class="btn">${ico("up", 15)} Pulihkan dari file<input type="file" id="rs" accept=".json" hidden></label><button class="btn danger" id="rst">Atur ulang data demo</button></div>
          <hr><h3>Keamanan data rekam medis</h3><ul><li>Enkripsi saat disimpan: <b>AES-256</b> (diterapkan di server basis data pada implementasi rumah sakit)</li><li>Enkripsi saat dikirim: <b>TLS 1.3</b></li><li>Pembatasan hak akses berdasarkan peran (matriks di samping)</li><li>Jejak audit: siapa memasukkan, memverifikasi, dan kapan</li><li>Anonimisasi data penelitian (kode responden)</li></ul><p><small class="muted">Prototipe ini berjalan sepenuhnya di peramban tanpa server; jangan memasukkan data pasien nyata.</small></p></div></div>`;
      const formU = u0 => { const baru = !u0; const u = u0 || { id: Store.nextId("U", s.users), level: "paramedis" }; modal({ judul: baru ? "Tambah pengguna" : "Ubah pengguna", isi: `<div class="form"><label class="f">Nama<input id="un" value="${esc(u.nama || "")}"></label><label class="f">Username<input id="uu" value="${esc(u.username || "")}"></label><label class="f">Level<select id="ul">${["admin", "paramedis", "pakar", "pasien"].map(l => `<option ${l === u.level ? "selected" : ""}>${l}</option>`).join("")}</select></label><label class="f">Jabatan<input id="uj" value="${esc(u.jabatan || "")}"></label><label class="f">Pasien terkait (level pasien)<select id="up"><option value="">-</option>${s.pasien.map(p => `<option value="${p.id}" ${p.id === u.pasienId ? "selected" : ""}>${esc(p.nama)}</option>`).join("")}</select></label></div>`, tombol: [{ teks: "Batal" }, { teks: "Simpan", kelas: "pri", aksi: bg => { Object.assign(u, { nama: $("#un", bg).value, username: $("#uu", bg).value, level: $("#ul", bg).value, jabatan: $("#uj", bg).value, pasienId: $("#up", bg).value || undefined }); if (!u.nama) return false; if (baru) s.users.push(u); Store.log(baru ? "Tambah pengguna" : "Ubah pengguna", u.username); H.ok(); App.render(); } }] }); };
      $("#addU").onclick = () => formU(null);
      $$("[data-eu]").forEach(b => b.onclick = () => formU(s.users.find(u => u.id === b.dataset.eu)));
      $$("[data-du]").forEach(b => b.onclick = () => konfirmasi("Hapus pengguna", "Pengguna ini tidak akan bisa masuk lagi.", () => { s.users = s.users.filter(u => u.id !== b.dataset.du); Store.log("Hapus pengguna", b.dataset.du); H.ok(); App.render(); }, "Hapus", "danger"));
      $("#bk").onclick = () => { Store.log("Backup data", "unduh"); H.ok(); UI.download("backup-dialisa-care-" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(Store.S, null, 2)); };
      $("#rs").onchange = async e => { try { const d = JSON.parse(await e.target.files[0].text()); if (d.v !== 1 || !d.kasus) throw new Error("Format tidak dikenali"); const ses = s.sesi; localStorage.setItem(Store.KEY, JSON.stringify({ ...d, sesi: ses })); Store.load(); Store.log("Pulihkan data", e.target.files[0].name); H.ok(); toast("Data dipulihkan"); App.render(); } catch (err) { toast("Gagal: " + err.message, "bad"); } };
      $("#rst").onclick = () => konfirmasi("Atur ulang data demo", "Semua perubahan akan hilang.", () => { Store.reset(); App.go("login"); }, "Atur ulang", "danger");
    }
  };

  /* ===================================================== AUDIT */
  Pages.audit = {
    judul: "Jejak Audit",
    render(v) {
      const s = S();
      v.innerHTML = H.head("Jejak Audit", "Mencatat siapa yang memasukkan data, siapa yang memverifikasi, serta waktu setiap perubahan.", `<button class="btn" id="dlA">${ico("dl", 15)} Ekspor CSV</button>`) +
        `<div class="card"><div class="row" style="margin-bottom:10px"><input id="qa" placeholder="Cari aksi, pengguna, detail…" style="max-width:340px"></div><div id="ta"></div></div>`;
      const draw = () => { const k = $("#qa").value.toLowerCase(); const l = s.audit.filter(a => !k || (a.aksi + a.user + a.detail).toLowerCase().includes(k)); $("#ta").innerHTML = `<div class="tbl-wrap" style="max-height:640px"><table class="tbl-compact"><thead><tr><th>Waktu</th><th>Pengguna</th><th>Level</th><th>Aksi</th><th>Detail</th></tr></thead><tbody>${l.map(a => `<tr><td style="white-space:nowrap">${jam(a.waktu)}</td><td>${esc(a.user)}</td><td><small>${a.level}</small></td><td><b>${esc(a.aksi)}</b></td><td>${esc(a.detail)}</td></tr>`).join("")}</tbody></table></div>`; };
      $("#qa").oninput = draw; draw();
      $("#dlA").onclick = () => UI.download("audit-trail.csv", UI.toCSV([["waktu", "user", "level", "aksi", "detail"], ...s.audit.map(a => [a.waktu, a.user, a.level, a.aksi, a.detail])]), "text/csv");
    }
  };

  /* ===================================================== TENTANG */
  Pages.tentang = {
    judul: "Tentang Penelitian",
    render(v) {
      v.innerHTML = H.head("Tentang Penelitian & Sistem", "Landasan ilmiah, cara kerja, dan keterbatasan prototipe.") +
        `<div class="grid g2"><div class="card"><h3>Sumber penelitian</h3><p><b>Rosmalia, L. (2018).</b> <i>Sistem Pendukung Keputusan Klinis untuk Menentukan Gangguan Psikologi pada Pasien Gagal Ginjal Kronis (GGK) yang Menjalani Terapi Hemodialisis.</i> Tesis Magister Informatika, Universitas Islam Indonesia. <a href="https://dspace.uii.ac.id/handle/123456789/6516" target="_blank" rel="noopener">dspace.uii.ac.id/handle/123456789/6516</a></p>
          <p>Versi jurnal: Rosmalia, L. & Kusumadewi, S. (2018). Jurnal Informatika UPGRIS 4(1), 11–21. doi:10.26877/jiu.v4i1.2138</p>
          <p>Lokasi data: unit hemodialisis RS Condong Catur Yogyakarta. Pakar: dokter spesialis kedokteran jiwa dan psikolog klinis.</p>
          <h3>Laporan analisis CDSS (Kelompok 11)</h3><p>Pradipta Pramatya Panhar · Favian Nazmi · Muhammad Hilmy At-Tahiri. Menambahkan pemetaan terapi per keparahan, red flag otomatis, SMC berbobot, integrasi RME (HL7/FHIR), interpretability, audit trail, keamanan data, dan metrik evaluasi.</p></div>
          <div class="card"><h3>Kategori CDSS</h3><p><b>Solicited advice</b>: sistem menunggu tenaga kesehatan memasukkan data sebelum memberi rekomendasi; keputusan akhir tetap pada manusia. Pengecualian: <b>unsolicited alert</b> (red flag) yang memotong alur bila skor melewati ambang kritis risiko bunuh diri.</p>
          <h3>Siklus Case-Based Reasoning</h3><ol><li><b>Input</b> – data demografi, klinis (lama HD, lab), penilaian psikososial.</li><li><b>Retrieve</b> – hitung Simple Matching Coefficient terhadap setiap kasus.</li><li><b>Reuse</b> – ambil jenis gangguan, tingkat dan solusi kasus termirip (similaritas ≥ 0,5).</li><li><b>Revise</b> – pakar memeriksa & menyesuaikan dengan kondisi klinis.</li><li><b>Retain</b> – kasus terverifikasi (similaritas &lt; 0,95) disimpan sebagai pengetahuan baru.</li></ol></div></div>
        <div class="grid g3"><div class="card"><h3>Kebutuhan pasien GGK–HD</h3><ul><li>Deteksi dini kecemasan & depresi yang gejalanya mirip keluhan fisik (lelah, gangguan tidur, BB turun)</li><li>Penanganan bertahap sesuai keparahan, tidak berlebihan pada gejala ringan</li><li>Obat jiwa yang aman bagi fungsi ginjal</li><li>Dukungan keluarga & kelompok sesama pasien HD</li><li>Edukasi pembatasan cairan, diet, jadwal HD</li><li>Jalur darurat saat muncul pikiran bunuh diri</li></ul></div>
          <div class="card"><h3>Keterbatasan</h3><ul><li>Hanya 2 jenis gangguan (kecemasan, depresi)</li><li>Basis kasus awal kecil (42 responden) → <i>cold start</i></li><li>SMC standar menganggap semua gejala setara</li><li>Label data tesis berasal dari skor instrumen</li><li>Prototipe tanpa server; data hanya di peramban</li></ul></div>
          <div class="card"><h3>Saran pengembangan (Bab VI)</h3><ul><li>Tambah gangguan: delirium, sindrom disequilibrium, demensia/ensefalopati dialisis</li><li>Indexing dengan C4.5 atau K-Nearest Neighbor</li><li>Rule-based reasoning untuk ragam gejala & tingkat</li><li>Perkumpulan pasien HD (dokter, perawat, pasien)</li><li>Edukasi keluarga tentang terapi HD</li><li>Wawancara lebih mendalam</li><li>Pencatatan pasien tidak tetap (traveling)</li></ul></div></div>
        <div class="card"><h3>Struktur data (relasi tabel, Gambar 4.5)</h3><div class="grid g4">${[["Pasien", "kode, no_RM, nama, JK, umur, pendidikan, alamat, pekerjaan, status nikah, lama & frekuensi terapi"], ["Penilaian", "kode, pasien, tanggal, nilai duksos (MSPSS), nilai BDI, nilai HARS"], ["Kasus", "no_kasus, gejala, gangguan, penilaian, solusi"], ["Diagnosa", "kode, pasien, gejala, gangguan, penilaian, solusi, similaritas"], ["Gangguan", "kode, nama"], ["Gejala", "kode, nama (GK, GU, G)"], ["Solusi", "kode, teks"], ["Pernyataan", "BDI, HARS, MSPSS + kelompok"]].map(t => `<div class="q"><b>${t[0]}</b><br><small>${t[1]}</small></div>`).join("")}</div></div>
        <div class="card"><h3>Referensi pendukung</h3><ul><li>Zikos, D. & DeLellis, N. (2018). CDSS-RM: a clinical decision support system reference model. <i>BMC Med Inform Decis Mak</i>.</li><li>Valente, F., Paredes, S. & Henriques, J. (2021). Personalized and Reliable Decision Sets: Enhancing Interpretability in CDSS. arXiv:2107.07483.</li><li>Jin, Z. dkk. (2018). CarePre: An Intelligent Clinical Decision Assistance System. arXiv:1811.02218.</li><li>Tan, Steinbach & Kumar (2005). <i>Introduction to Data Mining</i> – Simple Matching Coefficient.</li><li>Zimet dkk. (1988). Multidimensional Scale of Perceived Social Support.</li><li>Maslim, R. – PPDGJ-III (kriteria episode depresi).</li></ul></div>
        <div class="alert warn">${ico("alert", 20)}<div><b>Penafian</b>Aplikasi ini prototipe pendidikan Informatika Medis. Hasilnya gambaran awal dan bukan diagnosis medis; keputusan klinis tetap pada dokter, psikiater dan psikolog.</div></div>`;
    }
  };
})();
