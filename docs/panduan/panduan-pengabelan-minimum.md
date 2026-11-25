# Panduan Pengabelan PLTS Off-Grid Minimum (12 V)

Panduan ini memandu Anda merangkai PLTS (Pembangkit Listrik Tenaga Surya) **off-grid** paling sederhana di aplikasi **Trainer Virtual PLTS (SimPLTS)**, langkah demi langkah. Anda tidak perlu latar belakang teknik listrik; cukup ikuti gambar dan nomor merah pada setiap langkah.

- **Sistem:** paket *Minimum*, off-grid 12 V (tidak tersambung ke PLN).
- **Hasil akhir:** panel surya mengisi baterai; baterai menyalakan lampu DC 12 V dan, lewat inverter, lampu AC 220 V.
- **Waktu:** ± 30–45 menit.
- **Tingkat:** *Pemula* (aplikasi menolak sambungan yang jelas salah, jadi aman untuk mencoba).

> Semua angka di gambar adalah hasil simulasi pukul 10.00, iradiasi ± 810 W/m². Angka di layar Anda bisa sedikit berbeda bila jam, cuaca, atau isi baterai berbeda.

---

## 1. Gambaran sistem

Energi mengalir seperti ini:

```
Panel surya ──► MCB PV ──► SCC ──► Baterai (lewat fuse dan busbar)
                            │
                            └──► Beban DC 12 V (lampu DC)

Baterai ──► busbar ──► MCB DC ──► Inverter ──► MCB AC ──► Beban AC 220 V (lampu AC)
                                     │
                                     └──► PE ──► busbar PE ──► elektroda bumi
```

Siang hari panel mengisi baterai melalui SCC. Malam hari, atau saat mendung, beban memakai energi yang tersimpan di baterai.

### Warna kabel dan terminal

| Tanda | Arti | Dipakai untuk |
|---|---|---|
| 🔴 merah **+** | DC positif | sisi DC: panel, baterai, SCC, inverter |
| ⚫ hitam **−** | DC negatif | sisi DC |
| 🟤 cokelat **L** | fase (line) AC | keluaran inverter ke beban AC |
| 🔵 biru **N** | netral AC | keluaran inverter ke beban AC |
| 🟢🟡 hijau-kuning **PE** | pembumian | badan alat ke tanah |

Aturan emas: **merah ke merah (+ ke +), hitam ke hitam (− ke −), PE hanya ke PE.**

---

## 2. Mengenal komponen dan fungsinya

Setelah preset *Minimum* dimuat (Langkah 1), meja kerja berisi 15 komponen. Nomor pada gambar di bawah sama dengan nomor di tabel.

![Gambar 2.1. Peta komponen paket Minimum](gambar/P02-komponen.jpg)

*Gambar 2.1. Peta komponen paket Minimum*

| No | Komponen | Gambar | Fungsi (bahasa sehari-hari) | Bila tidak dipasang / salah |
|---|---|---|---|---|
| 1–2 | **Panel surya 100 Wp** (2 buah) | ![](gambar/K-pv1.jpg) | Mengubah cahaya matahari menjadi listrik DC. Satu panel menghasilkan ± 18 V dan sampai 5,6 A pada siang terik. Dua panel dirangkai **paralel** agar arusnya berlipat, tegangannya tetap. | Tanpa panel, baterai tidak pernah terisi. Bila dirangkai seri, tegangannya (± 44 V) melebihi batas SCC 12 V (24 V) dan SCC rusak. |
| 3 | **MCB DC 16 A** (MCB PV) | ![](gambar/K-mcb-pv.jpg) | Saklar sekaligus pengaman antara panel dan SCC. Tuas OFF dipakai untuk memutus panel saat merangkai atau memperbaiki. | Panel tidak bisa diputus dengan aman. Panel tetap bertegangan selama ada cahaya. |
| 4 | **SCC PWM 20 A** (*Solar Charge Controller*) | ![](gambar/K-scc.jpg) | "Pengatur pengisian": mengisi baterai dari panel tanpa membuatnya kelebihan muatan, dan menyediakan keluaran BEBAN yang otomatis padam bila baterai hampir habis. Layarnya menampilkan tegangan dan arus BAT dan PV. | Baterai bisa kelebihan isi (rusak/menggelembung) atau terkuras habis. |
| 5 | **Beban DC 12 V** (lampu DC) | ![](gambar/K-load-dc.jpg) | Contoh alat listrik DC. Dayanya bisa diatur. Terminal BEBAN SCC hanya kuat **10 A** (± 120 W). | Bila dayanya terlalu besar, SCC memutus keluaran BEBAN. |
| 6 | **Baterai VRLA AGM 12 V 100 Ah** | ![](gambar/K-bat.jpg) | "Tangki" energi listrik. Menyimpan listrik dari panel untuk dipakai malam hari. Bilah hijau di atasnya menunjukkan isi baterai (SoC). | Tanpa baterai, sistem off-grid hanya hidup saat ada matahari, dan SCC tidak bisa bekerja. |
| 7 | **Fuse baterai 100 A** | ![](gambar/K-fuse-bat.jpg) | Pengaman paling penting: putus bila terjadi hubung singkat, sebelum kabel baterai terbakar. Dipasang sedekat mungkin dengan kutub + baterai. | Hubung singkat di kabel baterai dapat menyebabkan kebakaran. |
| 8 | **Busbar DC+** | ![](gambar/K-bus-pos.jpg) | Batang tembaga "titik kumpul" positif. Semua terminalnya tersambung, sehingga satu sumber bisa dibagi ke beberapa alat (SCC dan inverter). | Kabel harus ditumpuk di kutub baterai; mudah longgar. |
| 9 | **MCB DC 63 A** (MCB inverter) | ![](gambar/K-mcb-inv.jpg) | Saklar dan pengaman kabel DC dari baterai ke inverter. Inverter 500 W menarik ± 45 A dari baterai 12 V, jadi kabelnya perlu dilindungi. | Kabel inverter tidak terlindungi dan inverter tidak bisa diputus. |
| 10 | **Inverter 500 W 12 V** | ![](gambar/K-inv.jpg) | Mengubah listrik DC 12 V dari baterai menjadi AC 220 V seperti listrik rumah. Mati sendiri bila baterai terlalu rendah (LVD) atau beban berlebih. | Alat 220 V tidak bisa dinyalakan. |
| 11 | **MCB AC 6 A** | ![](gambar/K-mcb-ac.jpg) | Saklar dan pengaman sisi AC 220 V. Memutus fase (L) dan netral (N) bersamaan. | Korsleting di beban AC tidak terputus cepat. |
| 12 | **Beban AC 500 W** (lampu AC) | ![](gambar/K-load-ac.jpg) | Contoh alat listrik 220 V. Dayanya bisa diatur. | — |
| 13 | **Busbar DC−** | ![](gambar/K-bus-neg.jpg) | Titik kumpul negatif, pasangan busbar DC+. | — |
| 14 | **Busbar PE** | ![](gambar/K-bus-pe.jpg) | Titik kumpul kabel pembumian (hijau-kuning) dari badan alat. | — |
| 15 | **Elektroda pentanahan** | ![](gambar/K-rod.jpg) | Batang logam yang ditanam di tanah. Mengalirkan arus bocor ke bumi sehingga badan alat aman disentuh. | Badan alat bisa bertegangan saat isolasi bocor, berbahaya bila disentuh. |

> **Tip:** tekan **Parameter** (kanan atas), ketuk komponen mana pun, lalu tekan tombol **?** di panel kanan untuk membaca penjelasan singkatnya di aplikasi.

---

## 3. Sebelum mulai: cara memakai meja kerja

- **Memasang kabel:** ketuk terminal asal, lalu ketuk terminal tujuan. Kabel langsung muncul dengan warna sesuai jenisnya.
- **Menghapus kabel yang salah:** ketuk kabelnya lalu tekan tombol tempat sampah, atau tekan **Urungkan** (Ctrl+Z).
- **Melihat lebih jelas:** pakai tombol **Perbesar** / **Perkecil** / **Paskan ke layar** di sisi kiri meja. Baki komponen boleh dilipat agar meja lebih luas.
- **Tanda ✓ OK** muncul pada komponen yang semua sambungannya sudah benar.
- **Segitiga temuan** (kiri bawah) menunjukkan jumlah masalah rangkaian. Targetnya **0** sebelum MCB dinyalakan.

---

## 4. Langkah pengabelan

Urutan kerja mengikuti praktik aman di lapangan:

1. **Isolasi:** semua pemutus OFF.
2. **Baterai dahulu:** SCC mengenali sistem 12 V dari baterai.
3. **Panel kemudian.**
4. **Beban terakhir.**
5. **Periksa, baru nyalakan bertahap.**

### Langkah 1 — Buka aplikasi dan muat preset Minimum

Tekan tombol **Preset** (1) di kanan atas, lalu pilih **Minimum** (2). Semua komponen akan tertata di meja, belum ada kabel.

![Gambar 4.1. Memuat preset Minimum](gambar/P01-preset.jpg)

*Gambar 4.1. Memuat preset Minimum*

### Langkah 2 — Pastikan semua MCB OFF (isolasi)

Periksa tuas MCB PV (1), MCB inverter (2), dan MCB AC (3): semuanya harus bertanda **OFF**. Jangan menyalakan MCB apa pun sebelum Langkah 13.

![Gambar 4.2. Semua MCB dalam keadaan OFF](gambar/P03-isolasi.jpg)

*Gambar 4.2. Semua MCB dalam keadaan OFF*

> Fuse baterai pada preset sudah terpasang (tertutup). Di lapangan, fuse dipasang terakhir setelah kabel baterai selesai dirapikan.

### Langkah 3 — Ukur tegangan baterai

Biasakan mengukur sebelum menyambung. Buka **Multimeter** (ikon kanan atas), pilih **V⎓** (tegangan DC). Ketuk probe merah lalu kutub **+** baterai (1). Ketuk probe hitam lalu kutub **−** baterai (2). Layar (3) menunjukkan **± 12,6 V**, artinya baterai sehat dan terisi ± 80%. Tutup multimeter setelah selesai.

![Gambar 4.3. Mengukur tegangan baterai](gambar/P04-ukur-baterai.jpg)

*Gambar 4.3. Mengukur tegangan baterai*

### Langkah 4 — Sambung baterai ke fuse dan busbar

| Dari | Ke | Nomor |
|---|---|---|
| Baterai **+** | Fuse **IN** | (1) → (2) |
| Fuse **OUT** | Busbar DC+ **+1** | (3) → (4) |
| Baterai **−** | Busbar DC− **−1** | (5) → (6) |

Fuse harus berada di kabel **positif**, sedekat mungkin dengan baterai. Busbar DC+ dan DC− kini menjadi "stopkontak" DC untuk alat lainnya.

![Gambar 4.4. Kabel baterai, fuse, dan busbar](gambar/P05-kabel-baterai.jpg)

*Gambar 4.4. Kabel baterai, fuse, dan busbar*

### Langkah 5 — Sambung busbar ke terminal BAT pada SCC

| Dari | Ke | Nomor |
|---|---|---|
| Busbar DC+ **+2** | SCC **BAT+** | (1) → (2) |
| Busbar DC− **−2** | SCC **BAT−** | (3) → (4) |

Begitu tersambung, layar SCC (5) menyala dan menampilkan tegangan baterai. Ini tanda SCC sudah mengenali sistem 12 V.

![Gambar 4.5. SCC mendapat tegangan baterai](gambar/P06-kabel-scc-baterai.jpg)

*Gambar 4.5. SCC mendapat tegangan baterai*

### Langkah 6 — Rangkai dua panel secara paralel

Paralel artinya **+ ke +** dan **− ke −**:

| Dari | Ke | Nomor |
|---|---|---|
| Panel kanan **+** | Panel kiri **+** | (1) → (2) |
| Panel kanan **−** | Panel kiri **−** | (3) → (4) |

Tegangan tetap ± 18–22 V, arus menjadi dua kali lipat (± 11 A). Tegangan ini cocok untuk SCC PWM 12 V.

![Gambar 4.6. Dua panel dirangkai paralel](gambar/P07-panel-paralel.jpg)

*Gambar 4.6. Dua panel dirangkai paralel*

### Langkah 7 — Sambung panel ke MCB PV, lalu ke SCC

| Dari | Ke | Nomor |
|---|---|---|
| Panel kiri **+** | MCB PV **+ IN** | → (1) |
| Panel kiri **−** | MCB PV **− IN** | → (2) |
| MCB PV **+ OUT** | SCC **PV+** | (3) → (5) |
| MCB PV **− OUT** | SCC **PV−** | (4) → (6) |

Sisi **IN** MCB menghadap sumber (panel), sisi **OUT** menghadap SCC. MCB PV **tetap OFF**.

![Gambar 4.7. Kabel panel ke MCB PV dan SCC](gambar/P08-kabel-pv.jpg)

*Gambar 4.7. Kabel panel ke MCB PV dan SCC*

### Langkah 8 — Ukur tegangan panel (Voc) sebelum MCB dinyalakan

Buka multimeter **V⎓**. Pasang probe merah di **+ IN** (1) dan probe hitam di **− IN** (2) MCB PV. Layar (3) menunjukkan tegangan panel tanpa beban (Voc), **± 20 V**. Pastikan:

- angkanya **positif**. Angka negatif berarti polaritas panel terbalik.
- angkanya **di bawah 24 V**, batas masukan SCC untuk sistem 12 V.

![Gambar 4.8. Mengukur Voc panel di sisi IN MCB](gambar/P09-ukur-voc.jpg)

*Gambar 4.8. Mengukur Voc panel di sisi IN MCB*

### Langkah 9 — Sambung beban DC ke terminal BEBAN SCC dan atur dayanya

| Dari | Ke | Nomor |
|---|---|---|
| SCC **BEBAN+** | Beban DC **+** | (1) → (3) |
| SCC **BEBAN−** | Beban DC **−** | (2) → (3) |

Tekan **Parameter** di kanan atas, ketuk lampu DC (3), lalu geser **Daya beban** (4) ke **50 W**. Bawaan 200 W terlalu besar untuk terminal BEBAN SCC yang dibatasi 10 A.

![Gambar 4.9. Beban DC disambung dan diatur 50 W](gambar/P10-beban-dc.jpg)

*Gambar 4.9. Beban DC disambung dan diatur 50 W*

### Langkah 10 — Sambung busbar ke MCB DC 63 A, lalu ke inverter

| Dari | Ke | Nomor |
|---|---|---|
| Busbar DC+ **+3** | MCB DC 63A **+ IN** | (1) → (3) |
| Busbar DC− **−3** | MCB DC 63A **− IN** | (2) → (4) |
| MCB **+ OUT** | Inverter **DC+** | (5) → (7) |
| MCB **− OUT** | Inverter **DC−** | (6) → (8) |

Inverter diambil dari **busbar baterai**, bukan dari terminal BEBAN SCC. Arus inverter (sampai ± 45 A) jauh melebihi batas terminal BEBAN.

![Gambar 4.10. Kabel DC ke inverter](gambar/P11-kabel-dc-inverter.jpg)

*Gambar 4.10. Kabel DC ke inverter*

### Langkah 11 — Sambung keluaran AC inverter ke MCB AC, lalu ke beban AC

| Dari | Ke | Nomor |
|---|---|---|
| Inverter **L** | MCB AC **L IN** | (1) → (3) |
| Inverter **N** | MCB AC **N IN** | (2) → (4) |
| MCB AC **L OUT** | Beban AC **L** | (5) → (7) |
| MCB AC **N OUT** | Beban AC **N** | (6) → (8) |

Terminal L dan N inverter berada di pojok kanan bawah inverter (bertanda *AC OUTPUT*).

![Gambar 4.11. Kabel AC dari inverter ke beban](gambar/P12-kabel-ac.jpg)

*Gambar 4.11. Kabel AC dari inverter ke beban*

Lalu, dengan **Parameter** masih aktif, ketuk lampu AC (1) dan geser **Daya beban** (2) ke **100 W**.

![Gambar 4.12. Mengatur daya beban AC 100 W](gambar/P12b-beban-ac.jpg)

*Gambar 4.12. Mengatur daya beban AC 100 W*

> Pada tahap ini segitiga temuan menunjukkan **1**: *"PE belum tersambung ke pembumian"*. Ini wajar; temuan itu hilang setelah Langkah 12.

### Langkah 12 — Pasang pembumian (PE)

| Dari | Ke | Nomor |
|---|---|---|
| Inverter **PE** | Busbar PE **PE1** | (1) → (2) |
| Busbar PE **PE2** | Elektroda pentanahan **PE** | (3) → (4) |

Kabel hijau-kuning ini tidak dilalui arus dalam keadaan normal. Fungsinya keselamatan: bila ada kebocoran, arus mengalir ke tanah, bukan ke tubuh orang yang menyentuh inverter.

![Gambar 4.13. Pembumian inverter](gambar/P13-pembumian.jpg)

*Gambar 4.13. Pembumian inverter*

### Langkah 13 — Periksa rangkaian

Lihat segitiga temuan di kiri bawah (1). Angkanya harus **0**, dan semua komponen bertanda **✓ OK**. Total ada **23 kabel**. Bila angkanya bukan 0, ketuk segitiga itu untuk membaca masalahnya, perbaiki, lalu periksa lagi.

![Gambar 4.14. Rangkaian lengkap, temuan 0](gambar/P14-periksa.jpg)

*Gambar 4.14. Rangkaian lengkap, temuan 0*

### Langkah 14 — Nyalakan bertahap dan jalankan simulasi

Nyalakan berurutan, dari sumber ke beban:

1. **MCB PV** (1) ke ON: panel mulai mengisi baterai.
2. **MCB DC 63 A** (2) ke ON: inverter mendapat daya.
3. **MCB AC** (3) ke ON: beban AC mendapat 220 V.
4. Tekan **Jalankan simulasi** (4). Kecepatan 60× membuat 1 detik = 1 menit.

Amati:

- Layar SCC (5) menunjukkan PV ± 13 V / ± 9,8 A dan BAT ± 12,6 V: baterai sedang diisi.
- Lampu AC (6) menyala, begitu juga lampu DC di atasnya.

![Gambar 4.15. Sistem bekerja](gambar/P15-energisasi.jpg)

*Gambar 4.15. Sistem bekerja*

### Langkah 15 — Buktikan dengan alat ukur

Buka multimeter, pilih **V~** (tegangan AC). Ketuk probe merah lalu terminal **L** lampu AC (1), dan probe hitam lalu terminal **N** (2). Layar (3) menunjukkan **± 220 V**. Pengabelan selesai.

![Gambar 4.16. Mengukur tegangan AC di beban](gambar/P16-ukur-ac.jpg)

*Gambar 4.16. Mengukur tegangan AC di beban*

> Simpan hasil kerja dengan tombol **Simpan** (kanan atas). Berkas `.simplts.json` bisa dibuka lagi dengan tombol **Buka**.

---

## 5. Ringkasan sambungan (23 kabel)

| No | Dari | Ke | Jenis |
|---|---|---|---|
| 1 | Baterai + | Fuse IN | DC+ |
| 2 | Fuse OUT | Busbar DC+ (+1) | DC+ |
| 3 | Baterai − | Busbar DC− (−1) | DC− |
| 4 | Busbar DC+ (+2) | SCC BAT+ | DC+ |
| 5 | Busbar DC− (−2) | SCC BAT− | DC− |
| 6 | Panel 2 + | Panel 1 + | DC+ |
| 7 | Panel 2 − | Panel 1 − | DC− |
| 8 | Panel 1 + | MCB PV + IN | DC+ |
| 9 | Panel 1 − | MCB PV − IN | DC− |
| 10 | MCB PV + OUT | SCC PV+ | DC+ |
| 11 | MCB PV − OUT | SCC PV− | DC− |
| 12 | SCC BEBAN+ | Beban DC + | DC+ |
| 13 | SCC BEBAN− | Beban DC − | DC− |
| 14 | Busbar DC+ (+3) | MCB DC 63A + IN | DC+ |
| 15 | Busbar DC− (−3) | MCB DC 63A − IN | DC− |
| 16 | MCB DC 63A + OUT | Inverter DC+ | DC+ |
| 17 | MCB DC 63A − OUT | Inverter DC− | DC− |
| 18 | Inverter L | MCB AC L IN | L |
| 19 | Inverter N | MCB AC N IN | N |
| 20 | MCB AC L OUT | Beban AC L | L |
| 21 | MCB AC N OUT | Beban AC N | N |
| 22 | Inverter PE | Busbar PE (PE1) | PE |
| 23 | Busbar PE (PE2) | Elektroda pentanahan | PE |

---

## 6. Kesalahan yang sering terjadi

| Kesalahan | Akibat di aplikasi (dan di dunia nyata) | Cara mencegah |
|---|---|---|
| **Polaritas terbalik** (+ ke −) | Di tingkat *Pemula*, sambungan ditolak dengan pesan *"Kutub + tidak disambung ke kutub −"* (lihat gambar 6.1). Di tingkat *Mahir* dan di lapangan: fuse putus, SCC atau inverter rusak. | Selalu merah ke merah, hitam ke hitam. Ukur dulu dengan multimeter. |
| **Panel disambung sebelum baterai** | SCC tidak mengenali sistem 12 V dan bisa rusak oleh tegangan panel. | Ikuti urutan: baterai → panel → beban. |
| **Dua panel dirangkai seri** | Voc ± 44 V melebihi batas SCC PWM 12 V (24 V). SCC rusak. | Untuk SCC PWM 12 V, rangkai paralel. |
| **Inverter disambung ke terminal BEBAN SCC** | Arus inverter melebihi 10 A; SCC memutus keluaran BEBAN. | Inverter selalu dari busbar baterai melalui MCB sendiri. |
| **Beban DC terlalu besar** (> 120 W) | SCC memutus terminal BEBAN (proteksi beban lebih). | Kecilkan daya beban DC atau pakai inverter. |
| **Lupa pembumian PE** | Muncul temuan *"PE belum tersambung ke pembumian"*. Di lapangan, badan alat bisa bertegangan saat bocor. | Sambung PE inverter → busbar PE → elektroda. |
| **MCB dinyalakan sebelum rangkaian selesai** | Kesalahan langsung menimbulkan akibat (trip, asap). | Nyalakan MCB hanya setelah temuan = 0. |

![Gambar 6.1. Contoh sambungan salah yang ditolak di tingkat Pemula](gambar/P17-salah-polaritas.jpg)

*Gambar 6.1. Busbar DC+ (1) dicoba disambung ke BAT− SCC (2); aplikasi menolak dan menampilkan peringatan (3).*

Bila terjadi kerusakan atau trip saat mencoba di tingkat *Mahir*, tekan **Reset** (kanan atas) untuk memulihkan komponen.

---

## 7. Melepas rangkaian dengan aman

Urutannya **kebalikan** dari saat memasang:

1. Matikan **MCB AC**, lalu **MCB DC 63 A** (beban dan inverter lepas).
2. Matikan **MCB PV** (panel lepas).
3. Lepas kabel beban, lalu kabel panel.
4. Terakhir lepas kabel baterai, dimulai dari fuse.

---

## 8. Daftar istilah

| Istilah | Arti singkat |
|---|---|
| **PLTS off-grid** | PLTS yang berdiri sendiri, tidak tersambung ke PLN, sehingga memerlukan baterai. |
| **Wp** (watt-peak) | Daya maksimum panel pada kondisi uji standar (cahaya 1000 W/m², suhu sel 25 °C). |
| **Voc** | Tegangan panel saat tidak dibebani (terminal terbuka). |
| **Iradiasi (W/m²)** | Kuat cahaya matahari yang jatuh ke panel. |
| **SoC** | *State of Charge*, persentase isi baterai. |
| **Ah** (ampere-hour) | Kapasitas baterai. 100 Ah ≈ 100 A selama 1 jam, atau 5 A selama 20 jam. |
| **SCC PWM** | Pengatur pengisian yang memutus-sambung arus panel ke baterai. Tegangan panel harus cocok dengan tegangan baterai. |
| **LVD** | *Low Voltage Disconnect*, pemutusan otomatis saat baterai hampir habis. |
| **MCB** | *Miniature Circuit Breaker*, saklar pengaman yang trip saat arus berlebih dan bisa dinyalakan lagi. |
| **Fuse** | Sekering, putus sekali saat arus berlebih dan harus diganti. |
| **Busbar** | Rel penyambung untuk mencabangkan kabel. |
| **L / N / PE** | Fase / netral / pembumian pada sisi AC. |

---

*Panduan ini dibuat dari SimPLTS versi 25 November 2026, paket Minimum, tingkat Pemula, layar 1366×768. Bila tampilan aplikasi berubah, tangkapan layar perlu diperbarui.*
