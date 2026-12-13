// Campaña de Navidad 2026: banner emergente en la portada y menú en navidad.html
(function () {
  // Menú móvil en navidad.html (en index lo maneja script.js)
  if (document.body.dataset.page === 'navidad') {
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('navMenu');
    if (toggle && menu) {
      toggle.addEventListener('click', function () { menu.classList.toggle('active'); });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { menu.classList.remove('active'); });
      });
    }
  }

  // Banner emergente: aparece una vez por visita; si se cierra, queda la pestaña "Navidad" del menú
  var popup = document.getElementById('xmasPopup');
  if (!popup) return;
  var KEY = 'lcafe-xmas-2026-cerrado';
  var closed = false;
  try { closed = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  function close() {
    popup.hidden = true;
    document.body.classList.remove('xmas-popup-open');
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  }
  popup.querySelectorAll('[data-xmas-close]').forEach(function (el) {
    el.addEventListener('click', close);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !popup.hidden) close();
  });
  // Quien llega a pagar desde un pack (index.html#pedido) no ve el banner encima del carrito
  if (location.hash === '#pedido') closed = true;
  if (!closed) {
    setTimeout(function () {
      popup.hidden = false;
      document.body.classList.add('xmas-popup-open');
    }, 700);
  }
})();
