# disableautofill.js

![Menonaktifkan fitur isi otomatis dan pelengkapan otomatis](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | Bahasa Indonesia

**[Coba demo](https://terrylinooo.github.io/disableautofill.js/id/#demo)** | **[Dokumentasi](https://terrylinooo.github.io/disableautofill.js/id/reference/)**

Solusi termudah untuk menonaktifkan fitur isi otomatis dan pelengkapan otomatis Google Chrome.

Versi 5 memuat perubahan yang tidak kompatibel dengan versi sebelumnya, lihat [Migrasi dari 4.x](#migrating-from-4x).

## Cara Kerja

Library ini melakukan langkah-langkah berikut:

* Mengganti setiap `<input type="password">` yang dikonfigurasi dengan `<input type="text">` baru. Mengubah `type` pada input yang sudah ada tidak berhasil, karena Chrome ingat bahwa input tersebut pernah menjadi input kata sandi.
* Menyembunyikan karakter pada input baru dengan properti CSS `-webkit-text-security: disc`. Input tersebut berisi kata sandi yang sebenarnya, sehingga pengetikan, penempelan, undo, dan metode input ditangani oleh browser.
* Menambahkan atribut `autocomplete="off"` pada form dan input baru.
* Mengacak atribut `name` pada input baru agar Google Chrome tidak mengingat apa yang Anda isi. Nama yang sebenarnya dipulihkan pada data yang dikirim.

Hal ini hanya terjadi di browser berbasis Chromium, seperti Chrome, Edge, dan Chrome untuk Android. Di browser lain, termasuk Firefox, Safari, dan semua browser di iOS, input kata sandi bawaan dibiarkan apa adanya, begitu pula perilaku pengelola kata sandinya. Input teks yang disamarkan tidak aman di semua tempat: Firefox menampilkan kata sandi yang dipilih di menu konteksnya. Callback, `init()`, dan `destroy()` berfungsi di semua browser.

Kode sumber terdiri dari bagian-bagian berikut:

- `Main`: Berperan sebagai titik masuk, bertanggung jawab untuk menginisialisasi dan menghapus komponen lainnya.
- `PasswordField`: Mengganti input kata sandi, lalu mengembalikannya.
- `listen`: Memulihkan nama saat form dikirim, dan menjalankan callback.
- `EventAdapter`: Mengelola penambahan dan penghapusan event DOM.

## Instalasi

#### NPM
```bash
npm install disableautofill
```

atau unduh rilis terbaru.

## Penggunaan

```javascript
new Disableautofill(form, options);
```

- `form` Selektor CSS atau elemen DOM.
- `options` Opsi.

### Opsi

opsi | default | tipe | catatan 
---- | --- | --- | ---
fields | [] | array | Selektor CSS untuk input kata sandi di dalam form. Contoh: `['.newpass', '#newpass2']`. Semua input `type="password"` yang cocok di dalam form akan diganti, selain itu diabaikan.
callback | null | function | Untuk memvalidasi field form atau melakukan hal lain yang Anda perlukan. Fungsi ini menerima form dengan nama dan nilai yang sebenarnya. Kembalikan `false` untuk menghentikan pengiriman.
asterisk | | string | **Usang (deprecated).** Tidak berpengaruh sejak 5.0, kecuali memunculkan peringatan di konsol. Penyamaran karakter ditampilkan oleh browser.

### Pengiriman Form

- Form dikirim oleh browser, sehingga validasi constraint, `name` dan `value` dari tombol yang diklik, serta `event.preventDefault()` di listener `submit` Anda sendiri berfungsi seperti biasa.
- Callback dijalankan sebelum listener `submit` Anda sendiri. Listener tersebut tetap berjalan meskipun callback mengembalikan `false`, jadi periksa `event.defaultPrevented` jika Anda mengirim form dengan JavaScript.
- `new FormData(form)` selalu berisi nama yang sebenarnya. Input itu sendiri, seperti `form.password`, memiliki nama yang sebenarnya di listener `submit` pada form itu sendiri, atau di listener fase bubbling pada elemen leluhurnya. Listener fase capturing pada `document` atau `window` berjalan sebelum nama dipulihkan.
- `form.submit()` mengirim data yang sebenarnya, tetapi tidak menjalankan callback. Gunakan `form.requestSubmit()` sebagai gantinya.

### Method Publik

#### `destroy()`

Menghapus event listener milik library dan mengembalikan input kata sandi asli beserta nilainya saat ini. Sejak saat itu, Chrome kembali memperlakukannya sebagai field kata sandi.

#### `init()`

Method ini dipanggil secara default saat Anda menginisialisasi skrip. Anda dapat memanggil method ini untuk menginisialisasi ulang skrip setelah memanggil method `destroy()`, atau untuk mengganti input kata sandi yang ditambahkan ke form belakangan.

<a id="limitations"></a>

### Keterbatasan

**Jalankan skrip seawal mungkin.** Sebelum itu, halaman berisi field kata sandi yang sebenarnya. Chrome mungkin sudah mengisi nama pengguna, dan hal itu tidak dibatalkan.

**Input kata sandi adalah elemen lain.** Input baru mengambil alih atribut (kecuali `type`, `name`, `value`, dan `list`), nilai saat ini, fokus, dan seleksi. Jika kode Anda sudah memegang referensi ke input asli sebelumnya, hal-hal berikut tetap berfungsi:

- Membaca dan menulis `value`-nya.
- Mengubah atributnya, seperti `disabled`, `class`, dan `style`, kecuali `type`, `value`, dan `list`.
- Listener `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input`, dan `change` miliknya. Listener tersebut menerima salinan event.

Selain itu tidak ada yang berfungsi, misalnya `focus()`, `select()`, `setCustomValidity()`, atau listener untuk `paste`. Cari kembali elemennya setelah inisialisasi. Selektor seperti `input[type=password]` tidak cocok dengan input baru. Atribut yang Anda ubah pada input baru tidak dibawa ke input asli oleh `destroy()`.

**Tombol "tampilkan kata sandi"** tidak dapat berfungsi dengan mengubah `type`, karena penyamarannya tetap ada. Library ini tidak menyediakannya.

**Menyalin, memotong, dan menyeret** kata sandi keluar dari input diblokir, seperti pada input kata sandi bawaan. Menu konteks Chrome hanya menampilkan karakter penyamaran. Di Linux, Chrome memasukkan teks yang dipilih ke primary selection (tempel dengan klik tengah), dan hal ini juga dilakukannya untuk input kata sandi bawaan.

**Browser memperlakukan kata sandi sebagai teks biasa**, sehingga beberapa perlindungan pada input kata sandi bawaan hilang:

- Kata sandi terekspos di pohon aksesibilitas (accessibility tree). Pembaca layar mungkin membacakannya dengan suara, dan perangkat lunak lain yang memiliki akses ke pohon tersebut dapat membacanya.
- Jika server menjawab permintaan POST dari form langsung dengan sebuah halaman, Chrome menyimpan data yang dikirim, termasuk kata sandi, tanpa enkripsi di file sesi pada profil pengguna. Jawablah dengan pengalihan (seperti `303 See Other`), atau kirim form dengan `fetch`. Hal ini juga berlaku untuk 4.x.
- Jangan pernah menggunakan `method="get"` untuk form yang berisi kata sandi.
- Keyboard seluler dan metode input mungkin mempelajari apa yang diketik, seperti pada input teks mana pun. Hal ini belum diverifikasi.

**Setelah `form.reset()`**, kata sandi kosong hingga task berikutnya, jika input memiliki nilai default. Pengiriman dengan `form.requestSubmit()` tepat setelahnya akan mengirim nilai default, kecuali jika input bersifat `required`: dalam hal itu, validasi menghentikannya. `new FormData(form)` dan `form.submit()` tepat setelahnya berisi kata sandi kosong.

**Ekstensi** seperti pengelola kata sandi pihak ketiga mungkin tetap mengenali field tersebut.

<a id="migrating-from-4x"></a>

## Migrasi dari 4.x

- Di browser yang tidak berbasis Chromium, input kata sandi bawaan dipertahankan, begitu pula pengelola kata sandinya.
- Input kata sandi diganti dengan elemen baru. Ambil referensi setelah inisialisasi, dan periksa [keterbatasan](#limitations).
- Input berisi kata sandi yang sebenarnya, bukan tanda bintang. Kode yang membaca `input.value` akan mendapatkan kata sandi.
- Opsi `asterisk` tidak berpengaruh. Hapus opsi tersebut.
- `fields` hanya berlaku untuk input yang termasuk dalam form, dan untuk semua input yang cocok dengan selektor, bukan hanya yang pertama.
- Browser mengirim form sendiri, bukan library yang memanggil `form.submit()`. Jika salah satu listener `submit` Anda memanggil `preventDefault()`, form tidak lagi dikirim. Event `submit` yang di-dispatch sendiri oleh kode Anda juga tidak mengirim form, gunakan `form.requestSubmit()`.
- Callback berjalan secara sinkron dan sebelum listener `submit` Anda sendiri. Jika callback melempar error, form tidak dikirim.
- `destroy()` tidak lagi mengganti form dengan salinan dari sebelum inisialisasi. Form, input lainnya, nilainya, dan event listener Anda dibiarkan apa adanya.
- Atribut `data-orig-type` dan method internal `getState()` sudah tidak ada.
- Build CommonJS sekarang adalah `dist/disableautofill.cjs`, bukan `dist/disableautofill.cjs.js`. Hal ini hanya berpengaruh jika Anda merujuk file tersebut dengan path-nya.

## Contoh

Misalkan Anda memiliki form seperti ini:

```html
<form id="testForm" method="post" action="/">
  <div class="input-group">
    <label>Username</label>
    <input type="text" name="username" />
  </div>
  <div class="input-group">
    <label>Password</label>
    <input type="password" name="password" class="test-pass" />
  </div>
  <div class="input-group">
    <label>Confirm password</label>
    <input type="password" name="confirm_password" class="test-pass2" />
  </div>
  <div class="button-section">
    <button type="submit">Submit</button>
  </div>
</form>
```

### Di Browser

#### UMD

Sertakan file JavaScript dari paket UMD di dokumen HTML Anda menggunakan tag `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

Kemudian, inisialisasi skrip di bagian `<script>` berikutnya.

```javascript
const checkForm = (form) => {
  if (
    form.password.value === '' ||
    form.confirm_password.value === ''
  ) {
    alert('Cannot leave Password field blank.');
    form.password.focus();
    return false;
  }
  if (form.username.value === '') {
    alert('Cannot leave User Id field blank.');
    form.username.focus();
    return false;
  }
  return true;
};

new Disableautofill('#testForm', {
  'fields': [
    '.test-pass',
    '.test-pass2'
  ],
  'callback': checkForm
});
```

#### ES module

Atau, Anda dapat menggunakan ES module.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Kemudian, inisialisasi skrip di bagian `<script>` selanjutnya. Karena module bersifat asinkron, Anda perlu menunggu DOM selesai dimuat sepenuhnya sebelum menginisialisasi skrip. Jika tidak, Anda mungkin menemui error *Disableautofill is undefined*.

```javascript
window.addEventListener('DOMContentLoaded', () => {
  new Disableautofill('#testForm', {
    'fields': [
      '.test-pass',
      '.test-pass2'
    ],
    'callback': checkForm
  });
});
```

Fungsi `checkForm` sama dengan yang ada pada contoh UMD.

### Dengan Bundler

```javascript
import Disableautofill from 'disableautofill';

new Disableautofill('#testForm', {
  'fields': [
    '.test-pass',
    '.test-pass2'
  ],
  'callback': checkForm
});
```

### Integrasi dengan React

```javascript
import React, { useEffect, useRef } from 'react';
import Disableautofill from 'disableautofill';

const LoginFormComponent = () => {
  const formRef = useRef(null);
  let mainInstance = null;

  useEffect(() => {
    if (formRef.current) {
      mainInstance = new Disableautofill(formRef.current, {
        fields: ['.test-pass', '.test-pass2'],
        callback: () => true
      });
    }

    return () => {
      if (mainInstance) {
        mainInstance.destroy();
      }
    };
  }, []);

  return (
    <form ref={formRef}>
      <div className="input-group">
        <label>Username</label>
        <input type="text" name="username" />
      </div>
      <div className="input-group">
        <label>Password</label>
        <input type="password" name="password" className="test-pass" />
      </div>
      <div className="input-group">
        <label>Confirm password</label>
        <input type="password" name="confirm_password" className="test-pass2" />
      </div>
      <div className="button-section">
        <button type="submit">Submit</button>
      </div>
    </form>
  );
};

export default LoginFormComponent;
```

Cara ini berfungsi dengan React 18 dan 19, termasuk `StrictMode`. React tidak mengetahui adanya input baru, jadi ingatlah aturan berikut:

- **Jangan mengontrol input kata sandi dengan `value` dan `onChange`.** `onChange` tidak dipanggil, dan render berikutnya mengembalikan input ke state lama. Biarkan input tidak terkontrol (uncontrolled), dan baca kata sandi dari `new FormData(form)` saat pengiriman atau dari ref (`ref.current.value`). Jika Anda memerlukan kata sandi saat pengetikan berlangsung, pasang listener pada form: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Prop event lain pada input kata sandi, seperti `onBlur`, juga tidak dipanggil.
- **Beri input kata sandi elemen pembungkus tersendiri**, seperti `.input-group` di atas. Jika tidak, React akan melempar error saat menghapus input, atau saat menyisipkan elemen (seperti pesan kesalahan) tepat sebelumnya. Letakkan kondisinya pada pembungkus: `{visible && <div><input type="password" /></div>}`.
- Prop seperti `className`, `style`, dan `disabled` diterapkan seperti biasa.

Ini adalah contoh sederhana untuk React. Anda dapat memodifikasi kodenya sesuai kebutuhan.

### Integrasi dengan Vue

```javascript
import { onMounted, onUnmounted, ref, createApp } from 'vue';
import Disableautofill from 'disableautofill';

const App = {
  setup() {
    const formRef = ref(null);
    let mainInstance = null;

    onMounted(() => {
      if (formRef.value) {
        mainInstance = new Disableautofill(formRef.value, {
          fields: ['.test-pass', '.test-pass2'],
          callback: () => true
        });
      }
    });

    onUnmounted(() => {
      if (mainInstance) {
        mainInstance.destroy();
      }
    });

    return { formRef };
  },
  template: `
    <form ref="formRef">
      <div class="input-group">
        <label for="username">Username</label>
        <input id="username" type="text" name="username" />
      </div>
      <div class="input-group">
        <label for="password">Password</label>
        <input id="password" type="password" name="password" class="test-pass" />
      </div>
      <div class="input-group">
        <label for="confirmPassword">Confirm Password</label>
        <input id="confirmPassword" type="password" name="confirm_password" class="test-pass2" />
      </div>
      <div class="button-section">
        <button type="submit">Submit</button>
      </div>
    </form>
  `
};
```

Cara ini berfungsi dengan Vue 3, termasuk `v-model`, `:class`, `:disabled`, dan event yang tercantum di bagian [keterbatasan](#limitations). Jangan letakkan `v-if` pada input kata sandi itu sendiri, karena Vue tidak dapat menghapus input baru. Letakkan pada elemen pembungkus sebagai gantinya.

Ini adalah contoh sederhana untuk Vue 3. Anda dapat memodifikasi kodenya sesuai kebutuhan.

---

## Pengembangan

#### `npm run dev`

Menjalankan server Vite dengan hot reload.

![](https://i.imgur.com/OeZhi6a.png)

Halaman ini adalah titik masuk server pengembangan. Anda dapat membukanya di `http://localhost:9527/`.

#### `npm run lint`

Menjalankan linting dengan ESLint.

#### `npm run test`

Menjalankan pengujian dengan Vitest.

#### `npm run coverage`

Menjalankan analisis cakupan (coverage) dengan Vitest. Setelah menjalankan perintah ini, Anda dapat menemukan laporan cakupan di direktori `coverage`.
```
http://localhost:9527/coverage/
```

Anda akan melihat laporan cakupan seperti ini:

![](https://i.imgur.com/4vQxiB0.png)

### Menggunakan Docker

Jika Anda lebih suka menggunakan Docker, berikut hal-hal yang perlu Anda ketahui.

#### Docker Compose

```bash
docker compose up -d --build
```

Server pengembangan dengan hot reload tersedia di `http://localhost:9527/`.

| Perintah | Deskripsi |
|---|---|
| `docker compose logs -f` | Mengikuti log server pengembangan. |
| `docker compose exec app npx vitest run` | Menjalankan pengujian satu kali. |
| `docker compose exec app npm run lint` | Menjalankan linting. |
| `docker compose exec app npm run coverage` | Menjalankan analisis cakupan. |
| `docker compose exec app npm run build` | Mem-build library ke `dist`. |
| `docker compose down` | Menghentikan dan menghapus container. |

Setelah mengubah dependensi di `package.json`, jalankan `docker compose down -v` lalu `docker compose up -d --build` untuk menginstalnya kembali.

#### Skrip npm

| Perintah | Deskripsi |
|---|---|
| `npm run docker:image-build` | Mem-build image Docker. |
| `npm run docker:image-remove` | Menghapus image Docker. |
| `npm run docker:run` | Menjalankan image Docker. |
| `npm run docker:stop` | Menghentikan container Docker. |
| `npm run docker:remove` | Menghentikan dan menghapus container Docker. |
| `npm run docker:test` | Menjalankan pengujian di container Docker.  |
| `npm run docker:lint` | Menjalankan linting di container Docker.  |
| `npm run docker:coverage` | Menjalankan analisis cakupan di container Docker. |

## Kontribusi

- Silakan buat branch dari branch master dan kirimkan pull request Anda kembali ke branch master.
- Jalankan perintah `npm run test` dan `npm run lint` sebelum mengirimkan pull request. Pastikan semua pengujian lulus dan tidak ada error linting.

## Tentang

disableautofill.js dikembangkan oleh [Terry Lin](https://terryl.in). Terima kasih kepada CoLocal yang telah mensponsori pengembangan skrip ini. Skrip ini dirilis di bawah **lisensi MIT**, sehingga dapat digunakan secara gratis dan terbuka.

Penulis juga mengembangkan PCDIY, kumpulan [alat online gratis](https://pcdiy.com) yang berjalan di browser. Anda dapat mengompres video, mengonversi HEIC ke JPG, menghapus latar belakang gambar, memformat JSON, dan menjalankan kode Python. File diproses di perangkat Anda sendiri, tanpa diunggah dan tanpa mendaftar.

Anda juga dapat membaca [blog](https://terryl.in/id/blog) penulis.
