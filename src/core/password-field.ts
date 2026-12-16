const maskProperty = '-webkit-text-security';

/** Attributes that keep the browser from storing, changing or sending what is typed. */
const privacyAttributes: Record<string, string> = {
  autocomplete: 'off',
  autocapitalize: 'none',
  autocorrect: 'off',
  spellcheck: 'false',
  writingsuggestions: 'false',
};

/**
 * Not copied. A copied `value` would put the password into one more attribute,
 * and password inputs ignore a `list` of suggestions.
 */
const managedAttributes = ['type', 'name', 'value', 'list', ...Object.keys(privacyAttributes)];

/** Events that are passed on to the listeners of the original input. */
const forwardedEvents = ['focus', 'blur', 'keydown', 'keypress', 'keyup', 'input', 'change'];

const isHandlerAttribute = ({ name }: Attr): boolean => name.startsWith('on');

/** Inputs with an edit that the page hasn't got a `change` event for yet. */
const uncommitted = new WeakSet<HTMLInputElement>();

/**
 * Puts one input in the place of another, along with the focus and the selection.
 */
const swap = (from: HTMLInputElement, to: HTMLInputElement): void => {
  const { selectionStart, selectionEnd, selectionDirection } = from;
  const isFocused = (from.getRootNode() as Document | ShadowRoot).activeElement === from;

  if (!isFocused) {
    from.replaceWith(to);
    return;
  }

  // For the user the focus stays where it is, so the page shouldn't get any events.
  let isUncommitted = uncommitted.has(from);
  const suppress = (event: Event) => {
    event.stopImmediatePropagation();
    isUncommitted = isUncommitted || event.type === 'change';
  };
  const suppressed = ['change', 'blur', 'focusout', 'focus', 'focusin'];
  suppressed.forEach((type) => window.addEventListener(type, suppress, true));
  from.replaceWith(to);
  to.focus({ preventScroll: true });
  suppressed.forEach((type) => window.removeEventListener(type, suppress, true));
  to.setSelectionRange(selectionStart, selectionEnd, selectionDirection ?? undefined);

  // The browser only fires `change` for edits in the new input, so make up for it.
  if (isUncommitted) {
    uncommitted.add(to);
    to.addEventListener('change', () => uncommitted.delete(to), { once: true });
    to.addEventListener(
      'blur',
      () => uncommitted.has(to) && to.dispatchEvent(new Event('change', { bubbles: true })),
      { once: true },
    );
  }
};

/**
 * Replaces a password input with a text input that is masked by CSS.
 *
 * It has to be a new element, because Chrome remembers that an element was once a
 * password input, even after its type has been changed.
 */
export default class PasswordField {
  readonly input: HTMLInputElement;
  private original: HTMLInputElement;
  private originalValue: PropertyDescriptor | undefined;
  private temporaryName = `x${crypto.getRandomValues(new Uint32Array(2)).join('')}`;
  private observer: MutationObserver;

  /**
   * Only Chromium needs the replacement. Firefox would even reveal the masked text, for
   * example in its context menu. The vendor is the same in all browsers based on Chromium,
   * but not in Chrome for iOS, and unlike `userAgentData` it is available without HTTPS.
   */
  static isSupported(): boolean {
    return navigator.vendor === 'Google Inc.' && CSS.supports(maskProperty, 'disc');
  }

  constructor(original: HTMLInputElement) {
    this.original = original;
    this.originalValue = Object.getOwnPropertyDescriptor(original, 'value');
    this.input = original.ownerDocument.createElement('input');

    this.input.type = 'text';
    // Too late to prevent this autofill, but it can be dropped.
    this.input.value = original.matches(':-webkit-autofill') ? '' : original.value;
    Object.entries(privacyAttributes).forEach(([name, value]) => {
      this.input.setAttribute(name, value);
    });
    // Moved instead of copied, or forwarded events would run these handlers twice.
    this.#moveHandlerAttributes(original, this.input);
    Array.from(original.attributes).forEach(({ name }) => this.#copyAttribute(name));
    this.randomizeName();
    this.#mask();

    swap(original, this.input);

    this.observer = new MutationObserver((records) => this.#sync(records));
    this.observer.observe(original, { attributes: true });
    this.observer.observe(this.input, { attributeFilter: ['style'] });
    this.#connectOriginal();
  }

  get originalName(): string {
    return this.original.name;
  }

  /**
   * Prevents the browser from recognizing the field by its name.
   * A field without a name stays that way, because it isn't submitted.
   */
  randomizeName(): void {
    this.input.name = this.original.name && this.temporaryName;
  }

  restoreName(): void {
    this.input.name = this.original.name;
  }

  /**
   * Applies attribute changes that the observer hasn't reported yet.
   */
  flush(): void {
    this.#sync(this.observer.takeRecords());
  }

  /**
   * Applies the default value after a form reset, which the new input doesn't know.
   */
  resetValue(): void {
    if (this.input.value === '') {
      this.input.value = this.original.defaultValue;
    }
  }

  /**
   * Puts the original input back, with the current value.
   */
  destroy(): void {
    const { input, original } = this;

    this.observer.disconnect();
    Reflect.deleteProperty(original, 'value');
    if (this.originalValue) {
      Object.defineProperty(original, 'value', this.originalValue);
    }
    original.value = input.value;
    this.#moveHandlerAttributes(input, original);
    swap(input, original);
  }

  /**
   * Page code may still hold the original input. Let it read and write the current
   * value, and run the listeners it has added.
   */
  #connectOriginal(): void {
    const { input, original } = this;

    Object.defineProperty(original, 'value', {
      configurable: true,
      enumerable: true,
      get: () => input.value,
      set: (value) => {
        input.value = value;
      },
    });

    forwardedEvents.forEach((type) => {
      input.addEventListener(type, (event) => {
        const copy = new (event.constructor as typeof Event)(type, event);
        if (!original.dispatchEvent(copy)) {
          event.preventDefault();
        }
      });
    });

    // As native password inputs do. The clipboard would only get the mask characters.
    ['copy', 'cut', 'dragstart'].forEach((type) => {
      input.addEventListener(type, (event) => event.preventDefault());
    });
  }

  #sync(records: MutationRecord[]): void {
    records.forEach(({ target, attributeName }) => {
      if (target === this.original) {
        this.#copyAttribute(attributeName as string);
      } else {
        this.#mask();
      }
    });
  }

  #copyAttribute(name: string): void {
    const { input, original } = this;

    if (managedAttributes.includes(name)) {
      return;
    }
    // The original input runs a handler that is added to it when the event is forwarded.
    if (forwardedEvents.some((type) => name === `on${type}`)) {
      input.removeAttribute(name);
      return;
    }
    // A content security policy may block the style attribute, but not this.
    if (name === 'style') {
      input.style.cssText = original.style.cssText;
      this.#mask();
      return;
    }

    const attribute = original.getAttributeNode(name);
    if (attribute) {
      input.setAttributeNode(attribute.cloneNode() as Attr);
    } else {
      input.removeAttribute(name);
    }
  }

  #moveHandlerAttributes(from: HTMLInputElement, to: HTMLInputElement): void {
    Array.from(from.attributes)
      .filter(isHandlerAttribute)
      .forEach((attribute) => to.setAttributeNode(from.removeAttributeNode(attribute)));
  }

  /**
   * An important inline style wins over the style sheets of the page.
   */
  #mask(): void {
    const { style } = this.input;

    if (
      style.getPropertyValue(maskProperty) !== 'disc' ||
      style.getPropertyPriority(maskProperty) !== 'important'
    ) {
      style.setProperty(maskProperty, 'disc', 'important');
    }
  }
}
