document.addEventListener('submit', (event) => {
  const form = event.target;
  if (form.matches('form[data-confirm]')) {
    const message = form.getAttribute('data-confirm');
    if (!window.confirm(message)) {
      event.preventDefault();
    }
  }
});
