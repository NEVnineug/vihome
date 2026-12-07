import { sprite, i } from './icons.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SAND_D = readFileSync(path.join(ROOT, 'data', 'sand.d'), 'utf8').trim();
const DARK_D = readFileSync(path.join(ROOT, 'data', 'dark.d'), 'utf8').trim();

export const SITE = {
  origin: 'https://vihome.com.ua',
  name: 'VIHOME',
  phones: [
    { tel: '+380973732010', label: '097 373-20-10' },
    { tel: '+380733732010', label: '073 373-20-10' },
    { tel: '+380663732017', label: '066 373-20-17' }
  ],
  b2bPhones: [{ tel: '+380970120170', label: '(097) 012-01-70' }, { tel: '+380990120170', label: '(099) 012-01-70', note: 'Viber' }],
  email: 'info@vihome.com.ua',
  address: 'м. Тячів, вул. Залізнична 2 (склад №8)',
  hours: [['Пн–Пт', '10:00–18:00'], ['Сб', '10:00–15:00'], ['Нд', 'вихідний']],
  viber: 'viber://pa?ChatURI=vihomemebel',
  telegram: 'https://t.me/vihome_mebel_bot',
  socials: [
    ['instagram', 'https://www.instagram.com/vihome_mebel/', 'Instagram'],
    ['facebook', 'https://www.facebook.com/vihome.com.ua/', 'Facebook'],
    ['youtube', 'https://www.youtube.com/@vihome_com_ua', 'YouTube'],
    ['telegram', 'https://t.me/vihome_mebel_bot', 'Telegram'],
    ['viber', 'viber://pa?ChatURI=vihomemebel', 'Viber'],
    ['pinterest', 'https://www.pinterest.com/vihome_mebel/', 'Pinterest']
  ]
};

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => Math.round(n).toLocaleString('uk-UA').replace(/[\u00a0\u202f,]/g, ' ');

// integer precision is plenty for a 1200-unit viewBox shown at ≤200px
const round = d => d.replace(/-?\d+\.\d+/g, n => String(Math.round(+n)));
// the logo lives in one cached file (assets/img/logo.svg#logo); the dark part follows currentColor
export const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg"><symbol id="logo" viewBox="0 0 1200 405"><path fill="#DAB28C" d="${round(SAND_D)}"/><path fill="currentColor" d="${round(DARK_D)}"/></symbol></svg>`;
export const logo = (B, cls = '') => `<svg class="${cls}" viewBox="0 0 1200 405" role="img" aria-label="VIHOME"><use href="${B}assets/img/logo.svg#logo"/></svg>`;
export const LOGO_SAND_D = SAND_D;

// brand motif: the open "house frame" from the logo
export const frameMotif = (cls = '', sw = 3, stretch = false) => `<svg class="${cls}" viewBox="0 0 400 420" fill="none" aria-hidden="true"${stretch ? ' preserveAspectRatio="none"' : ''}><path d="M4 416V74L396 6v126M396 330v86H4" stroke="currentColor" stroke-width="${sw}" vector-effect="non-scaling-stroke" stroke-linecap="square"/></svg>`;

const NAV = [
  ['dyvany', 'Дивани'],
  ['lizhka', 'Ліжка'],
  ['g82869109-stoly', 'Столи'],
  ['g82869163-stulya-kresla', 'Стільці', 'nav__hide-lg'],
  ['indyvidualni-zamovlennia', 'На замовлення'],
  ['mebli-v-naiavnosti', 'В наявності'],
  ['rozprodazh', 'Розпродаж', 'nav__link--sale nav__hide-lg']
];

export const INFO_NAV = [
  ['pokuptsiu', 'Покупцям'],
  ['o-nas', 'Про нас'],
  ['contacts', 'Контакти'],
  ['oplata-i-dostavka', 'Оплата і доставка'],
  ['oplata-chastynamy', 'Оплата частинами'],
  ['mizhnarodna-dostavka', 'Міжнародна доставка'],
  ['systema-znyzhok', 'Система знижок'],
  ['obmen-i-vozvrat', 'Гарантія та повернення'],
  ['store-reviews', 'Відгуки'],
  ['indyvidualni-zamovlennia', 'Індивідуальне замовлення'],
  ['spivpratsia', 'Співпраця'],
  ['dohovir-publichnoi-oferty', 'Оферта'],
  ['polityka-konfidentsiinosti', 'Політика конфіденційності']
];

function phoneDD(B) {
  return `<div class="phone-dd">
    <button class="phone-dd__btn" type="button" aria-expanded="false" aria-controls="phone-panel">
      ${i('phone', 'i-phone')}<span>${SITE.phones[0].label}<small>Пн–Пт 10–18, Сб 10–15</small></span>${i('chev', 'i-chev')}
    </button>
    <div class="phone-dd__panel" id="phone-panel">
      ${SITE.phones.map(p => `<a class="tel" href="tel:${p.tel}">${p.label}</a>`).join('')}
      <div class="phone-dd__hours">${SITE.hours.map(h => `${h[0]}: ${h[1]}`).join(' · ')}</div>
      <div class="phone-dd__msg">
        <a class="btn btn--viber btn--sm" href="${SITE.viber}">${i('viber')}Viber</a>
        <a class="btn btn--tg btn--sm" href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a>
      </div>
      <button class="btn btn--dark btn--sm btn--block" type="button" data-modal="callback">Передзвоніть мені</button>
    </div>
  </div>`;
}

function mega(B, ctx) {
  const { cats, catImg } = ctx;
  const by = Object.fromEntries(cats.map(c => [c.slug, c]));
  const col = (slug, extra = []) => {
    const c = by[slug]; if (!c) return '';
    const kids = c.children.map(k => by[k]).filter(k => k && k.ids.length);
    return `<div class="mega__col"><h3><a href="${B}${slug}/">${catImg[slug] ? `<img src="${B}assets/${catImg[slug]}" alt="" width="40" height="40" loading="lazy">` : ''}${esc(c.name)}</a></h3>
      <ul>${kids.map(k => `<li><a href="${B}${k.slug}/">${esc(k.name)}</a></li>`).join('')}${extra.map(([u, t]) => `<li><a href="${B}${u}/">${t}</a></li>`).join('')}</ul></div>`;
  };
  return `<div class="mega" id="mega" role="region" aria-label="Каталог">
    <div class="container mega__in">
      <div class="mega__cols">
        ${col('dyvany')}
        ${col('lizhka')}
        ${col('g82869109-stoly')}
        ${col('g82869163-stulya-kresla')}
        ${col('g96767922-matracy')}
        ${col('g100922635-obedennye-komplekty-dereva', [['mebli-v-naiavnosti', 'Меблі в наявності'], ['rozprodazh', 'Розпродаж'], ['tkanyny', 'Тканини']])}
        ${col('mebli-dlia-kafe')}
      </div>
      <a class="mega__promo" href="${B}indyvidualni-zamovlennia/">
        ${frameMotif('frame-motif')}
        <span class="eyebrow">На замовлення</span>
        <h3>Меблі за вашим ескізом, фото чи 3D-моделлю</h3>
        <p>Пропозиція з кількома варіантами виконання — протягом 3 робочих днів.</p>
        <span class="link-arrow" style="color:#fff">Детальніше ${i('arrow')}</span>
      </a>
    </div>
  </div>`;
}

function header(B, ctx, current) {
  return `
  <aside class="topbar" aria-label="Переваги VIHOME">
    <div class="container topbar__in">
      <div class="topbar__usp">
        <span>${i('factory')}Власне виробництво</span>
        <span>${i('truck')}Доставка по Україні та ЄС</span>
        <span>${i('parts')}Оплата частинами до 4 платежів</span>
      </div>
      <nav class="topbar__nav" aria-label="Інформація для покупців">
        <a href="${B}pokuptsiu/">Покупцям</a>
        <a href="${B}oplata-i-dostavka/">Оплата і доставка</a>
        <a href="${B}store-reviews/">Відгуки</a>
        <a href="${B}spivpratsia/">Співпраця</a>
        <a href="${B}contacts/">Контакти</a>
      </nav>
    </div>
  </aside>
  <header class="header">
    <div class="container header__in">
      <button class="icon-btn menu-toggle" type="button" data-drawer="menu-drawer" aria-label="Відкрити меню" aria-controls="menu-drawer"><span class="burger" aria-hidden="true"><span></span><span></span><span></span></span></button>
      <a class="logo" href="${B}" aria-label="VIHOME — на головну">${logo(B)}</a>
      <nav class="nav" aria-label="Головне меню">
        <a class="nav__link nav__link--catalog" href="${B}dyvany/" data-mega-btn aria-expanded="false" aria-controls="mega"><span class="burger" aria-hidden="true"><span></span><span></span><span></span></span>Каталог</a>
        ${NAV.map(([u, t, cls]) => `<a class="nav__link ${cls || ''}" href="${B}${u}/"${current === u ? ' aria-current="page"' : ''}>${t}</a>`).join('')}
      </nav>
      <div class="header__actions">
        <button class="icon-btn" type="button" data-search-open aria-label="Пошук товарів">${i('search')}</button>
        ${phoneDD(B)}
        <button class="icon-btn" type="button" data-drawer="cart-drawer" aria-controls="cart-drawer">${i('bag')}<span class="sr-only">Кошик, товарів: </span><span class="badge-count" data-cart-count>0</span></button>
      </div>
    </div>
    ${mega(B, ctx)}
  </header>`;
}

function menuDrawer(B, ctx) {
  const by = Object.fromEntries(ctx.cats.map(c => [c.slug, c]));
  const tops = ['dyvany', 'lizhka', 'g96767922-matracy', 'g82869109-stoly', 'g82869163-stulya-kresla', 'g100922635-obedennye-komplekty-dereva', 'mebli-dlia-kafe'];
  return `<div class="drawer" id="menu-drawer" aria-hidden="true">
    <div class="drawer__scrim" data-drawer-close></div>
    <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
      <div class="drawer__head"><a class="logo" href="${B}" aria-label="VIHOME — на головну">${logo(B)}</a><button class="icon-btn" type="button" data-drawer-close aria-label="Закрити меню">${i('x')}</button></div>
      <div class="drawer__body">
        <button class="input" type="button" data-search-open style="display:flex;align-items:center;gap:10px;color:var(--ink-500);margin:12px 0 4px">${i('search')}Пошук меблів</button>
        <ul class="mnav">
          ${tops.map(s => { const c = by[s]; const kids = c.children.map(k => by[k]).filter(k => k.ids.length); return kids.length ? `<li><details><summary>${esc(c.name)}${i('plus')}</summary><ul><li><a href="${B}${s}/">Усі ${esc(c.name.toLowerCase())}</a></li>${kids.map(k => `<li><a href="${B}${k.slug}/">${esc(k.name)}</a></li>`).join('')}</ul></details></li>` : `<li><a href="${B}${s}/">${esc(c.name)}${i('chev-r')}</a></li>`; }).join('')}
          <li><a href="${B}mebli-v-naiavnosti/">Меблі в наявності${i('chev-r')}</a></li>
          <li><a href="${B}tkanyny/">Тканини${i('chev-r')}</a></li>
          <li><a href="${B}indyvidualni-zamovlennia/">Індивідуальне замовлення${i('chev-r')}</a></li>
          <li><a class="is-sale" href="${B}rozprodazh/">Розпродаж${i('chev-r')}</a></li>
        </ul>
        <div class="mnav-info">
          ${INFO_NAV.filter(x => !['indyvidualni-zamovlennia', 'dohovir-publichnoi-oferty', 'polityka-konfidentsiinosti'].includes(x[0])).map(([u, t]) => `<a href="${B}${u}/">${t}</a>`).join('')}
        </div>
        <div class="mcontacts">
          ${SITE.phones.map(p => `<a class="tel" href="tel:${p.tel}">${p.label}</a>`).join('')}
          <span class="muted" style="font-size:.8rem">${SITE.hours.map(h => `${h[0]}: ${h[1]}`).join(' · ')}</span>
          <div class="phone-dd__msg"><a class="btn btn--viber btn--sm" href="${SITE.viber}">${i('viber')}Viber</a><a class="btn btn--tg btn--sm" href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a></div>
        </div>
      </div>
      <div class="drawer__foot"><button class="btn btn--block" type="button" data-modal="callback">${i('phone')}Замовити дзвінок</button></div>
    </div>
  </div>`;
}

function cartDrawer(B) {
  return `<div class="drawer drawer--right" id="cart-drawer" aria-hidden="true">
    <div class="drawer__scrim" data-drawer-close></div>
    <div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <div class="drawer__head"><h2 class="drawer__title" id="cart-title">Кошик</h2><button class="icon-btn" type="button" data-drawer-close aria-label="Закрити кошик">${i('x')}</button></div>
      <div class="drawer__body"></div>
      <div class="drawer__foot" hidden>
        <div data-cart-discount></div>
        <div class="cart-sum"><span>Разом</span><strong data-cart-total>0 грн</strong></div>
        <a class="btn btn--dark btn--lg btn--block" href="${B}checkout/">Оформити замовлення${i('arrow', 'i-arrow')}</a>
        <button class="btn btn--outline btn--block mt-1" type="button" data-modal="quick">Замовити в 1 клік — без форми</button>
      </div>
    </div>
  </div>`;
}

function footer(B, ctx) {
  return `<footer class="footer">
    <div class="container">
      <div class="footer__cta">
        <h2>Не знайшли потрібний розмір чи колір?<br><span style="color:var(--sand)">Виготовимо під ваш простір.</span></h2>
        <div class="btns">
          <button class="btn btn--lg" type="button" data-modal="custom">Розрахувати вартість${i('arrow', 'i-arrow')}</button>
          <a class="btn btn--ghost-light btn--lg" href="tel:${SITE.phones[0].tel}">${i('phone')}${SITE.phones[0].label}</a>
        </div>
      </div>
      <div class="footer__grid">
        <div>
          <a class="logo" href="${B}" aria-label="VIHOME — на головну">${logo(B)}</a>
          <p class="footer__tag">Твої сучасні меблі. Інтернет-магазин і власне виробництво диванів, ліжок, столів та стільців.</p>
          <div class="socials">${SITE.socials.map(([k, u, t]) => `<a href="${u}" ${u.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${t}">${i(k)}</a>`).join('')}</div>
        </div>
        <div>
          <h3>Каталог</h3>
          <ul>
            <li><a href="${B}dyvany/">Дивани</a></li>
            <li><a href="${B}lizhka/">Ліжка</a></li>
            <li><a href="${B}g96767922-matracy/">Матраци</a></li>
            <li><a href="${B}g82869109-stoly/">Обідні столи</a></li>
            <li><a href="${B}g82869163-stulya-kresla/">Стільці та крісла</a></li>
            <li><a href="${B}g100922635-obedennye-komplekty-dereva/">Обідні комплекти</a></li>
            <li><a href="${B}mebli-dlia-kafe/">Меблі для закладів</a></li>
            <li><a href="${B}mebli-v-naiavnosti/">Меблі в наявності</a></li>
            <li><a href="${B}tkanyny/">Тканини</a></li>
          </ul>
        </div>
        <div>
          <h3>Покупцям</h3>
          <ul>
            ${INFO_NAV.filter(x => !['pokuptsiu', 'dohovir-publichnoi-oferty', 'polityka-konfidentsiinosti', 'contacts'].includes(x[0])).map(([u, t]) => `<li><a href="${B}${u}/">${t}</a></li>`).join('')}
          </ul>
        </div>
        <div>
          <h3>Контакти</h3>
          <div class="footer__contacts">
            ${SITE.phones.map(p => `<a class="tel" href="tel:${p.tel}">${p.label}</a>`).join('')}
            <a href="mailto:${SITE.email}">${SITE.email}</a>
            <span>${SITE.hours.map(h => `${h[0]}: ${h[1]}`).join('<br>')}</span>
            <div class="footer__addr">${i('pin')}<span>${SITE.address}<br><a href="${B}contacts/" style="text-decoration:underline">Мапа проїзду</a></span></div>
          </div>
        </div>
      </div>
      <div class="footer__bottom">
        <span>© 2018—<span data-year>2026</span> VIHOME · Інтернет-магазин сучасних меблів</span>
        <nav aria-label="Юридична інформація"><a href="${B}dohovir-publichnoi-oferty/">Публічна оферта</a><a href="${B}polityka-konfidentsiinosti/">Політика конфіденційності</a><a href="${B}obmen-i-vozvrat/">Гарантія та повернення</a></nav>
        <div class="pay-logos" aria-label="Способи оплати"><span>WayForPay</span><span>monobank</span><span>ПриватБанк</span></div>
      </div>
    </div>
  </footer>`;
}

function overlays(B) {
  return `
  <div class="modal" id="lead-modal" aria-hidden="true">
    <div class="modal__scrim" data-modal-close></div>
    <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button class="modal__close" type="button" data-modal-close aria-label="Закрити">${i('x')}</button>
      <div class="modal__content"></div>
    </div>
  </div>
  <div class="search" id="search" aria-hidden="true" role="dialog" aria-label="Пошук">
    <div class="drawer__scrim" data-search-close style="opacity:1"></div>
    <div class="search__panel">
      <div class="container">
        <form class="search__form" role="search">
          ${i('search')}
          <label class="sr-only" for="search-input">Пошук по каталогу</label>
          <input id="search-input" type="search" placeholder="Диван Бродвей, ліжко 160×200, стіл з дуба…" autocomplete="off">
          <button class="icon-btn" type="button" data-search-close aria-label="Закрити пошук">${i('x')}</button>
        </form>
        <div class="search__hint">Популярне:
          <div class="search__pop">
            <a class="chip" href="${B}g106475900-uglovye-divany/">Кутові дивани</a>
            <a class="chip" href="${B}miaki-lizhka/">М’які ліжка</a>
            <a class="chip" href="${B}dereviani-obidni-stoly-z-duba/">Столи з дуба</a>
            <a class="chip" href="${B}g82869942-derevyannye-stulya/">Дерев’яні стільці</a>
            <a class="chip" href="${B}mebli-v-naiavnosti/">В наявності</a>
          </div>
        </div>
        <div class="search__results" aria-live="polite"></div>
      </div>
    </div>
  </div>
  <aside class="fab" aria-label="Швидкий зв’язок">
    <div class="fab__list" id="fab-list">
      <button type="button" data-modal="callback"><span class="dot" style="background:var(--ink)">${i('phone')}</span>Передзвоніть мені</button>
      <a href="${SITE.telegram}" target="_blank" rel="noopener"><span class="dot" style="background:#229ed9">${i('telegram')}</span>Telegram</a>
      <a href="${SITE.viber}"><span class="dot" style="background:#7360f2">${i('viber')}</span>Viber</a>
    </div>
    <button class="fab__btn" type="button" aria-expanded="false" aria-controls="fab-list" aria-label="Зв’язатися з нами">${i('chat', 'i-chat')}${i('x', 'i-x')}</button>
  </aside>
  <nav class="mbar" aria-label="Швидкі дії">
    <a href="tel:${SITE.phones[0].tel}">${i('phone')}Дзвінок</a>
    <a href="${SITE.viber}">${i('viber')}Viber</a>
    <a href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a>
    <button type="button" class="mbar__cta" data-modal="custom">${i('pencil')}Розрахунок</button>
  </nav>`;
}

export function page({ B, ctx, title, desc, canonical, body, current, jsonld = [], ogImage, noindex, extraHead = '', scripts = '', bodyClass = '' }) {
  const canon = SITE.origin + '/' + (canonical ? canonical.replace(/^\/|\/$/g, '') + '/' : '');
  const og = ogImage ? (ogImage.startsWith('http') ? ogImage : SITE.origin + '/' + ogImage) : SITE.origin + '/og.jpg';
  const ld = [{
    '@context': 'https://schema.org', '@type': 'FurnitureStore', name: 'VIHOME', url: SITE.origin + '/',
    telephone: SITE.phones.map(p => p.tel), email: SITE.email,
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Залізнична 2 (склад №8)', addressLocality: 'Тячів', addressCountry: 'UA' },
    openingHours: ['Mo-Fr 10:00-18:00', 'Sa 10:00-15:00'],
    sameAs: SITE.socials.filter(s => s[1].startsWith('http')).map(s => s[1]),
    aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.9', reviewCount: '65' }
  }, ...jsonld];
  return `<!DOCTYPE html>
<html lang="uk" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
${noindex ? '<meta name="robots" content="noindex, follow">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="VIHOME">
<meta property="og:locale" content="uk_UA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2B3138">
<link rel="icon" href="${B}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${B}assets/img/apple-touch-icon.png">
<link rel="preload" href="${B}assets/fonts/montserrat-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${B}assets/css/styles.css?v=${ctx.v}">
${extraHead}
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld).replace(/</g, '\\u003c')}</script>
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">Перейти до основного вмісту</a>
${sprite()}
${header(B, ctx, current)}
<main id="main">
${body}
</main>
${footer(B, ctx)}
${menuDrawer(B, ctx)}
${cartDrawer(B)}
${overlays(B)}
<script>window.VIHOME=${JSON.stringify({ base: B, leadEndpoint: ctx.leadEndpoint || '', phones: SITE.phones, viber: SITE.viber, telegram: SITE.telegram })};</script>
${scripts}
<script src="${B}assets/js/app.js?v=${ctx.v}" defer></script>
</body>
</html>`;
}

export const crumbs = (B, items) => `<nav aria-label="Навігаційний ланцюжок"><ol class="crumbs">${items.map((c, k) => k === items.length - 1 ? `<li><span aria-current="page">${esc(c[0])}</span></li>` : `<li><a href="${B}${c[1]}">${esc(c[0])}</a></li>`).join('')}</ol></nav>`;
export const crumbsLd = items => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((c, k) => ({ '@type': 'ListItem', position: k + 1, name: c[0], item: SITE.origin + '/' + (c[1] || '') }))
});
