<template>
  <div class="container">
    <h1 class="mt-4">QRIS Statis to Dinamis Converter</h1>
    <div class="form-group">
      <label for="qrisInput">Input Data QRIS:</label>
      <input type="text" class="form-control" id="qrisInput" v-model="qris">
    </div>
    <div class="form-group">
      <label for="nominalInput">Input Nominal:</label>
      <input type="text" class="form-control" id="nominalInput" v-model="qty">
    </div>
    <div class="form-group">
      <label for="layananCheckbox">Biaya Layanan?</label>
      <input type="checkbox" id="layananCheckbox" v-model="isLayananEnabled">
    </div>
    <div v-if="isLayananEnabled" class="form-group">
      <label for="layananOption">Rupiah atau Persen?</label>
      <select class="form-control" id="layananOption" v-model="layananOption">
        <option value="r">Rupiah</option>
        <option value="p">Persen</option>
      </select>
    </div>
    <div v-if="isLayananEnabled && layananOption === 'r'" class="form-group">
      <label for="biayaLayananInput">Input Biaya Layanan Dalam Rupiah:</label>
      <input type="text" class="form-control" id="biayaLayananInput" v-model="tax">
    </div>
    <div v-if="isLayananEnabled && layananOption === 'p'" class="form-group">
      <label for="biayaLayananInput">Input Biaya Layanan Dalam Persen:</label>
      <input type="text" class="form-control" id="biayaLayananInput" v-model="tax">
    </div>
    <button class="btn btn-primary" @click="convertQRIS">Convert</button>
    <div v-if="error" class="alert alert-danger mt-4" role="alert">{{ error }}</div>
    <div v-if="result" class="mt-4">
      <p><strong>Result:</strong></p>
      <img :src="generateQRCode(result)" alt="QRIS Image">
    </div>
  </div>
</template>

<script>
import QRCode from 'qrcode';
import { ubahKeDinamis } from './qris';

export default {
  data() {
    return {
      qris: '',
      qty: '',
      isLayananEnabled: false,
      layananOption: 'r',
      tax: '',
      result: '',
      error: ''
    };
  },
  methods: {
    convertQRIS() {
      const biaya = this.isLayananEnabled
        ? { jenis: this.layananOption === 'r' ? 'rupiah' : 'persen', nilai: this.tax }
        : null;

      this.result = '';
      this.error = '';
      try {
        this.result = ubahKeDinamis(this.qris, this.qty, biaya);
      } catch (err) {
        this.error = err.message;
      }
    },

    generateQRCode(data) {
      const canvas = document.createElement('canvas');
      QRCode.toCanvas(canvas, data, { errorCorrectionLevel: 'H' });
      return canvas.toDataURL();
    }
  }
};
</script>

<style scoped>
.container {
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
}
</style>
