// Packs navideños 2026: se agregan al mismo carrito de la web (lcafe-cart) y se pagan con Webpay en index.html#pedido
(function () {
  var CART_KEY = 'lcafe-cart';
  var PACKS = {
    'noche-de-filtro': { name: 'Pack Noche de Filtro', price: 59990, max: 2,
      contents: 'Chemex 6 tazas + Valentina 250 g' },
    'sobremesa-del-24': { name: 'Pack Sobremesa del 24', price: 64990, max: 1,
      contents: 'Prensa Bialetti 1 L + Café 27 1 kg' },
    'uno-pa-ti-uno-pa-mi': { name: "Pack Uno pa' ti, uno pa' mí", price: 19990, max: 1,
      contents: '2 vasos doble vidrio + Plutonio 250 g' },
    'molienda-de-nochebuena': { name: 'Pack Molienda de Nochebuena', price: 37990, max: 1,
      contents: 'Molinillo Bialetti + Plutonio 250 g', fixedGrind: 'Grano entero', soldOut: true },
    'brindis-sin-cola-de-mono': { name: 'Pack Brindis sin Cola de Mono', price: 58990, max: 1,
      contents: 'Espumador Bialetti + Plutonio 1 kg',
      variants: [
        { label: 'Espumador + Plutonio 1 kg', price: 58990, contents: 'Espumador Bialetti + Plutonio 1 kg' },
        { label: 'Con pitcher Bialetti', price: 74990, contents: 'Espumador Bialetti + pitcher Bialetti + Plutonio 1 kg' }
      ] },
    'salvavidas-del-amigo-secreto': { name: 'Salvavidas del Amigo Secreto', max: 2, salvavidas: true }
  };
  var COFFEES = ['Plutonio', 'Café 27', 'Valentina'];
  var NO_KG = { 'Valentina': true };

  var modal = document.getElementById('packModal');
  if (!modal) return;
  var el = function (id) { return document.getElementById(id); };
  var current = null, qty = 1;

  function clp(v) { return '$' + v.toLocaleString('es-CL'); }
  function load() {
    try { var c = JSON.parse(localStorage.getItem(CART_KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; }
  }
  function save(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function updateCount() {
    var n = load().reduce(function (s, i) { return s + i.qty; }, 0);
    var badge = el('cartCount'); if (badge) { badge.textContent = n; badge.hidden = n === 0; }
  }
  function radio(name) { var r = modal.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }

  function grind() {
    if (current.fixedGrind) return current.fixedGrind;
    var t = radio('packGrindType');
    if (!t) return null;
    if (t === 'grano') return 'Grano entero';
    return radio('packGrindLevel');
  }

  function selection() {
    var p = current, price = p.price, size = p.contents;
    if (p.variants) {
      var v = p.variants[Number(radio('packVariant') || 0)];
      price = v.price; size = v.contents;
    }
    if (p.salvavidas) {
      var coffee = radio('packCoffee') || 'Plutonio';
      var kg = radio('packSize') === 'kg' && !NO_KG[coffee];
      price = kg ? 33990 : 12990;
      size = coffee + (kg ? ' 1 kg' : ' 250 g') + ', con lazo rojo y tarjeta';
    }
    return { price: price, size: size, grind: grind() };
  }

  function refresh() {
    var p = current;
    if (p.salvavidas) {
      var coffee = radio('packCoffee') || 'Plutonio';
      var kgInput = modal.querySelector('input[name="packSize"][value="kg"]');
      kgInput.disabled = !!NO_KG[coffee];
      kgInput.closest('label').title = NO_KG[coffee] ? 'Valentina viene solo en 250 g' : '';
      if (NO_KG[coffee] && kgInput.checked) modal.querySelector('input[name="packSize"][value="250"]').checked = true;
      el('packSizeNote').hidden = !NO_KG[coffee];
    }
    var t = radio('packGrindType');
    el('packGrindLevels').hidden = t !== 'molido';
    if (t !== 'molido') modal.querySelectorAll('input[name="packGrindLevel"]').forEach(function (i) { i.checked = false; });
    var s = selection();
    el('packPrice').textContent = clp(s.price);
    var btn = el('packAdd');
    btn.disabled = !s.grind;
    btn.textContent = s.grind ? 'Agregar al pedido' : (t ? 'Elige la molienda' : 'Elige grano o molido');
  }

  function setQty(v) { qty = Math.max(1, Math.min(current.max, v)); el('packQty').textContent = qty; }

  function open(id) {
    if (!PACKS[id] || PACKS[id].soldOut) return;
    current = PACKS[id];
    var card = document.getElementById(id);
    el('packImg').src = card.querySelector('.xmas-card-img img').src;
    el('packImg').alt = current.name;
    el('packTitle').textContent = card.querySelector('h3').textContent;
    el('packDesc').textContent = card.querySelector('.xmas-card-body > p:not(.xmas-card-sub)').textContent;
    modal.querySelectorAll('input').forEach(function (i) { i.checked = false; i.disabled = false; });
    el('packVariantBox').hidden = !current.variants;
    if (current.variants) modal.querySelector('input[name="packVariant"][value="0"]').checked = true;
    el('packCoffeeBox').hidden = !current.salvavidas;
    if (current.salvavidas) {
      modal.querySelector('input[name="packCoffee"][value="Plutonio"]').checked = true;
      modal.querySelector('input[name="packSize"][value="250"]').checked = true;
    }
    el('packGrindBox').hidden = !!current.fixedGrind;
    el('packFixedGrind').hidden = !current.fixedGrind;
    el('packMax').textContent = current.max === 1 ? 'Unidad única' : 'Máximo ' + current.max + ' por pedido';
    setQty(1);
    refresh();
    modal.classList.add('active');
    document.body.classList.add('modal-open');
  }
  function close() { modal.classList.remove('active'); document.body.classList.remove('modal-open'); }

  document.querySelectorAll('[data-pack]').forEach(function (b) {
    b.addEventListener('click', function () { open(b.dataset.pack); });
  });
  modal.querySelectorAll('[data-pack-close]').forEach(function (b) { b.addEventListener('click', close); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  modal.querySelectorAll('input').forEach(function (i) { i.addEventListener('change', refresh); });
  el('packQtyDec').addEventListener('click', function () { setQty(qty - 1); });
  el('packQtyInc').addEventListener('click', function () { setQty(qty + 1); });

  el('packAdd').addEventListener('click', function () {
    var s = selection();
    if (!s.grind) return;
    var cart = load();
    var same = cart.filter(function (i) { return i.name === current.name; })
                   .reduce(function (n, i) { return n + i.qty; }, 0);
    if (current.soldOut) { close(); return; }
    var room = current.max - same;
    if (room <= 0) { toast('Ya tienes el máximo de este pack en tu pedido · Ver mi pedido →'); close(); return; }
    var add = Math.min(qty, room);
    var existing = cart.find(function (i) { return i.name === current.name && i.size === s.size && i.grind === s.grind; });
    if (existing) { existing.qty += add; existing.max = current.max; }
    else cart.push({ name: current.name, size: s.size, grind: s.grind, price: s.price, qty: add, max: current.max });
    save(cart);
    updateCount();
    close();
    toast(current.name + ' agregado · Ir a pagar →');
  });

  var t; function toast(msg) {
    var box = el('toast'); box.textContent = msg; box.classList.add('show');
    clearTimeout(t); t = setTimeout(function () { box.classList.remove('show'); }, 5000);
  }
  // Packs agotados: se quitan de pedidos que ya los tenían guardados
  var soldOutNames = Object.keys(PACKS).filter(function (k) { return PACKS[k].soldOut; })
    .map(function (k) { return PACKS[k].name; });
  if (soldOutNames.length) {
    var saved = load();
    var kept = saved.filter(function (i) { return soldOutNames.indexOf(i.name) === -1; });
    if (kept.length !== saved.length) save(kept);
  }
  updateCount();
})();
