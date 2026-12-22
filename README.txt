TICSAVE.ID — PROTOTIPE TANPA DATABASE

CARA MENJALANKAN
1. Ekstrak folder ticsave_prototype.
2. Buka folder tersebut di Visual Studio Code.
3. Jalankan index.html menggunakan Live Server.

PEMBAGIAN PENGGUNA
- Penyelenggara wajib daftar dan membayar biaya pendaftaran satu kali sebesar Rp300.000 (simulasi) sebelum akun aktif.
- Peserta/pembeli tidak perlu login. Peserta memilih acara, kategori tiket, mengisi data, dan melakukan simulasi pembayaran.

ALUR PENDAFTARAN PENYELENGGARA
1. Klik Daftar dari Beranda.
2. Isi data penyelenggara.
3. Lanjut ke halaman Pembayaran Pendaftaran.
4. Biaya pendaftaran satu kali: Rp300.000.
5. Klik tombol simulasi pembayaran berhasil.
6. Akun aktif dan diarahkan ke Dasbor.
7. Biaya pendaftaran ini tidak dikenakan lagi saat penyelenggara membuat acara berikutnya.

ALUR MEMBUAT ACARA
1. Dari Dasbor, klik Buat Acara.
2. Isi nama, kategori, lokasi, tanggal, waktu, dan deskripsi acara.
3. Unggah poster dari perangkat (JPG/PNG/WEBP, maksimal 2 MB). Tidak perlu menempelkan URL gambar.
4. Buat kategori tiket sebanyak yang dibutuhkan. Setiap kategori berisi nama bebas, harga, kuota, dan detail benefit.
5. Terbitkan acara.

SKEMA PENDAPATAN TICSAVE.ID
- Biaya pendaftaran penyelenggara: Rp300.000 satu kali di awal.
- Komisi platform per tiket berhasil terjual: 10% dari harga tiket.
- Bagian penyelenggara: 90% dari harga tiket setelah komisi platform.
- Contoh tiket Rp100.000: komisi ticsave.id Rp10.000 dan bagian penyelenggara Rp90.000.
- Pada prototipe ini 10% disebut komisi/biaya layanan platform, bukan pajak pemerintah. Pajak resmi, jika berlaku, harus dihitung dan disetor sesuai ketentuan perpajakan yang berlaku.
- Komisi tidak ditambahkan ke tagihan pembeli dalam simulasi ini; komisi dipotong dari bagian penyelenggara.

ALUR PESERTA / PEMBELI
1. Dari Beranda, pilih acara dan klik Lihat Detail.
2. Klik Beli Tiket. Peserta tidak perlu login.
3. Pilih kategori tiket dan jumlah tiket.
4. Lihat benefit dan total harga.
5. Isi data pemesan dan lanjut ke pembayaran.
6. Klik Saya Sudah Membayar pada halaman pembayaran simulasi.
7. Tiket digital akan ditampilkan.

LAPORAN PENJUALAN
Penyelenggara dapat melihat jumlah tiket terjual, nilai penjualan, komisi 10% untuk platform, dan pendapatan bersih 90% untuk penyelenggara.

CATATAN PROTOTIPE
- Tidak menggunakan Supabase/database. Data disimpan di localStorage browser.
- Akun, biaya pendaftaran, pembayaran tiket, dan komisi masih simulasi. Tidak ada uang yang benar-benar ditransfer.
- Poster yang diunggah disimpan sebagai data lokal di browser; batas 2 MB agar tidak cepat memenuhi kapasitas localStorage.
- Data tidak tersinkron antarperangkat dan bisa hilang jika data situs dibersihkan.
- QRIS sungguhan, email tiket, dan pemindaian kamera belum tersedia.
- Gunakan data fiktif saat mencoba.


PEMBARUAN ALUR PEMBAYARAN DAN NAVIGASI
- Setelah formulir pendaftaran dikirim, penyelenggara masuk ke halaman QRIS SIMULASI.
- Batas waktu pembayaran adalah 5 menit dan hitung mundur tetap berjalan jika halaman dimuat ulang.
- Tombol Konfirmasi Pembayaran hanya bisa digunakan sebelum batas waktu habis.
- Jika waktu habis, akun tidak aktif dan pengguna harus mengulangi pendaftaran.
- Jika konfirmasi simulasi berhasil, akun langsung aktif dan pengguna diarahkan ke Dasbor.
- Navigasi penyelenggara dibuat konsisten: Beranda, Dasbor, Acara Saya, Penjualan Tiket, Validasi Tiket, Buat Acara, dan Keluar.
- Saat penyelenggara menekan Beranda, sesi tetap aktif. Sesi hanya berakhir saat tombol Keluar ditekan.
- QRIS pada prototipe adalah ilustrasi, bukan kode QR pembayaran yang bisa dipindai.
- Untuk QRIS sungguhan, perlu integrasi payment gateway dan notifikasi status pembayaran server/webhook. Tombol konfirmasi manual tidak dapat membuktikan pembayaran nyata.


STRUKTUR VERSI SATU FOLDER
Semua file website berada langsung di dalam satu folder yang sama:
- index.html (halaman beranda)
- style.css (stylesheet)
- app.js (JavaScript utama)
- file HTML lainnya (dashboard, login, checkout, dan halaman lainnya)

CARA UPLOAD KE GITHUB
1. Ekstrak ZIP ini.
2. Buka folder hasil ekstrak.
3. Upload seluruh file di dalam folder tersebut ke satu repository GitHub (bukan hanya file ZIP).
4. Pastikan index.html berada langsung di root repository.
5. Untuk GitHub Pages: buka Settings > Pages, pilih Deploy from a branch, pilih branch main dan folder /(root), lalu Save.

CATATAN
Semua halaman HTML, CSS, dan JavaScript sudah disesuaikan agar saling terhubung dari satu folder. Prototipe masih menggunakan localStorage dan pembayaran QRIS simulasi, bukan pembayaran sungguhan.


FITUR BARU: SALDO & PENARIKAN DANA PENYELENGGARA
1. Masuk sebagai penyelenggara.
2. Buka menu "Saldo & Tarik Dana" pada navigasi, atau dari halaman Dasbor.
3. Saldo pendapatan dihitung dari pesanan yang berstatus Berhasil setelah komisi platform 10%.
4. Isi bank tujuan, nama pemilik rekening, nomor rekening, dan jumlah penarikan.
5. Minimal penarikan simulasi adalah Rp50.000.
6. Setelah diajukan, status awal adalah Menunggu dan saldo akan ditahan agar tidak diajukan berulang.
7. Buka admin-withdrawals.html untuk panel admin simulasi.
8. PIN demo admin: admin123.
9. Admin dapat mengubah status Menunggu menjadi Diproses, lalu Berhasil, atau menolak pengajuan.
10. Jika ditolak, jumlah yang ditahan dikembalikan ke saldo tersedia.

STATUS DAN BATASAN
- Status penarikan: Menunggu, Diproses, Berhasil, Ditolak.
- Semua data penarikan disimpan di localStorage browser yang sama.
- Panel admin menggunakan PIN demo yang ditulis di README, sehingga bukan keamanan produksi.
- Tombol "Tandai Berhasil" hanya mengubah status simulasi. Tidak ada transfer uang ke rekening.
- Pada sistem produksi diperlukan backend/database, autentikasi admin yang aman, verifikasi identitas dan rekening, rekonsiliasi saldo, audit log, serta integrasi bank/payment disbursement.
