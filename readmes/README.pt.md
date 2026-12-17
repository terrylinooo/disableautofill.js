# disableautofill.js

![Desativar o preenchimento automático e o autocompletar](https://i.imgur.com/MvWi2Sr.png)

[![codecov](https://codecov.io/gh/terrylinooo/disableautofill.js/branch/master/graph/badge.svg)](https://codecov.io/gh/terrylinooo/disableautofill.js) [![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=terrylinooo_disableautofill.js&metric=alert_status)](https://sonarcloud.io/summary/overall?id=terrylinooo_disableautofill.js)

[English](../README.md) | [繁體中文](README.zh-tw.md) | [简体中文](README.zh-cn.md) | [日本語](README.ja.md) | [한국어](README.ko.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Español](README.es.md) | Português | [Italiano](README.it.md) | [Русский](README.ru.md) | [Türkçe](README.tr.md) | [العربية](README.ar.md) | [Tiếng Việt](README.vi.md) | [Bahasa Indonesia](README.id.md)

**[Testar a demo](https://terrylinooo.github.io/disableautofill.js/pt/#demo)** | **[Documentação](https://terrylinooo.github.io/disableautofill.js/pt/reference/)**

A solução mais fácil para desativar o preenchimento automático e o autocompletar do Google Chrome.

A versão 5 traz mudanças incompatíveis com as anteriores. Consulte [Migração da versão 4.x](#migrating-from-4x).

## Conceitos

Esta biblioteca executa as seguintes etapas:

* Substitui cada `<input type="password">` configurado por um novo `<input type="text">`. Alterar o `type` do campo existente não funciona, porque o Chrome lembra que ele já foi um campo de senha.
* Oculta os caracteres do novo campo com a propriedade CSS `-webkit-text-security: disc`. O campo contém a senha real, portanto a digitação, a colagem, o desfazer e os métodos de entrada ficam a cargo do navegador.
* Adiciona o atributo `autocomplete="off"` ao formulário e aos novos campos.
* Torna aleatório o atributo `name` dos novos campos para impedir que o Google Chrome memorize o que você preenche. Os nomes reais são restaurados nos dados enviados.

Isso só acontece em navegadores baseados no Chromium, como Chrome, Edge e Chrome para Android. Nos demais navegadores, incluindo Firefox, Safari e todos os navegadores no iOS, os campos de senha nativos permanecem como estão, assim como o comportamento dos gerenciadores de senhas. Um campo de texto mascarado não é seguro em todos os lugares: o Firefox mostra a senha selecionada no menu de contexto. O callback, `init()` e `destroy()` funcionam em todos os navegadores.

O código-fonte é composto por estas partes:

- `Main`: é o ponto de entrada, responsável por inicializar e destruir os outros componentes.
- `PasswordField`: substitui um campo de senha e o coloca de volta.
- `listen`: restaura os nomes quando o formulário é enviado e executa o callback.
- `EventAdapter`: gerencia a adição e a remoção de eventos do DOM.

## Instalação

#### NPM
```bash
npm install disableautofill
```

ou baixe a versão mais recente.

## Uso

```javascript
new Disableautofill(form, options);
```

- `form` Seletor CSS ou elemento do DOM.
- `options` As opções.

### Opções

opção | padrão | tipo | observação
---- | --- | --- | ---
fields | [] | array | Os seletores CSS dos campos de senha do formulário. Por exemplo: `['.newpass', '#newpass2']`. Todos os campos `type="password"` correspondentes do formulário são substituídos; qualquer outro elemento é ignorado.
callback | null | function | Para validar os campos do formulário ou fazer o que mais você precisar. Recebe o formulário, com os nomes e valores reais. Retorne `false` para interromper o envio.
asterisk | | string | **Obsoleta.** Não tem efeito desde a versão 5.0, exceto por um aviso no console. A máscara é desenhada pelo navegador.

### Envio

- O formulário é enviado pelo navegador, portanto a validação de restrições, o `name` e o `value` do botão clicado e o `event.preventDefault()` nos seus próprios listeners de `submit` funcionam normalmente.
- O callback é executado antes dos seus próprios listeners de `submit`. Eles ainda são executados se o callback retornar `false`, então verifique `event.defaultPrevented` se você envia o formulário com JavaScript.
- `new FormData(form)` sempre contém os nomes reais. Já os próprios campos, como `form.password`, têm seus nomes reais nos listeners de `submit` do próprio formulário ou nos listeners de seus ancestrais na fase de bubbling. Listeners na fase de captura em `document` ou `window` são executados antes de os nomes serem restaurados.
- `form.submit()` envia os dados reais, mas não executa o callback. Use `form.requestSubmit()` em vez dele.

### Métodos públicos

#### `destroy()`

Remove os event listeners da biblioteca e coloca de volta os campos de senha originais, com seus valores atuais. A partir daí, o Chrome volta a tratá-los como campos de senha.

#### `init()`

Este método é chamado por padrão quando você inicializa o script. Você pode chamá-lo para reinicializar o script depois de chamar o método `destroy()`, ou para substituir campos de senha adicionados ao formulário posteriormente.

<a id="limitations"></a>

### Limitações

**Execute o script o quanto antes.** Até lá, a página contém um campo de senha real. O Chrome pode já ter preenchido o nome de usuário, e isso não é desfeito.

**O campo de senha passa a ser outro elemento.** O novo campo assume os atributos (exceto `type`, `name`, `value` e `list`), o valor atual, o foco e a seleção. Se o seu código já tinha obtido uma referência ao campo original, o seguinte continua funcionando:

- Ler e gravar o seu `value`.
- Alterar seus atributos, como `disabled`, `class` e `style`, exceto `type`, `value` e `list`.
- Seus listeners de `focus`, `blur`, `keydown`, `keypress`, `keyup`, `input` e `change`. Eles recebem uma cópia do evento.

Todo o resto não funciona, como `focus()`, `select()`, `setCustomValidity()` ou listeners de `paste`. Busque o elemento novamente após a inicialização. Seletores como `input[type=password]` não correspondem ao novo campo. Os atributos que você altera no novo campo não são transferidos de volta por `destroy()`.

**Um botão "mostrar senha"** não funciona alterando o `type`, porque a máscara permanece. A biblioteca não oferece esse botão.

**Copiar, recortar e arrastar** a senha para fora do campo são ações bloqueadas, como nos campos de senha nativos. O menu de contexto do Chrome mostra apenas os caracteres da máscara. No Linux, o Chrome coloca o texto selecionado na seleção primária (colar com o botão do meio), o que também faz com campos de senha nativos.

**O navegador trata a senha como texto comum**, portanto algumas proteções dos campos de senha nativos são perdidas:

- A senha fica exposta na árvore de acessibilidade. Leitores de tela podem lê-la em voz alta, e outros softwares com acesso a essa árvore podem lê-la.
- Se o servidor responder à requisição POST do formulário diretamente com uma página, o Chrome armazena os dados enviados, incluindo a senha, sem criptografia nos arquivos de sessão do perfil do usuário. Responda com um redirecionamento (como `303 See Other`) ou envie o formulário com `fetch`. Isso também se aplica à versão 4.x.
- Nunca use `method="get"` em um formulário com senha.
- Teclados de dispositivos móveis e métodos de entrada podem aprender o que é digitado, como em qualquer campo de texto. Isso não foi verificado.

**Após `form.reset()`**, a senha fica vazia até a próxima tarefa do event loop, se o campo tiver um valor padrão. Um envio com `form.requestSubmit()` logo em seguida envia o valor padrão, a menos que o campo seja `required`: nesse caso, a validação o impede. `new FormData(form)` e `form.submit()` logo em seguida contêm uma senha vazia.

**Extensões**, como gerenciadores de senhas de terceiros, ainda podem reconhecer o campo.

<a id="migrating-from-4x"></a>

## Migração da versão 4.x

- Em navegadores que não são baseados no Chromium, os campos de senha nativos são mantidos, assim como seus gerenciadores de senhas.
- Os campos de senha são substituídos por novos elementos. Obtenha as referências após a inicialização e confira as [limitações](#limitations).
- Os campos contêm a senha real em vez de asteriscos. O código que lê `input.value` obtém a senha.
- A opção `asterisk` não tem efeito. Remova-a.
- `fields` só se aplica a campos que pertencem ao formulário, e a todos os que correspondem a um seletor, em vez de apenas ao primeiro.
- O próprio navegador envia o formulário, em vez de a biblioteca chamar `form.submit()`. Se um dos seus listeners de `submit` chamar `preventDefault()`, o formulário não será mais enviado. Um evento `submit` disparado pelo seu próprio código também não envia o formulário; use `form.requestSubmit()`.
- O callback é executado de forma síncrona e antes dos seus próprios listeners de `submit`. Se ele lançar um erro, o formulário não será enviado.
- `destroy()` não substitui mais o formulário por uma cópia anterior à inicialização. O formulário, seus outros campos, os valores deles e os seus event listeners permanecem intactos.
- O atributo `data-orig-type` e o método interno `getState()` foram removidos.
- O build CommonJS agora é `dist/disableautofill.cjs` em vez de `dist/disableautofill.cjs.js`. Isso só importa se você referencia o arquivo pelo caminho.

## Exemplos

Suponha que você tenha um formulário como este:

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

### No navegador

#### UMD

Inclua o arquivo JavaScript do pacote UMD no seu documento HTML usando uma tag `<script>`.

```html
<script src="./dist/disableautofill.js"></script>
```

Em seguida, inicialize o script na próxima seção `<script>`.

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

#### Módulo ES

Se preferir, você pode usar o módulo ES.


```html
<script type="module" src="./dist/disableautofill.es.js"></script>
```

Depois, inicialize o script na seção `<script>` seguinte. Como o módulo é assíncrono, é necessário esperar o DOM carregar por completo antes de inicializar o script. Caso contrário, você pode se deparar com o erro *Disableautofill is undefined*.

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

A função `checkForm` é a mesma do exemplo com UMD.

### Com um bundler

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

### Integração com React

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

Isso funciona com React 18 e 19, incluindo o `StrictMode`. O React não sabe da existência do novo campo, portanto tenha estas regras em mente:

- **Não controle o campo de senha com `value` e `onChange`.** O `onChange` não é chamado, e a próxima renderização redefine o campo para o estado antigo. Deixe-o não controlado e leia a senha de `new FormData(form)` no envio ou de uma ref (`ref.current.value`). Se você precisar da senha durante a digitação, escute o evento no formulário: `<form onInput={(e) => e.target.matches('.test-pass') && setPassword(e.target.value)}>`. Outras props de evento no campo de senha, como `onBlur`, também não são chamadas.
- **Dê ao campo de senha um elemento wrapper só dele**, como `.input-group` acima. Caso contrário, o React lança um erro ao remover o campo ou ao inserir um elemento (como uma mensagem de erro) logo antes dele. Coloque a condição no wrapper: `{visible && <div><input type="password" /></div>}`.
- Props como `className`, `style` e `disabled` são aplicadas normalmente.

Este é um exemplo simples com React. Você pode modificar o código conforme suas necessidades.

### Integração com Vue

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

Isso funciona com Vue 3, incluindo `v-model`, `:class`, `:disabled` e os eventos listados nas [limitações](#limitations). Não coloque `v-if` no próprio campo de senha, porque o Vue não consegue remover o novo campo. Coloque-o em um elemento wrapper.

Este é um exemplo simples com Vue 3. Você pode modificar o código conforme suas necessidades.

---

## Desenvolvimento

#### `npm run dev`

Inicia um servidor Vite com hot reload.

![](https://i.imgur.com/OeZhi6a.png)

Esta página é o ponto de entrada do servidor de desenvolvimento. Você pode acessá-la em `http://localhost:9527/`.

#### `npm run lint`

Executa o lint com o ESLint.

#### `npm run test`

Executa os testes com o Vitest.

#### `npm run coverage`

Executa a análise de cobertura com o Vitest. Depois de executar este comando, você encontra o relatório de cobertura no diretório `coverage`.
```
http://localhost:9527/coverage/
```

O relatório de cobertura será parecido com este:

![](https://i.imgur.com/4vQxiB0.png)

### Usando Docker

Se você prefere usar Docker, aqui está o que precisa saber.

#### Docker Compose

```bash
docker compose up -d --build
```

O servidor de desenvolvimento com hot reload fica disponível em `http://localhost:9527/`.

| Comando | Descrição |
|---|---|
| `docker compose logs -f` | Acompanha os logs do servidor de desenvolvimento. |
| `docker compose exec app npx vitest run` | Executa os testes uma vez. |
| `docker compose exec app npm run lint` | Executa o lint. |
| `docker compose exec app npm run coverage` | Executa a análise de cobertura. |
| `docker compose exec app npm run build` | Gera o build da biblioteca em `dist`. |
| `docker compose down` | Para e remove o contêiner. |

Depois de alterar as dependências em `package.json`, execute `docker compose down -v` e, em seguida, `docker compose up -d --build` para reinstalá-las.

#### Scripts npm

| Comando | Descrição |
|---|---|
| `npm run docker:image-build` | Gera a imagem Docker. |
| `npm run docker:image-remove` | Remove a imagem Docker. |
| `npm run docker:run` | Executa a imagem Docker. |
| `npm run docker:stop` | Para o contêiner Docker. |
| `npm run docker:remove` | Para e remove o contêiner Docker. |
| `npm run docker:test` | Executa os testes no contêiner Docker. |
| `npm run docker:lint` | Executa o lint no contêiner Docker. |
| `npm run docker:coverage` | Executa a análise de cobertura no contêiner Docker. |

## Como contribuir

- Crie um branch a partir do branch master e envie seus pull requests de volta para o branch master.
- Execute os comandos `npm run test` e `npm run lint` antes de enviar seu pull request. Certifique-se de que todos os testes passem e de que não haja erros de lint.

## Sobre

disableautofill.js é desenvolvido por [Terry Lin](https://terryl.in). Agradecemos à CoLocal por patrocinar o desenvolvimento deste script. Ele é distribuído sob a **licença MIT**, que permite o uso livre e aberto.

O autor também desenvolve o PCDIY, uma coleção de [ferramentas online gratuitas](https://pcdiy.com) que funcionam no navegador. Você pode comprimir vídeos, converter HEIC em JPG, remover o fundo de imagens, formatar JSON e executar código Python. Os arquivos são processados no seu próprio dispositivo, sem upload e sem cadastro.

Você também pode ler o [blog](https://terryl.in/pt/blog) dele.
