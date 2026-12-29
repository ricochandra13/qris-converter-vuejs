# QRIS Converter

Mengubah QRIS statis menjadi QRIS dinamis dengan nominal yang sudah terisi, jadi pembeli tidak perlu mengetik jumlahnya sendiri. Dibuat dengan Vue 3 dan Bootstrap 5.

Semua proses berjalan di browser. Data QRIS tidak dikirim ke server mana pun.

**[Coba langsung di sini](https://ricochandra13.github.io/qris-converter-vuejs/)**

## Cara pakai

1. Tempel isi teks QRIS statis, yaitu hasil pindai kode QR-nya dan bukan gambarnya.
2. Isi nominal dalam rupiah, angka saja.
3. Kalau perlu, centang **Biaya Layanan** dan isi dalam rupiah (`2500`) atau persen (`2,5`).
4. Klik **Convert**, lalu pindai kode QR yang muncul.

Sebelum dipakai untuk transaksi sungguhan, coba dulu dengan nominal kecil dan pastikan nama merchant-nya benar.

## Menjalankan di komputer

Perlu Node.js 22.13 atau 24 ke atas.

```bash
git clone https://github.com/ricochandra13/qris-converter-vuejs.git
cd qris-converter-vuejs
npm install
npm run serve
```

Untuk membuat versi produksi, jalankan `npm run build`. Hasilnya ada di folder `dist`. Untuk menjalankan uji otomatis, pakai `npm test`.

## Cara kerjanya

- Penanda QRIS statis (`010211`) diganti menjadi dinamis (`010212`).
- Nominal disisipkan sebagai tag `54`, tepat sebelum kode negara (`5802ID`).
- Biaya layanan ditulis sebagai tag `55` dan `56` untuk rupiah, atau `55` dan `57` untuk persen.
- Checksum CRC16 di akhir data dihitung ulang.

Kodenya ada di [`src/qris.js`](src/qris.js).
