/* Centralne ustawienia linków dla strony arriderx. */
window.ARRIDERX_CONFIG = {
  luzikGarageUrl: 'https://luzik-garage.github.io/'
};

document.addEventListener('DOMContentLoaded', () => {
  const url = window.ARRIDERX_CONFIG.luzikGarageUrl;
  document.querySelectorAll('[data-luzik-link]').forEach(link => {
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.removeAttribute('aria-disabled');
    link.classList.remove('is-unconfigured');
  });
});
