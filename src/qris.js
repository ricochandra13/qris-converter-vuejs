// Data QRIS tersusun dari potongan "tag (2 angka) + panjang (2 angka) + isi".
// Aturannya ada di EMV QRCPS Merchant-Presented Mode v1.1, bagian 4.7.

export function hitungCRC(teks) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(teks)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) {
      crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function potongan(tag, isi) {
  return tag + String(isi.length).padStart(2, '0') + isi;
}

function urai(data) {
  const hasil = [];
  let i = 0;
  while (i < data.length) {
    const kepala = data.slice(i, i + 4);
    const panjang = Number(kepala.slice(2));
    const isi = data.slice(i + 4, i + 4 + panjang);
    if (!/^\d{4}$/.test(kepala) || isi.length !== panjang) {
      throw new Error('Data QRIS tidak terbaca. Pastikan teksnya disalin utuh.');
    }
    hasil.push({ tag: kepala.slice(0, 2), isi });
    i += 4 + panjang;
  }
  return hasil;
}

function bacaRupiah(nilai, nama) {
  const teks = String(nilai).trim();
  if (!/^[1-9]\d{0,12}$/.test(teks)) {
    throw new Error(`${nama} harus angka lebih dari 0, tanpa titik atau koma. Contoh: 15000`);
  }
  return teks;
}

function bacaPersen(nilai) {
  const teks = String(nilai).trim().replace(',', '.');
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(teks) || Number(teks) === 0) {
    throw new Error('Biaya layanan harus antara 0,01 dan 99,99 persen. Contoh: 2,5');
  }
  return teks;
}

// biaya: null, { jenis: 'rupiah', nilai } atau { jenis: 'persen', nilai }
function potonganBiaya(biaya) {
  if (!biaya) return '';
  if (biaya.jenis === 'rupiah') {
    return potongan('55', '02') + potongan('56', bacaRupiah(biaya.nilai, 'Biaya layanan'));
  }
  if (biaya.jenis === 'persen') {
    return potongan('55', '03') + potongan('57', bacaPersen(biaya.nilai));
  }
  throw new Error('Jenis biaya layanan tidak dikenal.');
}

export function ubahKeDinamis(qris, nominal, biaya = null) {
  const data = String(qris).trim();
  if (!data) throw new Error('Data QRIS belum diisi.');

  const semua = urai(data);
  const adaTag = (tag) => semua.some((p) => p.tag === tag);
  if (semua[0].tag !== '00' || !adaTag('58') || semua[semua.length - 1].tag !== '63') {
    throw new Error('Ini bukan data QRIS yang lengkap.');
  }
  if (hitungCRC(data.slice(0, -4)) !== data.slice(-4).toUpperCase()) {
    throw new Error('Checksum QRIS tidak cocok. Kemungkinan ada huruf yang hilang atau berubah.');
  }

  const sisipan = potongan('54', bacaRupiah(nominal, 'Nominal')) + potonganBiaya(biaya);

  let hasil = '';
  for (const { tag, isi } of semua) {
    // penanda, nominal, biaya, dan checksum lama diganti yang baru
    if (['01', '54', '55', '56', '57', '63'].includes(tag)) continue;
    if (tag === '58') hasil += sisipan;
    hasil += potongan(tag, isi);
    if (tag === '00') hasil += potongan('01', '12');
  }
  hasil += '6304';
  return hasil + hitungCRC(hasil);
}
