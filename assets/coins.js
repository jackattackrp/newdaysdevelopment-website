// Gold coins: the packs come from the payment worker, paying happens on Stripe's own page.
(function () {
  var WORKER = 'https://newdays-coins.jackattackrp0-c27.workers.dev';   // address of the newdays-coins worker, for example https://newdays-coins.NAME.workers.dev
  var ID = /^ND-[A-Z2-9]{8}$/;
  var COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><circle class="in" cx="12" cy="12" r="7.6"/><path d="M9.2 15.6V8.4l5.6 7.2V8.4"/></svg>';
  var box = document.getElementById('packs'), input = document.getElementById('did'), help = document.getElementById('didHelp');
  var helpText = help.textContent, query = new URLSearchParams(location.search);

  if (query.get('paid')) document.getElementById('thanks').hidden = false;
  input.value = (query.get('id') || '').toUpperCase().slice(0, 11);

  function mark(bad) {
    input.parentNode.classList.toggle('bad', bad);
    help.textContent = bad ? 'This needs your Donator ID, like ND-ABCD2345. Type /donate in the city to see it.' : helpText;
  }
  input.addEventListener('input', function () { mark(false); });

  function say(text) {
    var p = document.createElement('p');
    p.className = 'note'; p.textContent = text;
    box.replaceChildren(p);
  }
  function card(pack) {
    var c = document.createElement('div'), n = document.createElement('strong'), t = document.createElement('p'), b = document.createElement('button');
    c.className = 'card pack'; c.innerHTML = COIN;
    n.textContent = pack.coins.toLocaleString('en-US');
    t.textContent = 'gold coins';
    b.className = 'btn btn-primary'; b.type = 'button';
    b.textContent = 'Buy for ' + new Intl.NumberFormat('en-US', { style: 'currency', currency: pack.currency.toUpperCase() }).format(pack.cents / 100);
    b.addEventListener('click', function () {
      var id = input.value.trim().toUpperCase();
      if (!ID.test(id)) { mark(true); input.focus(); return; }
      location.href = pack.url + '?client_reference_id=' + encodeURIComponent(id);
    });
    c.append(n, t, b);
    return c;
  }

  if (!WORKER) { say('Gold coins are not on sale yet.'); return; }
  fetch(WORKER + '/packs').then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) {
    if (!d.packs.length) { say('Gold coins are not on sale yet.'); return; }
    box.replaceChildren.apply(box, d.packs.map(card));
  }).catch(function () { say('The coin packs could not be loaded. Try again in a minute.'); });
})();
