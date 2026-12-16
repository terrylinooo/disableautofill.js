/* eslint-disable no-console */
import config from './config';
import { listen } from './listen';
import EventAdapter from './event-adapter';
import PasswordField from './password-field';
import { Config } from '../types';

export default class Main {
  setting: Config;
  form: HTMLFormElement;
  event: EventAdapter | null = null;
  fields: PasswordField[] = [];
  #autocomplete: string | null = null;

  constructor(form: string | HTMLFormElement, options: Partial<Config> = {}) {
    this.form = typeof form === 'string' ? (document.querySelector(form) as HTMLFormElement) : form;
    this.setting = { ...config, ...options };

    if (options.asterisk !== undefined) {
      console.warn('Disableautofill: the "asterisk" option is deprecated and has no effect.');
    }
    this.init();
  }

  /**
   * Calling this again picks up the password fields that were added in the meantime.
   */
  init(): void {
    if (!this.form || this.form.tagName !== 'FORM') {
      console.error('Invalid Form DOM.');
      return;
    }

    if (!this.event) {
      this.event = new EventAdapter(this.form);
      listen(this, this.event);
      this.#autocomplete = this.form.getAttribute('autocomplete');
      this.form.setAttribute('autocomplete', 'off');
    }
    this.#replaceFields();
  }

  destroy(): void {
    if (!this.event) {
      return;
    }

    this.event.destroy();
    this.event = null;
    this.fields.forEach((field) => field.destroy());
    this.fields = [];

    if (this.#autocomplete === null) {
      this.form.removeAttribute('autocomplete');
    } else {
      this.form.setAttribute('autocomplete', this.#autocomplete);
    }
  }

  #replaceFields(): void {
    if (!PasswordField.isSupported() || this.setting.fields.length === 0) {
      return;
    }

    // Not only the descendants, an input can also belong to the form by its form attribute.
    const root = this.form.getRootNode() as ParentNode;
    root.querySelectorAll<HTMLInputElement>(this.setting.fields.join()).forEach((element) => {
      if (element.form === this.form && element.type === 'password') {
        this.fields.push(new PasswordField(element));
      }
    });
  }
}
