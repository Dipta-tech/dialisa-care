/* =====================================================================
   APLIKASI: router, kerangka tampilan, login & hak akses
   ===================================================================== */
window.Pages = {};
window.App = (function () {
  const { esc, ico, $, $$ } = UI;
  const ST = () => Store.S;

  const NAV_STAF = [
    { sec: "Pelayanan" },
    { r: "beranda", t: "Beranda", i: "home", akses: ["admin", "paramedis", "pakar"] },
    { r: "pasien", t: "Data Pasien", i: "users", akses: ["admin", "paramedis", "pakar"] },
    { r: "penilaian", t: "Input Penilaian", i: "clip", akses: ["admin", "paramedis", "pakar"] },
    { r: "diagnosa", t: "Diagnosa CBR", i: "brain", akses: ["admin", "paramedis", "pakar"] },
    { r: "verifikasi", t: "Verifikasi Pakar", i: "check", akses: ["pakar"], badge: () => ST().diagnosa.filter(d => d.status === "menunggu").length },
    { r: "laporan", t: "Laporan & Cetak", i: "print", akses: ["admin", "paramedis", "pakar"] },
    { sec: "Pengetahuan" },
    { r: "kasus", t: "Basis Kasus", i: "db", akses: ["admin", "pakar"] },
    { r: "master", t: "Master Data", i: "book", akses: ["admin", "pakar"] },
    { r: "dataset", t: "Dataset & Pelatihan", i: "flask", akses: ["admin", "paramedis", "pakar"] },
    { r: "evaluasi", t: "Evaluasi Sistem", i: "chart", akses: ["admin", "pakar"] },
    { sec: "Sistem" },
    { r: "pengguna", t: "Pengguna & Backup", i: "shield", akses: ["admin"] },
    { r: "audit", t: "Jejak Audit", i: "log", akses: ["admin", "pakar"] },
    { r: "tentang", t: "Tentang Penelitian", i: "info", akses: ["admin", "paramedis", "pakar"] },
    { r: "p/beranda", t: "Pratinjau Portal Pasien", i: "heart", akses: ["admin", "paramedis", "pakar"] }
  ];
  const NAV_PASIEN = [
    { sec: "Portal Pasien" },
    { r: "p/beranda", t: "Beranda", i: "home" },
    { r: "p/penilaian", t: "Isi Penilaian Diri", i: "clip" },
    { r: "p/hasil", t: "Hasil & Saran", i: "check" },
    { r: "p/jurnal", t: "Jurnal Harian & Cairan", i: "drop" },
    { r: "p/relaksasi", t: "Latihan Relaksasi", i: "wind" },
    { r: "p/edukasi", t: "Edukasi GGK & HD", i: "book" },
    { r: "p/darurat", t: "Bantuan Darurat", i: "phone" }
  ];

  function parse() {
    const h = location.hash.replace(/^#\/?/, "") || "";
    const [path, qs] = h.split("?");
    const q = Object.fromEntries(new URLSearchParams(qs || ""));
    const seg = path.split("/").filter(Boolean);
    return { path, seg, q };
  }
  function go(r) { const h = "#/" + r; if (location.hash === h) render(); else location.hash = h; }

  function bolehAkses(route, u) {
    if (!u) return false;
    if (route.startsWith("p/")) return true;
    const n = NAV_STAF.find(x => x.r === route.split("/")[0]);
    if (!n) return u.level !== "pasien";
    return n.akses.includes(u.level);
  }

  function shell(u, aktif) {
    const pasien = u.level === "pasien";
    const nav = (pasien ? NAV_PASIEN : NAV_STAF).filter(n => n.sec || pasien || n.akses.includes(u.level));
    const items = nav.map(n => n.sec ? `<div class="sec">${n.sec}</div>` :
      `<a href="#/${n.r}" class="${aktif === n.r || aktif.startsWith(n.r + "/") ? "on" : ""}">${ico(n.i)}<span>${n.t}</span>${n.badge && n.badge() ? `<span class="count">${n.badge()}</span>` : ""}</a>`).join("");
    const lvl = { admin: "Admin", paramedis: "Paramedis", pakar: "Pakar", pasien: "Pasien" }[u.level];
    return `<div class="app ${pasien ? "portal" : ""}">
      <aside class="side" id="side">
        <div class="brand"><div class="logo"><div class="mark">${ico("kidney", 20)}</div><div><b>Dialisa Care</b><span>Teman setia pasien cuci darah</span></div></div></div>
        <nav class="nav">${items}</nav>
        <div class="who"><b>${esc(u.nama)}</b>${esc(u.jabatan)} · ${lvl}<div style="margin-top:8px"><a href="#/keluar" style="color:#9fd5cb">${ico("out", 14)} Keluar</a></div></div>
      </aside>
      <div class="main">
        <div class="top"><button class="btn sm menu-btn" onclick="document.getElementById('side').classList.toggle('open')">${ico("menu", 16)}</button><span class="crumb" id="crumb"></span><span class="sp"></span>
          ${pasien ? `<a class="btn sm" href="#/p/darurat" style="color:var(--red)">${ico("phone", 15)} Darurat</a>` : `<span class="b grey">${esc(ST().pengaturan.unit)}</span>`}
        </div>
        <div class="view" id="view"></div>
      </div></div>`;
  }

  function render() {
    const S = ST(); const u = Store.user(); const { path, seg, q } = parse();
    document.getElementById("side")?.classList.remove("open");
    if (path === "keluar") { if (u) Store.log("Logout", u.username); S.sesi = null; Store.save(); go("login"); return; }
    if (!u || path === "login" || !path) {
      if (u && !path) { go(u.level === "pasien" ? "p/beranda" : "beranda"); return; }
      if (!u) { document.getElementById("root").innerHTML = loginView(); bindLogin(); return; }
    }
    if (!bolehAkses(path, u)) { go(u.level === "pasien" ? "p/beranda" : "beranda"); UI.toast("Anda tidak memiliki hak akses ke halaman tersebut.", "bad"); return; }
    const key = seg[0] === "p" ? "p/" + (seg[1] || "beranda") : seg[0];
    const page = Pages[key];
    document.getElementById("root").innerHTML = shell(u, path);
    const view = document.getElementById("view");
    if (!page) { view.innerHTML = `<div class="card"><h2>Halaman tidak ditemukan</h2></div>`; return; }
    document.getElementById("crumb").textContent = page.judul || "";
    document.title = (page.judul || "Dialisa Care") + " · Dialisa Care";
    try { page.render(view, { seg, q, u }); } catch (e) { console.error(e); view.innerHTML = `<div class="alert bad"><div><b>Terjadi kesalahan saat memuat halaman.</b>${esc(e.message)}</div></div>`; }
    window.scrollTo(0, 0);
  }

  function loginView() {
    const S = ST();
    const warna = { admin: "#5e6a68", paramedis: "#2f5d8a", pakar: "#0f6d64", pasien: "#b7791f" };
    const roles = S.users.map(u => `<button class="role" data-u="${u.id}"><span class="av" style="background:${warna[u.level]}">${esc(u.nama.replace(/^(dr\.|Ns\.)\s*/, "").slice(0, 1))}</span><span><b>${esc(u.nama)}</b><small class="muted">${esc(u.jabatan)} · level ${u.level}</small></span></button>`).join("");
    return `<div class="login">
      <section class="art">
        <div><div class="row" style="gap:12px"><div class="mark" style="width:44px;height:44px;border-radius:12px;background:#2aa395;display:grid;place-items:center">${ico("kidney", 24)}</div><b style="font-family:var(--serif);font-size:18px;color:#fff">Dialisa Care</b></div></div>
        <div>
          <h1>Teman setia pasien cuci darah, menjaga ginjal dan jiwa.</h1>
          <p style="font-weight:500">Sistem Pendukung Keputusan Klinis berbasis Case-Based Reasoning untuk deteksi gangguan psikologis pasien GGK yang menjalani hemodialisis.</p>
          <p>Mengintegrasikan data demografi, klinis dan psikososial pasien (BDI, HARS, MSPSS) dengan basis kasus untuk memperkirakan jenis gangguan (kecemasan/depresi), tingkat keparahan, dan solusi penanganan dini.</p>
          <div class="cycle">${[["Input", "Data pasien & penilaian"], ["Retrieve", "Hitung kemiripan SMC"], ["Reuse", "Pakai solusi kasus termirip"], ["Revise", "Verifikasi pakar"], ["Retain", "Simpan kasus baru"]].map(c => `<div><b>${c[0]}</b>${c[1]}</div>`).join("")}</div>
        </div>
        <small style="opacity:.7">Berdasarkan tesis Lia Rosmalia (Magister Informatika UII, 2018) dan analisis CDSS Kelompok 11. Prototipe pendidikan, bukan alat diagnosis.</small>
      </section>
      <section class="panel">
        <h2>Masuk sebagai</h2>
        <p class="muted">Mode demo tanpa kata sandi. Pilih peran untuk melihat hak akses yang berbeda (Tabel 4.21: level admin/pakar/paramedis dan level user/pasien).</p>
        ${roles}
        <div class="row" style="margin-top:10px"><button class="btn sm" id="resetData">${ico("trash", 14)} Atur ulang data demo</button></div>
      </section></div>`;
  }
  function bindLogin() {
    $$(".role").forEach(b => b.onclick = () => {
      const S = ST(); S.sesi = { userId: b.dataset.u, mulai: Store.now() }; const u = Store.user();
      Store.log("Login", u.username + " (" + u.level + ")"); Store.save();
      go(u.level === "pasien" ? "p/beranda" : "beranda");
    });
    $("#resetData").onclick = () => UI.konfirmasi("Atur ulang data", "Semua data yang Anda masukkan di peramban ini akan dihapus dan diganti data demo awal.", () => { Store.reset(); render(); UI.toast("Data demo dipulihkan"); }, "Atur ulang", "danger");
  }

  function init() { Store.load(); window.addEventListener("hashchange", render); render(); }
  return { init, render, go, parse };
})();
