# Panduan Pengabelan PLTS Off-Grid Rekomendasi (24 V)

Panduan ini memandu Anda merangkai PLTS (Pembangkit Listrik Tenaga Surya) **off-grid** paket *Rekomendasi* di aplikasi **Trainer Virtual PLTS (SimPLTS)**, langkah demi langkah. Anda tidak perlu latar belakang teknik listrik; cukup ikuti gambar dan nomor merah pada setiap langkah.

- **Sistem:** paket *Rekomendasi*, off-grid 24 V (tidak tersambung ke PLN).
- **Hasil akhir:** dua panel 200 Wp mengisi baterai lithium (LiFePO4) 24 V lewat SCC MPPT; baterai memasok beban DC 24 V dan, lewat inverter 1,5 kW, beban AC 220 V. Jalur panel dilindungi SPD (penangkal lonjakan petir).
- **Waktu:** ± 45–60 menit.
- **Tingkat:** *Pemula* (aplikasi menolak sambungan yang jelas salah, jadi aman untuk mencoba).

> Semua angka di gambar adalah hasil aplikasi pada pukul 10.00, iradiasi ± 810 W/m². Angka di layar Anda bisa sedikit berbeda bila jam, cuaca, atau isi baterai berbeda.

> **Hasil akhir di aplikasi:** setelah semua MCB ON dan simulasi dijalankan, layar SCC MPPT menunjukkan arus pengisian baterai, inverter menyala, dan kedua lampu beban menyala (Langkah 20).

---

## 1. Gambaran sistem

Energi mengalir seperti ini:

```
Panel 1 + Panel 2 (seri) ──► Combiner ──► MCB 32 A ──► SCC MPPT
                                │                         │
                                └──► SPD ──► PE           ▼
                                                        busbar

Baterai ──► fuse ──► BMS ──► busbar DC+ / DC−
                               ├──► Beban DC 24 V
                               └──► MCB 100 A ──► Inverter
                                                     │
                     Beban AC 220 V ◄── MCB AC ◄─────┘

PE inverter, SPD, combiner ──► busbar PE ──► elektroda bumi
```

Siang hari panel mengisi baterai melalui SCC. Malam hari, atau saat mendung, beban memakai energi yang tersimpan di baterai.

### Bedanya dengan paket Minimum

| | Minimum | Rekomendasi |
|---|---|---|
| Tegangan sistem | 12 V | **24 V** (arus separuhnya untuk daya yang sama) |
| Panel | 2 × 100 Wp, **paralel** | 2 × 200 Wp, **seri** |
| Pengatur pengisian | SCC PWM | **SCC MPPT** (lebih efisien, terima tegangan panel tinggi) |
| Baterai | VRLA (aki) 12 V | **LiFePO4 24 V** dengan **BMS** |
| Pengaman panel | MCB | **Combiner box + SPD** + MCB |
| Inverter | 500 W | **1.500 W** |

### Warna kabel dan terminal

| Tanda | Arti | Dipakai untuk |
|---|---|---|
| 🔴 merah **+** | DC positif | sisi DC: panel, baterai, SCC, inverter |
| ⚫ hitam **−** | DC negatif | sisi DC |
| 🟣 ungu **D** | kabel data | baterai ke BMS (bukan kabel daya) |
| 🟤 cokelat **L** | fase (line) AC | keluaran inverter ke beban AC |
| 🔵 biru **N** | netral AC | keluaran inverter ke beban AC |
| 🟢🟡 hijau-kuning **PE** | pembumian | badan alat ke tanah |

Aturan emas: **merah ke merah (+ ke +), hitam ke hitam (− ke −), PE hanya ke PE.** Pengecualian satu-satunya: saat merangkai **seri**, − panel pertama disambung ke + panel kedua.

---

## 2. Mengenal komponen dan fungsinya

Setelah preset *Rekomendasi* dimuat (Langkah 1), meja kerja berisi 18 komponen. Nomor pada gambar di bawah sama dengan nomor di tabel.

![Gambar 2.1. Peta komponen paket Rekomendasi](gambar/R02-komponen.jpg)

*Gambar 2.1. Peta komponen paket Rekomendasi*

| No | Komponen | Gambar | Fungsi (bahasa sehari-hari) | Bila tidak dipasang / salah |
|---|---|---|---|---|
| 1–2 | **Panel surya 200 Wp** (2 buah) | ![](gambar/KR-pv1.jpg) | Mengubah cahaya matahari menjadi listrik DC. Satu panel ± 26 V / 7,7 A saat bekerja, ± 32 V tanpa beban (Voc). Dua panel dirangkai **seri** agar tegangannya berlipat (± 52 V kerja, ± 58–64 V Voc), arusnya tetap. | Tanpa panel, baterai tidak terisi. Bila dirangkai paralel, tegangannya (± 26 V) terlalu rendah untuk SCC MPPT, yang baru bekerja di atas 35 V. |
| 3 | **Combiner box PV** | ![](gambar/KR-combiner.jpg) | Kotak sambung untuk kabel panel. Punya 2 masukan *string* (S1, S2), masing-masing dengan fuse 15 A di kabel + dan −, lalu digabung ke satu keluaran (OUT). Badan logamnya dibumikan (PE). | Kabel panel tidak terlindungi fuse dan tidak ada tempat rapi untuk memasang SPD. |
| 4 | **SPD PV 600 V** (*Surge Protective Device*) | ![](gambar/KR-spd.jpg) | "Penangkal lonjakan": membuang tegangan lonjakan (misalnya akibat petir di dekat lokasi) ke tanah sebelum merusak SCC. Dipasang **paralel** pada jalur panel, dan kakinya **wajib** ke PE. | Lonjakan petir bisa merusak SCC dan inverter. SPD tanpa PE tidak berfungsi. |
| 5 | **MCB DC 32 A** (MCB PV) | ![](gambar/KR-mcb-pv.jpg) | Saklar sekaligus pengaman antara panel dan SCC. Tuas OFF dipakai untuk memutus panel saat merangkai atau memperbaiki. | Panel tidak bisa diputus dengan aman. Panel tetap bertegangan selama ada cahaya. |
| 6 | **SCC MPPT 40 A** (*Solar Charge Controller*) | ![](gambar/KR-scc.jpg) | "Pengatur pengisian pintar": mencari titik daya terbesar panel (MPPT) lalu menurunkan tegangan panel ± 52 V menjadi tegangan pengisian baterai ± 28 V, sehingga energi lebih banyak terserap. Masukan panel 35–85 V (paling tinggi 100 V). SCC ini **tidak** punya terminal BEBAN. | Baterai bisa kelebihan isi. Bila Voc panel di atas 100 V, SCC rusak. |
| 7 | **Baterai LiFePO4 24 V 100 Ah** | ![](gambar/KR-bat.jpg) | "Tangki" energi listrik berkapasitas ± 2,56 kWh. Lebih ringan, lebih awet (± 2.500 siklus), dan boleh dikuras lebih dalam daripada aki VRLA. Bilah hijau di atasnya menunjukkan isi baterai (SoC). Terminal **D** adalah sambungan data ke BMS. | Tanpa baterai, sistem off-grid hanya hidup saat ada matahari. |
| 8 | **BMS eksternal 24 V** (*Battery Management System*) | ![](gambar/KR-bms.jpg) | "Penjaga" baterai lithium: memantau tiap sel lewat kabel data (SEL), lalu memutus baterai bila sel terlalu penuh (> 3,65 V), terlalu kosong (< 2,8 V), arus terlalu besar, atau suhu tidak aman. Sisi **BAT** ke baterai, sisi **SIS** (sistem) ke busbar. | Baterai lithium jenis ini **wajib** BMS. Tanpa BMS, sel bisa rusak permanen atau terbakar. |
| 9 | **Fuse baterai 100 A** | ![](gambar/KR-fuse-bat.jpg) | Pengaman paling penting: putus bila terjadi hubung singkat, sebelum kabel baterai terbakar. Dipasang sedekat mungkin dengan kutub + baterai. | Hubung singkat di kabel baterai dapat menyebabkan kebakaran. |
| 10 | **Busbar DC+** | ![](gambar/KR-bus-pos.jpg) | Batang tembaga "titik kumpul" positif. Semua terminalnya tersambung, sehingga satu sumber bisa dibagi ke SCC, beban DC, dan inverter. | Kabel harus ditumpuk di kutub baterai; mudah longgar. |
| 11 | **MCB DC 100 A** (MCB inverter) | ![](gambar/KR-mcb-inv.jpg) | Saklar dan pengaman kabel DC dari baterai ke inverter. Inverter 1,5 kW menarik sampai ± 70 A dari baterai 24 V. Terminalnya bernomor: **1** masuk +, **2** keluar +, **3** masuk −, **4** keluar −. | Kabel inverter tidak terlindungi dan inverter tidak bisa diputus. |
| 12 | **Inverter 1.500 W 24 V** | ![](gambar/KR-inv.jpg) | Mengubah listrik DC 24 V dari baterai menjadi AC 220 V gelombang sinus murni, seperti listrik rumah. Mati sendiri bila baterai terlalu rendah (LVD, ± 21 V) atau beban berlebih. | Alat 220 V tidak bisa dinyalakan. |
| 13 | **Busbar DC−** | ![](gambar/KR-bus-neg.jpg) | Titik kumpul negatif, pasangan busbar DC+. | — |
| 14 | **Busbar PE** | ![](gambar/KR-bus-pe.jpg) | Titik kumpul kabel pembumian (hijau-kuning) dari inverter, SPD, dan combiner. | — |
| 15 | **Elektroda pentanahan** | ![](gambar/KR-rod.jpg) | Batang logam yang ditanam di tanah. Mengalirkan arus bocor dan lonjakan petir ke bumi sehingga badan alat aman disentuh. | Badan alat bisa bertegangan saat isolasi bocor, dan SPD tidak bisa membuang lonjakan. |
| 16 | **MCB AC 10 A** | ![](gambar/KR-mcb-ac.jpg) | Saklar dan pengaman sisi AC 220 V. Memutus fase (L) dan netral (N) bersamaan. | Korsleting di beban AC tidak terputus cepat. |
| 17 | **Beban AC 1,5 kW** (lampu AC) | ![](gambar/KR-load-ac.jpg) | Contoh alat listrik 220 V. Dayanya bisa diatur. | — |
| 18 | **Beban DC 24 V** (lampu DC) | ![](gambar/KR-load-dc.jpg) | Contoh alat listrik DC 24 V, sampai 400 W. Karena SCC MPPT tidak punya terminal BEBAN, beban ini diambil langsung dari busbar. | — |

> **Tip:** tekan **Parameter** (kanan atas), ketuk komponen mana pun, lalu tekan tombol **?** di panel kanan untuk membaca penjelasan singkatnya di aplikasi.

---

## 3. Sebelum mulai: cara memakai meja kerja

- **Memasang kabel:** ketuk terminal asal, lalu ketuk terminal tujuan. Kabel langsung muncul dengan warna sesuai jenisnya.
- **Mengubah ukuran kabel:** ketuk kabelnya. Kotak pilihan muncul di atas meja: jenis kabel, penampang (mm²), dan panjang (m).
- **Menghapus kabel yang salah:** ketuk kabelnya lalu tekan tombol tempat sampah, atau tekan **Urungkan** (Ctrl+Z).
- **Melihat lebih jelas:** pakai tombol **Perbesar** / **Perkecil** / **Paskan ke layar** di sisi kiri meja. Baki komponen boleh dilipat agar meja lebih luas.
- **Segitiga temuan** (kiri bawah) menunjukkan jumlah masalah rangkaian. Selama merangkai angkanya bisa naik turun; targetnya **0** sebelum MCB dinyalakan.

---

## 4. Langkah pengabelan

Urutan kerja mengikuti praktik aman di lapangan:

1. **Isolasi:** semua pemutus OFF.
2. **Baterai dahulu:** baterai, fuse, BMS, busbar, lalu SCC.
3. **Panel kemudian:** seri, combiner, SPD, MCB, SCC.
4. **Beban terakhir:** beban DC, inverter, beban AC.
5. **Pembumian, ukuran kabel, periksa, baru nyalakan bertahap.**

### Langkah 1 — Buka aplikasi dan muat preset Rekomendasi

Tekan tombol **Preset** (1) di kanan atas, lalu pilih **Rekomendasi** (2). Semua komponen akan tertata di meja, belum ada kabel.

![Gambar 4.1. Memuat preset Rekomendasi](gambar/R01-preset.jpg)

*Gambar 4.1. Memuat preset Rekomendasi*

### Langkah 2 — Pastikan semua MCB OFF (isolasi)

Periksa tuas MCB PV 32 A (1), MCB inverter 100 A (2), dan MCB AC 10 A (3): semuanya harus bertanda **OFF**. Jangan menyalakan MCB apa pun sebelum Langkah 20.

![Gambar 4.2. Semua MCB dalam keadaan OFF](gambar/R03-isolasi.jpg)

*Gambar 4.2. Semua MCB dalam keadaan OFF*

> Fuse baterai pada preset sudah terpasang (tertutup). Di lapangan, fuse dipasang terakhir setelah kabel baterai selesai dirapikan.

### Langkah 3 — Ukur tegangan baterai

Biasakan mengukur sebelum menyambung. Buka **Multimeter** (ikon kanan atas), pilih **V⎓** (tegangan DC). Ketuk probe merah lalu kutub **+** baterai (1). Ketuk probe hitam lalu kutub **−** baterai (2). Layar (3) menunjukkan **± 26,6 V**, artinya baterai 24 V sehat dan terisi ± 80%. Tutup multimeter setelah selesai.

![Gambar 4.3. Mengukur tegangan baterai](gambar/R04-ukur-baterai.jpg)

*Gambar 4.3. Mengukur tegangan baterai*

### Langkah 4 — Sambung baterai ke fuse dan BMS

| Dari | Ke | Nomor |
|---|---|---|
| Baterai **+** | Fuse **IN** | (1) → (2) |
| Fuse **OUT** | BMS **BAT+** | (3) → (4) |
| Baterai **−** | BMS **BAT−** | (5) → (6) |
| Baterai **D** (BMS) | BMS **SEL** (kabel data ungu) | (7) → (8) |

Fuse dipasang di kabel **positif**, sedekat mungkin dengan baterai. Kabel data ungu tidak membawa daya; lewat kabel ini BMS "membaca" tegangan tiap sel baterai.

![Gambar 4.4. Kabel baterai, fuse, dan BMS](gambar/R05-baterai-bms.jpg)

*Gambar 4.4. Kabel baterai, fuse, dan BMS*

### Langkah 5 — Sambung sisi sistem BMS ke busbar

| Dari | Ke | Nomor |
|---|---|---|
| BMS **SIS+** | Busbar DC+ **+1** | (1) → (2) |
| BMS **SIS−** | Busbar DC− **−1** | (3) → (4) |

Semua alat lain mengambil daya dari busbar, sehingga BMS bisa memutus baterai dari seluruh sistem bila ada bahaya.

![Gambar 4.5. BMS ke busbar](gambar/R06-bms-busbar.jpg)

*Gambar 4.5. BMS ke busbar*

### Langkah 6 — Ukur tegangan busbar

Buka multimeter **V⎓**. Probe merah ke busbar DC+ **+6** (1), probe hitam ke busbar DC− **−6** (2). Layar (3) menunjukkan **± 26,6 V**, sama dengan tegangan baterai. Artinya fuse dan BMS sudah meneruskan daya ke busbar. Tutup multimeter.

![Gambar 4.6. Mengukur tegangan busbar](gambar/R07-ukur-busbar.jpg)

*Gambar 4.6. Mengukur tegangan busbar*

### Langkah 7 — Sambung busbar ke terminal BAT pada SCC

| Dari | Ke | Nomor |
|---|---|---|
| Busbar DC+ **+2** | SCC **BAT+** | (1) → (2) |
| Busbar DC− **−2** | SCC **BAT−** | (3) → (4) |

SCC selalu disambung ke baterai **lebih dahulu** daripada ke panel.

![Gambar 4.7. Busbar ke SCC](gambar/R08-busbar-scc.jpg)

*Gambar 4.7. Busbar ke SCC*

### Langkah 8 — Rangkai dua panel secara seri

Seri artinya **− panel pertama ke + panel kedua**:

| Dari | Ke | Nomor |
|---|---|---|
| Panel kiri **−** | Panel kanan **+** | (1) → (2) |

Kini rangkaian dua panel (disebut satu *string*) punya dua ujung bebas: **+** panel kiri (3) dan **−** panel kanan (4). Tegangannya berlipat dua, arusnya tetap.

![Gambar 4.8. Dua panel dirangkai seri](gambar/R09-panel-seri.jpg)

*Gambar 4.8. Dua panel dirangkai seri*

### Langkah 9 — Sambung string panel ke combiner box

| Dari | Ke | Nomor |
|---|---|---|
| Panel kiri **+** | Combiner **S1+** | (1) → (2) |
| Panel kanan **−** | Combiner **S1−** | (3) → (4) |

Masukan **S2** dibiarkan untuk SPD pada Langkah 11.

![Gambar 4.9. String panel ke combiner](gambar/R10-string-combiner.jpg)

*Gambar 4.9. String panel ke combiner*

### Langkah 10 — Sambung combiner ke MCB PV, lalu ke SCC

| Dari | Ke | Nomor |
|---|---|---|
| Combiner **OUT+** | MCB 32 A **+ IN** | (1) → (3) |
| Combiner **OUT−** | MCB 32 A **− IN** | (2) → (4) |
| MCB **+ OUT** | SCC **PV+** | (5) → (7) |
| MCB **− OUT** | SCC **PV−** | (6) → (8) |

Sisi **IN** MCB menghadap sumber (panel), sisi **OUT** menghadap SCC. MCB PV **tetap OFF**.

![Gambar 4.10. Combiner ke MCB PV dan SCC](gambar/R11-combiner-mcb-scc.jpg)

*Gambar 4.10. Combiner ke MCB PV dan SCC*

### Langkah 11 — Pasang SPD pada jalur panel

| Dari | Ke | Nomor |
|---|---|---|
| Combiner **S2+** | SPD **+** | (1) → (2) |
| Combiner **S2−** | SPD **−** | (3) → (4) |

SPD dipasang **paralel** (berdampingan) dengan jalur panel, bukan di tengah jalur. Di aplikasi, terminal S2 tersambung ke rel keluaran combiner, sehingga SPD "melihat" tegangan panel yang sama dengan OUT. Kaki PE SPD disambung pada Langkah 16.

![Gambar 4.11. SPD pada combiner](gambar/R12-spd.jpg)

*Gambar 4.11. SPD pada combiner*

> Di lapangan, SPD biasanya dipasang di dalam combiner box pada rel keluaran. Pemasangan lewat masukan string cadangan adalah cara trainer ini [PERLU VERIFIKASI].

### Langkah 12 — Ukur tegangan panel (Voc) sebelum MCB dinyalakan

Buka multimeter **V⎓**. Pasang probe merah di **+ IN** (1) dan probe hitam di **− IN** (2) MCB PV. Layar (3) menunjukkan tegangan string tanpa beban (Voc), **± 58 V**. Pastikan:

- angkanya **positif**. Angka negatif berarti polaritas string terbalik.
- angkanya **di atas 35 V**: batas bawah kerja SCC MPPT (bila hanya ± 29 V, kemungkinan panel tersambung paralel, bukan seri).
- angkanya **di bawah 100 V**: batas tegangan masukan SCC.

![Gambar 4.12. Mengukur Voc string di sisi IN MCB](gambar/R13-ukur-voc.jpg)

*Gambar 4.12. Mengukur Voc string di sisi IN MCB*

### Langkah 13 — Sambung beban DC ke busbar

| Dari | Ke | Nomor |
|---|---|---|
| Busbar DC+ **+3** | Beban DC **+** | (1) → (2) |
| Busbar DC− **−3** | Beban DC **−** | (3) → (4) |

SCC MPPT ini tidak punya terminal BEBAN, jadi beban DC diambil dari busbar baterai. Paket ini tidak menyediakan pengaman khusus untuk beban DC; di lapangan, sirkuit beban DC sebaiknya diberi MCB DC atau fuse sendiri.

![Gambar 4.13. Beban DC dari busbar](gambar/R14-beban-dc.jpg)

*Gambar 4.13. Beban DC dari busbar*

### Langkah 14 — Sambung busbar ke MCB DC 100 A, lalu ke inverter

| Dari | Ke | Nomor |
|---|---|---|
| Busbar DC+ **+4** | MCB 100 A terminal **1** | (1) → (3) |
| Busbar DC− **−4** | MCB 100 A terminal **3** | (2) → (4) |
| MCB terminal **2** | Inverter **DC+** | (5) → (7) |
| MCB terminal **4** | Inverter **DC−** | (6) → (8) |

Pada MCB ini, terminal atas (1 dan 3) adalah masukan, terminal bawah (2 dan 4) keluaran. Inverter diambil dari **busbar baterai**, bukan dari SCC.

![Gambar 4.14. Kabel DC ke inverter](gambar/R15-dc-inverter.jpg)

*Gambar 4.14. Kabel DC ke inverter*

### Langkah 15 — Sambung keluaran AC inverter ke MCB AC, lalu ke beban AC

| Dari | Ke | Nomor |
|---|---|---|
| Inverter **L** | MCB AC **L IN** | (1) → (3) |
| Inverter **N** | MCB AC **N IN** | (2) → (4) |
| MCB AC **L OUT** | Beban AC **L** | (5) → (7) |
| MCB AC **N OUT** | Beban AC **N** | (6) → (8) |

Terminal L dan N inverter berada di pojok kanan bawah inverter (bertanda *AC OUTPUT*).

![Gambar 4.15. Kabel AC dari inverter ke beban](gambar/R16-ac.jpg)

*Gambar 4.15. Kabel AC dari inverter ke beban*

### Langkah 16 — Pasang pembumian (PE)

| Dari | Ke | Nomor |
|---|---|---|
| Inverter **PE** | Busbar PE **PE1** | (1) → (4) |
| SPD **PE** | Busbar PE **PE2** | (2) → (5) |
| Combiner **PE** | Busbar PE **PE3** | (3) → (6) |
| Busbar PE **PE4** | Elektroda pentanahan **PE** | (7) → (8) |

Kabel hijau-kuning ini tidak dilalui arus dalam keadaan normal. Fungsinya keselamatan: bila ada kebocoran atau lonjakan petir, arus mengalir ke tanah, bukan ke tubuh orang atau ke peralatan.

![Gambar 4.16. Pembumian inverter, SPD, dan combiner](gambar/R17-pembumian.jpg)

*Gambar 4.16. Pembumian inverter, SPD, dan combiner*

### Langkah 17 — Baca temuan: kabel terlalu kecil

Semua 31 kabel sudah terpasang, tetapi segitiga temuan (1) menunjukkan **4**. Ketuk segitiga itu: semuanya *"Arus melebihi KHA kabel"* pada kabel baterai dan kabel inverter.

![Gambar 4.17. Empat temuan KHA kabel](gambar/R18-temuan-kha.jpg)

*Gambar 4.17. Empat temuan KHA kabel*

**KHA** (Kuat Hantar Arus) adalah arus terbesar yang aman bagi sebuah kabel. Kabel baru di aplikasi berukuran **4 mm²** (KHA ± 55 A). Padahal inverter 1,5 kW dari baterai 24 V menarik sampai ± 70 A, dan kabel baterai memikul arus inverter, beban DC, dan SCC sekaligus. Kabel yang terlalu kecil akan panas dan bisa terbakar. Ketuk segitiga lagi untuk menutup daftar.

### Langkah 18 — Besarkan kabel baterai dan inverter menjadi 16 mm²

Ketuk sebuah kabel (1), lalu pada kotak yang muncul di atas meja tekan **16** (2). Ulangi untuk **9 kabel** berikut:

| Kabel | Ukuran |
|---|---|
| Baterai + → Fuse IN | 16 mm² |
| Fuse OUT → BMS BAT+ | 16 mm² |
| Baterai − → BMS BAT− | 16 mm² |
| BMS SIS+ → Busbar DC+ (+1) | 16 mm² |
| BMS SIS− → Busbar DC− (−1) | 16 mm² |
| Busbar DC+ (+4) → MCB 100 A (1) | 16 mm² |
| Busbar DC− (−4) → MCB 100 A (3) | 16 mm² |
| MCB 100 A (2) → Inverter DC+ | 16 mm² |
| MCB 100 A (4) → Inverter DC− | 16 mm² |

Kabel 16 mm² mampu menghantar ± 130 A. Kabel lain (panel, SCC, beban DC) cukup 4 mm²; kabel AC dan PE cukup 2,5 mm².

![Gambar 4.18. Mengganti penampang kabel menjadi 16 mm²](gambar/R19-kabel-16.jpg)

*Gambar 4.18. Mengganti penampang kabel menjadi 16 mm²*

> Panjang kabel bawaan 1 m. Kabel yang lebih panjang memperbesar jatuh tegangan; di lapangan, kabel baterai dibuat sependek mungkin.

### Langkah 19 — Periksa rangkaian

Lihat segitiga temuan di kiri bawah (1). Angkanya harus **0**. Total ada **31 kabel**. Bila angkanya bukan 0, ketuk segitiga itu untuk membaca masalahnya, perbaiki, lalu periksa lagi.

![Gambar 4.19. Rangkaian lengkap, temuan 0](gambar/R20-periksa.jpg)

*Gambar 4.19. Rangkaian lengkap, temuan 0*

### Langkah 20 — Nyalakan bertahap

Nyalakan berurutan, dari sumber ke beban:

1. **MCB DC 32 A** (1) ke ON: panel tersambung ke SCC.
2. **MCB DC 100 A** (2) ke ON: inverter mendapat daya dari baterai.
3. **MCB AC 10 A** (3) ke ON: jalur ke beban AC terhubung.
4. Tekan **Jalankan simulasi** (4) di kiri bawah. Tombol berubah menjadi tanda jeda.

Amati hasilnya:

5. **Layar SCC** (5) menunjukkan baris **BAT ± 26,2 V 10,5 A** (arus pengisian ke baterai) dan **PV ± 48,0 V 5,8 A** (tegangan dan arus dari panel, di dalam jendela MPPT 35–85 V). Tanda centang hijau di sampingnya berarti SCC bekerja normal.
6. **Lampu inverter** (6) hijau: inverter menyala dan mengeluarkan ± 220 V.
7. **Beban AC dan beban DC** (7) menyala. Semua komponen bertanda **OK**.

![Gambar 4.20. Semua MCB ON dan simulasi berjalan](gambar/R21-mcb-on.jpg)

*Gambar 4.20. Semua MCB ON dan simulasi berjalan*

> **Coba ukur:** buka **Multimeter**, pilih **V~**, lalu tempelkan probe ke terminal **L** dan **N** beban AC. Layar menunjukkan ± 220 V. Arus SCC berubah mengikuti jam dan awan. Bila baterai sudah penuh, SCC menurunkan arus pengisian (tahap *absorption* lalu *float*).

> Simpan hasil kerja dengan tombol **Simpan** (kanan atas). Berkas `.simplts.json` bisa dibuka lagi dengan tombol **Buka**.

---

## 5. Ringkasan sambungan (31 kabel)

| No | Dari | Ke | Jenis | Penampang |
|---|---|---|---|---|
| 1 | Baterai + | Fuse IN | DC+ | 16 mm² |
| 2 | Fuse OUT | BMS BAT+ | DC+ | 16 mm² |
| 3 | Baterai − | BMS BAT− | DC− | 16 mm² |
| 4 | Baterai D (BMS) | BMS SEL | data | 2,5 mm² |
| 5 | BMS SIS+ | Busbar DC+ (+1) | DC+ | 16 mm² |
| 6 | BMS SIS− | Busbar DC− (−1) | DC− | 16 mm² |
| 7 | Busbar DC+ (+2) | SCC BAT+ | DC+ | 4 mm² |
| 8 | Busbar DC− (−2) | SCC BAT− | DC− | 4 mm² |
| 9 | Panel 1 − | Panel 2 + | seri | 4 mm² |
| 10 | Panel 1 + | Combiner S1+ | DC+ | 4 mm² |
| 11 | Panel 2 − | Combiner S1− | DC− | 4 mm² |
| 12 | Combiner OUT+ | MCB 32 A + IN | DC+ | 4 mm² |
| 13 | Combiner OUT− | MCB 32 A − IN | DC− | 4 mm² |
| 14 | MCB 32 A + OUT | SCC PV+ | DC+ | 4 mm² |
| 15 | MCB 32 A − OUT | SCC PV− | DC− | 4 mm² |
| 16 | Combiner S2+ | SPD + | DC+ | 4 mm² |
| 17 | Combiner S2− | SPD − | DC− | 4 mm² |
| 18 | Busbar DC+ (+3) | Beban DC + | DC+ | 4 mm² |
| 19 | Busbar DC− (−3) | Beban DC − | DC− | 4 mm² |
| 20 | Busbar DC+ (+4) | MCB 100 A (1) | DC+ | 16 mm² |
| 21 | Busbar DC− (−4) | MCB 100 A (3) | DC− | 16 mm² |
| 22 | MCB 100 A (2) | Inverter DC+ | DC+ | 16 mm² |
| 23 | MCB 100 A (4) | Inverter DC− | DC− | 16 mm² |
| 24 | Inverter L | MCB AC L IN | L | 2,5 mm² |
| 25 | Inverter N | MCB AC N IN | N | 2,5 mm² |
| 26 | MCB AC L OUT | Beban AC L | L | 2,5 mm² |
| 27 | MCB AC N OUT | Beban AC N | N | 2,5 mm² |
| 28 | Inverter PE | Busbar PE (PE1) | PE | 2,5 mm² |
| 29 | SPD PE | Busbar PE (PE2) | PE | 2,5 mm² |
| 30 | Combiner PE | Busbar PE (PE3) | PE | 2,5 mm² |
| 31 | Busbar PE (PE4) | Elektroda pentanahan | PE | 2,5 mm² |

Ukuran 4 mm² dan 2,5 mm² adalah ukuran bawaan aplikasi; hanya 9 kabel bertanda 16 mm² yang perlu diubah.

---

## 6. Kesalahan yang sering terjadi

| Kesalahan | Akibat di aplikasi (dan di dunia nyata) | Cara mencegah |
|---|---|---|
| **Polaritas terbalik** (+ ke −) | Di tingkat *Pemula*, sambungan ditolak dengan pesan *"Kutub + tidak disambung ke kutub −"* (lihat gambar 6.1). Di tingkat *Mahir* dan di lapangan: fuse putus, SCC atau inverter rusak. | Selalu merah ke merah, hitam ke hitam. Ukur dulu dengan multimeter. |
| **Panel dirangkai paralel** | Voc hanya ± 29–32 V, di bawah batas kerja SCC MPPT (35 V); baterai tidak terisi. | Untuk paket ini, rangkai seri: − panel 1 ke + panel 2. |
| **Panel disambung sebelum baterai** | SCC tidak punya acuan tegangan baterai dan bisa rusak oleh tegangan panel. | Ikuti urutan: baterai → panel → beban. |
| **Baterai lithium tanpa BMS** atau kabel data SEL lupa | Sel tidak terpantau; baterai bisa rusak permanen atau terbakar saat terlalu penuh/kosong. | Baterai → BMS (BAT) → busbar (SIS), dan sambung kabel data D → SEL. |
| **Kabel baterai/inverter terlalu kecil** | Muncul temuan *"Arus melebihi KHA kabel"*. Di lapangan kabel panas, isolasi meleleh, bisa terbakar. | Pakai 16 mm² untuk kabel baterai dan inverter (Langkah 18). |
| **SPD tanpa PE** | SPD tidak bisa membuang lonjakan; lonjakan petir merusak SCC. | Sambung PE SPD ke busbar PE dan elektroda. |
| **Lupa pembumian PE** | Muncul temuan *"PE belum tersambung ke pembumian"*. Di lapangan, badan alat bisa bertegangan saat bocor. | Sambung PE inverter, SPD, combiner → busbar PE → elektroda. |
| **MCB dinyalakan sebelum rangkaian selesai** | Kesalahan langsung menimbulkan akibat (trip, asap). | Nyalakan MCB hanya setelah temuan = 0. |

![Gambar 6.1. Contoh sambungan salah yang ditolak di tingkat Pemula](gambar/R22-salah-polaritas.jpg)

*Gambar 6.1. Busbar DC+ (1) dicoba disambung ke BAT− SCC (2); aplikasi menolak dan menampilkan peringatan (3).*

Bila terjadi kerusakan atau trip saat mencoba di tingkat *Mahir*, tekan **Reset** (kanan atas) untuk memulihkan komponen.

---

## 7. Melepas rangkaian dengan aman

Urutannya **kebalikan** dari saat memasang:

1. Matikan **MCB AC**, lalu **MCB DC 100 A** (beban AC dan inverter lepas).
2. Matikan **MCB DC 32 A** (panel lepas). Ingat: kabel panel sampai combiner tetap bertegangan selama ada cahaya.
3. Lepas kabel beban, lalu kabel panel dan SPD.
4. Terakhir lepas kabel baterai, dimulai dari fuse.

---

## 8. Daftar istilah

| Istilah | Arti singkat |
|---|---|
| **PLTS off-grid** | PLTS yang berdiri sendiri, tidak tersambung ke PLN, sehingga memerlukan baterai. |
| **Wp** (watt-peak) | Daya maksimum panel pada kondisi uji standar (cahaya 1000 W/m², suhu sel 25 °C). |
| **Voc** | Tegangan panel saat tidak dibebani (terminal terbuka). |
| **Seri / paralel** | Seri: + ke −, tegangan dijumlah. Paralel: + ke + dan − ke −, arus dijumlah. |
| **String** | Beberapa panel yang dirangkai seri menjadi satu jalur. |
| **Iradiasi (W/m²)** | Kuat cahaya matahari yang jatuh ke panel. |
| **SoC** | *State of Charge*, persentase isi baterai. |
| **Ah** (ampere-hour) | Kapasitas baterai. 100 Ah ≈ 100 A selama 1 jam, atau 5 A selama 20 jam. |
| **LiFePO4** | Baterai lithium besi fosfat: awet, aman, tetapi wajib dijaga BMS. |
| **BMS** | *Battery Management System*, penjaga sel baterai lithium. |
| **SCC MPPT** | Pengatur pengisian yang mencari titik daya maksimum panel dan menurunkan tegangannya ke tegangan baterai. |
| **SPD** | *Surge Protective Device*, pembuang tegangan lonjakan (petir) ke tanah. |
| **Combiner box** | Kotak penggabung kabel string panel, lengkap dengan fuse tiap string. |
| **KHA** | Kuat Hantar Arus, arus terbesar yang aman bagi sebuah kabel. |
| **LVD** | *Low Voltage Disconnect*, pemutusan otomatis saat baterai hampir habis. |
| **MCB** | *Miniature Circuit Breaker*, saklar pengaman yang trip saat arus berlebih dan bisa dinyalakan lagi. |
| **Fuse** | Sekering, putus sekali saat arus berlebih dan harus diganti. |
| **Busbar** | Rel penyambung untuk mencabangkan kabel. |
| **L / N / PE** | Fase / netral / pembumian pada sisi AC. |

---

*Panduan ini dibuat dari SimPLTS versi 26 November 2026, paket Rekomendasi, tingkat Pemula, layar 1366×768. Gambar 4.20 diperbarui 1 Desember 2026 setelah model SCC MPPT tersedia. Bila tampilan aplikasi berubah, tangkapan layar perlu diperbarui.*
