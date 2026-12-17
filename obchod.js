'use strict';

const clothes = ['XS','S','M','L','XL','XXL'];
const shoes = Array.from({length: 11}, (_, i) => String(i + 36));
const products = [
  {id:'mikina', name:'Oversized mikina Core', color:'Ovesná', price:1290, sizes:clothes, fresh:true, keywords:'béžová kapuce', description:'Mikina se spuštěnými rameny, prostornou kapucí a klokaní kapsou. Z vnitřní strany má měkký počesaný povrch.'},
  {id:'tenisky', name:'Tenisky Retro Court', color:'Krémová / hnědá', price:1890, category:'Boty', sizes:shoes, keywords:'botasky obuv sneakers', description:'Nízké tenisky kombinují prodyšnou síťovinu a semišové panely. Hnědou linku po stranách doplňuje gumová podrážka v medovém odstínu.'},
  {id:'bomber', name:'Kožený bomber Studio', color:'Tmavě hnědá', price:3192, original:3990, sizes:clothes, gender:'Ženy', keywords:'bunda kožená', description:'Volná bunda s výrazným límcem a pružným lemem v pase. Pod lehce spadlá ramena se pohodlně vejde i silnější svetr.'},
  {id:'ksiltovka', name:'Kšiltovka Washed F', color:'Sepraná černá', price:590, keywords:'čepice', description:'Bavlněná kšiltovka se zahnutým kšiltem a drobnou výšivkou F. Velikost upravíte páskem vzadu.'},
  {id:'dziny', name:'Džíny Wide Fit', color:'Světle modrá', price:1590, sizes:['24','26','28','30','32','34'], gender:'Ženy', keywords:'kalhoty jeans denim rifle', description:'Džíny s vysokým pasem a širokými nohavicemi. Lehké vyšisování zvýrazňuje strukturu denimu. Velikost udává obvod pasu v palcích.'},
  {id:'svetr', name:'Pletený svetr Merlot', color:'Vínová', price:1490, sizes:clothes, fresh:true, gender:'Ženy', keywords:'červená', description:'Huňatý svetr ve vínovém odstínu s kulatým výstřihem. Volný střih zakončují široké žebrované lemy.'},
  {id:'bunda', name:'Plátěná bunda Field', color:'Písková', price:2190, sizes:clothes, fresh:true, gender:'Muži', keywords:'béžová kabát', description:'Bunda z pevného bavlněného plátna s košilovým límcem a třemi našitými kapsami. Rovný střih se dobře vrství přes mikinu.'},
  {id:'taska', name:'Crossbody taška Moon', color:'Černá', price:790, keywords:'kabelka', description:'Lehká taška ve tvaru půlměsíce se zapínáním na zip. Nastavitelný popruh umožňuje nošení na rameni i přes tělo.'},
  {id:'cepice', name:'Pletená čepice Rib', color:'Šedá', price:490, fresh:true, keywords:'kulich', description:'Pružný žebrovaný úplet s širokým ohrnutým lemem, který udrží uši v teple.'},
  {id:'boty', name:'Kotníkové boty Trail', color:'Kaštanová', price:1992, original:2490, category:'Boty', sizes:shoes.slice(4), gender:'Muži', keywords:'obuv hnědá', description:'Šněrovací boty z měkkého semiše se zpevněnou patou a výraznou vzorkovanou podrážkou.'},
  {id:'tricko', name:'Bavlněné tričko Box', color:'Bílá', price:690, sizes:clothes, gender:'Muži', keywords:'triko', description:'Tričko z pevné bavlny s rovným střihem, širšími rukávy a úzkým žebrovaným lemem u krku.'},
  {id:'bryle', name:'Sluneční brýle Oval', color:'Černá', price:712, original:890, keywords:'brýle', description:'Úzké oválné obroučky s lesklým povrchem a tmavými skly. Součástí je měkké pouzdro.'}
];
for (const p of products) {
  p.category ??= p.sizes ? 'Oblečení' : 'Doplňky';
  p.sizes ??= ['Univerzální'];
}

const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const byId = id => products.find(p => p.id === id);
const money = n => n.toLocaleString('cs-CZ') + ' Kč';
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const price = p => `<span class="price${p.original ? ' red' : ''}">${money(p.price)}${p.original ? '<del>'+money(p.original)+'</del>' : ''}</span>`;
const picture = p => `<img src="assets/${p.id}.webp" alt="${p.name}, ${p.color}">`;
const primary = (action, label) => `<button class="primary" data-action="${action}">${label}${icon('arrow')}</button>`;
const closeButton = `<button class="icon" data-action="close" aria-label="Zavřít">${icon('close')}</button>`;

function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem('forma.' + key));
    if (Array.isArray(data)) return data;
  } catch { /* Soukromý režim může blokovat úložiště. */ }
  return [];
}
const favorites = new Set(load('favorites').filter(byId));
let cart = load('cart').filter(item => item && byId(item.id)?.sizes.includes(item.size) && Number.isSafeInteger(item.qty) && item.qty > 0);
let group = 'Právě letí', category = 'Vše', selected, size;
let toastTimer;
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').className = 'show';
  toastTimer = setTimeout(() => $('#toast').className = '', 2000);
}
function sync() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  $('#counter').textContent = count;
  $('.tools [data-action="cart"]').setAttribute('aria-label','Košík, počet kusů ' + count);
  $('.tools i').hidden = !favorites.size;
  document.querySelectorAll('[data-save]').forEach(button => {
    const id = button.dataset.save;
    button.setAttribute('aria-pressed',favorites.has(id));
    button.setAttribute('aria-label',(favorites.has(id) ? 'Odebrat z oblíbených – ' : 'Přidat do oblíbených – ') + byId(id).name);
  });
  try {
    localStorage.setItem('forma.cart', JSON.stringify(cart));
    localStorage.setItem('forma.favorites', JSON.stringify([...favorites]));
  } catch { /* Košík zůstává v paměti. */ }
}
const saveButton = p => `<button class="save icon" data-save="${p.id}" aria-pressed="${favorites.has(p.id)}" aria-label="Oblíbené – ${p.name}">${icon('heart')}</button>`;
function card(p) {
  const badge = p.original ? `<span class="tag sale">−${Math.round(100*(1-p.price/p.original))} %</span>` : p.fresh ? '<span class="tag">Novinka</span>' : '';
  return `<article class="card">
    <button class="product" data-product="${p.id}">
      <span class="photo">${picture(p)}${badge}</span>
      <span class="name">${p.name}</span><span class="tone">${p.color}</span>${price(p)}
    </button>${saveButton(p)}</article>`;
}
function render() {
  const featured = group === 'Právě letí';
  let items = products.filter(p => {
    if (group === 'Novinky') return p.fresh;
    if (group === 'Výprodej') return p.original;
    if (['Ženy','Muži'].includes(group)) return !p.gender || p.gender === group;
    if (group === 'Nová kolekce') return !p.original || p.id === 'bomber';
    return true;
  });
  const categories = ['Vše',...new Set(items.map(p => p.category))];
  if (!categories.includes(category)) category = 'Vše';
  $('#heading').textContent = group;
  $('#categories').innerHTML = categories.map(c => `<button data-filter="${c}" aria-pressed="${c === category}">${c}</button>`).join('');
  if (category !== 'Vše') items = items.filter(p => p.category === category);
  if ($('#sort').value !== 'popular') items.sort((a,b) => ($('#sort').value === 'asc' ? 1 : -1)*(a.price - b.price));
  $('.more').hidden = !featured;
  $('#sort').hidden = featured;
  $('#all').hidden = group === 'Všechny produkty' && category === 'Vše';
  $('#grid').innerHTML = (featured ? items.slice(0,8) : items).map(card).join('');
}
function browse(next, filter = 'Vše') {
  dialog.close();
  group = next;
  category = filter;
  $('#sort').value = 'popular';
  render();
  $('#katalog').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
$('#sort').onchange = render;
function openPanel(title, html, type = '') {
  dialog.className = type;
  dialog.innerHTML = `<div class="panel"><div class="panel-head"><h2 id="title">${title}</h2>${closeButton}</div>${html}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('input, [data-action="close"]').focus({preventScroll:true});
}
function detail(p) {
  selected = p;
  size = p.sizes.length === 1 ? p.sizes[0] : null;
  dialog.className = 'detail';
  dialog.innerHTML = `<article>
    <button class="icon close-detail" data-action="close" aria-label="Zavřít">${icon('close')}</button>
    <div class="photo">${picture(p)}</div>
    <div class="info">
      <h2 id="title">${p.name}</h2><span class="tone">${p.color}</span>${price(p)}
      <p>${p.description}</p>
      <strong>Velikost${p.category === 'Boty' ? ' (EU)' : ''}</strong>
      <div class="sizes" role="group" aria-label="Velikost">${p.sizes.map(s => `<button class="size" data-size="${s}" aria-pressed="${s===size}">${s}</button>`).join('')}</div>
      <span class="error" role="alert"></span>
      <div class="buy"><button class="primary" data-action="add">${icon('bag')}Přidat do košíku</button>${saveButton(p)}</div>
      <div class="shipping">${icon('truck')} Doprava zdarma od 1 500 Kč</div>
    </div></article>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close-detail').focus({preventScroll:true});
}
function add() {
  if (!size) {
    $('.error').textContent = 'Nejdřív vyberte velikost.';
    $('.size').focus();
    return;
  }
  const item = cart.find(i => i.id === selected.id && i.size === size);
  if (item) item.qty++;
  else cart.push({id:selected.id, size, qty:1});
  sync();
  showCart();
}
function mini(p, chosenSize = '') {
  return `<button class="mini" data-product="${p.id}">${picture(p)}
    <span><span class="name">${p.name}</span><span class="tone">${p.color}${chosenSize ? ' · '+chosenSize : ''}</span>${price(p)}</span></button>`;
}
function savedItems() {
  const items = products.filter(p => favorites.has(p.id));
  openPanel('Oblíbené', items.length ? items.map(p => `<div class="row">${mini(p)}${saveButton(p)}</div>`).join('')
    : '<p>Zatím tu nic není. Klepněte na srdíčko u produktu a najdete ho tady.</p>' + primary('browse','Prohlédnout nabídku'), 'favorites');
}
const normalize = str => str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
function search() {
  openPanel('Vyhledávání',`<label class="search-box">${icon('search')}<input type="search" placeholder="Co hledáte?" aria-label="Hledat v nabídce"></label><div id="results" aria-live="polite"></div>`);
  const input = $('.search-box input');
  input.focus();
  input.oninput = () => {
    const query = normalize(input.value);
    const matches = products.filter(p => {
      const text = normalize([p.name,p.color,p.category,p.keywords,p.gender || 'Ženy Muži',p.description].join(' '));
      return query.split(/\s+/).every(word => text.includes(word));
    });
    $('#results').innerHTML = (!query ? '<strong>Právě letí</strong>' : '') + (matches.length ?
      matches.slice(0,query ? products.length : 4).map(p => `<div class="row">${mini(p)}</div>`).join('')
      : '<p>Nic jsme nenašli. Zkuste třeba „mikina“ nebo „boty“.</p>');
  };
  input.oninput();
}

function totals() {
  const subtotal = cart.reduce((sum, item) => sum + item.qty * byId(item.id).price, 0);
  const shipping = subtotal >= 1500 ? 0 : 79;
  return `<div class="amount"><span>Zboží</span>${money(subtotal)}</div>
    <div class="amount"><span>Doručení na adresu</span>${shipping ? money(shipping) : 'Zdarma'}</div>
    <div class="amount total"><span>Celkem</span>${money(subtotal + shipping)}</div>
    <div class="shipping">${icon('truck')}${shipping ? 'Do dopravy zdarma zbývá '+money(1500-subtotal)+'.' : 'Máte dopravu zdarma.'}</div>`;
}
function showCart() {
  if (!cart.length) return openPanel('Košík','<p>Váš košík je prázdný.</p>' + primary('browse','Prohlédnout nabídku'));
  const rows = cart.map(({id,size,qty},index) => `<div class="row">
    ${mini(byId(id),size)}
    <div class="qty">
      <button class="icon" data-index="${index}" data-change="-1" aria-label="${qty === 1 ? 'Odebrat položku' : 'Snížit množství'}">${icon(qty === 1 ? 'close' : 'minus')}</button>
      ${qty}
      <button class="icon" data-index="${index}" data-change="1" aria-label="Zvýšit množství">${icon('plus')}</button>
    </div></div>`).join('');
  openPanel('Košík', rows + totals() + primary('checkout','Přejít k objednávce') + '<button class="link" data-action="close">Pokračovat v nákupu</button>');
}
function checkout() {
  openPanel('Objednávka', `<p>Ukázková objednávka. Použijte fiktivní údaje. Nic se neodesílá ani neplatí.</p>
    <form autocomplete="off">
      <label>Jméno a příjmení<input required pattern=".*\\S.*" name="name"></label>
      <label>E-mail<input required type="email" name="email"></label>
      <label>Ulice a číslo domu<input required pattern=".*\\S.*" name="address"></label>
      <label>Město<input required pattern=".*\\S.*" name="city"></label>
      <label>PSČ<input required inputmode="numeric" pattern="[0-9]{3} ?[0-9]{2}" title="Zadejte pět číslic" name="postcode"></label>
      <h3>Platba při převzetí</h3>${totals()}
      <button type="submit" class="primary">Dokončit zkušební objednávku</button>
    </form><button class="link" data-action="cart">Zpět do košíku</button>`);
  $('form').onsubmit = e => {
    e.preventDefault();
    cart = [];
    sync();
    openPanel('Hotovo', '<p>Zkušební objednávka je dokončená. Žádné údaje jsme neodeslali a žádná platba neproběhla.</p>' + primary('close','Zpět do obchodu'));
  };
}
const actions = {
  close: () => dialog.close(),
  browse: () => browse('Všechny produkty'),
  menu: () => openPanel('Menu','<nav>'+ $('header nav').innerHTML + '<button data-group="Všechny produkty">Všechny produkty</button></nav>','menu'),
  search, favorites:savedItems, cart:showCart, add, checkout,
  delivery: () => openPanel('Doprava a vrácení','<h3>Doručení po Česku</h3><p>Balíček na adresu stojí 79 Kč. Od 1 500 Kč máte dopravu zdarma. Při převzetí zaplatíte bez příplatku.</p><h3>Vrácení zboží</h3><p>Nenošené zboží můžete vrátit do 30 dnů od převzetí.</p><small>Toto je ukázkový obchod. Zboží se skutečně neodesílá.</small>')
};
document.addEventListener('click', event => {
  const button = event.target.closest('button,a');
  if (!button) return;
  const data = button.dataset;
  if (button.matches('.brand')) {
    group = 'Právě letí';
    category = 'Vše';
    $('#sort').value = 'popular';
    render();
  } else if (data.action) actions[data.action]();
  else if (data.group || data.category) browse(data.group || 'Všechny produkty', data.category);
  else if (data.filter) {
    category = data.filter;
    render();
    $('#categories [aria-pressed=true]').focus({preventScroll:true});
  } else if (data.product) detail(byId(data.product));
  else if (data.size) {
    size = data.size;
    $('.error').textContent = '';
    document.querySelectorAll('.size').forEach(el => el.setAttribute('aria-pressed',el===button));
  } else if (data.save) {
    if (favorites.has(data.save)) favorites.delete(data.save);
    else favorites.add(data.save);
    sync();
    if (dialog.classList.contains('favorites') && dialog.open) savedItems();
    if (!dialog.open) notify(favorites.has(data.save) ? 'Přidáno do oblíbených' : 'Odebráno z oblíbených');
  } else if (data.change) {
    const scroll = dialog.scrollTop;
    cart[data.index].qty += Number(data.change);
    if (!cart[data.index].qty) cart.splice(Number(data.index),1);
    sync();
    showCart();
    dialog.scrollTop = scroll;
    dialog.querySelector(`[data-index="${data.index}"][data-change="${data.change}"]`)?.focus({preventScroll:true});
  }
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
});
render();
sync();


