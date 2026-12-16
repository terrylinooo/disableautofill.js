import PasswordField from '../../src/core/password-field';
import { describe, test, expect, beforeEach, vi } from 'vitest';

describe('PasswordField class', () => {
  let original;
  let field;
  let input;

  const replace = (attributes = '') => {
    document.body.innerHTML = `
      <label for="pass">Password</label>
      <form><input type="password" id="pass" name="password" ${attributes}></form>
    `;
    original = document.querySelector('#pass');
    original.value = 'typed';
  };
  const create = () => {
    field = new PasswordField(original);
    input = document.querySelector('#pass');
  };
  // jsdom drops this property, so check that it is applied.
  const setProperty = vi.spyOn(CSSStyleDeclaration.prototype, 'setProperty');
  const expectMask = () => {
    expect(setProperty).toHaveBeenLastCalledWith('-webkit-text-security', 'disc', 'important');
    setProperty.mockClear();
  };

  beforeEach(() => {
    setProperty.mockClear();
    replace();
    create();
  });

  test('uses a new, masked text input', () => {
    expect(input).not.toBe(original);
    expect(original.isConnected).toBe(false);
    expect(input.type).toBe('text');
    expect(input.value).toBe('typed');
    expectMask();
  });

  test('keeps the attributes, but never writes the value into one', () => {
    replace(`
      class="a b" value="default" placeholder="p" required minlength="2" maxlength="9" pattern=".+"
      aria-label="l" data-x="1" tabindex="3" disabled readonly style="color: red" spellcheck="true" list="suggestions"
    `);
    create();

    ['class', 'placeholder', 'required', 'minlength', 'maxlength', 'pattern'].forEach((name) => {
      expect(input.getAttribute(name)).toBe(original.getAttribute(name));
    });
    ['aria-label', 'data-x', 'tabindex', 'disabled', 'readonly'].forEach((name) => {
      expect(input.getAttribute(name)).toBe(original.getAttribute(name));
    });
    expect(input.style.color).toBe('red');
    expect(input.labels).toHaveLength(1);
    expect(input.hasAttribute('value')).toBe(false);
    expect(input.outerHTML).not.toContain('typed');
    expect(input.getAttribute('autocomplete')).toBe('off');
    expect(input.getAttribute('spellcheck')).toBe('false');
    expect(input.getAttribute('autocapitalize')).toBe('none');
    expect(input.getAttribute('autocorrect')).toBe('off');
    expect(input.getAttribute('writingsuggestions')).toBe('false');
    expect(input.hasAttribute('list')).toBe(false);
  });

  test('moves the focus and the selection along, both ways', () => {
    replace();
    original.focus();
    original.setSelectionRange(1, 3);
    create();
    expect(document.activeElement).toBe(input);
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3]);

    input.setSelectionRange(2, 4);
    field.destroy();
    expect(document.activeElement).toBe(original);
    expect([original.selectionStart, original.selectionEnd]).toEqual([2, 4]);
  });

  test('hides the swap from the page, but makes up for a change event', () => {
    replace();
    original.focus();
    const events = [];
    ['focus', 'focusin', 'blur', 'focusout', 'change'].forEach((type) => {
      document.addEventListener(type, () => events.push(type), true);
    });
    // Browsers fire it when an edited input is removed, unlike jsdom.
    const { replaceWith } = original;
    original.replaceWith = (element) => {
      original.dispatchEvent(new Event('change', { bubbles: true }));
      replaceWith.call(original, element);
    };
    create();
    field.destroy();
    expect(events).toEqual([]);

    original.blur();
    expect(events.filter((type) => type === 'change')).toHaveLength(1);
    expect(events).toContain('blur');
  });

  test('does not take the focus', () => {
    expect(document.activeElement).toBe(document.body);
  });

  test('gives no name to a field without one', () => {
    replace();
    original.removeAttribute('name');
    create();
    expect(input.name).toBe('');
  });

  test('puts the mask back when the page replaces the inline style', async () => {
    expectMask();
    input.setAttribute('style', 'color: red');
    await Promise.resolve();
    expectMask();
    expect(input.style.color).toBe('red');
  });

  test.each([
    ['puts back a mask that has lost its priority', '', 1],
    ['leaves an intact mask alone', 'important', 0],
  ])('%s', async (_, priority, calls) => {
    const value = vi.spyOn(input.style, 'getPropertyValue').mockReturnValue('disc');
    const prio = vi.spyOn(input.style, 'getPropertyPriority').mockReturnValue(priority);
    setProperty.mockClear();
    input.setAttribute('style', 'color: red');
    await Promise.resolve();
    const masks = setProperty.mock.calls.filter(([name]) => name === '-webkit-text-security');
    expect(masks).toHaveLength(calls);
    value.mockRestore();
    prio.mockRestore();
  });

  test('follows the attributes of the original input', async () => {
    expectMask();
    original.disabled = true;
    original.className = 'error';
    original.style.color = 'red';
    original.setAttribute('value', 'secret');
    await Promise.resolve();

    expect(input.disabled).toBe(true);
    expect(input.className).toBe('error');
    expect(input.style.color).toBe('red');
    expect(input.hasAttribute('value')).toBe(false);
    expectMask();

    original.disabled = false;
    await Promise.resolve();
    expect(input.disabled).toBe(false);

    field.destroy();
    original.className = 'later';
    await Promise.resolve();
    expect(input.className).toBe('error');
  });

  test('connects the value of the original input', () => {
    input.value = 'new';
    expect(original.value).toBe('new');
    original.value = 'newer';
    expect(input.value).toBe('newer');

    field.destroy();
    expect(original.value).toBe('newer');
    expect(Object.prototype.hasOwnProperty.call(original, 'value')).toBe(false);
  });

  test('puts back a value property that a framework has defined', () => {
    replace();
    const set = vi.fn();
    const descriptor = { configurable: true, enumerable: true, get: () => 'own', set };
    Object.defineProperty(original, 'value', descriptor);
    create();
    expect(input.value).toBe('own');

    input.value = 'new';
    field.destroy();
    expect(Object.getOwnPropertyDescriptor(original, 'value')).toEqual(descriptor);
    expect(set).toHaveBeenCalledWith('new');
  });

  test('runs the listeners of the original input', () => {
    const listener = vi.fn((event) => [event.key, event.target.value]);
    original.addEventListener('keydown', listener);
    original.addEventListener('keydown', (event) => event.preventDefault());

    const event = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    input.dispatchEvent(event);

    expect(listener).toHaveReturnedWith(['a', 'typed']);
    expect(event.defaultPrevented).toBe(true);
  });

  test('moves inline event handlers instead of running them twice', () => {
    replace('onkeyup="this.dataset.count = Number(this.dataset.count || 0) + 1"');
    create();
    input.dispatchEvent(new KeyboardEvent('keyup'));
    expect(input.dataset.count).toBe('1');

    field.destroy();
    expect(original.hasAttribute('onkeyup')).toBe(true);
  });

  test('runs an inline event handler once that is added or changed later', async () => {
    const count = (name) => `document.body.dataset.${name} += 1`;
    Object.assign(document.body.dataset, { first: '', second: '' });
    replace(`onkeyup="${count('first')}"`);
    create();
    original.setAttribute('onkeyup', count('second'));
    await Promise.resolve();
    input.dispatchEvent(new KeyboardEvent('keyup'));

    expect(document.body.dataset.first).toBe('');
    expect(document.body.dataset.second).toBe('1');
  });

  test.each(['focus', 'blur', 'keydown', 'keypress', 'keyup', 'input', 'change'])(
    'forwards %s',
    (type) => {
      const listener = vi.fn();
      original.addEventListener(type, listener);
      input.dispatchEvent(new Event(type));
      expect(listener).toHaveBeenCalledTimes(1);
    },
  );

  test.each(['copy', 'cut', 'dragstart'])('prevents %s', (type) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  test('leaves pasting alone', () => {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  test('drops a value that the browser has filled in', () => {
    replace();
    const matches = vi.fn((selector) => selector === ':-webkit-autofill');
    original.matches = matches;
    create();
    expect(input.value).toBe('');
  });
});
