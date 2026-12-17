(() => {
  const $ = (selector) => document.querySelector(selector);

  /* The menu of the languages */
  const menu = $('.languages');
  document.addEventListener('click', ({ target }) => {
    menu.open = menu.open && menu.contains(target);
  });
  menu.addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') {
      menu.open = false;
      menu.firstElementChild.focus();
    }
  });

  /* The docs: mark the current section in the table of contents */
  const links = [...document.querySelectorAll('.toc a')];
  if (links.length > 0) {
    const heads = document.querySelectorAll('.manual h2');
    const mark = () => {
      const passed = [...heads].filter((head) => head.getBoundingClientRect().top < 140).length;
      links.forEach((link, index) => {
        link.classList.toggle('current', index === Math.max(passed - 1, 0));
      });
    };
    document.addEventListener('scroll', mark, { passive: true });
    mark();
    return;
  }

  /* The install command */
  const copy = $('.install button');
  const label = copy.textContent;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('.install code').textContent);
      copy.textContent = copy.dataset.copied;
    } catch {
      window.getSelection().selectAllChildren($('.install code'));
    }
    setTimeout(() => {
      copy.textContent = label;
    }, 1600);
  });

  /* The demo */
  const form = $('#login');
  const library = new window.Disableautofill(form, { fields: ['.pass'] });
  const radios = document.querySelectorAll('[name="library"]');
  const isOn = () => $('[name="library"]:checked').value === 'on';

  const showField = () => {
    const field = form.querySelector('.pass');
    const lines = [...field.attributes].map(({ name, value }) => `\n  ${name}="${value}"`);
    $('#field').textContent = `<input${lines.join('')}\n>`;
    $('#other').hidden = !isOn() || field.type === 'text';
  };

  radios.forEach((radio) => {
    radio.addEventListener('change', () => {
      library[isOn() ? 'init' : 'destroy']();
      showField();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const lines = [...new FormData(form)].map(([name, value]) => {
      const text = name === 'password' ? '•'.repeat(value.length) : value;
      return `${name}=${text}`;
    });
    $('#sent').textContent = lines.join('\n');
    $('#sent').hidden = false;
    $('#empty').hidden = true;
  });

  // The browser may have restored the switch after a reload.
  if (!isOn()) {
    library.destroy();
  }
  showField();
})();
