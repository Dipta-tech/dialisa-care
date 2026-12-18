/* =====================================================================
   PORTAL PASIEN (level user): beranda, penilaian diri, hasil, jurnal
   harian & cairan, relaksasi, edukasi, bantuan darurat
   ===================================================================== */
(function () {
  const { esc, ico, $, $$, tgl, jam, num, toast, modal } = UI;
  const E = Engine, KB = window.KB, H = window.H;
  const S = () => Store.S;
  const pidDari = u => u.pasienId || "PS001";
  const banner = u => u.level !== "pasien" ? `<div class="alert info no-print">${ico("info", 18)}<div>Pratinjau portal pasien sebagai <b>${esc(H.pasien(pidDari(u)).nama)}</b>. Pasien hanya melihat hasil yang telah diverifikasi pakar.</div></div>` : "";
  const sesiBerikut = p => {
    const idx = (p.jadwal || []).map(h => KB.opsi.hari.indexOf(h)).filter(i => i >= 0);
    if (!idx.length) return null;
    const hariIni = (new Date().getDay() + 6) % 7;
    for (let d = 0; d < 8; d++) { const i = (hariIni + d) % 7; if (idx.includes(i)) { const t = new Date(); t.setDate(t.getDate() + d); return { tanggal: t, beda: d }; } }
    return null;
  };
  const bahasaLevel = { Normal: "tidak tampak gangguan bermakna", Ringan: "tingkat ringan", Sedang: "tingkat sedang", Berat: "tingkat berat" };

  Pages["p/beranda"] = {
    judul: "Beranda Pasien",
    render(v, { u }) {
      const p = H.pasien(pidDari(u)), s = S();
      const nx = sesiBerikut(p), pn = H.penilaianPasien(p.id)[0], dg = H.diagnosaPasien(p.id)[0];
      const hari = new Date().toISOString().slice(0, 10);
      const j = s.jurnal.find(x => x.pasienId === p.id && x.tanggal === hari);
      const lamaPenilaian = pn ? Math.floor((Date.now() - new Date(pn.tanggal)) / 864e5) : null;
      const tiles = [["p/penilaian", "clip", "Isi penilaian diri", "Kuesioner perasaan, dukungan sosial dan keluhan (15–30 menit)"], ["p/hasil", "check", "Hasil & saran", "Hasil yang sudah ditinjau dokter/psikolog"], ["p/jurnal", "drop", "Jurnal cairan & suasana hati", "Catat minum, berat badan, tidur dan perasaan"], ["p/relaksasi", "wind", "Latihan relaksasi", "Napas dalam, relaksasi otot, dzikir/doa"], ["p/edukasi", "book", "Edukasi GGK & HD", "Untuk pasien dan keluarga"], ["p/darurat", "phone", "Bantuan darurat", "Saat merasa sangat tertekan atau ada keluhan gawat"]];
      v.innerHTML = banner(u) + `<div class="hero-p"><h1>Halo, ${esc(p.nama.split(" ")[0])} 👋</h1><p style="margin:0">Menjalani cuci darah bukan hanya soal fisik. Perasaan cemas atau sedih itu wajar dan bisa ditangani. Aplikasi ini membantu Anda dan tim unit hemodialisis memantau keduanya.</p></div>
        <div class="grid g3" style="margin-bottom:16px">
          <div class="stat"><div class="k">Jadwal HD berikutnya</div><div class="v" style="font-size:22px">${nx ? (nx.beda === 0 ? "Hari ini" : nx.beda === 1 ? "Besok" : tgl(nx.tanggal.toISOString())) : "-"}</div><div class="s">${(p.jadwal || []).join(" & ")} · shift ${esc(p.shift || "-")} · ${p.durasi} jam</div></div>
          <div class="stat"><div class="k">Minum hari ini</div><div class="v" style="font-size:22px">${j ? j.cairan + " mL" : "Belum dicatat"}</div><div class="s">Batas harian Anda ± ${batasCairan(p)} mL</div></div>
          <div class="stat ${lamaPenilaian == null || lamaPenilaian > 90 ? "hot" : ""}"><div class="k">Penilaian diri terakhir</div><div class="v" style="font-size:22px">${pn ? lamaPenilaian + " hari lalu" : "Belum pernah"}</div><div class="s">${lamaPenilaian == null || lamaPenilaian > 90 ? "Disarankan mengisi penilaian ulang" : "Ulangi tiap ± 3 bulan atau bila merasa berubah"}</div></div>
        </div>
        ${dg && dg.status === "menunggu" ? `<div class="alert info">${ico("info", 18)}<div><b>Penilaian Anda sedang ditinjau</b>Dokter atau psikolog akan memeriksa hasilnya. Anda akan melihat saran di menu Hasil & Saran.</div></div>` : ""}
        <div class="grid g3">${tiles.map(t => `<a class="tile" href="#/${t[0]}"><span class="ic">${ico(t[1], 20)}</span><b>${t[2]}</b><small class="muted">${t[3]}</small></a>`).join("")}</div>
        <div class="card" style="margin-top:16px"><h3>Tips hari ini</h3><p>${["Batasi garam agar tidak cepat haus. Kumur air dingin atau es batu kecil membantu mengurangi rasa haus.", "Ceritakan perasaan Anda kepada perawat saat sesi HD; mereka sumber dukungan yang paling dekat.", "Lakukan latihan napas 5 menit sebelum tidur untuk membantu tidur lebih nyenyak.", "Lindungi lengan akses fistula: jangan dipakai mengangkat beban berat atau diukur tekanan darah.", "Bergabung dengan kelompok sesama pasien HD dapat membantu Anda merasa tidak sendirian."][new Date().getDate() % 5]}</p></div>`;
    }
  };

  Pages["p/penilaian"] = { judul: "Penilaian Diri", render(v, { u }) { v.innerHTML = ""; const wrap = document.createElement("div"); v.appendChild(wrap); wrap.insertAdjacentHTML("beforebegin", banner(u)); H.formPenilaian(wrap, pidDari(u), u.level === "pasien" ? u : { ...u, pasienId: pidDari(u) }, true); } };

  Pages["p/hasil"] = {
    judul: "Hasil & Saran",
    render(v, { u }) {
      const p = H.pasien(pidDari(u)), list = H.diagnosaPasien(p.id);
      v.innerHTML = banner(u) + `<div class="pagehead"><div><h1>Hasil & Saran</h1><p>Hasil ini gambaran awal dari sistem yang telah diperiksa dokter spesialis kedokteran jiwa atau psikolog klinis. Bicarakan dengan tim unit HD bila ada pertanyaan.</p></div></div>` +
        (list.length ? list.map(d => {
          const pn = S().penilaian.find(x => x.id === d.penilaianId);
          if (d.status !== "terverifikasi") return `<div class="card"><div class="hd"><h3>Penilaian ${tgl(pn.tanggal)}</h3><span class="sp"></span>${d.status === "ditolak" ? '<span class="b grey">Perlu penilaian ulang</span>' : '<span class="b warn">Sedang ditinjau pakar</span>'}</div><p class="muted">${d.status === "ditolak" ? "Pakar meminta penilaian diulang bersama perawat." : "Terima kasih sudah mengisi. Hasil dan saran akan tampil setelah diperiksa."}</p>${d.redFlag ? daruratMini() : ""}</div>`;
          const f = d.final;
          return `<div class="card"><div class="hd"><h3>Penilaian ${tgl(pn.tanggal)}</h3><span class="sp"></span><span class="b ok">Ditinjau ${esc(H.user(d.verifikator).nama)}</span></div>
            <div class="grid g2"><div class="q"><b>Perasaan cemas</b><br>${UI.lvlBadge(f.kecemasan)} <small>${bahasaLevel[f.kecemasan]}</small></div><div class="q"><b>Perasaan sedih / depresi</b><br>${UI.lvlBadge(f.depresi)} <small>${bahasaLevel[f.depresi]}</small></div></div>
            <h3 style="margin-top:10px">Saran untuk Anda</h3><ul>${f.solusi.map(c => `<li>${esc(H.solusi(c).teks)}</li>`).join("")}</ul>${f.catatan ? `<p><b>Pesan dari pakar:</b> ${esc(f.catatan)}</p>` : ""}
            ${d.redFlag ? daruratMini() : ""}<div class="row"><a class="btn" href="#/p/relaksasi">${ico("wind", 15)} Latihan relaksasi</a><a class="btn" href="#/p/edukasi">${ico("book", 15)} Baca edukasi</a></div></div>`;
        }).join("") : `<div class="card"><p>Belum ada hasil. <a href="#/p/penilaian">Isi penilaian diri</a> terlebih dahulu.</p></div>`);
    }
  };
  const daruratMini = () => `<div class="alert bad">${ico("phone", 18)}<div><b>Anda tidak sendiri</b>Bila muncul pikiran untuk menyakiti diri, segera hubungi perawat/keluarga, layanan kesehatan jiwa <b>119 ext 8</b>, atau datang ke IGD terdekat.</div></div>`;

  function batasCairan(p) { const j = S().jurnal.filter(x => x.pasienId === p.id && x.urin != null).slice(-1)[0]; return 500 + (j ? +j.urin : 0); }

  Pages["p/jurnal"] = {
    judul: "Jurnal Harian",
    render(v, { u }) {
      const p = H.pasien(pidDari(u)), s = S();
      const list = s.jurnal.filter(x => x.pasienId === p.id).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
      const last7 = list.slice(-14);
      const batas = batasCairan(p);
      const moodRendah = list.slice(-3).length === 3 && list.slice(-3).every(x => x.mood <= 2);
      const emo = ["", "😢", "🙁", "😐", "🙂", "😄"];
      v.innerHTML = banner(u) + `<div class="pagehead"><div><h1>Jurnal Harian & Cairan</h1><p>Catatan sederhana membantu Anda dan perawat melihat pola: kenaikan berat badan antar-cuci darah, asupan cairan, tidur, dan suasana hati.</p></div></div>` +
        (moodRendah ? `<div class="alert warn">${ico("heart", 18)}<div><b>Suasana hati Anda rendah 3 hari terakhir</b>Coba <a href="#/p/relaksasi">latihan relaksasi</a>, ceritakan kepada keluarga atau perawat, dan pertimbangkan <a href="#/p/penilaian">mengisi penilaian diri</a>.</div></div>` : "") +
        `<div class="grid g-12"><form class="card" id="fj"><h3>Catatan hari ini</h3>
          <label class="f">Tanggal<input type="date" name="tanggal" value="${new Date().toISOString().slice(0, 10)}"></label>
          <div class="f" style="margin-top:10px"><span style="font-size:12.5px;font-weight:500;color:var(--ink-2)">Suasana hati</span><div class="opts mood">${[1, 2, 3, 4, 5].map(m => `<label class="opt"><input type="radio" name="mood" value="${m}" ${m === 3 ? "checked" : ""}><span>${emo[m]}</span></label>`).join("")}</div></div>
          <div class="form" style="margin-top:10px"><label class="f">Jam tidur<input type="number" step="0.5" name="tidur" value="6"></label><label class="f">Cairan masuk (mL)<input type="number" step="50" name="cairan" value="0"><span class="hint">Termasuk kuah, buah berair, es</span></label><label class="f">Urin 24 jam (mL)<input type="number" step="50" name="urin" placeholder="bila masih ada"></label><label class="f">Berat badan pagi (kg)<input type="number" step="0.1" name="bb"></label></div>
          <label class="f" style="margin-top:10px">Catatan / keluhan<textarea name="catatan" placeholder="mis. kaki bengkak, sesak, kram, sulit tidur…"></textarea></label>
          <div class="row" style="margin-top:8px;flex-wrap:wrap">${[150, 200, 250].map(m => `<button type="button" class="btn sm" data-add="${m}">+ ${m} mL</button>`).join("")}</div>
          <button class="btn pri" style="margin-top:12px">Simpan</button></form>
          <div><div class="card"><h3>Cairan masuk vs batas (± ${batas} mL/hari)</h3>${UI.line(null, { seri: [{ nama: "Cairan (mL)", warna: "#2f5d8a", data: last7.map(x => ({ x: x.tanggal.slice(5), y: x.cairan })) }, { nama: "Batas", warna: "#b3261e", data: last7.map(x => ({ x: x.tanggal.slice(5), y: batas })) }], min: 0 })}<p><small class="muted">Panduan umum: 500 mL + jumlah urin 24 jam. Ikuti angka yang ditetapkan dokter Anda.</small></p></div>
          <div class="card"><h3>Berat badan vs berat kering (${p.bbKering || "-"} kg)</h3>${UI.line(null, { seri: [{ nama: "BB pagi", warna: "#0f6d64", data: last7.map(x => ({ x: x.tanggal.slice(5), y: x.bb })) }, { nama: "BB kering", warna: "#8a8a8a", data: last7.map(x => ({ x: x.tanggal.slice(5), y: p.bbKering })) }] })}<p><small class="muted">Kenaikan antar-cuci darah sebaiknya tidak lebih dari ± 4% berat kering (≈ ${p.bbKering ? num(p.bbKering * 0.04, 1) : "-"} kg).</small></p></div>
          <div class="card"><h3>Suasana hati & tidur</h3>${UI.line(null, { seri: [{ nama: "Suasana hati (1–5)", warna: "#b7791f", data: last7.map(x => ({ x: x.tanggal.slice(5), y: x.mood })) }, { nama: "Jam tidur", warna: "#2f5d8a", data: last7.map(x => ({ x: x.tanggal.slice(5), y: x.tidur })) }], min: 0 })}</div></div></div>`;
      const f = $("#fj");
      $$("[data-add]").forEach(b => b.onclick = () => f.cairan.value = +f.cairan.value + +b.dataset.add);
      f.onsubmit = e => {
        e.preventDefault(); const d = UI.formData(f);
        const ada = s.jurnal.find(x => x.pasienId === p.id && x.tanggal === d.tanggal);
        const o = { pasienId: p.id, tanggal: d.tanggal, mood: +d.mood, tidur: +d.tidur, cairan: +d.cairan, urin: d.urin ? +d.urin : null, bb: d.bb ? +d.bb : null, catatan: d.catatan };
        if (ada) Object.assign(ada, o); else s.jurnal.push({ id: Store.nextId("J", s.jurnal), ...o });
        Store.log("Jurnal harian", p.nama + " " + d.tanggal); H.ok();
        if (o.cairan > batasCairan(p)) toast("Asupan cairan melebihi batas harian. Kurangi garam dan minum sedikit-sedikit.", "bad"); else toast("Catatan tersimpan");
        App.render();
      };
    }
  };

  Pages["p/relaksasi"] = {
    judul: "Latihan Relaksasi",
    render(v, { u }) {
      v.innerHTML = banner(u) + `<div class="pagehead"><div><h1>Latihan Relaksasi</h1><p>Teknik relaksasi adalah penanganan awal untuk kecemasan dan depresi ringan (psikoedukasi & relaksasi di unit HD). Dapat dilakukan saat menunggu atau selama sesi cuci darah.</p></div></div>
        <div class="grid g2"><div class="card" style="text-align:center"><h3 style="justify-content:center">Napas dalam 4–4–6</h3><p class="muted">Tarik napas 4 detik, tahan 4 detik, hembuskan perlahan 6 detik.</p><div class="breath" id="br">Siap</div><div class="row" style="justify-content:center"><button class="btn pri" id="brGo">Mulai 3 menit</button><button class="btn" id="brStop">Berhenti</button></div><p id="brInfo" class="muted"></p></div>
        <div class="card"><h3>Relaksasi otot progresif</h3><p class="muted">Tegangkan tiap kelompok otot 5 detik, lalu lepaskan 10 detik sambil merasakan bedanya. Hindari menegangkan lengan akses fistula.</p><ol>${["Kepalkan tangan (lengan tanpa akses)", "Kerutkan dahi lalu lepaskan", "Pejamkan mata kuat-kuat", "Naikkan bahu ke arah telinga", "Tarik perut ke dalam", "Tekan telapak kaki ke lantai", "Tarik jari kaki ke arah wajah"].map(x => `<li>${x}</li>`).join("")}</ol>
        <h3>Relaksasi Benson / dzikir</h3><p>Duduk nyaman, pejamkan mata, ulangi kata atau doa yang menenangkan sesuai keyakinan Anda bersama setiap hembusan napas selama 10–20 menit.</p>
        <h3>Teknik 5-4-3-2-1 saat panik</h3><p>Sebutkan 5 hal yang Anda lihat, 4 yang Anda sentuh, 3 yang Anda dengar, 2 yang Anda cium, dan 1 yang Anda rasakan.</p></div></div>`;
      let t = null, run = false;
      const br = $("#br"), info = $("#brInfo");
      const stop = () => { run = false; clearTimeout(t); br.classList.remove("in"); br.textContent = "Selesai"; };
      $("#brStop").onclick = stop;
      $("#brGo").onclick = () => {
        if (run) return; run = true; const akhir = Date.now() + 180000; let siklus = 0;
        const step = () => {
          if (!run || Date.now() > akhir || !document.body.contains(br)) { stop(); return; }
          siklus++; info.textContent = "Siklus " + siklus;
          br.style.transitionDuration = "4s"; br.classList.add("in"); br.textContent = "Tarik…";
          t = setTimeout(() => { br.textContent = "Tahan…"; t = setTimeout(() => { br.style.transitionDuration = "6s"; br.classList.remove("in"); br.textContent = "Hembuskan…"; t = setTimeout(step, 6000); }, 4000); }, 4000);
        };
        step(); Store.log("Latihan relaksasi", "napas 4-4-6"); H.ok();
      };
    }
  };

  Pages["p/edukasi"] = {
    judul: "Edukasi",
    render(v, { u }) {
      const topik = [
        ["Apa itu gagal ginjal kronis dan hemodialisis?", "Gagal ginjal kronis (GGK) adalah penurunan fungsi ginjal yang progresif sehingga sisa metabolisme (ureum) dan cairan menumpuk. Hemodialisis (cuci darah) menggantikan sebagian kerja ginjal: menyaring racun, membuang kelebihan cairan dan membantu menjaga tekanan darah. Umumnya dilakukan 2–3 kali seminggu, 4–5 jam per sesi."],
        ["Mengapa pasien HD bisa cemas atau depresi?", "Perjalanan penyakit yang panjang, ketergantungan pada mesin, kehilangan pekerjaan atau kebebasan, perubahan peran di keluarga dan prosedur yang invasif dapat memicu kecemasan dan depresi. Pada penelitian di RS Condong Catur, 75,6% pasien mengalami kecemasan dan 61,9% mengalami depresi dengan berbagai tingkat. Ini kondisi medis yang bisa ditangani, bukan kelemahan pribadi."],
        ["Tanda yang perlu dibicarakan dengan tim HD", "Sedih atau hilang minat hampir setiap hari lebih dari 2 minggu, rasa putus asa, sulit tidur atau tidur berlebihan, rasa bersalah, mudah marah, cemas terus-menerus, jantung berdebar, sulit berkonsentrasi, atau pikiran menyakiti diri. Sebagian gejala mirip keluhan fisik GGK (lelah, nafsu makan turun), karena itu penilaian oleh tenaga ahli penting."],
        ["Pembatasan cairan & garam", "Batas minum umumnya 500 mL ditambah jumlah urin 24 jam. Kurangi garam agar tidak cepat haus, minum dengan gelas kecil, isap es batu kecil, dan timbang berat badan setiap pagi. Kenaikan berat badan antar-cuci darah yang terlalu besar dapat menyebabkan sesak dan tekanan darah tinggi."],
        ["Kalium & fosfat", "Kalium tinggi berbahaya bagi jantung. Batasi buah tinggi kalium (pisang, alpukat, jeruk, durian) dan rendam/rebus sayuran sebelum dimasak. Batasi fosfat (jeroan, susu berlebih, minuman bersoda gelap) dan minum pengikat fosfat sesuai resep saat makan."],
        ["Merawat akses vaskular", "Jaga lengan fistula tetap bersih, rasakan getaran (thrill) setiap hari, jangan dipakai mengangkat beban berat, tidur menindih, atau diukur tekanan darah/diambil darahnya. Kateter (CDL) harus tetap kering dan tertutup; laporkan demam atau kemerahan."],
        ["Peran keluarga", "Keluarga sebaiknya memahami penyakit GGK dan terapi HD agar dapat menjelaskan kepada pasien, mendampingi saat terapi, memberi semangat agar pengobatan teratur, serta memberi dukungan emosional. Dukungan sosial yang baik berkaitan dengan tingkat depresi yang lebih rendah."],
        ["Bergabung dengan kelompok pasien HD", "Perkumpulan pasien HD (beranggotakan dokter, perawat dan pasien) membantu berbagi pengalaman dan belajar dari pasien lain bahwa aktivitas normal tetap mungkin. Tanyakan ke unit HD Anda, atau komunitas pasien cuci darah seperti KPCDI (Komunitas Pasien Cuci Darah Indonesia)."],
        ["Pengobatan gangguan psikologis pada pasien ginjal", "Penanganan disesuaikan tingkat keparahan: ringan dengan edukasi dan relaksasi, sedang dengan psikoterapi seperti CBT yang dapat dijadwalkan bersamaan sesi HD, berat dengan rujukan psikiater. Bila diperlukan obat, dokter memilih jenis dan dosis yang aman bagi ginjal; jangan membeli obat penenang sendiri."]
      ];
      v.innerHTML = banner(u) + `<div class="pagehead"><div><h1>Edukasi GGK & Hemodialisis</h1><p>Informasi untuk pasien dan keluarga. Selalu ikuti anjuran dokter dan perawat unit HD Anda.</p></div></div>` + topik.map((t, i) => `<details class="grp" ${i === 0 ? "open" : ""}><summary><b>${esc(t[0])}</b></summary><div class="body"><p>${esc(t[1])}</p></div></details>`).join("");
    }
  };

  Pages["p/darurat"] = {
    judul: "Bantuan Darurat",
    render(v, { u }) {
      const p = H.pasien(pidDari(u));
      v.innerHTML = banner(u) + `<div class="pagehead"><div><h1>Bantuan Darurat</h1><p>Jika Anda atau keluarga dalam bahaya, jangan menunggu. Hubungi bantuan sekarang.</p></div></div>
        <div class="grid g3"><div class="card" style="border-color:#ebbab4"><h3 style="color:var(--red)">${ico("heart")} Pikiran menyakiti diri</h3><p>Layanan konseling kesehatan jiwa Kemenkes:</p><p style="font-family:var(--serif);font-size:28px;margin:4px 0"><a href="tel:119">119 ext 8</a></p><p class="muted">Beri tahu keluarga atau orang terdekat, jangan sendirian, dan datang ke IGD terdekat.</p></div>
        <div class="card"><h3>${ico("alert")} Gawat darurat medis</h3><p style="font-family:var(--serif);font-size:28px;margin:4px 0"><a href="tel:112">112</a> / <a href="tel:119">119</a></p><p>Segera ke IGD bila: sesak napas berat, nyeri dada, lemas mendadak atau jantung berdebar tidak teratur (curiga kalium tinggi), pingsan, perdarahan dari akses yang tidak berhenti, demam menggigil dengan kateter.</p></div>
        <div class="card"><h3>${ico("users")} Kontak saya</h3><p><b>Unit hemodialisis</b><br>${esc(S().pengaturan.unit)}</p><p><b>Keluarga</b><br>${esc(p.keluarga || "-")}</p><p><b>Jadwal HD</b><br>${(p.jadwal || []).join(", ")} · ${esc(p.shift || "")}</p></div></div>`;
    }
  };
})();
