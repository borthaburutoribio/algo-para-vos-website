document.documentElement.classList.add('js');
const WA = '5492901547818';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = (n) => '$' + Math.round(n).toLocaleString('es-AR');

/* menú móvil */
const menuBtn = document.querySelector('[data-menu-btn]');
const menu = document.getElementById('menu');
menuBtn.addEventListener('click', () => {
  const open = menu.classList.toggle('is-open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.textContent = open ? 'Cerrar' : 'Menú';
});
menu.addEventListener('click', (e) => {
  if (e.target.closest('a')) { menu.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Menú'; }
});

/* entradas al hacer scroll (con "reducir movimiento" quedan como fundido de opacidad) */
const revealTargets = [];
document.querySelectorAll('main section:not(.hero)').forEach((sec) => {
  sec.querySelectorAll(':scope h2, :scope .hoy__intro, :scope .resumen__list > div, :scope .run__side > *, :scope .run__f, :scope .precios__tabla tr, :scope .precios__foto, :scope .nos__quote, :scope .nos__p, :scope .resenas__foto, :scope .resenas__q, :scope .resenas__lista li, :scope .ubi__text > *, :scope .redes__head p, :scope .redes__grid a, :scope .faq details, :scope .contacto > *').forEach((el, i) => {
    el.setAttribute('data-reveal', '');
    el.style.transitionDelay = Math.min(i, 6) * 70 + 'ms';
    revealTargets.push(el);
  });
});
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -8% 0px' });
revealTargets.forEach((el) => io.observe(el));

/* ¿Qué me pongo hoy en Ushuaia? */
const P = window.APV_PRODUCTS || [];
const byCat = (c) => P.filter((p) => p.c === c);
const capasEl = document.querySelector('[data-capas]');
const tempEl = document.querySelector('[data-temp]');
const climaEl = document.querySelector('[data-clima]');
const consejoEl = document.querySelector('[data-consejo]');
let live = null;           // { t, feel, wind }
let modo = 'auto';
const bolsa = new Map();   // capa -> producto
let para = 'mí';

const PLANES = [
  { max: 2, consejo: 'Día de campera larga. El viento de Ushuaia se mete por todos lados, así que van cuatro capas.',
    capas: [['abrigo-pesado', 'Arriba de todo', 'Inflables largas y gamulán, para bajo cero.'], ['sweater', 'Abajo de la campera', 'Un sweater que abrigue de verdad.'], ['abajo', 'Pantalón', 'Jeans y wide leg, de los que van con botas.'], ['detalle', 'El detalle', 'Un cinto o unos aros, porque abajo de tanta ropa también estás vos.']] },
  { max: 9, consejo: 'Fresco, como casi siempre acá. Una campera que no pese, un sweater y listo.',
    capas: [['abrigo', 'Arriba de todo', 'Camperas, sacos y blazers.'], ['sweater', 'Abajo', 'Sweaters y polerones.'], ['abajo', 'Pantalón', 'Jeans, wide leg y palazzo.'], ['detalle', 'El detalle', 'Cintos, aros y labiales.']] },
  { max: 15, consejo: 'Templado para Ushuaia: sale saco o blazer arriba de una blusa.',
    capas: [['abrigo-liviano', 'Por las dudas', 'Saco, blazer o una campera corta.'], ['arriba', 'Remera o blusa', 'Blusas, camisas y remeras estampadas.'], ['abajo', 'Pantalón', 'Jeans, wide leg y palazzo.'], ['detalle', 'El detalle', 'Cintos, aros y labiales.']] },
  { max: 99, consejo: 'Día lindo en el fin del mundo. Aprovechalo con una remera o un vestido.',
    capas: [['arriba', 'Remera, blusa o vestido', 'Lo más liviano que hay en el local.'], ['abajo', 'Pantalón', 'Jeans, wide leg y palazzo.'], ['detalle', 'El detalle', 'Cintos, aros y labiales.']] },
];
const plan = (t) => PLANES.find((p) => t <= p.max);
const lista = (cat) => cat === 'abrigo' ? [...byCat('abrigo-liviano'), ...byCat('abrigo-pesado').slice(0, 3)] : byCat(cat);

function temperatura() {
  if (modo !== 'auto') return Number(modo);
  return live ? live.feel : 6;
}

function render() {
  const t = temperatura();
  const pl = plan(t);
  if (modo === 'auto' && live) {
    tempEl.textContent = Math.round(live.t);
    climaEl.textContent = `Ahora en Ushuaia · sensación ${Math.round(live.feel)}° · viento ${Math.round(live.wind)} km/h`;
  } else if (modo !== 'auto') {
    tempEl.textContent = t;
    climaEl.textContent = 'Clima elegido a mano';
  }
  consejoEl.textContent = pl.consejo + ' Tocá una prenda por fila y armá la bolsa.';
  // conservar solo lo elegido que siga en el plan
  const capasIds = pl.capas.map((c) => c[0]);
  [...bolsa.keys()].forEach((k) => { if (!capasIds.includes(k)) bolsa.delete(k); });
  capasEl.innerHTML = '';
  pl.capas.forEach(([cat, titulo, sub]) => {
    const wrap = document.createElement('div');
    wrap.className = 'capa';
    wrap.innerHTML = `<h3>${titulo}</h3><p>${sub}</p><div class="capa__row" role="group" aria-label="${titulo}"></div>`;
    const row = wrap.querySelector('.capa__row');
    lista(cat).forEach((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'prenda';
      b.setAttribute('aria-pressed', bolsa.get(cat)?.id === p.id ? 'true' : 'false');
      b.innerHTML = `<img src="${p.img}" alt="" width="640" height="854" loading="lazy"><span>${p.n}</span><b>${fmt(p.p)}</b>`;
      b.addEventListener('click', () => {
        if (bolsa.get(cat)?.id === p.id) bolsa.delete(cat); else bolsa.set(cat, p);
        row.querySelectorAll('.prenda').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        if (bolsa.get(cat)?.id === p.id) b.setAttribute('aria-pressed', 'true');
        pintarBolsa();
      });
      row.appendChild(b);
    });
    capasEl.appendChild(wrap);
  });
  pintarBolsa();
}

const itemsEl = document.querySelector('[data-bolsa-items]');
const totalEl = document.querySelector('[data-total]');
const cuotasEl = document.querySelector('[data-cuotas]');
const enviarEl = document.querySelector('[data-enviar]');
const talleEl = document.querySelector('[data-talle]');

function pintarBolsa() {
  const items = [...bolsa.values()];
  const total = items.reduce((s, p) => s + p.p, 0);
  itemsEl.innerHTML = items.length
    ? items.map((p) => `<li><span>${p.n}</span><span>${fmt(p.p)}</span></li>`).join('')
    : '<li class="bolsa__vacia">Todavía no elegiste nada.</li>';
  totalEl.textContent = fmt(total);
  cuotasEl.textContent = items.length ? `O 3 cuotas sin interés de ${fmt(total / 3)}` : 'Elegí algo y te mostramos las 3 cuotas sin interés.';
  const t = modo === 'auto' && live ? `hoy en Ushuaia hacía ${Math.round(live.t)}°` : 'para Ushuaia';
  const lineas = items.map((p) => `- ${p.n} (${fmt(p.p)})`).join('\n');
  const msg = items.length
    ? `Hola Mara! Armé esta bolsa en la web de Algo Para Vos (${t}):\n${lineas}\nTotal: ${fmt(total)}, en 3 cuotas sin interés de ${fmt(total / 3)}.\n${para === 'regalar' ? 'Es para regalar.' : 'Es para mí.'}\nTalle: ${talleEl.value || 'no sé, me ayudás?'}\nLo tienen?`
    : 'Hola Mara! Vi la web de Algo Para Vos y quería consultar por ';
  enviarEl.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
}
talleEl.addEventListener('change', pintarBolsa);

document.querySelectorAll('[data-para]').forEach((b) => b.addEventListener('click', () => {
  para = b.dataset.para;
  document.querySelectorAll('[data-para]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  pintarBolsa();
}));
document.querySelectorAll('[data-modo]').forEach((b) => b.addEventListener('click', () => {
  modo = b.dataset.modo;
  document.querySelectorAll('[data-modo]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  render();
}));

render();
fetch('https://api.open-meteo.com/v1/forecast?latitude=-54.8019&longitude=-68.303&current=temperature_2m,apparent_temperature,wind_speed_10m&timezone=America%2FArgentina%2FUshuaia')
  .then((r) => r.json())
  .then((d) => {
    const c = d.current;
    live = { t: c.temperature_2m, feel: c.apparent_temperature, wind: c.wind_speed_10m };
    render();
  })
  .catch(() => {
    climaEl.textContent = 'No pudimos leer el tiempo de Ushuaia. Elegí el clima a mano.';
    tempEl.textContent = '6';
  });

/* botón fijo de WhatsApp en celular */
const fab = document.querySelector('.wa-fab');
const onScroll = () => fab.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.7);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* compartir */
document.querySelector('[data-share]').addEventListener('click', async (e) => {
  const data = { title: 'Algo Para Vos · Ushuaia', text: 'Ropa linda en Perón Sur 61, Ushuaia', url: location.href };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link copiado'; }
  } catch (_) { /* cancelado */ }
});
