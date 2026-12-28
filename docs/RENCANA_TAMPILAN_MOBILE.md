# Rencana tampilan ponsel SimPLTS

Audit 3 Desember 2026 menggunakan Playwright dan Chromium pada [aplikasi publik](https://mabdulaziz07.github.io/simplts-trainer/). Ukuran di bawah adalah piksel CSS pada tampilan awal dengan baki terbuka. Ponsel diuji melalui emulasi sentuh. Pengujian pada perangkat fisik masuk tahap penerimaan.

| Layar | Ukuran meja kerja | Temuan |
| --- | --- | --- |
| 360 × 800 | 144 × 672 | Baki memakai 216 px. Isi bilah atas mencapai 972 px dan isi bilah simulasi mencapai 510 px. Parameter, Simpan, Skenario, dan Reset berada di luar layar awal. |
| 390 × 844 | 174 × 716 | Mengetuk Panel 100 Wp menambah satu komponen. Melipat baki memperlebar meja menjadi 326 px. Legenda kabel sendiri selebar 381 px. |
| 844 × 390 | 628 × 262 | Bilah alat vertikal setinggi 364 px melebihi tinggi meja. Skenario dan Reset berada di luar tepi kanan layar awal. |
| 1366 × 768 | 1150 × 640 | Keempat area awal muat. Ukuran ini juga dipakai uji tata letak desktop di repositori. |

## Rencana implementasi

1. **Tetapkan pembanding sebelum mengubah UI.** Tambahkan kasus Playwright sentuh untuk tiga ukuran ponsel di atas. Rekam hasil satu rangkaian contoh pada waktu simulasi, kondisi lingkungan, dan posisi probe yang sama. Pertahankan pengujian tata letak desktop di `e2e/layout.spec.ts` dan kasus tablet 900 × 700. Catat seleksi, zoom, kabel terpasang, dan status putar untuk dibandingkan setelah rotasi.
2. **Jadikan meja kerja area utama.** Atur grid di `src/index.css` dan susunan area di `src/App.tsx`. Saat ruang sempit, buka baki lewat tombol **Komponen** sebagai panel sebagian layar. Ketuk ubin untuk menambah komponen lalu tutup baki. Untuk seret, sisakan area kanvas sebagai tujuan dan pertahankan ubin sampai jari dilepas. Gunakan kembali `useTrayDrag` dan `usePlaceComponent`. Pertahankan satu instans React Flow saat panel berganti atau perangkat diputar.
3. **Ringkas bilah atas dan bawah.** Di bilah atas, tampilkan paket aktif dan menu untuk tingkat, berkas, preset, skenario, dan reset. Di bawah, pertahankan **Jalankan/Jeda** serta jam simulasi. Buka kecepatan, iradiasi, awan, suhu, dan grafik dari kendali simulasi. Pakai komponen dan aksi yang ada di `features/top-bar` serta `features/sim-controls`. Tentukan ambang tampilan ringkas dari ruang yang diperlukan kontrol. Perlakukan layar pendek secara khusus meskipun lebarnya cukup.
4. **Beri ruang untuk merangkai dan mengukur.** Kelompokkan alat edit dan legenda di balik tombol. Pertahankan akses langsung untuk memanggil alat ukur dan memaskan rangkaian ke layar. Manfaatkan lembar bawah inspektur yang sudah ada. Saat memilih probe atau jepitan, ringkas panel agar terminal atau kabel dapat diketuk dan bacaan alat tetap terlihat. Beri langkah skenario tampilan ringkas yang dapat dibuka kembali. Gunakan target sentuh minimal 44 × 44 px untuk tombol, dengan nama aksesibel. Pertahankan posisi terminal, polaritas, dan perilaku zoom kanvas.
5. **Terima perubahan berdasarkan alur praktik.** Pada ponsel tegak dan mendatar, uji tambah lewat ketuk dan seret, pindah komponen, tarik kabel, urungkan, pasang probe dan jepitan, jalankan/jeda, timbulkan gangguan, lalu reset. Uji pula skenario, simpan, dan buka kembali proyek. Cocokkan bacaan dengan rangkaian pembanding pada waktu yang sama. Periksa bahwa rotasi serta buka/tutup panel mempertahankan rangkaian, pilihan, dan status simulasi. Saat pengguna sudah memperbesar satu terminal, rotasi harus mempertahankan area kerja itu. Jalankan `npm run check` dan `npm run test:e2e`, lalu cek gestur di Android Chrome dan iOS Safari.

## Kriteria tampilan

- Pada tiga ukuran ponsel yang diperiksa, halaman tidak bergulir ke samping. Saat panel ditutup, meja memakai lebar layar dan seluruh tombol utama bisa diketuk.
- Saat layar pendek, alat aktif, terminal tujuan, dan Jalankan/Jeda tetap dapat dijangkau. Panel panjang dapat digulir di dalam panel.
- Pada desktop 1366 × 768, baki terbuka berukuran 216 px dan meja awal 1150 × 640 px. Pada tablet 900 × 700, panel Parameter tetap dapat dibuka sebagai lembar bawah.
- Perubahan implementasi berfokus pada komponen tampilan dan status buka/tutup panel. Aksi merangkai, mengukur, menyimpan proyek, serta menjalankan simulasi tetap memakai alur yang sama di semua ukuran layar.
