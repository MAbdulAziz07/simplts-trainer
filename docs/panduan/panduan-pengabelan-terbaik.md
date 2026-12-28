# Panduan Pengabelan PLTS Hibrida Terbaik (48 V)

Panduan ini memandu Anda merangkai PLTS (Pembangkit Listrik Tenaga Surya) **hibrida** paket *Terbaik* di aplikasi **Trainer Virtual PLTS (SimPLTS)**, langkah demi langkah. Anda tidak perlu latar belakang teknik listrik. Cukup ikuti gambar dan nomor merah pada setiap langkah.

- **Sistem:** paket *Terbaik*, hibrida 48 V (memakai panel surya, baterai, **dan** listrik PLN).
- **Hasil akhir:** 16 panel 200 Wp (3,2 kWp) dalam dua *string* masuk langsung ke inverter hibrida 5 kW. Inverter mengisi baterai lithium 48 V, memasok panel beban rumah, dan memakai PLN sebagai cadangan. kWh meter exim mencatat listrik yang diambil dari PLN.
- **Waktu:** ± 60–75 menit.
- **Tingkat:** *Pemula* (aplikasi menolak sambungan yang jelas salah, jadi aman untuk mencoba).

> Semua angka di gambar adalah hasil aplikasi pada pukul 10.00, iradiasi ± 810 W/m², suhu udara ± 28 °C. Angka di layar Anda bisa sedikit berbeda bila jam, cuaca, atau isi baterai berbeda.

> **Batas aplikasi saat ini:** SimPLTS belum bisa *menjalankan* simulasi untuk inverter hibrida. Rangkaian paket ini bisa dirakit lengkap, diperiksa (temuan 0), dan diukur tegangan DC-nya dengan multimeter. Namun inverter bertanda **N/A** dan simulasi belum mengalirkan daya. Panduan ini akan diperbarui setelah model inverter hibrida tersedia.

---

## 1. Gambaran sistem

Energi mengalir seperti ini:

```
String 1 (panel 1–8, seri)  ──► Fuse PV 1 ──► Inverter PV1
String 2 (panel 9–16, seri) ──► Fuse PV 2 ──► Inverter PV2
String 1 ──► SPD ──► PE

Baterai 48 V ──► Fuse 125 A ──► Inverter BAT        (kabel data CAN: baterai ↔ inverter)

PLN ──► kWh meter ──► MCB 32 A ──► Inverter GRID
                                   Inverter BEBAN ──► MCB 32 A ──► Panel beban ──► Beban AC

PE inverter, SPD, panel beban ──► busbar PE ──► elektroda bumi
```

Inverter hibrida adalah "otak" sistem. Siang hari ia mengambil daya dari panel untuk beban dan mengisi baterai. Malam hari ia memakai baterai. Bila baterai hampir habis, atau beban terlalu besar, ia beralih ke PLN.

### Bedanya dengan paket lain

| | Minimum | Rekomendasi | **Terbaik** |
|---|---|---|---|
| Jenis | off-grid 12 V | off-grid 24 V | **hibrida 48 V** (dengan PLN) |
| Panel | 2 × 100 Wp | 2 × 200 Wp | **16 × 200 Wp** (2 string × 8 seri) |
| Pengatur pengisian | SCC PWM | SCC MPPT | **di dalam inverter** (MPPT ganda) |
| Baterai | VRLA 12 V | LiFePO4 24 V + BMS luar | **LiFePO4 48 V, BMS di dalam baterai** |
| Inverter | 500 W | 1.500 W | **5.000 W hibrida** |
| Sisi AC | 1 MCB, 1 beban | 1 MCB, 1 beban | **PLN + kWh meter + panel beban 3 sirkuit** |

Karena inverter hibrida sudah berisi SCC, paket ini **tidak** memakai SCC, busbar DC, maupun MCB DC terpisah.

### Warna kabel dan terminal

| Tanda | Arti | Dipakai untuk |
|---|---|---|
| 🔴 merah **+** | DC positif | panel, fuse, baterai, inverter |
| ⚫ hitam **−** | DC negatif | sisi DC |
| 🟣 ungu **D** | kabel data | baterai (CAN) ke inverter (DATA) |
| 🟤 cokelat **L** | fase (line) AC | PLN, kWh meter, MCB, panel beban, beban |
| 🔵 biru **N** | netral AC | sisi AC |
| 🟢🟡 hijau-kuning **PE** | pembumian | badan alat ke tanah |

Aturan emas: **merah ke merah (+ ke +), hitam ke hitam (− ke −), cokelat ke cokelat (L ke L), biru ke biru (N ke N), PE hanya ke PE.** Pengecualian satu-satunya: saat merangkai **seri**, − panel disambung ke + panel berikutnya.

---

## 2. Mengenal komponen dan fungsinya

Setelah preset *Terbaik* dimuat (Langkah 1), meja kerja berisi 29 komponen. Nomor pada gambar di bawah sama dengan nomor di tabel.

![Gambar 2.1. Peta komponen paket Terbaik](gambar/B02-komponen.jpg)

*Gambar 2.1. Peta komponen paket Terbaik*

| No | Komponen | Gambar | Fungsi (bahasa sehari-hari) | Bila tidak dipasang / salah |
|---|---|---|---|---|
| 1 | **Panel surya 200 Wp** (16 buah) | ![](gambar/KB-pv1.jpg) | Mengubah cahaya matahari menjadi listrik DC. Satu panel ± 26 V / 7,7 A saat bekerja, ± 32 V tanpa beban (Voc). Delapan panel dirangkai **seri** menjadi satu *string* (± 210 V kerja, ± 230–255 V Voc). Dua string = 3.200 Wp. | Tegangan satu panel (± 26 V) jauh di bawah batas kerja MPPT inverter (120 V), sehingga panel harus diseri. |
| 2 | **Fuse PV 15 A** (2 buah, satu per string) | ![](gambar/KB-fuse-pv1.jpg) | Pengaman kabel string. Punya dua kutub (+ dan −), sisi **IN** ke panel dan sisi **OUT** ke inverter. Tutup fuse juga dipakai untuk memutus string saat perbaikan. | Hubung singkat di kabel panel tidak terputus dan kabel bisa terbakar. |
| 3 | **SPD PV 600 V** (*Surge Protective Device*) | ![](gambar/KB-spd.jpg) | "Penangkal lonjakan": membuang tegangan lonjakan (misalnya akibat petir) ke tanah sebelum merusak inverter. Dipasang **paralel** pada string, kakinya **wajib** ke PE. Tahan terus-menerus sampai 600 V, aman untuk string ± 255 V. | Lonjakan petir bisa merusak inverter. SPD tanpa PE tidak berfungsi. |
| 4 | **Inverter hibrida 5 kW 48 V** | ![](gambar/KB-inv.jpg) | "Otak" sistem, empat alat dalam satu kotak: (1) dua **MPPT** yang mengambil daya terbesar dari tiap string (masukan 120–450 V, paling tinggi 500 V); (2) **pengisi baterai** dari panel atau dari PLN; (3) **inverter** yang membuat AC 220 V sinus murni sampai 5 kW untuk beban; (4) **saklar otomatis** antara baterai dan PLN. Terminal di bawah: PV1, PV2, BAT, GRID (masukan PLN), BEBAN (keluaran ke rumah), PE, dan DATA. | Tanpa inverter tidak ada listrik AC. Voc di atas 500 V merusak MPPT. |
| 5 | **Baterai LiFePO4 48 V 100 Ah** | ![](gambar/KB-bat.jpg) | "Tangki" energi ± 5,1 kWh. BMS (penjaga sel) sudah **di dalam** baterai: ia memutus sendiri bila sel terlalu penuh, terlalu kosong, atau arus terlalu besar. Terminal **CAN** (D ungu) dipakai baterai untuk "berbicara" dengan inverter: memberi tahu isi baterai (SoC) dan batas arus isi. Bilah hijau di atasnya menunjukkan SoC. | Tanpa baterai, malam hari beban hanya bisa memakai PLN. Tanpa kabel CAN, inverter menebak isi baterai dari tegangan saja. |
| 6 | **Fuse baterai 125 A** | ![](gambar/KB-fuse-bat.jpg) | Pengaman paling penting: putus bila terjadi hubung singkat, sebelum kabel baterai terbakar. Dipasang di kabel **positif**, sedekat mungkin dengan baterai. | Hubung singkat kabel baterai 48 V (arus bisa ribuan ampere) dapat menyebabkan kebakaran. |
| 7 | **Busbar PE** | ![](gambar/KB-bus-pe.jpg) | Titik kumpul kabel pembumian (hijau-kuning) dari inverter, SPD, dan panel beban. | — |
| 8 | **Elektroda pentanahan** | ![](gambar/KB-rod.jpg) | Batang logam yang ditanam di tanah. Mengalirkan arus bocor dan lonjakan petir ke bumi sehingga badan alat aman disentuh. | Badan alat bisa bertegangan saat isolasi bocor, dan SPD tidak bisa membuang lonjakan. |
| 9 | **Jaringan PLN** | ![](gambar/KB-grid.jpg) | Sumber listrik 220 V dari PLN. Di sistem hibrida, PLN menjadi cadangan saat baterai rendah atau beban berat, dan bisa dipakai mengisi baterai. | Sistem tetap jalan dari panel dan baterai, tetapi tanpa cadangan. |
| 10 | **kWh meter exim** | ![](gambar/KB-kwh.jpg) | Meteran yang mencatat energi **impor** (diambil dari PLN) dan **ekspor** (dikirim ke PLN). Sisi **IN** menghadap PLN, sisi **OUT** menghadap rumah/inverter. | Pemakaian PLN tidak tercatat. Bila IN dan OUT tertukar, impor terbaca sebagai ekspor. |
| 11 | **MCB AC 32 A** (MCB PLN) | ![](gambar/KB-mcb-grid.jpg) | Saklar dan pengaman antara kWh meter dan masukan GRID inverter. Memutus L dan N bersamaan. | PLN tidak bisa diputus saat perbaikan inverter; korsleting tidak cepat terputus. |
| 12 | **MCB AC 32 A** (MCB beban) | ![](gambar/KB-mcb-load.jpg) | Saklar dan pengaman utama antara keluaran BEBAN inverter dan panel beban. | Panel beban tidak terlindungi dan tidak bisa diputus. |
| 13 | **Panel beban 3 sirkuit** | ![](gambar/KB-panel.jpg) | "Kotak sekring" rumah: satu masukan (IN L/N, sampai 32 A) dibagi ke **3 sirkuit** (C1, C2, C3), masing-masing dengan MCB 10 A sendiri. Contohnya C1 untuk lampu, C2 untuk stopkontak, C3 untuk pompa air. Punya terminal PE untuk badan panel. | Semua beban berada di satu sirkuit; korsleting di satu alat memadamkan seluruh rumah. |
| 14 | **Beban AC 5 kW** (lampu AC) | ![](gambar/KB-load-ac.jpg) | Contoh alat listrik 220 V. Dayanya bisa diatur 0–5.000 W. Karena dipasang di satu sirkuit 10 A, dayanya diatur **paling tinggi ± 2.200 W** (Langkah 18). | — |

> **Tip:** tekan **Parameter** (kanan atas), ketuk komponen mana pun, lalu tekan tombol **?** di panel kanan untuk membaca penjelasan singkatnya di aplikasi.

---

## 3. Sebelum mulai: cara memakai meja kerja

- **Memasang kabel:** ketuk terminal asal, lalu ketuk terminal tujuan. Kabel langsung muncul dengan warna sesuai jenisnya.
- **Mengubah ukuran kabel:** ketuk kabelnya. Kotak pilihan muncul di atas meja: jenis kabel, penampang (mm²), dan panjang (m).
- **Menghapus kabel yang salah:** ketuk kabelnya lalu tekan tombol tempat sampah, atau tekan **Urungkan** (Ctrl+Z).
- **Melihat lebih jelas:** paket ini punya 29 komponen, jadi Anda akan sering memperbesar. Putar roda tetikus (atau cubit layar sentuh) di atas bagian yang ingin dilihat, seret latar meja untuk menggeser, dan tekan **Paskan ke layar** di sisi kiri meja untuk melihat semuanya lagi. Baki komponen boleh dilipat agar meja lebih luas.
- **Segitiga temuan** (kiri bawah) menunjukkan jumlah masalah rangkaian. Selama merangkai angkanya bisa naik turun; targetnya **0** sebelum MCB dinyalakan.

---

## 4. Langkah pengabelan

Urutan kerja mengikuti praktik aman di lapangan:

1. **Isolasi:** semua pemutus OFF.
2. **Baterai dahulu:** baterai, fuse, inverter, kabel data.
3. **Panel kemudian:** seri, ukur, fuse PV, inverter, SPD.
4. **Sisi AC:** PLN, kWh meter, MCB, inverter; lalu inverter, MCB, panel beban, beban.
5. **Pembumian, ukuran kabel, periksa, baru nyalakan bertahap.**

### Langkah 1 — Buka aplikasi dan muat preset Terbaik

Tekan tombol **Preset** (1) di kanan atas, lalu pilih **Terbaik** (2). Semua komponen akan tertata di meja, belum ada kabel.

![Gambar 4.1. Memuat preset Terbaik](gambar/B01-preset.jpg)

*Gambar 4.1. Memuat preset Terbaik*

### Langkah 2 — Pastikan semua MCB OFF (isolasi)

Periksa tuas MCB PLN 32 A (1) dan MCB beban 32 A (2): keduanya harus bertanda **OFF**. Jangan menyalakan MCB apa pun sebelum Langkah 20.

![Gambar 4.2. Kedua MCB dalam keadaan OFF](gambar/B03-isolasi.jpg)

*Gambar 4.2. Kedua MCB dalam keadaan OFF*

> Pada preset, fuse baterai dan kedua fuse PV sudah terpasang (tertutup). Di lapangan, tutup fuse **dibuka** selama merangkai dan baru dipasang setelah semua kabel selesai. Ingat: panel tetap bertegangan selama ada cahaya.

### Langkah 3 — Ukur tegangan baterai

Biasakan mengukur sebelum menyambung. Buka **Multimeter** (ikon kanan atas), pilih **V⎓** (tegangan DC). Ketuk probe merah lalu kutub **+** baterai (1). Ketuk probe hitam lalu kutub **−** baterai (2). Layar (3) menunjukkan **± 53,3 V**, artinya baterai 48 V sehat dan terisi ± 80%. Tutup multimeter setelah selesai.

![Gambar 4.3. Mengukur tegangan baterai](gambar/B04-ukur-baterai.jpg)

*Gambar 4.3. Mengukur tegangan baterai*

### Langkah 4 — Sambung baterai ke fuse dan inverter

| Dari | Ke | Nomor |
|---|---|---|
| Baterai **+** | Fuse 125 A **IN** | (1) → (2) |
| Fuse **OUT** | Inverter **BAT+** | (3) → (4) |
| Baterai **−** | Inverter **BAT−** | (5) → (6) |

Fuse dipasang di kabel **positif**, sedekat mungkin dengan baterai. Terminal BAT+ dan BAT− adalah dua terminal besar di bawah gambar baterai kecil pada inverter.

![Gambar 4.4. Kabel baterai, fuse, dan inverter](gambar/B05-baterai-inverter.jpg)

*Gambar 4.4. Kabel baterai, fuse, dan inverter*

### Langkah 5 — Sambung kabel data baterai ke inverter

| Dari | Ke | Nomor |
|---|---|---|
| Baterai **CAN** (D ungu) | Inverter **DATA** (D ungu) | (1) → (2) |

Kabel data ungu tidak membawa daya. Lewat kabel ini BMS di dalam baterai memberi tahu inverter isi baterai dan batas arus isi, sehingga pengisian lebih tepat dan baterai lebih awet.

![Gambar 4.5. Kabel data CAN](gambar/B06-can.jpg)

*Gambar 4.5. Kabel data CAN*

### Langkah 6 — Rangkai string 1: panel 1–8 seri

Seri artinya **− satu panel ke + panel berikutnya**. Mulai dari **−** panel 1 (1) ke **+** panel 2 (2), lalu lanjutkan sampai panel 8:

| Dari | Ke |
|---|---|
| Panel 1 **−** | Panel 2 **+** |
| Panel 2 **−** | Panel 3 **+** |
| Panel 3 **−** | Panel 4 **+** |
| Panel 4 **−** | Panel 5 **+** |
| Panel 5 **−** | Panel 6 **+** |
| Panel 6 **−** | Panel 7 **+** |
| Panel 7 **−** | Panel 8 **+** |

Hasilnya 7 kabel. String 1 kini punya dua ujung bebas: **+ panel 1 (A)** dan **− panel 8 (B)**. Tegangannya delapan kali tegangan satu panel, arusnya tetap.

![Gambar 4.6. String 1: delapan panel seri](gambar/B07-string1.jpg)

*Gambar 4.6. String 1: delapan panel seri (panel 1 di kiri atas, panel 8 di kanan atas)*

### Langkah 7 — Rangkai string 2: panel 9–16 seri

Ulangi Langkah 6 untuk baris bawah: **−** panel 9 ke **+** panel 10, dan seterusnya sampai **−** panel 15 ke **+** panel 16 (7 kabel). Ujung bebas string 2: **+ panel 9 (C)** dan **− panel 16 (D)**.

![Gambar 4.7. String 2: delapan panel seri](gambar/B08-string2.jpg)

*Gambar 4.7. String 2: delapan panel seri (panel 9 di kiri bawah, panel 16 di kanan bawah)*

### Langkah 8 — Ukur tegangan string (Voc) sebelum disambung

Buka multimeter **V⎓**. Pasang probe merah di **+ panel 1** (1) dan probe hitam di **− panel 8** (2). Layar (3) menunjukkan tegangan string tanpa beban (Voc), **± 231 V**. Pastikan:

- angkanya **positif**. Angka negatif berarti ujung string tertukar.
- angkanya **di atas 120 V**: batas bawah kerja MPPT inverter. Bila hanya ± 200 V atau kurang, mungkin ada panel yang terlewat.
- angkanya **di bawah 500 V**: batas tegangan masukan PV inverter.

Ulangi untuk string 2 (+ panel 9, − panel 16); hasilnya harus hampir sama. Tutup multimeter.

![Gambar 4.8. Mengukur Voc string 1](gambar/B09-ukur-voc.jpg)

*Gambar 4.8. Mengukur Voc string 1*

> Voc naik saat panel dingin. Pada pagi yang dingin, string ini bisa mencapai ± 255–265 V, masih jauh di bawah 500 V.

### Langkah 9 — Sambung ujung string ke sisi IN fuse PV

| Dari | Ke | Nomor |
|---|---|---|
| String 1 **+** (panel 1, A) | Fuse PV 1 **+ IN** | (A) → (1) |
| String 1 **−** (panel 8, B) | Fuse PV 1 **− IN** | (B) → (2) |
| String 2 **+** (panel 9, C) | Fuse PV 2 **+ IN** | (C) → (3) |
| String 2 **−** (panel 16, D) | Fuse PV 2 **− IN** | (D) → (4) |

Fuse PV 1 di kiri untuk string 1, fuse PV 2 di sebelahnya untuk string 2.

![Gambar 4.9. Ujung string ke fuse PV](gambar/B10-string-fuse.jpg)

*Gambar 4.9. Ujung string ke fuse PV*

### Langkah 10 — Sambung fuse PV ke masukan PV inverter

| Dari | Ke | Nomor |
|---|---|---|
| Fuse PV 1 **+ OUT** | Inverter **PV1+** | (1) → (5) |
| Fuse PV 1 **− OUT** | Inverter **PV1−** | (2) → (6) |
| Fuse PV 2 **+ OUT** | Inverter **PV2+** | (3) → (7) |
| Fuse PV 2 **− OUT** | Inverter **PV2−** | (4) → (8) |

Empat terminal kecil di kiri bawah inverter (di bawah gambar panel surya) berurutan **PV1+, PV1−, PV2+, PV2−**. Setiap string masuk ke MPPT-nya sendiri, sehingga bila satu string tertutup bayangan, string lain tetap bekerja penuh.

![Gambar 4.10. Fuse PV ke inverter](gambar/B11-fuse-inverter.jpg)

*Gambar 4.10. Fuse PV ke inverter*

### Langkah 11 — Pasang SPD pada string

| Dari | Ke | Nomor |
|---|---|---|
| String 1 **+** (panel 1, A) | SPD **+** | (A) → (1) |
| String 1 **−** (panel 8, B) | SPD **−** | (B) → (2) |

SPD dipasang **paralel** (berdampingan) dengan string, bukan di tengah jalur. Terminal panel boleh memuat beberapa kabel, jadi kabel SPD ditambahkan di ujung string yang sama. Kaki PE SPD disambung pada Langkah 15.

![Gambar 4.11. SPD pada string 1](gambar/B12-spd.jpg)

*Gambar 4.11. SPD pada string 1*

> Paket ini hanya punya satu SPD, sehingga hanya string 1 yang terlindungi di trainer. Di lapangan, setiap masukan MPPT sebaiknya diberi SPD sendiri, biasanya di dalam kotak sambung DC dekat inverter [PERLU VERIFIKASI].

### Langkah 12 — Sambung PLN ke kWh meter, MCB, lalu GRID inverter

| Dari | Ke | Nomor |
|---|---|---|
| PLN **L** | kWh meter **L IN** | (1) → (3) |
| PLN **N** | kWh meter **N IN** | (2) → (4) |
| kWh meter **L OUT** | MCB PLN **L IN** | (5) → (7) |
| kWh meter **N OUT** | MCB PLN **N IN** | (6) → (8) |
| MCB PLN **L OUT** | Inverter **GRID L** | (9) → (11) |
| MCB PLN **N OUT** | Inverter **GRID N** | (10) → (12) |

Sisi **IN** kWh meter selalu menghadap PLN. Terminal GRID inverter berada di kanan atas deret terminal inverter (bertanda L N G di atas). MCB PLN **tetap OFF**.

![Gambar 4.12. PLN, kWh meter, MCB, dan GRID inverter](gambar/B13-pln.jpg)

*Gambar 4.12. PLN, kWh meter, MCB, dan GRID inverter*

> Terminal PE pada kotak PLN dibiarkan kosong. Pembumian rumah memakai elektroda sendiri (Langkah 15).

### Langkah 13 — Sambung keluaran BEBAN inverter ke MCB, lalu ke panel beban

| Dari | Ke | Nomor |
|---|---|---|
| Inverter **BEBAN L** | MCB beban **L IN** | (1) → (3) |
| Inverter **BEBAN N** | MCB beban **N IN** | (2) → (4) |
| MCB beban **L OUT** | Panel beban **IN L** | (5) → (7) |
| MCB beban **N OUT** | Panel beban **IN N** | (6) → (8) |

Terminal BEBAN L dan N berada di bawah terminal GRID pada inverter. **Jangan tertukar** antara GRID dan BEBAN: GRID adalah masukan dari PLN, BEBAN adalah keluaran ke rumah.

![Gambar 4.13. Inverter ke MCB beban dan panel beban](gambar/B14-beban-panel.jpg)

*Gambar 4.13. Inverter ke MCB beban dan panel beban*

### Langkah 14 — Sambung sirkuit 1 panel beban ke beban AC

| Dari | Ke | Nomor |
|---|---|---|
| Panel beban **C1 L** | Beban AC **L** | (1) → (3) |
| Panel beban **C1 N** | Beban AC **N** | (2) → (4) |

Sirkuit C2 dan C3 dibiarkan kosong sebagai cadangan untuk beban lain.

![Gambar 4.14. Sirkuit 1 ke beban AC](gambar/B15-sirkuit-beban.jpg)

*Gambar 4.14. Sirkuit 1 ke beban AC*

### Langkah 15 — Pasang pembumian (PE)

| Dari | Ke | Nomor |
|---|---|---|
| Inverter **PE** | Busbar PE **PE1** | (1) → (4) |
| SPD **PE** | Busbar PE **PE2** | (2) → (5) |
| Panel beban **PE** | Busbar PE **PE3** | (3) → (6) |
| Busbar PE **PE4** | Elektroda pentanahan **PE** | (7) → (8) |

Kabel hijau-kuning ini tidak dilalui arus dalam keadaan normal. Fungsinya keselamatan: bila ada kebocoran atau lonjakan petir, arus mengalir ke tanah, bukan ke tubuh orang atau ke peralatan.

![Gambar 4.15. Pembumian inverter, SPD, dan panel beban](gambar/B16-pembumian.jpg)

*Gambar 4.15. Pembumian inverter, SPD, dan panel beban*

Kini semua **44 kabel** terpasang dan segitiga temuan menunjukkan **0**. Namun ukuran kabel masih bawaan aplikasi; dua langkah berikut menyesuaikannya.

### Langkah 16 — Besarkan kabel baterai menjadi 25 mm²

Ketuk sebuah kabel baterai (1), lalu pada kotak yang muncul di atas meja tekan **25** (2). Ulangi untuk ketiga kabel baterai:

| Kabel | Ukuran |
|---|---|
| Baterai + → Fuse 125 A IN | 25 mm² |
| Fuse OUT → Inverter BAT+ | 25 mm² |
| Baterai − → Inverter BAT− | 25 mm² |

Inverter 5 kW dari baterai 48 V menarik sampai ± 120 A. Kabel bawaan 4 mm² hanya aman sampai ± 55 A. Kabel 25 mm² aman sampai ± 176 A, lebih besar dari rating fuse 125 A, sehingga fuse selalu putus lebih dahulu sebelum kabel kepanasan [PERLU VERIFIKASI].

![Gambar 4.16. Mengganti penampang kabel baterai menjadi 25 mm²](gambar/B17-kabel-25.jpg)

*Gambar 4.16. Mengganti penampang kabel baterai menjadi 25 mm²*

> Pada versi aplikasi saat ini, pemeriksaan arus kabel belum menghitung inverter hibrida, sehingga kabel 4 mm² pun belum memunculkan temuan. Tetap besarkan kabelnya, seperti di dunia nyata.

### Langkah 17 — Besarkan kabel AC utama menjadi 6 mm²

Dengan cara yang sama, ubah **10 kabel AC utama** menjadi **6** mm² (1) → (2):

| Kabel | Ukuran |
|---|---|
| PLN L / N → kWh meter L IN / N IN | 6 mm² |
| kWh meter L OUT / N OUT → MCB PLN L IN / N IN | 6 mm² |
| MCB PLN L OUT / N OUT → Inverter GRID L / N | 6 mm² |
| Inverter BEBAN L / N → MCB beban L IN / N IN | 6 mm² |
| MCB beban L OUT / N OUT → Panel beban IN L / IN N | 6 mm² |

Kabel ini dilindungi MCB 32 A, jadi kabelnya harus tahan lebih dari 32 A. Kabel NYY 6 mm² tahan ± 42 A, sedangkan bawaan 2,5 mm² hanya ± 25 A [PERLU VERIFIKASI]. Kabel sirkuit C1 ke beban cukup 2,5 mm² karena dilindungi MCB 10 A di dalam panel beban. Kabel PE dan data tetap 2,5 mm².

![Gambar 4.17. Mengganti penampang kabel AC utama menjadi 6 mm²](gambar/B18-kabel-6.jpg)

*Gambar 4.17. Mengganti penampang kabel AC utama menjadi 6 mm²*

### Langkah 18 — Atur daya beban AC menjadi 2.000 W

Ketuk lampu beban AC (1), tekan **Parameter** di kanan atas, lalu geser **Daya beban** (2) ke **2.000 W**. Tutup panel Parameter.

Satu sirkuit panel beban dilindungi MCB 10 A, artinya paling besar ± 2.200 W (10 A × 220 V). Beban 5.000 W di satu sirkuit akan membuat MCB sirkuit trip. Di rumah sungguhan, beban besar dibagi ke beberapa sirkuit (C1, C2, C3).

![Gambar 4.18. Mengatur daya beban AC](gambar/B19-beban-2kw.jpg)

*Gambar 4.18. Mengatur daya beban AC*

### Langkah 19 — Periksa rangkaian

Tekan **Paskan ke layar** untuk melihat seluruh rangkaian. Lihat segitiga temuan di kiri bawah (1): angkanya harus **0**. Total ada **44 kabel**. Bila angkanya bukan 0, ketuk segitiga itu untuk membaca masalahnya, perbaiki, lalu periksa lagi.

![Gambar 4.19. Rangkaian lengkap, temuan 0](gambar/B20-periksa.jpg)

*Gambar 4.19. Rangkaian lengkap, temuan 0*

### Langkah 20 — Nyalakan bertahap

Nyalakan berurutan, dari sumber ke beban:

1. Pastikan **fuse baterai** dan **kedua fuse PV** terpasang (pada preset sudah terpasang). Inverter mendapat daya dari baterai dan panel.
2. **MCB PLN** (1) ke ON: inverter tersambung ke PLN.
3. **MCB beban** (2) ke ON: panel beban dan lampu mendapat 220 V.

Setelah MCB ON, terminal di sekitarnya tampak pudar dan bergembok: aplikasi melarang memasang atau melepas kabel yang sedang bertegangan. Matikan MCB dahulu bila ingin mengubah kabel.

![Gambar 4.20. MCB PLN dan MCB beban ON](gambar/B21-mcb-on.jpg)

*Gambar 4.20. MCB PLN dan MCB beban ON*

> **Catatan simulasi:** pada versi aplikasi saat ini, tombol **Jalankan simulasi** belum menghasilkan aliran daya untuk paket ini karena model inverter hibrida belum tersedia (inverter bertanda **N/A**). Di sistem nyata, setelah langkah ini layar inverter menunjukkan daya panel dan arus isi baterai, lampu menyala, kWh meter hampir diam selama panel dan baterai mencukupi, dan multimeter **V~** di terminal L–N beban menunjukkan ± 220 V.

> Simpan hasil kerja dengan tombol **Simpan** (kanan atas). Berkas `.simplts.json` bisa dibuka lagi dengan tombol **Buka**.

---

## 5. Ringkasan sambungan (44 kabel)

| No | Dari | Ke | Jenis | Penampang |
|---|---|---|---|---|
| 1 | Baterai + | Fuse 125 A IN | DC+ | 25 mm² |
| 2 | Fuse 125 A OUT | Inverter BAT+ | DC+ | 25 mm² |
| 3 | Baterai − | Inverter BAT− | DC− | 25 mm² |
| 4 | Baterai CAN | Inverter DATA | data | 2,5 mm² |
| 5–11 | Panel 1 − … Panel 7 − | Panel 2 + … Panel 8 + | seri string 1 (7 kabel) | 4 mm² |
| 12–18 | Panel 9 − … Panel 15 − | Panel 10 + … Panel 16 + | seri string 2 (7 kabel) | 4 mm² |
| 19 | Panel 1 + | Fuse PV 1 + IN | DC+ | 4 mm² |
| 20 | Panel 8 − | Fuse PV 1 − IN | DC− | 4 mm² |
| 21 | Fuse PV 1 + OUT | Inverter PV1+ | DC+ | 4 mm² |
| 22 | Fuse PV 1 − OUT | Inverter PV1− | DC− | 4 mm² |
| 23 | Panel 9 + | Fuse PV 2 + IN | DC+ | 4 mm² |
| 24 | Panel 16 − | Fuse PV 2 − IN | DC− | 4 mm² |
| 25 | Fuse PV 2 + OUT | Inverter PV2+ | DC+ | 4 mm² |
| 26 | Fuse PV 2 − OUT | Inverter PV2− | DC− | 4 mm² |
| 27 | Panel 1 + | SPD + | DC+ | 4 mm² |
| 28 | Panel 8 − | SPD − | DC− | 4 mm² |
| 29 | PLN L | kWh meter L IN | L | 6 mm² |
| 30 | PLN N | kWh meter N IN | N | 6 mm² |
| 31 | kWh meter L OUT | MCB PLN L IN | L | 6 mm² |
| 32 | kWh meter N OUT | MCB PLN N IN | N | 6 mm² |
| 33 | MCB PLN L OUT | Inverter GRID L | L | 6 mm² |
| 34 | MCB PLN N OUT | Inverter GRID N | N | 6 mm² |
| 35 | Inverter BEBAN L | MCB beban L IN | L | 6 mm² |
| 36 | Inverter BEBAN N | MCB beban N IN | N | 6 mm² |
| 37 | MCB beban L OUT | Panel beban IN L | L | 6 mm² |
| 38 | MCB beban N OUT | Panel beban IN N | N | 6 mm² |
| 39 | Panel beban C1 L | Beban AC L | L | 2,5 mm² |
| 40 | Panel beban C1 N | Beban AC N | N | 2,5 mm² |
| 41 | Inverter PE | Busbar PE (PE1) | PE | 2,5 mm² |
| 42 | SPD PE | Busbar PE (PE2) | PE | 2,5 mm² |
| 43 | Panel beban PE | Busbar PE (PE3) | PE | 2,5 mm² |
| 44 | Busbar PE (PE4) | Elektroda pentanahan | PE | 2,5 mm² |

Ukuran 4 mm² (DC) dan 2,5 mm² (AC, PE, data) adalah bawaan aplikasi; hanya 3 kabel 25 mm² dan 10 kabel 6 mm² yang perlu diubah.

---

## 6. Kesalahan yang sering terjadi

| Kesalahan | Akibat di aplikasi (dan di dunia nyata) | Cara mencegah |
|---|---|---|
| **Polaritas terbalik** (+ ke −) | Di tingkat *Pemula*, sambungan ditolak dengan pesan *"Kutub + tidak disambung ke kutub −"* (lihat gambar 6.1). Di tingkat *Mahir* dan di lapangan: fuse putus, inverter rusak (inverter ini tidak punya pelindung polaritas terbalik). | Selalu merah ke merah, hitam ke hitam. Ukur dulu dengan multimeter. |
| **Panel kurang dari 8 dalam satu string** | Tegangan string turun. Di bawah 120 V, MPPT inverter tidak bekerja. | Hitung kabel seri: 7 kabel per string, 2 string. |
| **Panel terlalu banyak dalam satu string** | Voc bisa melewati 500 V dan merusak MPPT. | Ukur Voc sebelum disambung ke inverter (Langkah 8). |
| **GRID dan BEBAN inverter tertukar** | PLN masuk ke keluaran inverter; inverter bisa rusak saat menyala. | GRID = dari PLN (lewat kWh meter). BEBAN = ke panel beban. |
| **kWh meter IN dan OUT tertukar** | Energi yang diambil dari PLN tercatat sebagai ekspor. | Sisi IN selalu menghadap PLN. |
| **Kabel baterai terlalu kecil** | Di lapangan kabel panas, isolasi meleleh, bisa terbakar. | Pakai 25 mm² (Langkah 16). |
| **Beban terlalu besar di satu sirkuit** | MCB sirkuit 10 A trip. | Bagi beban ke sirkuit C1, C2, C3; satu sirkuit paling tinggi ± 2.200 W. |
| **SPD tanpa PE** | SPD tidak bisa membuang lonjakan; lonjakan petir merusak inverter. | Sambung PE SPD ke busbar PE dan elektroda. |
| **Lupa pembumian PE** | Muncul temuan *"PE belum tersambung ke pembumian"*. Di lapangan, badan alat bisa bertegangan saat bocor. | Sambung PE inverter, SPD, panel beban → busbar PE → elektroda. |
| **MCB dinyalakan sebelum rangkaian selesai** | Kesalahan langsung menimbulkan akibat (trip, asap). | Nyalakan MCB hanya setelah temuan = 0. |

![Gambar 6.1. Contoh sambungan salah yang ditolak di tingkat Pemula](gambar/B22-salah-polaritas.jpg)

*Gambar 6.1. Fuse baterai OUT (+) (1) dicoba disambung ke BAT− inverter (2); aplikasi menolak dan menampilkan peringatan (3).*

Bila terjadi kerusakan atau trip saat mencoba di tingkat *Mahir*, tekan **Reset** (kanan atas) untuk memulihkan komponen.

---

## 7. Melepas rangkaian dengan aman

Urutannya **kebalikan** dari saat memasang:

1. Matikan **MCB beban**, lalu **MCB PLN** (rumah dan PLN lepas dari inverter).
2. Buka **fuse PV 1 dan 2** (panel lepas dari inverter). Ingat: kabel panel sampai fuse tetap bertegangan selama ada cahaya, sampai ± 230 V DC.
3. Buka **fuse baterai**.
4. Lepas kabel beban dan PLN, lalu kabel panel dan SPD.
5. Terakhir lepas kabel baterai.

---

## 8. Daftar istilah

| Istilah | Arti singkat |
|---|---|
| **PLTS hibrida** | PLTS dengan baterai yang juga tersambung ke PLN; PLN menjadi cadangan. |
| **Wp / kWp** (watt-peak) | Daya maksimum panel pada kondisi uji standar (cahaya 1000 W/m², suhu sel 25 °C). 3,2 kWp = 3.200 Wp. |
| **Voc** | Tegangan panel atau string saat tidak dibebani (terminal terbuka). |
| **Seri / paralel** | Seri: − ke + berikutnya, tegangan dijumlah. Paralel: + ke + dan − ke −, arus dijumlah. |
| **String** | Beberapa panel yang dirangkai seri menjadi satu jalur. |
| **MPPT** | *Maximum Power Point Tracking*: bagian inverter yang mencari titik daya terbesar panel. Inverter ini punya dua (PV1, PV2). |
| **Iradiasi (W/m²)** | Kuat cahaya matahari yang jatuh ke panel. |
| **SoC** | *State of Charge*, persentase isi baterai. |
| **Ah** (ampere-hour) | Kapasitas baterai. 100 Ah ≈ 100 A selama 1 jam. |
| **LiFePO4** | Baterai lithium besi fosfat: awet, aman, dijaga BMS. |
| **BMS** | *Battery Management System*, penjaga sel baterai lithium. Pada paket ini ada di dalam baterai. |
| **CAN** | Jalur data antara baterai dan inverter. |
| **SPD** | *Surge Protective Device*, pembuang tegangan lonjakan (petir) ke tanah. |
| **kWh meter exim** | Meteran energi yang mencatat impor (dari PLN) dan ekspor (ke PLN). |
| **Panel beban** | Kotak pembagi listrik rumah ke beberapa sirkuit, tiap sirkuit dengan MCB sendiri. |
| **KHA** | Kuat Hantar Arus, arus terbesar yang aman bagi sebuah kabel. |
| **MCB** | *Miniature Circuit Breaker*, saklar pengaman yang trip saat arus berlebih dan bisa dinyalakan lagi. |
| **Fuse** | Sekering, putus sekali saat arus berlebih dan harus diganti. |
| **Busbar** | Rel penyambung untuk mencabangkan kabel. |
| **L / N / PE** | Fase / netral / pembumian pada sisi AC. |

---

*Panduan ini dibuat dari SimPLTS versi 26 November 2026, paket Terbaik, tingkat Pemula, layar 1366×768. Bila tampilan aplikasi berubah atau model inverter hibrida sudah tersedia, tangkapan layar perlu diperbarui.*
