/* eslint-disable no-new */
import Main from '../../src/core/main';
import loginForm from '../fixtures/login-form';
import submit from '../fixtures/submit';
import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';

describe('Main class', () => {
  let form;

  const field = (selector = '#password') => document.querySelector(selector);

  beforeEach(() => {
    document.body.innerHTML = loginForm();
    form = document.querySelector('#login-form');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test('accepts a selector or an element, with or without options', () => {
    expect(new Main('#login-form').form).toBe(form);
    expect(new Main(form, {}).form).toBe(form);
  });

  test('reports an invalid form, and can be destroyed nevertheless', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const main = new Main('.invalid-form', {});

    expect(error).toHaveBeenCalledWith('Invalid Form DOM.');
    expect(() => main.destroy()).not.toThrow();
  });

  test('ignores the asterisk option with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    new Main(form, { fields: ['#password'], asterisk: '*' });

    expect(warn).toHaveBeenCalledTimes(1);
    expect(field().value).toBe('12345678');
  });

  test.each([
    ['in Firefox', { vendor: '' }, true],
    ['in WebKit', { vendor: 'Apple Computer, Inc.' }, true],
    ['without support for the mask', { vendor: 'Google Inc.' }, false],
  ])('keeps the native password field %s', async (_, navigator, isSupported) => {
    vi.stubGlobal('navigator', navigator);
    vi.spyOn(CSS, 'supports').mockReturnValue(isSupported);
    let isValid = false;
    const callback = vi.fn(() => isValid);
    const original = field();
    const main = new Main(form, { fields: ['#password'], callback });

    expect(field()).toBe(original);
    expect([original.type, original.name]).toEqual(['password', 'password']);
    expect(await submit(form)).toBeUndefined();

    isValid = true;
    main.destroy();
    main.init();
    expect(await submit(form)).toContainEqual(['password', '12345678']);
    expect(callback).toHaveBeenCalledTimes(2);

    main.destroy();
    expect(field()).toBe(original);
    await submit(form);
    expect(callback).toHaveBeenCalledTimes(2);
  });

  test('only replaces the password fields of its own form', () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      `<form><input type="password" class="pass" id="other"></form>
       <input type="password" class="pass" id="associated" form="login-form">`,
    );
    new Main(form, { fields: ['#missing', '#username', '.pass', '.pass'] });

    expect(field('#other').type).toBe('password');
    expect(field('#associated').type).toBe('text');
    expect(field('#username').value).toBe('terry_lin');
    expect(field().type).toBe('password');
  });

  test('keeps several instances apart', async () => {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<form id="b"><input type="password" name="pin" value="1"><button></button></form>',
    );
    const main = new Main(form, { fields: ['input'] });
    new Main('#b', { fields: ['input'] });
    main.destroy();

    expect(field().type).toBe('password');
    expect(field('#b input').type).toBe('text');
    expect(await submit(field('#b'))).toEqual([['pin', '1']]);
  });

  test('init() picks up new fields without replacing a field twice', async () => {
    const callback = vi.fn(() => true);
    const main = new Main(form, { fields: ['input'], callback });
    const replacement = field();
    form.insertAdjacentHTML('beforeend', '<input type="password" name="confirm" value="x">');
    main.init();

    expect(field()).toBe(replacement);
    expect(field('input:last-child').type).toBe('text');
    expect(await submit(form)).toEqual([
      ['username', 'terry_lin'],
      ['password', '12345678'],
      ['confirm', 'x'],
    ]);
    expect(callback).toHaveBeenCalledTimes(1);
  });

  test('destroy() restores the original field with the current value', async () => {
    form.setAttribute('autocomplete', 'on');
    const callback = vi.fn(() => false);
    const original = field();
    const main = new Main(form, { fields: ['#password'], callback });
    expect(form.getAttribute('autocomplete')).toBe('off');

    field().value = 'changed';
    main.destroy();
    main.destroy();

    expect(field()).toBe(original);
    expect(original.type).toBe('password');
    expect(original.getAttribute('value')).toBe('12345678');
    expect(form.getAttribute('autocomplete')).toBe('on');
    expect(await submit(form)).toContainEqual(['password', 'changed']);
    expect(callback).not.toHaveBeenCalled();
  });

  test('works again after destroy() and init()', async () => {
    const main = new Main(form, { fields: ['#password'] });
    field().value = 'changed';
    main.destroy();
    expect(main.fields).toHaveLength(0);
    expect(form.hasAttribute('autocomplete')).toBe(false);
    main.init();

    expect(field().type).toBe('text');
    expect(await submit(form)).toContainEqual(['password', 'changed']);
  });
});
