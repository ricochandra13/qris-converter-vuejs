import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungCRC, ubahKeDinamis } from '../src/qris.js';

// merchant contoh, bukan QRIS sungguhan
const badan =
  '000201' + '010211' +
  '26380015ID.CO.CONTOH.WW0215000000000000000' +
  '52045812' + '5303360' + '5802ID' +
  '5911TOKO CONTOH' + '6006BEKASI' + '610517111';
const lengkapi = (teks) => teks + '6304' + hitungCRC(teks + '6304');
const STATIS = lengkapi(badan);

test('checksum sesuai contoh resmi', () => {
  assert.equal(hitungCRC('123456789'), '29B1');
  // contoh dari dokumen EMVCo
  assert.equal(
    hitungCRC(
      '00020101021229300012D156000000000510A93FO3230Q31280012D15600000001030812345678' +
      '520441115802CN5914BEST TRANSPORT6007BEIJING64200002ZH0104最佳运输0202北京' +
      '540523.7253031565502016233030412340603***0708A60086670902ME' +
      '91320016A0112233449988770708123456786304'
    ),
    'A13A'
  );
});

test('checksum selalu empat angka', () => {
  let pendek = 0;
  for (let i = 0; i < 20000; i++) {
    const crc = hitungCRC('uji' + i);
    assert.match(crc, /^[0-9A-F]{4}$/);
    if (crc.startsWith('00')) pendek++;
  }
  assert.ok(pendek > 0);
});

test('tanpa biaya layanan', () => {
  const hasil = ubahKeDinamis(STATIS, '15000');
  assert.equal(hasil, lengkapi(badan.replace('010211', '010212').replace('5802ID', '540515000' + '5802ID')));
});

test('biaya layanan rupiah memakai tag 55 = 02 dan tag 56', () => {
  const hasil = ubahKeDinamis(STATIS, '15000', { jenis: 'rupiah', nilai: '2500' });
  assert.ok(hasil.includes('5303360' + '540515000' + '550202' + '56042500' + '5802ID'));
});

test('biaya layanan persen memakai tag 55 = 03 dan tag 57', () => {
  for (const [ketik, isi] of [['2,5', '57032.5'], ['2.5', '57032.5'], ['3', '57013'], ['99.99', '570599.99'], ['0,01', '57040.01']]) {
    const hasil = ubahKeDinamis(STATIS, '15000', { jenis: 'persen', nilai: ketik });
    assert.ok(hasil.includes('540515000' + '550203' + isi + '5802ID'), ketik);
  }
});

test('hasil bisa diubah lagi tanpa nominal atau biaya ganda', () => {
  const pertama = ubahKeDinamis(STATIS, '15000', { jenis: 'rupiah', nilai: '2500' });
  assert.equal(ubahKeDinamis(pertama, '20000'), ubahKeDinamis(STATIS, '20000'));
});

test('teks "5802ID" di nama merchant tidak mengacaukan hasil', () => {
  const aneh = lengkapi(badan.replace('5911TOKO CONTOH', '5911TOKO 5802ID'));
  const hasil = ubahKeDinamis(aneh, '1000', { jenis: 'rupiah', nilai: '100' });
  assert.ok(hasil.includes('5911TOKO 5802ID6006BEKASI'));
  assert.equal(hasil.split('54041000').length, 2);
});

test('isian yang salah ditolak', () => {
  for (const nominal of ['', '0', '10.000', '10,000', '-5', 'abc']) {
    assert.throws(() => ubahKeDinamis(STATIS, nominal), /Nominal/, nominal);
  }
  for (const nilai of ['', '0', '2.500', '1e3']) {
    assert.throws(() => ubahKeDinamis(STATIS, '1000', { jenis: 'rupiah', nilai }), /Biaya layanan/, nilai);
  }
  for (const nilai of ['', '0', '0,00', '100', '2,555', '2%', '-1']) {
    assert.throws(() => ubahKeDinamis(STATIS, '1000', { jenis: 'persen', nilai }), /persen/, nilai);
  }
  assert.throws(() => ubahKeDinamis('', '1000'), /belum diisi/);
  assert.throws(() => ubahKeDinamis('halo', '1000'), /tidak terbaca/);
  assert.throws(() => ubahKeDinamis(STATIS.slice(0, -6), '1000'), /tidak terbaca|lengkap/);
  assert.throws(() => ubahKeDinamis(STATIS.replace('BEKASI', 'BEKASO'), '1000'), /Checksum/);
});
