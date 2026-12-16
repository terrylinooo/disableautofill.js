import Main from '../../src/core/main';
import loginForm from '../fixtures/login-form';
import submit from '../fixtures/submit';
import { describe, test, expect, beforeEach, vi } from 'vitest';

describe('Submitting the form', () => {
  let form;
  let field;

  const init = (callback) => {
    const main = new Main(form, { fields: ['#password'], callback });
    field = document.querySelector('#password');
    return main;
  };
  const sent = (password) => [
    ['username', 'terry_lin'],
    ['password', password],
  ];
  const edit = (text, start, end) => {
    field.setRangeText(text, start, end, 'end');
    field.dispatchEvent(new InputEvent('input', { bubbles: true }));
  };

  beforeEach(() => {
    document.body.innerHTML = loginForm();
    form = document.querySelector('#login-form');
  });

  test('sends a password that was edited in the middle', async () => {
    init();
    edit('XY', 4, 4);
    expect(await submit(form)).toEqual(sent('1234XY5678'));
  });

  test('sends nothing of a password that was cleared without the keyboard', async () => {
    init();
    edit('', 0, 8);
    expect(await submit(form)).toEqual(sent(''));
    edit('new', 0, 0);
    expect(await submit(form)).toEqual(sent('new'));
  });

  test('uses the real name only while submitting', async () => {
    init();
    expect(field.name).not.toBe('password');
    await submit(form);
    expect(field.name).not.toBe('password');
    expect(await submit(form)).toEqual(sent('12345678'));
  });

  test('passes the form with the real names and values to the callback', async () => {
    const callback = vi.fn((element) => element.elements.password.value);
    init(callback);
    await submit(form);
    expect(callback).toHaveBeenCalledWith(form);
    expect(callback).toHaveReturnedWith('12345678');
  });

  test('stops when the callback returns false, and can be submitted later', async () => {
    let isValid = false;
    init(() => isValid);
    expect(await submit(form)).toBeUndefined();
    expect(field.value).toBe('12345678');
    expect(field.name).not.toBe('password');

    isValid = true;
    expect(await submit(form)).toEqual(sent('12345678'));
  });

  test('stops when the callback throws', () => {
    const { event } = init(() => {
      throw new Error('broken');
    });
    const submitEvent = new Event('submit', { cancelable: true });
    expect(() => event.mock('submit', submitEvent)).toThrow('broken');
    expect(submitEvent.defaultPrevented).toBe(true);
  });

  test('does not submit on its own when the page handles the submission', async () => {
    const spy = vi.spyOn(HTMLFormElement.prototype, 'submit');
    let data;
    // Registered before the library is initialized.
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      data = Array.from(new FormData(form).entries());
    });
    init();

    expect(await submit(form)).toBeUndefined();
    expect(data).toEqual(sent('12345678'));
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  test('leaves the constraint validation to the browser', async () => {
    document.querySelector('#password').required = true;
    const callback = vi.fn(() => true);
    init(callback);
    field.value = '';
    expect(await submit(form)).toBeUndefined();
    expect(callback).not.toHaveBeenCalled();
  });

  test('copes with a control named "submit"', async () => {
    form.insertAdjacentHTML('beforeend', '<input type="hidden" name="submit" value="s">');
    init();
    expect(await submit(form)).toEqual([...sent('12345678'), ['submit', 's']]);
  });

  test('restores the names in data that is collected at another time', () => {
    init();
    // jsdom doesn't fire this event.
    const formData = new FormData(form);
    formData.append('last', '1');
    form.dispatchEvent(Object.assign(new Event('formdata'), { formData }));
    expect(Array.from(formData.entries())).toEqual([...sent('12345678'), ['last', '1']]);
  });

  test('resets to the default value, unless the reset is prevented', async () => {
    const reset = () => {
      form.reset();
      return new Promise((resolve) => {
        setTimeout(resolve);
      });
    };
    init();
    field.value = 'changed';
    await reset();
    expect(field.value).toBe('12345678');

    form.addEventListener('reset', (event) => event.preventDefault());
    field.value = '';
    await reset();
    expect(field.value).toBe('');
  });

  test('keeps a value that is assigned right after a reset', async () => {
    init();
    form.reset();
    field.value = 'assigned';
    expect(await submit(form)).toEqual(sent('assigned'));
    expect(field.value).toBe('assigned');
  });

  test('sends the default value right after a reset', async () => {
    init();
    field.value = 'changed';
    form.reset();
    expect(await submit(form)).toEqual(sent('12345678'));
  });

  test('applies attribute changes of the original input before submitting', async () => {
    const original = document.querySelector('#password');
    init();
    original.disabled = true;
    expect(await submit(form)).toEqual([['username', 'terry_lin']]);
  });

  test('survives destroy() while submitting', async () => {
    const main = init();
    form.addEventListener('submit', () => main.destroy());
    expect(await submit(form)).toEqual(sent('12345678'));
    expect(document.querySelector('#password').name).toBe('password');
  });
});
