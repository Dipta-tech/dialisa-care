/* =====================================================================
   DATASET PENELITIAN (basis kasus awal / data latih)
   Sumber : Rosmalia, L. (2018). Tesis Magister Informatika UII,
            Lampiran 3 (BDI), Lampiran 4 (HARS), Lampiran 5 (MSPSS).
   Lokasi : Unit Hemodialisis RS Condong Catur Yogyakarta.
   Catatan: Nama responden DIHAPUS (anonimisasi) dan diganti kode R01..R42.
            - BDI  : 21 butir, skor 0-3 per butir (versi BDI dalam tesis).
            - HARS : 14 kelompok gejala; nilai per kelompok = jumlah skor
                     sub-gejala (0-4 tiap sub-gejala), sesuai format tesis.
                     null = responden tidak mengisi kuesioner HARS.
            - MSPSS: 12 pernyataan, skala 1-7.
            - Beberapa baris di tesis tidak lengkap ("kosong tidak diisi"
              atau 20 nilai BDI); nilai yang hilang diisi 0 agar total
              sama dengan total yang tercantum di tesis.
   ===================================================================== */
window.DATASET_PENELITIAN = (function () {
  // [kode, jk, umur, status, pendidikan, pekerjaan, jaminan, lamaHD(bln), BDI(21), HARS(14)|null, MSPSS(12)]
  const raw = [
    ["R01","P",72,"Janda","SD","IRT","BPJS",24,"002000000300010030001","0 1 0 1 1 1 0 1 1 0 0 0 0 1","5 5 7 7 5 5 5 7 6 5 6 5"],
    ["R02","L",74,"Duda","SMA","Pensiunan","BPJS",9,"000000000000000000000","0 0 0 2 2 2 0 0 0 0 2 0 0 0","5 5 5 5 5 5 5 5 5 5 5 3"],
    ["R03","L",48,"Menikah","SMA","Wiraswasta","JPKM",11,"000100000000101211111","0 0 0 2 2 3 0 0 0 2 0 0 0 0","5 5 6 6 4 5 2 6 6 4 6 2"],
    ["R04","P",71,"Janda","SD","IRT","BPJS",14,"000000000000100201101","0 0 0 3 2 1 0 0 0 0 5 0 1 0","6 6 7 7 5 6 4 6 4 6 6 4"],
    ["R05","P",38,"Menikah","SMA","IRT","BPJS",51,"000000000000000000100","0 0 0 0 1 1 0 1 1 1 1 1 1 1","6 5 5 5 6 5 4 6 5 5 5 4"],
    ["R06","L",65,"Menikah","SMA","Wiraswasta","BPJS",20,"022130120300020011011","0 2 0 3 1 0 0 0 0 0 4 0 0 0","4 4 5 5 4 5 4 5 5 4 4 4"],
    ["R07","L",53,"Menikah","SMA","Wiraswasta","BPJS",9,"000000000000000000000","0 2 4 3 1 3 1 0 0 0 1 5 2 0","5 5 7 7 5 5 5 6 5 5 6 4"],
    ["R08","P",38,"Menikah","SMA","IRT","BPJS",44,"000000000000000000000","0 2 1 2 0 0 2 3 1 1 1 0 1 2","5 5 7 7 5 5 5 7 5 5 7 4"],
    ["R09","P",64,"Menikah","SMP","IRT","JPKM",20,"000000000000000001000","0 0 0 2 2 2 2 6 0 0 4 1 0 0","6 6 6 6 6 5 4 6 6 6 5 4"],
    ["R10","L",46,"Menikah","SMA","Wiraswasta","BPJS",32,"000000000000100200001","0 1 0 4 3 3 0 0 0 0 0 5 4 0","5 5 7 7 3 5 3 6 5 3 6 3"],
    ["R11","L",51,"Menikah","SMA","Wiraswasta","BPJS",5,"000100000000001111110","0 0 0 12 0 0 0 0 0 0 2 1 0 0","5 5 7 7 5 5 5 7 5 5 7 5"],
    ["R12","P",55,"Menikah","SMP","IRT","JAMKESDA",28,"000000000000002211201","0 2 1 5 2 2 0 2 2 1 2 0 0 0","6 6 6 5 4 5 4 6 5 7 5 4"],
    ["R13","L",41,"Menikah","SMA","Swasta","BPJS",26,"101111100000101110111","2 4 1 4 3 4 2 2 3 1 5 0 7 2","4 4 6 6 4 5 5 6 5 4 6 5"],
    ["R14","L",67,"Menikah","SMP","Pensiunan","BPJS",30,"000100000001000111000","1 2 0 4 1 4 2 4 4 2 7 0 2 0","5 5 6 6 5 5 5 6 5 5 6 4"],
    ["R15","L",69,"Menikah","D3","Pensiunan","BPJS",28,"132111100011222010013","4 5 5 6 5 4 8 5 0 0 1 2 3 0","5 5 4 4 5 5 5 4 5 5 4 5"],
    ["R16","P",40,"Menikah","SMP","IRT","JPKM",14,"000013000000020110010","1 6 0 11 3 2 2 4 4 4 9 1 5 0","5 5 6 6 5 5 5 6 5 5 6 5"],
    ["R17","L",27,"Belum Menikah","SMA","Wiraswasta","JAMKESDA",9,"011100100010001011110","2 5 0 11 1 4 5 3 2 4 1 2 8 0","5 5 4 3 5 5 4 4 5 5 4 5"],
    ["R18","P",60,"Menikah","SMP","IRT","JPKM",14,"000010000000000110000","2 10 4 6 0 6 4 2 0 0 8 0 2 0","6 7 6 6 6 5 5 6 5 7 6 4"],
    ["R19","P",56,"Menikah","SMP","IRT","BPJS",11,"011011010010002101001","4 3 4 6 2 3 5 4 5 2 7 6 6 6","6 6 5 5 6 5 4 5 5 6 5 4"],
    ["R20","L",61,"Menikah","SMP","Petani","BPJS",18,"011000100011003130213","2 10 0 15 2 6 6 7 2 4 13 5 3 7","5 5 7 7 4 5 4 6 5 5 6 4"],
    ["R21","L",58,"Menikah","SMA","Wiraswasta","BPJS",8,"000000000000000200000","2 3 0 6 6 4 6 2 1 0 8 4 2 0","5 5 6 6 5 5 4 6 5 5 6 5"],
    ["R22","P",44,"Menikah","SMA","IRT","BPJS",20,"000110000000000000000","4 10 0 9 3 2 9 4 6 0 7 6 3 6","6 6 6 6 6 5 4 5 5 5 6 5"],
    ["R23","P",38,"Menikah","SMP","IRT","BPJS",18,"110110100110101211211","2 2 7 20 8 10 7 6 4 4 12 5 10 0","6 6 5 5 5 5 4 5 4 5 5 4"],
    ["R24","L",56,"Menikah","SMP","Pedagang","BPJS",18,"000100000000000110200","2 5 1 6 0 6 2 3 0 2 6 2 0 0","5 5 6 6 5 6 5 6 6 5 6 5"],
    ["R25","L",54,"Menikah","SMP","Wiraswasta","BPJS",11,"000000000000000000000","1 6 2 6 3 6 5 6 7 4 12 5 6 8","6 5 5 5 5 6 4 5 5 5 5 2"],
    ["R26","L",50,"Menikah","SMA","Pensiunan","BPJS",26,"020000000000000010000","0 6 6 9 3 0 4 4 2 0 3 5 6 0","3 3 5 5 3 3 3 5 3 3 5 3"],
    ["R27","P",71,"Menikah","SMP","IRT","BPJS",10,"111111000110223120111","3 10 4 8 4 12 2 13 4 8 6 3 3 4","5 5 5 5 5 5 5 5 5 5 5 5"],
    ["R28","P",51,"Menikah","SMP","IRT","BPJS",12,"100100000010023220220","4 9 3 11 1 4 3 3 1 4 2 7 2 0","4 4 6 7 4 5 5 6 5 5 6 4"],
    ["R29","P",40,"Menikah","D3","PNS","BPJS",9,"011110100110001000000","5 7 0 5 1 1 0 3 0 0 4 2 2 0","4 4 5 5 4 5 4 5 4 4 5 4"],
    ["R30","P",55,"Menikah","SMP","IRT","BPJS",29,"100110100000101110021","4 8 8 13 5 9 4 5 3 0 0 0 1 0","3 3 6 6 3 4 4 6 4 3 5 4"],
    ["R31","P",55,"Menikah","SMP","IRT","BPJS",29,"110110000110203310211","9 18 12 18 5 15 9 10 1 6 18 2 9 0","5 5 6 6 4 5 4 6 5 4 6 4"],
    ["R32","L",48,"Menikah","SMA","Wiraswasta","JAMKESDA",30,"000100000001100200101","0 0 0 0 3 2 0 0 0 0 0 0 0 0","5 5 7 7 4 5 5 7 5 4 6 4"],
    ["R33","L",64,"Menikah","SMA","Wiraswasta","BPJS",9,"000000000000000011300","0 0 0 0 0 0 0 0 0 0 0 0 0 0","5 5 6 6 5 5 5 6 5 5 6 5"],
    ["R34","L",50,"Menikah","S1","Guru/Dosen","BPJS",13,"000121000310021210310","0 0 0 0 0 0 0 0 0 0 0 0 0 0","5 5 7 7 5 6 5 6 5 5 6 4"],
    ["R35","L",61,"Menikah","SMA","Wiraswasta","BPJS",26,"000000000000000000000","0 0 0 0 0 0 0 0 0 0 0 0 0 0","4 4 5 5 4 5 5 5 5 4 5 4"],
    ["R36","P",70,"Janda","SMP","IRT","BPJS",7,"000000000000000000000","0 0 0 0 3 0 0 0 0 0 0 0 0 0","6 6 6 6 6 5 5 6 4 5 6 4"],
    ["R37","L",68,"Menikah","D3","Pensiunan","BPJS",32,"000000000000001111101","0 0 0 0 0 0 0 0 0 0 0 0 0 0","5 4 7 6 4 5 3 6 5 3 6 3"],
    ["R38","L",57,"Menikah","D3","Purnawirawan","BPJS",26,"112131131122322311220","0 1 0 0 0 0 3 0 0 0 0 0 0 0","3 3 4 4 3 5 5 4 5 4 4 5"],
    ["R39","L",59,"Menikah","SMP","Wiraswasta","BPJS",24,"000000000000000000000","1 0 0 2 0 0 0 1 0 0 0 0 0 0","4 4 4 4 4 3 3 4 3 2 3 2"],
    ["R40","L",59,"Menikah","SMA","Swasta","BPJS",13,"000100000010100011111","0 1 0 0 0 0 0 1 0 0 0 0 0 0","5 5 3 3 5 5 5 3 5 5 3 5"],
    ["R41","P",55,"Menikah","SMP","IRT","BPJS",32,"100000000000000000000","3 3 0 0 0 0 0 0 0 0 0 0 0 0","4 3 5 5 4 5 4 5 5 4 5 3"],
    ["R42","L",39,"Belum Menikah","SMA","Lainnya","BPJS",30,"000000100000000110000",null,"3 3 6 6 3 5 5 6 5 3 6 5"]
  ];
  return raw.map(r => ({
    kode: r[0], jk: r[1], umur: r[2], status: r[3], pendidikan: r[4], pekerjaan: r[5],
    jaminan: r[6], lamaHD: r[7],
    bdi: r[8].split("").map(Number),
    hars: r[9] ? r[9].split(" ").map(Number) : null,
    mspss: r[10].split(" ").map(Number)
  }));
})();

/* Ringkasan statistik yang dilaporkan di tesis (Tabel 3.6, 3.14, 3.13, 5.3) */
window.STATISTIK_TESIS = {
  responden: 81, lengkapHARS: 41, lengkapBDI: 42,
  dropout: { penurunanKondisi: 11, tidakMenepatiJadwal: 10, tidakBersedia: 19 },
  kecemasan: { Normal: 10, Ringan: 6, Sedang: 6, Berat: 19 },
  depresi:   { Normal: 16, Ringan: 7, Sedang: 10, Berat: 9 },
  sumberDukungan: { "Tenaga Medis": 12, "Istri": 10, "Suami": 8, "Anak": 4, "Orang Tua": 3, "Saudara": 2, "Teman": 2 },
  penerimaan: [
    { q: "Proses diagnosa dapat dilakukan dengan mudah", pre: [0,0,13,2], post: [13,2,0,0] },
    { q: "Proses diagnosa dapat dilakukan dengan cepat", pre: [0,0,13,2], post: [13,2,0,0] },
    { q: "Penentuan solusi dapat dilakukan dengan mudah", pre: [0,2,11,2], post: [11,4,0,0] },
    { q: "Pengumpulan informasi gejala dapat dilakukan dengan mudah", pre: [0,3,12,0], post: [13,2,0,0] },
    { q: "Proses diagnosa sudah sesuai dengan yang diharapkan", pre: [0,0,12,3], post: [14,1,0,0] }
  ]
};
