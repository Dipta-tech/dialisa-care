# SPKK-HD — Sistem Pendukung Keputusan Klinis Gangguan Psikologis Pasien GGK (Hemodialisis)

Prototipe web (Kelompok 11, Informatika Medis) berbasis tesis Lia Rosmalia (Magister Informatika UII, 2018) dan laporan analisis CDSS kelompok.

## Cara membuka
- Klik dua kali `index.html`, **atau** (disarankan) jalankan server lokal di folder ini:
  `python -m http.server 5173` lalu buka http://localhost:5173
- Pilih peran di layar masuk (mode demo tanpa kata sandi). Data tersimpan di localStorage browser; tombol "Atur ulang data demo" mengembalikan data awal.

## Struktur
| File | Isi |
|---|---|
| `assets/js/data-penelitian.js` | 42 data responden tesis (dianonimkan) = data latih / basis kasus awal |
| `assets/js/knowledge.js` | Basis pengetahuan: HARS, BDI, MSPSS, gejala PPDGJ-III, 27 fitur, solusi, ambang |
| `assets/js/engine.js` | Mesin CBR: skoring, ekstraksi fitur, SMC / SMC berbobot, k-NN, red flag, LOOCV |
| `assets/js/store.js` | Penyimpanan, data demo, alur diagnosa & retain |
| `assets/js/pages-*.js` | Halaman staf (klinis, data) dan portal pasien |

## Peran
admin · paramedis (perawat/dokter) · pakar (Sp.KJ/psikolog) · pasien

Prototipe pendidikan, bukan alat diagnosis.
