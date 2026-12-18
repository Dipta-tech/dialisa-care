/* =====================================================================
   BASIS PENGETAHUAN (knowledge base)
   Sumber utama: Tesis Rosmalia (2018) Bab III-IV + Laporan Analisis
   CDSS Kelompok 11. Bagian bertanda [tambahan] bukan dari tesis.
   ===================================================================== */
window.KB = (function () {

  /* ---------- Tabel 4.1 Jenis Gangguan Psikologi (+ saran pengembangan) */
  const gangguan = [
    { kode: "GP-01", nama: "Kecemasan", aktif: true, sumber: "Tesis Tabel 4.1" },
    { kode: "GP-02", nama: "Depresi", aktif: true, sumber: "Tesis Tabel 4.1" },
    { kode: "GP-03", nama: "Delirium", aktif: false, sumber: "Saran pengembangan (Bab VI)" },
    { kode: "GP-04", nama: "Sindrom Disequilibrium Dialisis", aktif: false, sumber: "Saran pengembangan (Bab VI)" },
    { kode: "GP-05", nama: "Demensia / Ensefalopati Dialisis", aktif: false, sumber: "Saran pengembangan (Bab VI)" }
  ];
  const level = ["Normal", "Ringan", "Sedang", "Berat"];

  /* ---------- Kuesioner HARS (Lampiran 2C): 14 kelompok + sub-gejala.
     gk = kode gejala kecemasan Tabel 4.2 (GK-xxxx) bila ada.          */
  const hars = [
    { no: 1, nama: "Perasaan cemas (ansietas)", sub: [["Cemas","GK-0056"],["Firasat buruk","GK-0001"],["Takut akan pikiran sendiri","GK-0002"],["Mudah tersinggung","GK-0003"]] },
    { no: 2, nama: "Ketegangan", sub: [["Merasa tegang","GK-0004"],["Lesu","GK-0007"],["Tidak bisa istirahat tenang"],["Mudah terkejut"],["Mudah menangis"],["Gemetar","GK-0006"],["Gelisah","GK-0005"]] },
    { no: 3, nama: "Ketakutan", sub: [["Pada gelap","GK-0008"],["Pada orang asing","GK-0009"],["Ditinggal sendiri","GK-0010"],["Pada binatang besar","GK-0011"],["Pada keramaian / lalu lintas"],["Pada kerumunan orang banyak"]] },
    { no: 4, nama: "Gangguan tidur", sub: [["Sukar masuk tidur","GK-0012"],["Terbangun malam hari","GK-0013"],["Tidur tidak nyenyak","GK-0014"],["Bangun dengan lesu"],["Banyak mimpi"],["Mimpi buruk","GK-0015"],["Mimpi menakutkan"]] },
    { no: 5, nama: "Gangguan kecerdasan", sub: [["Sukar konsentrasi","GK-0017"],["Daya ingat menurun","GK-0016"],["Daya ingat buruk"]] },
    { no: 6, nama: "Perasaan depresi (murung)", sub: [["Hilangnya minat","GK-0018"],["Berkurang kesenangan pada hobi","GK-0019"],["Sedih","GK-0020"],["Bangun dini hari"],["Perasaan berubah-ubah sepanjang hari","GK-0021"]] },
    { no: 7, nama: "Gejala somatik/fisik (otot)", sub: [["Sakit dan nyeri di otot-otot","GK-0022"],["Kaku"],["Kedutan otot","GK-0025"],["Gigi gemeletuk","GK-0023"],["Suara tidak stabil","GK-0024"]] },
    { no: 8, nama: "Gejala somatik/fisik (sensorik)", sub: [["Tinitus (telinga berdenging)"],["Penglihatan kabur","GK-0027"],["Muka merah atau pucat","GK-0028"],["Merasa lemas","GK-0029"],["Perasaan ditusuk-tusuk","GK-0026"]] },
    { no: 9, nama: "Gejala kardiovaskuler", sub: [["Takikardia","GK-0030"],["Berdebar-debar"],["Nyeri di dada","GK-0031"],["Denyut nadi mengeras","GK-0032"],["Rasa lesu/lemas seperti mau pingsan"],["Detak jantung menghilang sekejap","GK-0033"]] },
    { no: 10, nama: "Gejala respiratori (pernapasan)", sub: [["Rasa tertekan atau sempit di dada","GK-0034"],["Rasa tercekik","GK-0035"],["Sering menarik napas","GK-0036"],["Napas pendek / sesak","GK-0037"]] },
    { no: 11, nama: "Gejala gastrointestinal (pencernaan)", sub: [["Sulit menelan","GK-0038"],["Perut melilit"],["Gangguan pencernaan"],["Nyeri sebelum dan sesudah makan","GK-0042"],["Perasaan terbakar di perut","GK-0043"],["Rasa penuh atau kembung"],["Mual","GK-0041"],["Muntah"],["Buang air besar lembek"],["Sukar buang air besar (konstipasi)","GK-0039"],["Kehilangan berat badan","GK-0040"]] },
    { no: 12, nama: "Gejala urogenital (perkemihan & kelamin)", sub: [["Sering buang air kecil","GK-0044"],["Tidak dapat menahan air seni","GK-0045"],["Tidak datang bulan","GK-0046"],["Darah haid berlebihan"],["Darah haid amat sedikit"],["Masa haid berkepanjangan"],["Masa haid amat pendek"],["Haid beberapa kali dalam sebulan"],["Menjadi dingin (frigid)"],["Ejakulasi dini"],["Ereksi melemah","GK-0047"],["Ereksi hilang"]] },
    { no: 13, nama: "Gejala autonom", sub: [["Mulut kering","GK-0048"],["Muka merah"],["Mudah berkeringat","GK-0049"],["Kepala pusing","GK-0051"],["Kepala terasa berat"],["Kepala terasa sakit"],["Bulu-bulu berdiri","GK-0050"]] },
    { no: 14, nama: "Tingkah laku (sikap) saat wawancara", sub: [["Gelisah","GK-0052"],["Tidak tenang"],["Jari gemetar","GK-0053"],["Kerut kening"],["Muka tegang","GK-0054"],["Otot tegang / mengeras","GK-0055"],["Napas pendek dan cepat"],["Muka merah"]] }
  ];
  const harsSkala = ["Tidak ada", "Ringan", "Sedang", "Berat", "Berat sekali"];

  /* ---------- BDI (Tabel 3.3): 21 domain gejala depresi, skor 0-3.
     Teks pernyataan resmi BDI dilindungi hak cipta; aplikasi ini memakai
     nama domain + jangkar keparahan singkat. Gunakan formulir resmi
     berlisensi saat pemakaian klinis.                                  */
  const bdi = [
    "Kesedihan (sadness)", "Pesimis terhadap masa depan", "Merasa gagal", "Ketidakpuasan / hilang kenikmatan",
    "Merasa bersalah", "Mengharapkan hukuman", "Tidak suka pada diri sendiri", "Mengkritik / menyalahkan diri",
    "Keinginan bunuh diri", "Episode menangis", "Mudah terganggu / jengkel", "Menarik diri dari orang lain",
    "Sulit membuat keputusan", "Perubahan citra diri", "Kemunduran dalam bekerja", "Sulit tidur (insomnia)",
    "Mudah lelah", "Kehilangan nafsu makan", "Kehilangan berat badan", "Gangguan / kecemasan somatik",
    "Kehilangan hasrat seksual"
  ].map((nama, i) => ({ no: i + 1, nama }));
  const bdiSkala = ["Tidak ada", "Ringan / kadang", "Sedang / sering", "Berat / hampir selalu"];
  const bdiSkalaKhusus = {
    9: ["Tidak ada pikiran bunuh diri", "Ada pikiran, tetapi tidak akan melakukannya", "Ingin melakukannya", "Akan melakukannya bila ada kesempatan"],
    19: ["Tidak ada penurunan", "Turun > 2,5 kg", "Turun > 5 kg", "Turun > 7,5 kg"]
  };
  // Gejala yang tumpang tindih dengan keluhan fisik GGK/uremia (laporan analisis)
  const bdiOverlapFisik = [16, 17, 18, 19, 20, 21];

  /* ---------- MSPSS (Tabel 3.1 / 4.6): 12 pernyataan, skala 1-7 */
  const mspss = [
    ["Ada seseorang yang spesial yang selalu ada saat saya membutuhkannya", "SO"],
    ["Ada seseorang yang spesial tempat saya berbagi kesenangan dan kesedihan", "SO"],
    ["Keluarga saya benar-benar berusaha membantu saya", "Fam"],
    ["Saya mendapatkan dukungan emosional yang saya butuhkan dari keluarga", "Fam"],
    ["Saya memiliki seseorang yang spesial yang benar-benar membuat saya nyaman", "SO"],
    ["Teman-teman saya benar-benar berusaha membantu saya", "Fri"],
    ["Saya dapat mengandalkan teman ketika terjadi sesuatu", "Fri"],
    ["Saya dapat membicarakan masalah saya dengan keluarga", "Fam"],
    ["Saya memiliki teman tempat berbagi kesenangan dan kesedihan", "Fri"],
    ["Ada seseorang yang spesial yang peduli dengan perasaan saya", "SO"],
    ["Keluarga bersedia membantu saya dalam membuat keputusan", "Fam"],
    ["Saya dapat membicarakan masalah saya dengan teman-teman", "Fri"]
  ].map((x, i) => ({ no: i + 1, teks: x[0], sumber: x[1] }));
  const mspssSkala = ["Sangat-sangat tidak setuju", "Sangat tidak setuju", "Tidak setuju", "Netral", "Setuju", "Sangat setuju", "Sangat-sangat setuju"];
  const mspssKelompok = { SO: "Significant Other (orang terdekat)", Fam: "Family (keluarga)", Fri: "Friend (teman)" };

  /* ---------- Tabel 4.3 Gejala Depresi (PPDGJ-III / Maslim) */
  const gejalaDepresi = [
    { kode: "GU-001", nama: "Hilangnya minat dan kegembiraan", utama: true, dariBDI: [4, 12] },
    { kode: "GU-002", nama: "Berkurangnya energi, mudah lelah setelah aktivitas ringan", utama: true, dariBDI: [17] },
    { kode: "GU-003", nama: "Menurunnya aktivitas", utama: true, dariBDI: [15] },
    { kode: "G-001", nama: "Konsentrasi dan perhatian berkurang", dariBDI: [13] },
    { kode: "G-002", nama: "Harga diri dan kepercayaan diri berkurang", dariBDI: [7, 14] },
    { kode: "G-003", nama: "Perasaan bersalah dan tidak berguna", dariBDI: [3, 5] },
    { kode: "G-004", nama: "Pesimis terhadap masa depan", dariBDI: [2] },
    { kode: "G-005", nama: "Gagasan membahayakan diri atau bunuh diri", dariBDI: [9], kritis: true },
    { kode: "G-006", nama: "Gangguan tidur", dariBDI: [16] },
    { kode: "G-007", nama: "Gangguan nafsu makan", dariBDI: [18] }
  ];

  /* ---------- Fitur kasus untuk CBR (vektor biner).
     KC-01..14 : kelompok gejala HARS ada (skor kelompok >= 1)
     GU/G      : gejala depresi PPDGJ (diturunkan dari butir BDI >= 1)
     DS-*      : tingkat dukungan sosial (Tabel 4.7 memakai kolom ini)
     bobot     : dipakai pada mode SMC berbobot (saran laporan analisis). */
  const fitur = [
    ...hars.map(h => ({ kode: "KC-" + String(h.no).padStart(2, "0"), nama: h.nama, grup: "Kecemasan (HARS)", bobot: [5,4,3,2,2,3,1,1,2,2,1,1,1,3][h.no - 1], overlap: [4,7,8,11,12].includes(h.no) })),
    ...gejalaDepresi.map(g => ({ kode: g.kode, nama: g.nama, grup: g.utama ? "Depresi – gejala utama" : "Depresi – gejala lain", bobot: g.kritis ? 5 : g.utama ? (g.kode === "GU-001" ? 5 : 3) : ({"G-002":3,"G-003":3,"G-004":4,"G-001":2,"G-006":1,"G-007":1})[g.kode] || 2, overlap: ["GU-002","G-006","G-007"].includes(g.kode) })),
    { kode: "DS-R", nama: "Dukungan sosial rendah", grup: "Dukungan sosial (MSPSS)", bobot: 3 },
    { kode: "DS-S", nama: "Dukungan sosial sedang", grup: "Dukungan sosial (MSPSS)", bobot: 2 },
    { kode: "DS-T", nama: "Dukungan sosial tinggi", grup: "Dukungan sosial (MSPSS)", bobot: 2 }
  ];

  /* ---------- Tabel 4.7 / 4.14 Data Solusi (SL-xxxx) */
  const solusi = [
    { kode: "SL-0001", untuk: ["GP-02:Sedang"], teks: "Jangan menyendiri, ubah gaya hidup sesuai kondisi dan anjuran medis. Lakukan terapi perilaku kognitif (CBT)/terapi bicara bersama teman, keluarga atau kelompok dukungan, serta konseling profesional.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0002", untuk: ["GP-02:Sedang", "GP-01:Sedang"], teks: "Lakukan CBT/terapi bicara, dapat dikombinasikan dengan emotional freedom technique (EFT). Belajar untuk santai melalui relaksasi, meditasi atau yoga.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0003", untuk: ["GP-02:Sedang"], teks: "Lakukan CBT/terapi bicara, dapat juga dengan EFT. Konsultasikan ke dokter spesialis kedokteran jiwa bila gejala memburuk. (Dukungan sosial rendah)", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0004", untuk: ["GP-02:Ringan"], teks: "Lakukan CBT/terapi bicara, belajar untuk santai (relaksasi, meditasi atau yoga). Konsultasikan dengan dokter bila keluhan merupakan efek samping obat.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0005", untuk: ["GP-02:Ringan", "GP-01:Ringan"], teks: "Lakukan EFT, belajar untuk santai (relaksasi, meditasi atau yoga) dan konsumsi makanan sehat sesuai diet ginjal.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0006", untuk: ["Normal"], teks: "Tidak ditemukan gangguan bermakna. Berikan psikoedukasi tentang GGK dan hemodialisis, pertahankan dukungan keluarga, dan lakukan skrining ulang berkala (mis. tiap 3 bulan).", sumber: "[tambahan] kode kosong di tesis" },
    { kode: "SL-0007", untuk: ["GP-01:Berat", "GP-02:Berat"], teks: "Perlu pendampingan dokter/ahli kesehatan mental profesional. Keluarga memberi dukungan moril dan motivasi; lakukan terapi bicara dengan teman, keluarga atau kelompok dukungan dan konseling profesional untuk berbagi emosi.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0008", untuk: ["GP-01:Ringan", "GP-01:Sedang"], teks: "Lakukan latihan pernapasan, belajar santai (relaksasi), berpikir positif, rekreasi, dan olahraga ringan sesuai kondisi. Konsultasikan dengan dokter atau psikolog untuk perawatan.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0009", untuk: ["GP-01:Berat", "GP-02:Berat"], teks: "Lakukan pemeriksaan fisik untuk menyingkirkan penyakit lain dan pemeriksaan psikologis oleh dokter/ahli kesehatan mental untuk mendapatkan pengobatan dan psikoterapi.", sumber: "Tesis Tabel 4.7" },
    { kode: "SL-0010", untuk: ["GP-02:Berat"], teks: "Konsultasikan dengan dokter/ahli kesehatan mental untuk terapi lini pertama antidepresan golongan SSRI (dosis disesuaikan fungsi ginjal) dan pendampingan terapi yang tepat.", sumber: "Tesis Tabel 4.7" }
  ];

  /* ---------- Jalur terapi berdasarkan keparahan (Laporan Analisis §1) */
  const jalurTerapi = {
    Normal: { judul: "Pemantauan", warna: "ok", poin: ["Psikoedukasi tentang GGK dan hemodialisis", "Skrining ulang berkala (tiap 3 bulan)", "Pertahankan dukungan keluarga dan sosial"] },
    Ringan: { judul: "Penanganan mandiri di unit HD", warna: "info", poin: ["Psikoedukasi pasien dan keluarga", "Teknik relaksasi (napas dalam, relaksasi otot progresif, dzikir/doa)", "Konseling keperawatan oleh perawat unit HD", "Evaluasi ulang 4 minggu"] },
    Sedang: { judul: "Psikoterapi terstruktur", warna: "warn", poin: ["Cognitive Behavioral Therapy (CBT) 6–12 sesi, dijadwalkan bersamaan sesi cuci darah", "Konseling psikolog klinis", "Kelompok dukungan sesama pasien HD", "Evaluasi ulang 2–4 minggu; rujuk psikiatri bila tidak membaik"] },
    Berat: { judul: "Rujukan psikiatri segera", warna: "bad", poin: ["Rujukan ke dokter spesialis kedokteran jiwa", "Pertimbangan farmakoterapi: kolaborasi psikiatri–nefrologi agar dosis aman bagi fungsi ginjal", "Tetap disertai psikoterapi", "Pemantauan risiko menyakiti diri; libatkan keluarga"] }
  };

  /* ---------- Catatan farmakologi pada GGK (pertimbangan untuk dokter,
     bukan resep). Ringkasan prinsip umum literatur nefrologi-psikiatri. */
  const catatanObat = [
    { obat: "SSRI (sertraline, escitalopram)", catatan: "Umumnya menjadi pilihan; mulai dosis rendah dan naikkan perlahan. Perhatikan interval QT dan elektrolit (K, Mg) pada pasien HD." },
    { obat: "Mirtazapine", catatan: "Dapat membantu tidur dan nafsu makan; klirens turun pada GGK sehingga dosis dikurangi." },
    { obat: "Venlafaxine / desvenlafaxine", catatan: "Diekskresi ginjal; perlu pengurangan dosis bermakna." },
    { obat: "Duloxetine", catatan: "Umumnya dihindari bila klirens kreatinin < 30 mL/menit." },
    { obat: "Benzodiazepin", catatan: "Hanya jangka pendek dan dosis rendah; risiko sedasi dan jatuh meningkat." },
    { obat: "Lithium", catatan: "Umumnya dihindari pada gagal ginjal; bila mutlak perlu hanya dengan pengawasan kadar ketat." },
    { obat: "Gabapentin / pregabalin", catatan: "Akumulasi pada GGK; dosis sangat dikurangi dan diberikan setelah HD." }
  ];

  /* ---------- Ambang default (Tabel 3.4, 4.5, Bab IV) */
  const ambangDefault = {
    hars: [7, 15, 28],       // Normal <7, Ringan 7–14, Sedang 15–27, Berat >=28 (jumlah skor sub-gejala)
    bdi: [5, 8, 16],         // Normal 0–4, Ringan 5–7, Sedang 8–15, Berat >=16
    mspss: [3, 5.1],         // Rendah 1–2.9, Sedang 3–5, Tinggi 5.1–7 (rata-rata)
    reuse: 0.5,              // similaritas minimum agar solusi kasus lama dipakai (Bab 4.5)
    retain: 0.95,            // kasus < 0.95 disimpan sebagai pengetahuan baru (Bab 4.6)
    kelompokHadir: 1,        // skor kelompok HARS minimal agar fitur KC dianggap ada
    butirBDIHadir: 1         // skor butir BDI minimal agar gejala depresi dianggap ada
  };

  /* ---------- Nilai rujukan laboratorium pasien HD [tambahan] */
  const lab = [
    { key: "ureumPre", nama: "Ureum pra-HD", satuan: "mg/dL", rendah: null, tinggi: 200, kritis: 300 },
    { key: "ureumPost", nama: "Ureum pasca-HD", satuan: "mg/dL" },
    { key: "kreatinin", nama: "Kreatinin", satuan: "mg/dL", tinggi: 12 },
    { key: "hb", nama: "Hemoglobin", satuan: "g/dL", rendah: 10, kritisRendah: 7 },
    { key: "kalium", nama: "Kalium", satuan: "mmol/L", rendah: 3.5, tinggi: 5.5, kritis: 6.5 },
    { key: "natrium", nama: "Natrium", satuan: "mmol/L", rendah: 135, tinggi: 145 },
    { key: "albumin", nama: "Albumin", satuan: "g/dL", rendah: 3.5 },
    { key: "fosfat", nama: "Fosfat", satuan: "mg/dL", tinggi: 5.5 },
    { key: "kalsium", nama: "Kalsium", satuan: "mg/dL", rendah: 8.4, tinggi: 10.2 }
  ];

  const opsi = {
    jk: { L: "Laki-laki", P: "Perempuan" },
    pendidikan: ["SD", "SMP", "SMA", "D3", "S1", "S2"],
    pekerjaan: ["Tidak Bekerja", "Guru/Dosen", "IRT", "Pensiunan", "Purnawirawan", "Swasta", "Petani", "Pedagang", "PNS", "Polisi", "TNI", "Wiraswasta", "Lainnya"],
    status: ["Belum Menikah", "Menikah", "Janda", "Duda"],
    frekuensi: ["1x seminggu", "2x seminggu", "3x seminggu"],
    jaminan: ["BPJS", "JAMKESDA", "JPKM", "Asuransi Swasta", "Umum"],
    pendamping: ["Sendirian", "Suami", "Istri", "Anak", "Orang Tua", "Saudara", "Teman", "Lainnya"],
    hubunganPengisi: ["Pasien sendiri", "Tenaga Medis", "Suami", "Istri", "Anak", "Orang Tua", "Saudara", "Teman"],
    statusPasien: ["Tetap", "Traveling"],
    akses: ["AV Fistula", "AV Graft", "Kateter Double Lumen (CDL)"],
    etiologi: ["Hipertensi", "Diabetes melitus", "Glomerulonefritis", "Ginjal polikistik", "Batu / obstruksi", "Lainnya / tidak diketahui"],
    hari: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    shift: ["Pagi", "Siang", "Sore"]
  };

  return { gangguan, level, hars, harsSkala, bdi, bdiSkala, bdiSkalaKhusus, bdiOverlapFisik, mspss, mspssSkala, mspssKelompok, gejalaDepresi, fitur, solusi, jalurTerapi, catatanObat, ambangDefault, lab, opsi };
})();
