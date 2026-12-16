/**
 * Submits the form by its button and resolves with what the browser would send,
 * or with undefined if the submission has been stopped.
 */
export default function submit(form) {
  let sent;
  const capture = (event) => {
    if (!event.defaultPrevented) {
      sent = Array.from(new FormData(form).entries());
    }
    // Navigation isn't implemented in jsdom.
    event.preventDefault();
  };

  document.addEventListener('submit', capture);
  form.querySelector('button').click();
  document.removeEventListener('submit', capture);

  // Let the library randomize the names again.
  return new Promise((resolve) => {
    setTimeout(() => resolve(sent));
  });
}
