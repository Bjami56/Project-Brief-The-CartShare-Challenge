const FREE_DELIVERY = 7500; // $75.00, stored in cents to avoid rounding errors
const $ = id => document.getElementById(id);
const money = cents => '$' + (cents / 100).toFixed(2);

// sessionStorage is per tab, so every tab can be a different user.
let session = JSON.parse(sessionStorage.getItem('cartshare:session'));

// Builds elements with textContent, so user input is never run as HTML.
function el(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function table(headings, rows) {
  const t = el('table');
  [headings, ...rows].forEach((cells, i) => {
    const tr = t.insertRow();
    cells.forEach(c => tr.append(el(i ? 'td' : 'th', c)));
  });
  return t;
}

function render() {
  const room = session && Store.load(session.code);
  $('joinView').classList.toggle('d-none', !!room);
  $('roomView').classList.toggle('d-none', !room);
  $('roomInfo').classList.toggle('d-none', !room);
  $('receipt').replaceChildren();
  if (!room) return;

  $('who').textContent = `${session.name} `;
  $('copyBtn').textContent = `Copy code ${room.code}`;

  const total = room.items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const left = FREE_DELIVERY - total;
  $('total').textContent = money(total);
  $('deliveryText').textContent = left > 0
    ? `Add ${money(left)} more for free delivery` : 'Free delivery unlocked';
  $('bar').style.width = Math.min(100, total / FREE_DELIVERY * 100) + '%';

  $('items').replaceChildren(...room.items.map(item => {
    const li = el('li', '', 'list-group-item d-flex align-items-center gap-2 px-0');
    const info = el('div', '', 'flex-grow-1 item-name');
    info.append(el('strong', `${item.name} × ${item.qty}`),
                el('div', `Added by ${item.by}`, 'small text-secondary'));
    const remove = el('button', 'Remove', 'btn btn-sm btn-outline-danger');
    remove.onclick = () => removeItem(item.id);
    li.append(info, el('span', money(item.price * item.qty)), remove);
    return li;
  }));
  if (!room.items.length) $('items').append(el('li', 'The cart is empty. Add the first item above.', 'list-group-item px-0'));

  const shares = new Map();
  room.items.forEach(i => shares.set(i.by, (shares.get(i.by) || 0) + i.price * i.qty));
  $('split').replaceChildren(...[...shares].map(([name, amount]) => el('li', `${name}: ${money(amount)}`)));

  $('log').replaceChildren(...room.log.map(entry =>
    el('li', `${new Date(entry.time).toLocaleTimeString()}  ${entry.message}`)));

  $('receipt').append(
    el('h1', 'CartShare receipt'),
    el('p', `Room ${room.code}, printed ${new Date().toLocaleString()}`),
    table(['Item', 'Added by', 'Qty', 'Unit price', 'Amount'],
      room.items.map(i => [i.name, i.by, i.qty, money(i.price), money(i.price * i.qty)])),
    el('h2', `Total: ${money(total)}`),
    table(['Person', 'Owes'], [...shares].map(([n, a]) => [n, money(a)]))
  );
}

function removeItem(id) {
  const item = Store.load(session.code)?.items.find(i => i.id === id);
  if (!item) return render();
  Store.update(session.code,
    room => room.items = room.items.filter(i => i.id !== id),
    `${session.name} removed ${item.name}`);
  render();
}

$('joinForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('name').value.trim();
  const creating = event.submitter?.value === 'create';
  if (!name) return $('error').textContent = 'Enter your name first.';
  const room = creating ? Store.create() : Store.load($('code').value.trim().toUpperCase());
  if (!room) return $('error').textContent = 'No room with that code in this browser. Check the code, or create a new room.';
  session = { name, code: room.code };
  sessionStorage.setItem('cartshare:session', JSON.stringify(session));
  Store.update(room.code, () => {}, `${name} ${creating ? 'created' : 'joined'} the room`);
  $('error').textContent = '';
  render();
});

$('itemForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('item').value.trim();
  const price = Math.round(Number($('price').value) * 100);
  const qty = Number($('qty').value);
  if (!name) return;
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
  Store.update(session.code,
    room => room.items.push({ id, name, price, qty, by: session.name }),
    `${session.name} added ${qty} × ${name}`);
  event.target.reset();
  $('item').focus();
  render();
});

$('leaveBtn').onclick = () => {
  Store.update(session.code, () => {}, `${session.name} left the room`);
  sessionStorage.removeItem('cartshare:session');
  session = null;
  render();
};
$('copyBtn').onclick = () => navigator.clipboard?.writeText(session.code);
$('printBtn').onclick = () => window.print();

// Fires in the OTHER tabs whenever localStorage changes.
window.addEventListener('storage', render);
render();
