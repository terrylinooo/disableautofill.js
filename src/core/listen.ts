import EventAdapter from './event-adapter';
import Main from './main';

/**
 * Sets up event listeners for the form, so that the password fields are submitted
 * with their real names.
 *
 * @param {Object} main The main instance managing the form.
 * @param {Object} event The event adapter of the form.
 */
export const listen = (main: Main, event: EventAdapter): void => {
  let resetEvent: Event | null = null;

  // The browser resets the form after the event.
  const finishReset = () => {
    if (resetEvent && !resetEvent.defaultPrevented) {
      main.fields.forEach((field) => field.resetValue());
    }
    resetEvent = null;
  };

  const resetForm = (e: Event) => {
    resetEvent = e;
    setTimeout(finishReset);
  };

  const submitForm = (e: Event) => {
    const { callback } = main.setting;
    let isAllowed = false;

    finishReset();
    main.fields.forEach((field) => {
      field.flush();
      field.restoreName();
    });
    // The browser and the other submit listeners read the form before this runs.
    setTimeout(() => main.fields.forEach((field) => field.randomizeName()));

    // An error in the callback stops the submission as well.
    try {
      isAllowed = callback?.(main.form) !== false;
    } finally {
      if (!isAllowed) {
        e.preventDefault();
      }
    }
  };

  // For data that is collected without or long after a submit event.
  const restoreFormDataNames = (e: Event) => {
    const { formData } = e as FormDataEvent;
    const entries = Array.from(formData.entries());

    // Start over to preserve the order.
    entries.forEach(([name]) => formData.delete(name));
    entries.forEach(([name, value]) => {
      const field = main.fields.find(({ input }) => input.name === name);
      formData.append(field?.originalName ?? name, value as string);
    });
  };

  event.on('submit', submitForm);
  event.on('formdata', restoreFormDataNames);
  event.on('reset', resetForm);
};
