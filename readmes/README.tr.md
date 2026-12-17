# disableautofill.js

![Otomatik doldurma ve otomatik tamamlama özelliklerini devre dışı bırakın](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | [Português](README.pt.md) | [Italiano](README.it.md) | [Русский](README.ru.md) | Türkçe | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Demoyu deneyin](https://terrylinooo.github.io/disableautofill.js/tr/#demo)** | **[Belgeler](https://terrylinooo.github.io/disableautofill.js/tr/reference/)**

Google Chrome'un otomatik doldurma ve otomatik tamamlama özelliklerini devre dışı bırakmanın en kolay yolu.

5. sürüm, geriye dönük uyumluluğu bozan değişiklikler içerir. Bkz. [4.x sürümünden geçiş](#migrating-from-4x).

## Nasıl Çalışır?

Bu kütüphane şu adımları uygular:

* Yapılandırmada belirtilen her `<input type="password">` öğesini yeni bir `<input type="text">` ile değiştirir. Mevcut input'un `type` değerini değiştirmek işe yaramaz, çünkü Chrome onun bir zamanlar parola input'u olduğunu hatırlar.
* Yeni input'taki karakterleri `-webkit-text-security: disc` CSS özelliğiyle gizler. Input gerçek parolayı içerir; bu nedenle yazma, yapıştırma, geri alma ve giriş yöntemleri tarayıcı tarafından yönetilir.
* Forma ve yeni input'lara `autocomplete="off"` özniteliğini ekler.
* Google Chrome'un doldurduğunuz bilgileri hatırlamasını önlemek için yeni input'ların `name` özniteliğine rastgele değerler atar. Gönderilen verilerde gerçek adlar geri yüklenir.

Bu işlemler yalnızca Chrome, Edge ve Android için Chrome gibi Chromium tabanlı tarayıcılarda yapılır. Firefox, Safari ve iOS'taki tüm tarayıcılar dahil diğer tarayıcılarda yerel parola input'ları olduğu gibi kalır; parola yöneticilerinin davranışı da değişmez. Maskelenmiş bir metin input'u her yerde güvenli değildir: Firefox, seçilen parolayı bağlam menüsünde gösterir. Callback, `init()` ve `destroy()` tüm tarayıcılarda çalışır.

Kaynak kod şu bölümlerden oluşur:

- `Main`: Giriş noktasıdır; diğer bileşenlerin başlatılmasından ve kaldırılmasından sorumludur.
- `PasswordField`: Bir parola input'unu değiştirir ve sonra eski haline getirir.
- `listen`: Form gönderilirken adları geri yükler ve callback'i çalıştırır.
- `EventAdapter`: DOM olaylarının eklenmesini ve kaldırılmasını yönetir.

## Kurulum

#### NPM
```bash
npm install disableautofill
```

veya en son sürümü indirin.

## Kullanım

```javascript
new Disableautofill(form, options);
```

- `form` CSS seçicisi veya DOM öğesi.
- `options` Seçenekler.

### Seçenekler

seçenek | varsayılan | tür | not 
---- | --- | --- | ---
fields | [] | array | Formdaki parola input'larının CSS seçicileri. Örneğin: `['.newpass', '#newpass2']`. Formdaki eşleşen tüm `type="password"` input'ları değiştirilir, diğer her şey yok sayılır.
callback | null | function | Form alanlarını doğrulamak veya istediğiniz başka bir işlemi yapmak için kullanılır. Formu, gerçek adlar ve değerlerle birlikte alır. Gönderimi durdurmak için `false` döndürün.
asterisk | | string | **Kullanımdan kaldırıldı (deprecated).** 5.0'dan beri konsoldaki bir uyarı dışında hiçbir etkisi yoktur. Maskeyi tarayıcı çizer.

### Form Gönderimi

- Formu tarayıcı gönderir; bu nedenle kısıtlama doğrulaması (constraint validation), tıklanan düğmenin `name` ve `value` değerleri ve kendi `submit` dinleyicilerinizdeki `event.preventDefault()` her zamanki gibi çalışır.
- Callback, kendi `submit` dinleyicilerinizden önce çalışır. `false` döndürse bile dinleyicileriniz yine çalışır; bu yüzden formu JavaScript ile gönderiyorsanız `event.defaultPrevented` değerini kontrol edin.
- `new FormData(form)` her zaman gerçek adları içerir. `form.password` gibi input'ların kendileri ise gerçek adlarını, formun kendisine eklenen `submit` dinleyicilerinde veya formun üst öğelerine eklenen kabarcıklanma (bubbling) aşaması dinleyicilerinde taşır. `document` veya `window` üzerindeki yakalama (capturing) aşaması dinleyicileri, adlar geri yüklenmeden önce çalışır.
- `form.submit()` gerçek verileri gönderir, ancak callback'i çalıştırmaz. Bunun yerine `form.requestSubmit()` kullanın.

### Genel Metotlar

#### `destroy()`

Kütüphanenin olay dinleyicilerini kaldırır ve özgün parola input'larını güncel değerleriyle geri koyar. Bu andan itibaren Chrome onları yeniden parola alanı olarak değerlendirir.

#### `init()`

Bu metot, betiği başlattığınızda varsayılan olarak çağrılır. `destroy()` metodunu çağırdıktan sonra betiği yeniden başlatmak veya forma sonradan eklenen parola input'larını değiştirmek için bu metodu çağırabilirsiniz.

<a id="limitations"></a>

### Sınırlamalar

**Betiği mümkün olduğunca erken çalıştırın.** O ana kadar sayfada gerçek bir parola alanı bulunur. Chrome kullanıcı adını çoktan doldurmuş olabilir ve bu geri alınmaz.

**Parola input'u artık başka bir öğedir.** Yeni input; öznitelikleri (`type`, `name`, `value` ve `list` hariç), güncel değeri, odağı ve seçimi devralır. Kodunuz özgün input'un referansını daha önce aldıysa şunlar çalışmaya devam eder:

- `value` değerini okumak ve yazmak.
- `type`, `value` ve `list` dışında, `disabled`, `class` ve `style` gibi özniteliklerini değiştirmek.
- `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` ve `change` dinleyicileri. Bunlar olayın bir kopyasını alır.

Bunların dışında kalan hiçbir şey çalışmaz; örneğin `focus()`, `select()`, `setCustomValidity()` veya `paste` dinleyicileri. Başlatma işleminden sonra öğeyi yeniden seçin. `input[type=password]` gibi seçiciler yeni input ile eşleşmez. Yeni input üzerinde değiştirdiğiniz öznitelikler `destroy()` tarafından özgün input'a aktarılmaz.

**"Parolayı göster" düğmesi**, `type` değiştirilerek çalıştırılamaz, çünkü maske kalır. Kütüphane böyle bir düğme sunmaz.

**Kopyalama, kesme ve sürükleme** yoluyla parolanın input'tan dışarı alınması, yerel parola input'larında olduğu gibi engellenir. Chrome'un bağlam menüsü yalnızca maske karakterlerini gösterir. Linux'ta Chrome, seçilen metni birincil seçime (orta tuşla yapıştırma) koyar; bunu yerel parola input'larında da yapar.

**Tarayıcı parolayı sıradan metin olarak değerlendirir**, bu nedenle yerel parola input'larının bazı korumaları kaybolur:

- Parola, erişilebilirlik ağacında açığa çıkar. Ekran okuyucular parolayı sesli okuyabilir ve bu ağaca erişimi olan diğer yazılımlar onu okuyabilir.
- Sunucu, formun POST isteğine doğrudan bir sayfayla yanıt verirse Chrome, parola dahil gönderilen verileri kullanıcı profilinin oturum dosyalarında şifrelenmemiş olarak saklar. Bir yönlendirmeyle (`303 See Other` gibi) yanıt verin veya formu `fetch` ile gönderin. Bu durum 4.x için de geçerlidir.
- Parola içeren bir formda asla `method="get"` kullanmayın.
- Mobil klavyeler ve giriş yöntemleri, her metin input'unda olduğu gibi yazılanları öğrenebilir. Bu doğrulanmamıştır.

**`form.reset()` sonrasında**, input'un varsayılan bir değeri varsa parola bir sonraki göreve (task) kadar boştur. Hemen ardından `form.requestSubmit()` ile yapılan gönderim varsayılan değeri gönderir; ancak input `required` ise doğrulama gönderimi durdurur. Hemen ardından kullanılan `new FormData(form)` ve `form.submit()` boş bir parola içerir.

**Eklentiler**, örneğin üçüncü taraf parola yöneticileri, alanı yine de tanıyabilir.

<a id="migrating-from-4x"></a>

## 4.x Sürümünden Geçiş

- Chromium tabanlı olmayan tarayıcılarda yerel parola input'ları ve dolayısıyla parola yöneticileri korunur.
- Parola input'ları yeni öğelerle değiştirilir. Referansları başlatma işleminden sonra alın ve [sınırlamaları](#limitations) inceleyin.
- Input'lar yıldız işaretleri yerine gerçek parolayı içerir. `input.value` değerini okuyan kod parolayı alır.
- `asterisk` seçeneğinin hiçbir etkisi yoktur. Kaldırın.
- `fields` yalnızca forma ait input'lara uygulanır ve bir seçiciyle eşleşen ilk input yerine eşleşenlerin tümünü kapsar.
- Formu artık kütüphane `form.submit()` çağırarak değil, tarayıcının kendisi gönderir. `submit` dinleyicilerinizden biri `preventDefault()` çağırırsa form artık gönderilmez. Kodunuzun kendisinin tetiklediği bir `submit` olayı da formu göndermez; `form.requestSubmit()` kullanın.
- Callback eşzamanlı (senkron) olarak ve kendi `submit` dinleyicilerinizden önce çalışır. Hata fırlatırsa form gönderilmez.
- `destroy()` artık formu, başlatma öncesinden kalan bir kopyayla değiştirmez. Forma, diğer input'larına, bunların değerlerine ve olay dinleyicilerinize dokunulmaz.
- `data-orig-type` özniteliği ve dahili `getState()` metodu kaldırıldı.
- CommonJS derlemesi artık `dist/disableautofill.cjs.js` değil, `dist/disableautofill.cjs` dosyasıdır. Bu yalnızca dosyaya yoluyla başvuruyorsanız önemlidir.

## Örnekler

Şöyle bir formunuz olduğunu varsayalım:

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

### Tarayıcıda

#### UMD

UMD paketinin JavaScript dosyasını `<script>` etiketiyle HTML belgenize ekleyin.

```html
<script src="./dist/disableautofill.js"></script>
```

Ardından betiği bir sonraki `<script>` bölümünde başlatın.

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

#### ES modülü

Dilerseniz ES modülünü de kullanabilirsiniz.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Ardından betiği sonraki `<script>` bölümünde başlatın. Modül asenkron olduğundan, betiği başlatmadan önce DOM'un tamamen yüklenmesini beklemek gerekir. Beklemezseniz *Disableautofill is undefined* hatasıyla karşılaşabilirsiniz.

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

`checkForm` fonksiyonu UMD örneğindekiyle aynıdır.

### Paketleyici ile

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

### React ile Entegrasyon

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

Bu örnek, `StrictMode` dahil olmak üzere React 18 ve 19 ile çalışır. React yeni input'tan haberdar değildir, bu yüzden şu kuralları aklınızda bulundurun:

- **Parola input'unu `value` ve `onChange` ile kontrol etmeyin.** `onChange` çağrılmaz ve bir sonraki render, input'u eski state'e döndürür. Input'u kontrolsüz (uncontrolled) bırakın ve parolayı gönderim sırasında `new FormData(form)` üzerinden veya bir ref'ten (`ref.current.value`) okuyun. Parolaya yazım sırasında ihtiyacınız varsa formu dinleyin: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Parola input'undaki `onBlur` gibi diğer olay prop'ları da çağrılmaz.
- **Parola input'una kendine ait bir sarmalayıcı öğe verin**, yukarıdaki `.input-group` gibi. Aksi halde React, input'u kaldırırken veya hemen öncesine bir öğe (örneğin bir hata mesajı) eklerken hata fırlatır. Koşulu sarmalayıcıya koyun: `{visible && <div><input type="password" /></div>}`.
- `className`, `style` ve `disabled` gibi prop'lar her zamanki gibi uygulanır.

Bu, basit bir React örneğidir. Kodu ihtiyaçlarınıza göre değiştirebilirsiniz.

### Vue ile Entegrasyon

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

Bu örnek; `v-model`, `:class`, `:disabled` ve [sınırlamalar](#limitations) bölümünde listelenen olaylar dahil olmak üzere Vue 3 ile çalışır. `v-if` yönergesini parola input'unun kendisine koymayın, çünkü Vue yeni input'u kaldıramaz. Bunun yerine bir sarmalayıcı öğeye koyun.

Bu, basit bir Vue 3 örneğidir. Kodu ihtiyaçlarınıza göre değiştirebilirsiniz.

---

## Geliştirme

#### `npm run dev`

Hot reload destekli bir Vite sunucusu başlatır.

![](https://i.imgur.com/OeZhi6a.png)

Bu sayfa, geliştirme sunucusunun giriş noktasıdır. Sayfaya `http://localhost:9527/` adresinden ulaşabilirsiniz.

#### `npm run lint`

ESLint ile lint denetimi yapar.

#### `npm run test`

Testleri Vitest ile çalıştırır.

#### `npm run coverage`

Vitest ile kapsam analizi yapar. Bu komutu çalıştırdıktan sonra kapsam raporunu `coverage` dizininde bulabilirsiniz.
```
http://localhost:9527/coverage/
```

Şuna benzer bir kapsam raporu görürsünüz:

![](https://i.imgur.com/4vQxiB0.png)

### Docker Kullanımı

Docker kullanmayı tercih ediyorsanız bilmeniz gerekenler aşağıdadır.

#### Docker Compose

```bash
docker compose up -d --build
```

Hot reload destekli geliştirme sunucusuna `http://localhost:9527/` adresinden erişebilirsiniz.

| Komut | Açıklama |
|---|---|
| `docker compose logs -f` | Geliştirme sunucusunun günlüklerini canlı olarak izler. |
| `docker compose exec app npx vitest run` | Testleri bir kez çalıştırır. |
| `docker compose exec app npm run lint` | Lint denetimi yapar. |
| `docker compose exec app npm run coverage` | Kapsam analizi yapar. |
| `docker compose exec app npm run build` | Kütüphaneyi `dist` dizinine derler. |
| `docker compose down` | Konteyneri durdurur ve kaldırır. |

`package.json` dosyasındaki bağımlılıkları değiştirdikten sonra, bunları yeniden kurmak için önce `docker compose down -v`, ardından `docker compose up -d --build` komutunu çalıştırın.

#### npm betikleri

| Komut | Açıklama |
|---|---|
| `npm run docker:image-build` | Docker imajını oluşturur. |
| `npm run docker:image-remove` | Docker imajını kaldırır. |
| `npm run docker:run` | Docker imajını çalıştırır. |
| `npm run docker:stop` | Docker konteynerini durdurur. |
| `npm run docker:remove` | Docker konteynerini durdurur ve kaldırır. |
| `npm run docker:test` | Testleri Docker konteynerinde çalıştırır.  |
| `npm run docker:lint` | Docker konteynerinde lint denetimi yapar.  |
| `npm run docker:coverage` | Docker konteynerinde kapsam analizi yapar. |

## Katkıda Bulunma

- Lütfen master dalından yeni bir dal oluşturun ve pull request'lerinizi yine master dalına gönderin.
- Pull request göndermeden önce `npm run test` ve `npm run lint` komutlarını çalıştırın. Tüm testlerin geçtiğinden ve lint hatası bulunmadığından emin olun.

## Hakkında

disableautofill.js, [Terry Lin](https://terryl.in) tarafından geliştirilmektedir. Bu betiğin geliştirilmesine sponsor olan CoLocal'a teşekkürler. **MIT lisansı** ile yayımlanmıştır; ücretsiz ve açık biçimde kullanılabilir.

Geliştirici ayrıca tarayıcıda çalışan [ücretsiz çevrimiçi araçlar](https://pcdiy.com) koleksiyonu PCDIY'yi geliştiriyor. Video sıkıştırabilir, HEIC dosyalarını JPG'ye dönüştürebilir, görsellerin arka planını kaldırabilir, JSON biçimlendirebilir ve Python kodu çalıştırabilirsiniz. Dosyalar kendi cihazınızda işlenir; yükleme veya kayıt gerekmez.

Geliştiricinin [blogunu](https://terryl.in/tr/blog) da okuyabilirsiniz.
