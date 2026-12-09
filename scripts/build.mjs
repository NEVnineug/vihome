#!/usr/bin/env node
// VIHOME static site generator: data/catalog.json + src/ -> docs/
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { page, crumbs, crumbsLd, esc, fmt, SITE, frameMotif, INFO_NAV, LOGO_SVG } from './layout.mjs';
import { i } from './icons.mjs';
import { CARD_SRC, compact } from './card.mjs';
import { infoPages } from './info.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'docs');
const data = JSON.parse(readFileSync(path.join(ROOT, 'data', 'catalog.json'), 'utf8'));
const site = JSON.parse(readFileSync(path.join(ROOT, 'data', 'site.json'), 'utf8'));
const MEDIA = 'https://vihome.com.ua'; // product galleries are served from the store's media origin

// ---------- prepare ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(path.join(ROOT, 'src'), path.join(OUT, 'assets'), { recursive: true });
writeFileSync(path.join(OUT, 'assets', 'img', 'logo.svg'), LOGO_SVG);
// light CSS minification: comments and whitespace only (selectors and values untouched)
{
  const cssFile = path.join(OUT, 'assets', 'css', 'styles.css');
  const css = readFileSync(cssFile, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,>])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
  writeFileSync(cssFile, css);
}

const V = Date.now().toString(36);
const cardFn = new Function('return ' + CARD_SRC)();
globalThis.window = { VIHOME: { base: '' } };
const card = (p, B) => { window.VIHOME.base = B; return cardFn(compact(p)); };

const cats = data.categories;
const catBy = Object.fromEntries(cats.map(c => [c.slug, c]));
const products = data.products.filter(p => p.img);
const byId = Object.fromEntries(products.map(p => [p.id, p]));
const fabrics = data.fabrics.filter(p => p.img);
const catProducts = c => c.ids.map(id => byId[id]).filter(Boolean);

// category thumbnails (first product of the category with an image, or configured)
const catImg = {};
for (const c of cats) { const pick = site.catImages[c.slug] ? byId[site.catImages[c.slug]] : catProducts(c)[0]; if (pick) catImg[c.slug] = pick.img; }
const ctx = { cats, catImg, v: V, leadEndpoint: site.leadEndpoint || '' };

const write = (rel, html) => {
  const file = path.join(OUT, rel);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
};
const sitemap = [];
// the sitemap lists each page's canonical URL; noindex pages are left out
const emit = (slug, html, prio = 0.6) => {
  write(slug ? `${slug}/index.html` : 'index.html', html);
  if (/<meta name="robots" content="noindex/.test(html)) return;
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  sitemap.push([canon, prio]);
};
const B1 = '../';

const parts = price => price >= 500 ? `<div class="parts">
  <div class="parts__item"><span class="parts__logo parts__logo--mono">mono</span><div><b>4 × ${fmt(Math.ceil(price / 4))} грн</b><span>Покупка частинами monobank</span></div></div>
  ${price >= 300 ? `<div class="parts__item"><span class="parts__logo parts__logo--privat">П24</span><div><b>3 × ${fmt(Math.ceil(price / 3))} грн</b><span>Оплата частинами ПриватБанк</span></div></div>` : ''}
</div>` : '';

const leadBlock = (B, { eyebrow = 'Консультація', title = 'Допоможемо обрати меблі під ваш простір', text = 'Залиште телефон — менеджер підкаже щодо моделі, розміру й тканини, порахує вартість та доставку. Або напишіть у зручний месенджер.', form = 'callback', btn = 'Отримати консультацію' } = {}) => `
<section class="section">
  <div class="container">
    <div class="lead-block reveal">
      ${frameMotif('lead-block__motif')}
      <div class="lead-block__copy">
        <span class="eyebrow">${eyebrow}</span>
        <h2 class="h2">${title}</h2>
        <p class="lead">${text}</p>
        <div class="flex mt-1">
          <a class="btn btn--viber" href="${SITE.viber}">${i('viber')}Viber</a>
          <a class="btn btn--tg" href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a>
        </div>
        <div class="lead-block__contacts">${SITE.phones.slice(0, 2).map(p => `<a href="tel:${p.tel}">${p.label}</a>`).join('')}<span class="muted" style="font-size:.85rem">Пн–Пт 10:00–18:00 · Сб 10:00–15:00</span></div>
      </div>
      <div data-form-wrap>
        <form class="form" data-lead="${form}" novalidate>
          <h3 class="form__title">Зателефонуємо та проконсультуємо</h3>
          <div class="field"><label for="lb-name-${form}">Ваше ім’я</label><input class="input" id="lb-name-${form}" name="name" autocomplete="name" placeholder="Як до вас звертатися"></div>
          <div class="field"><label for="lb-phone-${form}">Телефон *</label><input class="input" id="lb-phone-${form}" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __" required><span class="field__err">Вкажіть номер у форматі +380 XX XXX XX XX</span></div>
          <div class="field"><label for="lb-msg-${form}">Що вас цікавить</label><textarea class="textarea" id="lb-msg-${form}" name="message" placeholder="Наприклад: кутовий диван 300 см, велюр, сірий" style="min-height:84px"></textarea></div>
          <button class="btn btn--dark btn--lg btn--block" type="submit">${btn}${i('arrow', 'i-arrow')}</button>
          <p class="form__note">Натискаючи кнопку, ви погоджуєтесь з <a href="${B}polityka-konfidentsiinosti/">політикою конфіденційності</a>.</p>
        </form>
      </div>
    </div>
  </div>
</section>`;

const stars = () => `<span class="stars" aria-hidden="true">${i('star', 'i--fill').repeat(5).replace(/class="i /g, 'class="i i--fill ')}</span>`;

const reviewCard = r => `<article class="review">
  <div class="stars" role="img" aria-label="Оцінка 5 з 5">${'<svg class="i i--fill" aria-hidden="true"><use href="#i-star"/></svg>'.repeat(5)}</div>
  <p class="review__text">${esc(r.text)}</p>
  <div class="review__who"><span class="review__ava" aria-hidden="true">${esc(r.name.split(/\s+/).map(w => w[0]).slice(0, 2).join(''))}</span><div><b>${esc(r.name)}</b><span>${esc(r.date)}</span></div></div>
</article>`;

// =================== HOME ===================
function home() {
  const B = './';
  const hits = data.hits.map(u => products.find(p => p.src === u)).filter(Boolean);
  const stock = products.filter(p => p.stock && p.price).slice(0, 16);
  const heroP = byId[site.hero.productId];
  const count = c => catProducts(catBy[c]).length;
  const tile = (slug, cls, title, img) => `<a class="cat ${cls} reveal" href="${B}${slug}/">
      <div class="cat__media"><img src="${B}assets/${img || catImg[slug]}" alt="${esc(title)} VIHOME" loading="lazy" width="640" height="480"></div>
      <div class="cat__top"><h3 class="cat__title">${title}</h3><span class="cat__count">${count(slug)} моделей</span></div>
      <span class="cat__go" aria-hidden="true">${i('arrow')}</span></a>`;
  const reviews = data.reviews.filter(r => r.text.length > 60).slice(0, 9);
  const fabricWall = fabrics.slice(0, 8);

  const body = `
<section class="hero">
  <div class="container hero__in">
    <div class="hero__copy">
      <span class="eyebrow">Меблі власного виробництва</span>
      <h1 class="display">Проєктуємо та створюємо меблі <em>на&nbsp;замовлення</em></h1>
      <p class="lead hero__lead">Дивани, ліжка, столи, стільці та крісла — до ваших особистих побажань. Оберіть точний розмір, тканину й колір, а ми виготовимо та доставимо по Україні та ЄС.</p>
      <div class="hero__ctas">
        <button class="btn btn--lg" type="button" data-modal="custom">Розрахувати мій проєкт${i('arrow', 'i-arrow')}</button>
        <a class="btn btn--outline btn--lg" href="${B}dyvany/">Дивитися каталог</a>
      </div>
      <a class="hero__note" href="${B}store-reviews/">${stars()}<span><b>4.9</b> · 65 відгуків покупців</span></a>
    </div>
    <div class="hero__visual">
      <div class="hero__frame">${frameMotif('', 2, true)}</div>
      <img class="hero__img" src="${B}assets/${site.hero.img}" srcset="${B}assets/img/hero-720.webp 720w, ${B}assets/${site.hero.img} 1200w" sizes="(max-width: 900px) 100vw, 50vw" alt="${esc(site.hero.alt)}" width="1200" height="900" fetchpriority="high">
      ${heroP ? `<a class="hero__tag" href="${B}${heroP.slug}/"><small>Хіт продажу</small><strong>${esc(heroP.name)}</strong><span>від ${fmt(heroP.price)} грн</span></a>` : ''}
      <div class="hero__swatches" aria-hidden="true"><i style="background:#2f3d63"></i><i style="background:#9a8f80"></i><i style="background:#d9cbb6"></i><i style="background:#4b5a45"></i>&nbsp;Тканина на вибір</div>
    </div>
  </div>
</section>

<section class="trust" aria-label="Наші переваги">
  <div class="container">
    <ul class="trust__list">
      <li class="trust__item">${i('factory')}<div><b>Власне виробництво</b><span>Чесні ціни та оперативне виготовлення</span></div></li>
      <li class="trust__item">${i('ruler')}<div><b>Ваш розмір і тканина</b><span>Адаптуємо модель під простір</span></div></li>
      <li class="trust__item">${i('truck')}<div><b>Доставка по Україні та ЄС</b><span>В наявності — 2–4 дні</span></div></li>
      <li class="trust__item">${i('parts')}<div><b>Оплата частинами</b><span>monobank до 4, ПриватБанк до 3 платежів</span></div></li>
      <li class="trust__item">${i('shield')}<div><b>Гарантія 12 місяців</b><span>Обмін і повернення 14 днів</span></div></li>
    </ul>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head section-head--row reveal">
      <div><span class="eyebrow">Каталог</span><h2 class="h2">Усе для дому — <em class="mark">в одному стилі</em></h2></div>
      <a class="link-arrow" href="${B}mebli-v-naiavnosti/">Меблі в наявності ${i('arrow')}</a>
    </div>
    <div class="cats">
      ${tile('dyvany', 'cat--a', 'Дивани', site.catTiles.dyvany)}
      ${tile('lizhka', 'cat--b cat--sand', 'Ліжка', site.catTiles.lizhka)}
      ${tile('g100922635-obedennye-komplekty-dereva', 'cat--c', 'Обідні комплекти', site.catTiles.komplekty)}
      ${tile('g82869109-stoly', 'cat--b', 'Обідні столи', site.catTiles.stoly)}
      ${tile('g82869163-stulya-kresla', 'cat--c cat--sand', 'Стільці та крісла', site.catTiles.stiltsi)}
      ${tile('g96767922-matracy', 'cat--w', 'Матраци', site.catTiles.matracy)}
      ${tile('mebli-dlia-kafe', 'cat--w cat--sand', 'Меблі для кафе, ресторанів та офісів', site.catTiles.horeca)}
    </div>
  </div>
</section>

<section class="section section--white" id="hits">
  <div class="container">
    <div class="section-head section-head--row reveal">
      <div><span class="eyebrow">Популярне</span><h2 class="h2">Моделі, які обирають найчастіше</h2></div>
      <div class="flex">
        <div class="tabs" role="tablist" aria-label="Добірки товарів" data-tabs>
          <button type="button" role="tab" aria-selected="true" aria-controls="tab-hits" id="t-hits">Хіти продажу</button>
          <button type="button" role="tab" aria-selected="false" aria-controls="tab-stock" id="t-stock" tabindex="-1">В наявності</button>
        </div>
        <div class="rail__nav"><button class="rail__btn" type="button" data-rail-prev aria-label="Попередні">${i('arrow-left')}</button><button class="rail__btn" type="button" data-rail-next aria-label="Наступні">${i('arrow')}</button></div>
      </div>
    </div>
    <div id="tab-hits" role="tabpanel" aria-labelledby="t-hits"><div class="rail"><div class="rail__track" tabindex="0">${hits.map(p => card(p, B)).join('')}</div></div></div>
    <div id="tab-stock" role="tabpanel" aria-labelledby="t-stock" hidden><div class="rail"><div class="rail__track" tabindex="0">${stock.map(p => card(p, B)).join('')}</div></div></div>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div class="split__media reveal">
      <span class="frame" aria-hidden="true"></span>
      <img src="${B}assets/${site.custom.img}" alt="${esc(site.custom.alt)}" loading="lazy" width="1000" height="800">
    </div>
    <div class="split__body reveal reveal-d1">
      <span class="eyebrow">Індивідуальна кастомізація</span>
      <h2 class="h2">Ваш дім унікальний — <em class="mark">меблі теж</em></h2>
      <p class="lead">Дім — це більше, ніж просто стіни. Тому кожну модель VIHOME можна адаптувати саме під себе.</p>
      <ol class="steps3">
        <li>${i('ruler')}<div><b>Точний розмір</b><span>Оберіть ширину, глибину чи розмір спального місця під ваш простір.</span></div></li>
        <li>${i('fabric')}<div><b>Тканина, колір, текстура</b><span>Велюр, рогожка, букле, шеніл — надішлемо фото й відео тканин при різному освітленні.</span></div></li>
        <li>${i('sparkle')}<div><b>Деталі, що роблять меблі вашими</b><span>Механізм, ніжки, наповнення, декоративні подушки.</span></div></li>
      </ol>
      <div class="flex">
        <button class="btn btn--dark btn--lg" type="button" data-modal="custom">Розрахувати вартість${i('arrow', 'i-arrow')}</button>
        <button class="btn btn--outline btn--lg" type="button" data-modal="fabric">Підібрати тканину</button>
      </div>
    </div>
  </div>
</section>

<section class="section section--dark">
  <div class="container">
    <div class="section-head section-head--row reveal">
      <div><span class="eyebrow">Індивідуальне замовлення</span><h2 class="h2">Від ідеї до доставки — <em class="mark">повний супровід</em></h2></div>
      <a class="link-arrow" href="${B}indyvidualni-zamovlennia/">Як це працює ${i('arrow')}</a>
    </div>
    <ol class="process reveal">
      <li><h3>Надсилаєте ідею</h3><p>Фото чи картинки з Pinterest, ескіз, креслення або 3D-модель — у месенджер чи на пошту.</p></li>
      <li><h3>Пропозиція за 3 робочі дні</h3><p>Кілька варіантів виконання з описом матеріалів, вартістю та термінами.</p></li>
      <li><h3>3D-візуалізація</h3><p>Ви чітко бачите результат і як меблі виглядатимуть у вашому інтер’єрі.</p></li>
      <li><h3>Пробний зразок</h3><p>Створюємо зразок для вашого схвалення, щоб усе відповідало очікуванням.</p></li>
      <li><h3>Виготовлення й доставка</h3><p>Індивідуальні проєкти — 30–60 днів. Пакуємо та доставляємо до дверей.</p></li>
    </ol>
    <div class="flex mt-5 reveal">
      <button class="btn btn--lg" type="button" data-modal="custom">Надіслати свою ідею${i('arrow', 'i-arrow')}</button>
      <div class="ways">
        <span class="way">${i('image')}За фото з Pinterest</span>
        <span class="way">${i('pencil')}За ескізом чи кресленням</span>
        <span class="way">${i('cube')}За 3D-моделлю</span>
      </div>
    </div>
  </div>
</section>

<section class="section section--sand">
  <div class="container fabrics">
    <div class="stack-lg reveal">
      <div class="section-head" style="margin:0"><span class="eyebrow">Тканини</span><h2 class="h2">${fabrics.length} колекцій меблевих тканин від перевірених брендів</h2>
      <p class="lead">Unitex, Dekora Group, ARTEKS, DIVOTEX, EximTextil, Toptextil та інші. Допоможемо підібрати матеріал за відтінком, фактурою та практичними властивостями.</p></div>
      <div class="chips">
        <span class="chip">Велюр</span><span class="chip">Букле</span><span class="chip">Рогожка</span><span class="chip">Жакард</span>
        <span class="chip">${i('shield')}Антикіготь</span><span class="chip">${i('sparkle')}Водовідштовхувальні</span><span class="chip">До 210 000 циклів зносостійкості</span>
      </div>
      <div class="flex">
        <button class="btn btn--dark btn--lg" type="button" data-modal="fabric">Отримати фото тканин у месенджер</button>
        <a class="link-arrow" href="${B}tkanyny/">Усі тканини ${i('arrow')}</a>
      </div>
    </div>
    <div class="fabric-wall reveal reveal-d1">
      ${fabricWall.map(f => `<a href="${B}${f.slug}/"><img src="${B}assets/${f.img}" alt="${esc(f.name)}" loading="lazy" width="300" height="300"><span>${esc(f.name.replace('Меблева тканина ', ''))}</span></a>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="reviews-head reveal">
      <div class="score"><span class="score__num">4.9</span><div class="score__meta">${stars()}<span>65 відгуків покупців</span></div></div>
      <p class="lead" style="max-width:520px">Покупці відзначають якість матеріалів, точність розмірів і кольору та допомогу менеджерів у виборі тканини.</p>
      <div class="flex"><a class="btn btn--outline" href="${B}store-reviews/">Усі відгуки</a><div class="rail__nav"><button class="rail__btn" type="button" data-rail-prev aria-label="Попередні відгуки">${i('arrow-left')}</button><button class="rail__btn" type="button" data-rail-next aria-label="Наступні відгуки">${i('arrow')}</button></div></div>
    </div>
    <div class="rail reviews-rail reveal"><div class="rail__track" tabindex="0" role="region" aria-label="Відгуки покупців">${reviews.map(reviewCard).join('')}</div></div>
  </div>
</section>

<section class="section section--white">
  <div class="container">
    <div class="b2b reveal">
      <div class="b2b__media"><img src="${B}assets/${site.b2b.img}" alt="${esc(site.b2b.alt)}" loading="lazy" width="1000" height="700"></div>
      <div class="b2b__body">
        <span class="eyebrow">Співпраця</span>
        <h2 class="h2">Для дизайнерів, HoReCa та бізнесу</h2>
        <div class="b2b__who"><span>Дизайнери й архітектори</span><span>Кафе, ресторани, готелі</span><span>Будівельні компанії</span><span>Корпоративні клієнти</span></div>
        <ul class="checks">
          <li>Спеціальні ціни зі знижками на весь асортимент</li>
          <li>3D-моделі наших меблів для ваших проєктів</li>
          <li>Виготовлення за 3D-моделями, проєктами та фото</li>
          <li>Постійна підтримка та допомога в підборі меблів</li>
        </ul>
        <div class="flex"><button class="btn btn--lg" type="button" data-modal="b2b">Обговорити проєкт${i('arrow', 'i-arrow')}</button><a class="btn btn--ghost-light btn--lg" href="${B}mebli-dlia-kafe/">Меблі для закладів</a></div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head section-head--row reveal">
      <div><span class="eyebrow">Покупцям</span><h2 class="h2">Прозорі умови доставки та оплати</h2></div>
      <a class="link-arrow" href="${B}oplata-i-dostavka/">Усі умови ${i('arrow')}</a>
    </div>
    <div class="info-grid reveal">
      <div class="info-cell">${i('truck')}<h3>Терміни</h3>
        <ul class="terms"><li><span>Меблі в наявності</span><b>2–4 дні</b></li><li><span>Під замовлення</span><b>10–40 днів</b></li><li><span>Індивідуальні проєкти</span><b>30–60 днів</b></li><li><span>Самовивіз</span><b>безкоштовно</b></li></ul></div>
      <div class="info-cell">${i('card')}<h3>Оплата</h3>
        <ul class="terms"><li><span>Онлайн карткою</span><b>WayForPay, mono</b></li><li><span>Післяплата</span><b>Нова пошта</b></li><li><span>Безготівково</span><b>на рахунок ФОП</b></li><li><span>Частинами</span><b>до 4 платежів</b></li></ul></div>
      <div class="info-cell">${i('globe')}<h3>Доставка в Європу</h3>
        <p class="muted" style="font-size:.9rem">В середньому 3–5 робочих днів. Ретельне пакування: плівка, гофра, захист кутів. Вартість — індивідуально.</p>
        <div class="countries">${['Польща', 'Чехія', 'Словаччина', 'Німеччина', 'Румунія', 'Угорщина', 'Італія', '+ інші країни ЄС'].map(c => `<span>${c}</span>`).join('')}</div>
        <a class="link-arrow" href="${B}mizhnarodna-dostavka/">Міжнародна доставка ${i('arrow')}</a></div>
    </div>
    <div class="tiers mt-4 reveal">
      <div class="tier"><span class="eyebrow">Гнучкі знижки</span><span class="tier__pct">5%</span><span class="tier__sum">при замовленні від 50 000 грн</span></div>
      <div class="tier"><span class="eyebrow">&nbsp;</span><span class="tier__pct">7%</span><span class="tier__sum">від 80 000 грн</span></div>
      <div class="tier tier--top"><span class="eyebrow">&nbsp;</span><span class="tier__pct">10%</span><span class="tier__sum">від 120 000 грн · <a href="${B}systema-znyzhok/" style="text-decoration:underline">умови</a></span></div>
    </div>
  </div>
</section>

<section class="section section--white">
  <div class="container split">
    <div class="split__body reveal">
      <span class="eyebrow">Про VIHOME</span>
      <h2 class="h2">Сучасні дизайнерські меблі, створені <em class="mark">саме для вас</em></h2>
      <p class="lead">Ми створюємо меблі з любов’ю до дизайну, функціональності та комфорту. Кожен виріб розробляється так, щоб ідеально вписатися у ваш простір і залишатися красивим та зручним не лише в перші тижні, а й роками.</p>
      <ul class="checks">
        <li>Власне виробництво — висока якість, чесні ціни та оперативне виготовлення</li>
        <li>Працюємо з дизайнерами: 3D-візуалізації та виготовлення за кресленнями</li>
        <li>Повний супровід — від ідеї до доставки й монтажу</li>
      </ul>
      <a class="link-arrow" href="${B}o-nas/">Більше про нас ${i('arrow')}</a>
    </div>
    <div class="split__media reveal reveal-d1"><span class="frame" aria-hidden="true"></span><img src="${B}assets/${site.about.img}" alt="${esc(site.about.alt)}" loading="lazy" width="1000" height="800"></div>
  </div>
</section>

${leadBlock(B, { eyebrow: 'Безкоштовна консультація', title: 'VIHOME — ваш дім, <em class="mark">ваш стиль</em>' })}
`;
  emit('', page({
    B, ctx, current: '', canonical: '',
    title: 'VIHOME — сучасні меблі від виробника: дивани, ліжка, столи та стільці на замовлення',
    desc: 'Інтернет-магазин сучасних меблів VIHOME: дивани, ліжка, обідні столи, стільці та матраци власного виробництва. Ваш розмір і тканина, доставка по Україні та ЄС, оплата частинами. ☎ 097 373-20-10',
    ogImage: 'assets/' + site.hero.img,
    body
  }), 1.0);
}

// =================== CATALOG ===================
const CAT_LEAD = {
  dyvany: 'Прямі, кутові та П-подібні дивани власного виробництва. Виготовляємо в потрібному розмірі й тканині — велюр, рогожка, букле, шеніл.',
  lizhka: 'М’які та дитячі ліжка, приліжкові тумби. Кожну модель можна адаптувати під ваш розмір, тканину та колір.',
  'g96767922-matracy': 'Пружинні матраци Pocket Spring і безпружинні моделі для здорового сну.',
  'g82869109-stoly': 'Дерев’яні обідні столи з бука, ясеня й дуба та столи на металевих ніжках. Можливе виготовлення в потрібному розмірі.',
  'g82869163-stulya-kresla': 'Дерев’яні та м’які стільці, крісла й барні стільці — підберемо тканину та колір під ваш інтер’єр.',
  'g100922635-obedennye-komplekty-dereva': 'Готові поєднання столу та стільців в одному стилі для кухні й вітальні.',
  'mebli-dlia-kafe': 'Дивани, столи, стільниці, опори та каркаси для кафе, ресторанів і офісів. Для бізнесу — спеціальні ціни та супровід проєкту.',
  'mebli-v-naiavnosti': 'Меблі, які вже готові до відправки: доставка 2–4 дні по Україні.',
  rozprodazh: 'Меблі зі знижкою. Кількість обмежена — уточнюйте наявність у менеджера.'
};
const CAT_TITLE = {
  dyvany: 'Дивани від виробника — купити диван на замовлення | VIHOME',
  lizhka: 'М’які ліжка від виробника — купити ліжко | VIHOME',
  'g96767922-matracy': 'Ортопедичні матраци Pocket Spring та безпружинні | VIHOME',
  'g82869109-stoly': 'Обідні столи з дерева та на металевих ніжках | VIHOME',
  'g82869163-stulya-kresla': 'Стільці та крісла для кухні й вітальні | VIHOME',
  'g100922635-obedennye-komplekty-dereva': 'Обідні комплекти: стіл і стільці від виробника | VIHOME',
  'mebli-dlia-kafe': 'Меблі для кафе, ресторанів та офісів від виробника | VIHOME'
};

function seoBlock(text, title) {
  if (!text || text.length < 200) return '';
  const paras = text.split(/\n+/).map(s => s.trim()).filter(Boolean);
  // the first short line is the article's own heading — use it as the block title instead of repeating the H1
  if (paras[0].length < 90 && !/[.!?]$/.test(paras[0])) title = paras.shift();
  const body = paras.map(p => p.length < 80 && !/[.!?]$/.test(p) ? `<h3>${esc(p)}</h3>` : `<p>${esc(p)}</p>`).join('');
  return `<div class="seo-text"><div><span class="eyebrow">Корисно знати</span><h2 class="h3 mt-2">${esc(title)}</h2></div><div><div class="seo-text__body prose">${body}</div><button class="link-arrow mt-2" type="button" data-expand aria-expanded="false">Читати повністю</button></div></div>`;
}

function catalogPage({ slug, name, h1, list, parent, children = [], lead, title, desc, seo, prio = 0.8 }) {
  const B = B1;
  const crumbItems = [['Головна', ''], ...(parent ? [[catBy[parent].name, parent + '/']] : []), [name, slug + '/']];
  const stockN = list.filter(p => p.stock).length;
  const INITIAL = 24;
  const kids = children.map(k => catBy[k]).filter(k => k && catProducts(k).length);
  const siblings = !kids.length && parent ? catBy[parent].children.map(k => catBy[k]).filter(k => catProducts(k).length) : [];
  const chipsCats = kids.length ? kids : siblings;
  const subcats = chipsCats.length ? `<div class="subcats" aria-label="Підкатегорії">${parent && !kids.length ? `<a class="subcat" href="${B}${parent}/"><img src="${B}assets/${catImg[parent]}" alt="" width="52" height="52" loading="lazy"><span>Усі<small>${catProducts(catBy[parent]).length} моделей</small></span></a>` : ''}${chipsCats.map(k => `<a class="subcat${k.slug === slug ? ' is-active' : ''}" href="${B}${k.slug}/"${k.slug === slug ? ' aria-current="page"' : ''}><img src="${B}assets/${catImg[k.slug]}" alt="" width="52" height="52" loading="lazy"><span>${esc(k.name)}<small>${catProducts(k).length} моделей</small></span></a>`).join('')}</div>` : '';
  const promo = `<div class="promo-card"><div class="promo-card__body"><span class="eyebrow">Немає потрібного розміру?</span><h3>Виготовимо модель за вашими параметрами</h3><p>Розмір, тканина, колір — пропозиція з варіантами за 3 робочі дні.</p><button class="btn btn--sm" type="button" data-modal="custom">Розрахувати</button></div><div class="promo-card__media">${frameMotif()}</div></div>`;
  const data = list.map(compact);
  const body = `
<div class="container">
  ${crumbs(B, crumbItems)}
  <header class="page-head">
    <div class="page-head__row">
      <div><h1 class="h1">${esc(h1)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div>
      <div class="page-head__meta"><b style="color:var(--ink)" data-count>${list.length}</b> моделей${stockN ? ` · <span style="color:var(--ok)">${stockN} в наявності</span>` : ''}</div>
    </div>
    ${subcats}
  </header>
  <h2 class="sr-only">Товари</h2>
  <div data-catalog data-initial="${INITIAL}">
    <div class="toolbar">
      <div class="toolbar__left">
        <button class="btn btn--outline btn--sm filter-btn" type="button" data-drawer="filters-drawer">${i('filter')}Фільтри</button>
        ${stockN ? `<button class="chip" type="button" data-avail="stock" aria-pressed="false">В наявності <span class="count">${stockN}</span></button><button class="chip" type="button" data-avail="order" aria-pressed="false">Під замовлення <span class="count">${list.length - stockN}</span></button>` : ''}
        <div class="price-filter"><label class="sr-only" for="pmin">Ціна від</label><input class="input" id="pmin" type="number" inputmode="numeric" min="0" placeholder="Ціна від" data-min><span class="muted">—</span><label class="sr-only" for="pmax">Ціна до</label><input class="input" id="pmax" type="number" inputmode="numeric" min="0" placeholder="до, грн" data-max></div>
      </div>
      <div class="toolbar__right">
        <span class="toolbar__count"><span data-count>${list.length}</span> товарів</span>
        <label class="sr-only" for="sort">Сортування</label>
        <select class="select" id="sort" data-sort><option value="pop">За популярністю</option><option value="asc">Спочатку дешевші</option><option value="desc">Спочатку дорожчі</option></select>
      </div>
    </div>
    <div class="grid-products">${list.slice(0, INITIAL).map((p, k) => (k === 8 ? promo : '') + card(p, B)).join('')}</div>
    <div class="load-more"${list.length > INITIAL ? '' : ' hidden'}>
      <span class="load-more__info">Показано ${Math.min(INITIAL, list.length)} з ${list.length}</span>
      <div class="progress"><i style="width:${Math.min(100, INITIAL / list.length * 100)}%"></i></div>
      <button class="btn btn--outline btn--lg" type="button" data-more>Показати ще</button>
    </div>
    <noscript><p class="mt-3">Повний перелік моделей доступний із увімкненим JavaScript або за телефоном ${SITE.phones[0].label}.</p></noscript>
  </div>
  <template id="promo-tpl">${promo}</template>
  ${seoBlock(seo, h1)}
</div>
<div class="drawer drawer--right filters-sheet" id="filters-drawer" aria-hidden="true">
  <div class="drawer__scrim" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="ft">
    <div class="drawer__head"><h2 class="drawer__title" id="ft">Фільтри</h2><button class="icon-btn" type="button" data-drawer-close aria-label="Закрити">${i('x')}</button></div>
    <div class="drawer__body">
      ${stockN ? `<div class="field"><span class="field__label">Наявність</span><div class="seg"><input type="radio" name="f-avail" id="fa0" value="" checked><label for="fa0">Усі</label><input type="radio" name="f-avail" id="fa1" value="stock"><label for="fa1">В наявності</label><input type="radio" name="f-avail" id="fa2" value="order"><label for="fa2">Під замовлення</label></div></div>` : ''}
      <div class="field"><span class="field__label">Ціна, грн</span><div class="form__row" style="grid-template-columns:1fr 1fr"><input class="input" type="number" inputmode="numeric" placeholder="від" aria-label="Ціна від" data-min><input class="input" type="number" inputmode="numeric" placeholder="до" aria-label="Ціна до" data-max></div></div>
      <div class="field"><label for="sort2">Сортування</label><select class="select" id="sort2" data-sort><option value="pop">За популярністю</option><option value="asc">Спочатку дешевші</option><option value="desc">Спочатку дорожчі</option></select></div>
    </div>
    <div class="drawer__foot"><button class="btn btn--dark btn--lg btn--block" type="button" data-apply>Показати результати</button></div>
  </div>
</div>
${leadBlock(B, { eyebrow: 'Підбір', title: 'Не впевнені, що обрати? <em class="mark">Підкажемо</em>', text: 'Розкажіть про ваш простір і побажання — менеджер запропонує відповідні моделі, розміри та тканини й порахує вартість із доставкою.' })}`;
  const scripts = `<script>window.__CATALOG=${JSON.stringify(data)};window.__CARD=${CARD_SRC};</script>`;
  emit(slug, page({
    B, ctx, current: slug, canonical: slug,
    title: title || `${h1} — купити від виробника | VIHOME`,
    desc: desc || `${h1} від VIHOME: ${list.length} моделей${stockN ? `, ${stockN} в наявності` : ''}. Виготовлення під ваш розмір і тканину, доставка по Україні та ЄС, оплата частинами. ☎ 097 373-20-10`,
    ogImage: list[0] ? 'assets/' + list[0].img : '',
    jsonld: [crumbsLd(crumbItems), { '@context': 'https://schema.org', '@type': 'CollectionPage', name: h1, url: `${SITE.origin}/${slug}/`, mainEntity: { '@type': 'ItemList', numberOfItems: list.length, itemListElement: list.slice(0, 24).map((p, k) => ({ '@type': 'ListItem', position: k + 1, url: `${SITE.origin}/${p.slug}/`, name: p.name })) } }],
    body, scripts
  }), prio);
}

// =================== PRODUCT ===================
const media = (src, size) => MEDIA + src.replace(/\/content\/images\/(\d+)\/[^/]+\//, (m, n) => `/content/images/${n}/${size}/`);

function productPage(p, isFabric = false) {
  const B = B1;
  const prim = catBy[p.primary];
  const crumbItems = [['Головна', '']];
  if (isFabric) crumbItems.push(['Тканини', 'tkanyny/']);
  else if (prim) { if (prim.parent) crumbItems.push([catBy[prim.parent].name, prim.parent + '/']); crumbItems.push([prim.name, prim.slug + '/']); }
  crumbItems.push([p.name, p.slug + '/']);
  const gallery = p.gallery.length ? p.gallery : [];
  const slides = gallery.length
    ? gallery.map((g, k) => `<div class="gallery__slide"><img ${k === 0 ? `src="${media(g, '1000x1000l85nn0')}" fetchpriority="high"` : `data-src="${media(g, '1000x1000l85nn0')}" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="`} data-big="${media(g, '1600x1600l90nn0')}" alt="${esc(p.name)} — фото ${k + 1}" width="1000" height="750"></div>`).join('')
    : `<div class="gallery__slide"><img src="${B}assets/${p.img}" alt="${esc(p.name)}" width="640" height="480"></div>`;
  const thumbs = gallery.length > 1 ? `<div class="gallery__thumbs">${gallery.map((g, k) => `<button class="gallery__thumb" type="button" aria-label="Фото ${k + 1}" aria-current="${k === 0}"><img src="${media(g, '160x160l80nn0')}" alt="" loading="lazy" width="84" height="84"></button>`).join('')}</div>` : '<div></div>';
  const badges = [p.old ? `<span class="tag tag--sale">−${Math.round((1 - p.price / p.old) * 100)}%</span>` : '', p.hit ? '<span class="tag tag--hit">Хіт</span>' : '', p.video ? `<span class="tag tag--video">${i('play')}Відео</span>` : ''].join('');
  const optTitle = t => /^Категорі[яї] тканин/i.test(t) ? 'Категорія тканини' : t;
  const opts = (p.opts || []).filter(g => g.options.length > 0).map(g => {
    const title = optTitle(g.title);
    const fabricHint = title === 'Категорія тканини' ? `<p class="opt__hint">Від категорії залежить ціна. Колір і фактуру оберіть у <a href="${B}tkanyny/">каталозі тканин</a> — або попросіть менеджера надіслати зразки.</p>` : '';
    const act = g.options.find(o => o.a) || g.options[0];
    const num = g.options.every(o => /^\d{1,2}$/.test(o.t));
    const sw = g.options.some(o => o.img);
    return `<div class="opt" data-opt="${esc(title)}"><div class="opt__title">${esc(title)}<span>${esc(act.t)}</span></div><div class="opt__list">${g.options.map(o => `<button type="button" class="opt__btn${num ? ' opt__btn--num' : ''}" data-v="${esc(o.t)}" aria-pressed="${o === act}"${sw && o.img ? ` style="padding:3px;width:46px;height:46px" title="${esc(o.t)}"` : ''}>${sw && o.img ? `<img src="${MEDIA}${o.img}" alt="${esc(o.t)}" width="38" height="38" style="border-radius:2px;object-fit:cover;width:38px;height:38px">` : esc(o.t)}</button>`).join('')}</div>${fabricHint}</div>`;
  }).join('');
  const hasOpts = (p.opts || []).length > 0;
  const prodJson = { id: p.id, name: p.name, url: p.slug + '/', img: 'assets/' + p.img, price: p.price, opts: (p.opts || []).map(g => ({ title: optTitle(g.title), options: g.options.map(o => ({ t: o.t, a: o.a })) })) };
  const specs = p.specs.filter(s => s.length === 2 && s[1]);
  const descHtml = p.desc.length ? p.desc.map(([t, tx], k) => {
    if (t === 'h') return k === 0 && tx.length < 60 ? '' : `<h3>${esc(tx)}</h3>`;
    if (t === 'li') return `<li>${esc(tx)}</li>`;
    return `<p>${esc(tx)}</p>`;
  }).join('').replace(/(<li>.*?<\/li>)+/gs, m => `<ul>${m}</ul>`) : '';
  const related = (prim ? catProducts(prim) : []).filter(x => x.id !== p.id).slice(0, 12);
  const isCustom = !isFabric && ['dyvany', 'lizhka', 'g82869109-stoly', 'mebli-dlia-kafe', 'g82869163-stulya-kresla'].some(c => p.cats.includes(c) || (prim && (prim.parent === c || prim.slug === c)));
  const price = p.price;
  // upholstered items: fabric is part of the choice
  const soft = isFabric || (p.opts || []).some(g => /тканин/i.test(g.title)) || /диван|ліжк|крісл|пуф|подушк|стільц|стілец|банкетк|матрац/i.test(p.name);
  const priceHtml = price
    ? `<span class="price">${hasOpts ? '<small>від</small> ' : ''}${fmt(price)} грн</span>${p.old ? `<s>${fmt(p.old)} грн</s>` : ''}${hasOpts ? `<p>Ціна вказана за обрану конфігурацію. <span data-price-note hidden><b style="color:var(--ink)">Ви змінили параметри — точну вартість підтвердить менеджер.</b></span></p>` : ''}`
    : `<span class="price price--ask" style="font-size:1.4rem">Ціна за запитом</span><p>Вартість залежить від обсягу та категорії — менеджер підкаже актуальну ціну.</p>`;
  const videos = (p.videos || []).slice(0, 2);
  const sections = [
    descHtml && ['opys', 'Опис', `<div class="prose">${descHtml}</div>`],
    specs.length && ['kharakterystyky', 'Характеристики', `<dl class="specs">${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`],
    videos.length && ['video', 'Відео', videos.map((v, k) => `<button class="yt" type="button" data-yt="${esc(v)}" aria-label="Відтворити відео ${k + 1}: ${esc(p.name)}"><img src="https://i.ytimg.com/vi/${esc(v)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><span class="yt__play">${i('play')}</span></button>`).join('')],
    ['dostavka', 'Доставка та оплата', `<div class="grid-2">
      <div class="card-plain stack"><h3 class="h3">${i('truck')} Доставка</h3><ul class="terms"><li><span>Товар в наявності</span><b>2–4 дні</b></li><li><span>Під замовлення</span><b>10–40 днів</b></li><li><span>Нова пошта / попутний транспорт</span><b>за тарифами</b></li><li><span>Самовивіз (Тячів)</span><b>безкоштовно</b></li></ul><a class="link-arrow" href="${B}oplata-i-dostavka/">Детальніше ${i('arrow')}</a></div>
      <div class="card-plain stack"><h3 class="h3">${i('card')} Оплата</h3><ul class="terms"><li><span>Онлайн карткою</span><b>WayForPay, mono</b></li><li><span>Післяплата</span><b>передплата 30–50%</b></li><li><span>monobank частинами</span><b>до 4 платежів</b></li><li><span>ПриватБанк частинами</span><b>до 3 платежів</b></li></ul><a class="link-arrow" href="${B}oplata-chastynamy/">Оплата частинами ${i('arrow')}</a></div>
    </div>`],
    ['garantiia', 'Гарантія та повернення', `<div class="prose"><p>На всі товари надається гарантія <strong>12 місяців</strong> з дня передачі товару. Повернення та обмін товарів належної якості — протягом <strong>14 днів</strong> згідно із Законом «Про захист прав споживачів».</p><p><a href="${B}obmen-i-vozvrat/">Умови гарантії та повернення</a></p></div>`]
  ].filter(Boolean);
  const body = `
<div class="container">
  ${crumbs(B, crumbItems)}
  <div class="product" data-product-page>
    <div class="gallery" tabindex="-1">
      ${thumbs}
      <div class="gallery__main">
        ${badges ? `<div class="pcard__badges">${badges}</div>` : ''}
        <div class="gallery__track" tabindex="0" role="region" aria-label="Фото товару">${slides}</div>
        ${gallery.length > 1 ? `<button class="gallery__arrow gallery__arrow--prev" type="button" aria-label="Попереднє фото">${i('arrow-left')}</button><button class="gallery__arrow gallery__arrow--next" type="button" aria-label="Наступне фото">${i('arrow')}</button><span class="gallery__count">1 / ${gallery.length}</span>` : ''}
      </div>
    </div>
    <div class="buybox">
      <div class="buybox__top">
        <h1>${esc(p.name)}</h1>
        <div class="buybox__meta">
          <span class="avail${p.stock ? ' is-stock' : ''}">${p.stock ? 'В наявності' : (isFabric ? 'Під замовлення' : 'Під замовлення')}</span>
          ${p.sku ? `<span>Артикул: ${esc(p.sku)}</span>` : ''}
          <a href="${B}store-reviews/">★ 4.9 · 65 відгуків магазину</a>
        </div>
      </div>
      <div class="buybox__price">${priceHtml}</div>
      ${opts}
      <div class="buybox__ctas">
        ${price ? `<button class="btn btn--lg" type="button" data-buy>${i('bag')}Купити</button>
        <button class="btn btn--outline" type="button" data-modal="quick" data-product-from>Замовити в 1 клік</button>
        <button class="btn btn--outline" type="button" data-modal="parts" data-product-from>Купити частинами</button>`
        : `<button class="btn btn--lg" type="button" data-modal="${isFabric ? 'fabric' : 'price'}" data-product-from>${isFabric ? 'Отримати фото й відео тканини' : 'Дізнатися ціну'}</button>`}
      </div>
      ${price ? parts(price) : ''}
      <ul class="perks">
        ${isCustom ? `<li>${i('ruler')}<div><b>Виготовлення під ваш розмір</b><span>Можемо змінити розмір, тканину й колір — <button type="button" data-modal="custom" style="text-decoration:underline">розрахувати</button></span></div></li>` : ''}
        <li>${i('truck')}<div><b>Доставка по Україні та в ЄС</b><span>${p.stock ? 'Товар в наявності — відправка за 2–4 дні' : 'Під замовлення — від 10 до 40 днів залежно від товару'}</span></div></li>
        <li>${i('shield')}<div><b>Гарантія 12 місяців</b><span>Обмін і повернення протягом 14 днів</span></div></li>
      </ul>
      <div class="consult">
        ${soft ? `<p><b style="color:var(--ink)">Потрібна порада щодо тканини чи розміру?</b><br>Надішлемо фото та відео тканин при різному освітленні й допоможемо з вибором.</p>` : `<p><b style="color:var(--ink)">Потрібна порада щодо моделі чи розміру?</b><br>Надішлемо додаткові фото й відео та допоможемо з вибором.</p>`}
        <div class="consult__btns"><a class="btn btn--viber btn--sm" href="${SITE.viber}">${i('viber')}Viber</a><a class="btn btn--tg btn--sm" href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a></div>
        <p style="font-size:.82rem">або телефонуйте: <a href="tel:${SITE.phones[0].tel}" style="font-weight:600;color:var(--ink)">${SITE.phones[0].label}</a></p>
      </div>
    </div>
  </div>
  <div class="pinfo">
    <nav class="pinfo__nav" aria-label="Розділи товару">${sections.map(([id, t], k) => `<a href="#${id}"${k === 0 ? ' class="is-active"' : ''}>${t}</a>`).join('')}</nav>
    <div>${sections.map(([id, t, html]) => `<section class="pinfo__sec" id="${id}"><h2>${t}</h2>${html}</section>`).join('')}</div>
  </div>
</div>
${related.length ? `<section class="section section--white mt-5">
  <div class="container">
    <div class="section-head section-head--row"><div><span class="eyebrow">Дивіться також</span><h2 class="h2">${esc(prim ? prim.name : 'Схожі моделі')}</h2></div><div class="flex"><a class="link-arrow" href="${B}${prim.slug}/">Усі моделі ${i('arrow')}</a><div class="rail__nav"><button class="rail__btn" type="button" data-rail-prev aria-label="Попередні">${i('arrow-left')}</button><button class="rail__btn" type="button" data-rail-next aria-label="Наступні">${i('arrow')}</button></div></div></div>
    <div class="rail"><div class="rail__track" tabindex="0" role="region" aria-label="Схожі товари">${related.map(x => card(x, B)).join('')}</div></div>
  </div>
</section>` : ''}
<div class="buybar" aria-hidden="true">
  <div class="container buybar__in">
    <div class="buybar__info"><img src="${B}assets/${p.img}" alt="" width="64" height="48"><div><b>${esc(p.name)}</b>${price ? `<span class="price">${hasOpts ? '<small>від</small> ' : ''}${fmt(price)} грн</span>` : ''}</div></div>
    ${price ? `<button class="btn btn--outline" type="button" data-modal="quick" data-product-from tabindex="-1">В 1 клік</button><button class="btn" type="button" data-buy tabindex="-1">${i('bag')}Купити</button>` : `<button class="btn" type="button" data-modal="${isFabric ? 'fabric' : 'price'}" data-product-from tabindex="-1">${isFabric ? 'Отримати фото' : 'Дізнатися ціну'}</button>`}
  </div>
</div>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Перегляд фото"><button class="lightbox__close" type="button" aria-label="Закрити">${i('x')}</button><div class="lightbox__track"></div><div class="lightbox__count"></div></div>`;
  const descText = (p.desc.find(d => d[0] === 'p') || [])[1] || '';
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku || undefined, brand: { '@type': 'Brand', name: 'VIHOME' },
    image: gallery.slice(0, 5).map(g => media(g, '1000x1000l85nn0')), description: descText.slice(0, 500) || undefined,
    offers: price ? { '@type': 'Offer', priceCurrency: 'UAH', price: String(price), availability: p.stock ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder', url: `${SITE.origin}/${p.slug}/`, seller: { '@type': 'Organization', name: 'VIHOME' } } : undefined };
  emit(p.slug, page({
    B, ctx, canonical: p.src.replace(/^\/|\/$/g, ''),
    title: `${p.name}${price ? ` — купити за ${fmt(price)} грн` : ''} | VIHOME`,
    desc: `${p.name} від VIHOME${price ? ` за ${fmt(price)} грн` : ''}. ${p.stock ? 'В наявності.' : 'Виготовлення під замовлення.'} ${descText ? descText.slice(0, 90).replace(/\s+\S*$/, '') + '…' : 'Доставка по Україні та ЄС, оплата частинами, гарантія 12 місяців.'}`,
    ogImage: 'assets/' + p.img,
    jsonld: [crumbsLd(crumbItems), ld],
    body,
    scripts: `<script>window.__PRODUCT=${JSON.stringify(prodJson).replace(/</g, '\\u003c')};</script>`
  }), 0.6);
}

// =================== FABRICS ===================
function fabricsPage() {
  const B = B1;
  const crumbItems = [['Головна', ''], ['Тканини', 'tkanyny/']];
  const spec = (f, key) => (f.specs.find(s => s[0].startsWith(key)) || [])[1];
  const body = `
<div class="container">
  ${crumbs(B, crumbItems)}
  <header class="info-hero"><div class="info-hero__in">
    <div><span class="eyebrow">Тканини</span><h1 class="h1 mt-2">Меблеві тканини для ваших меблів</h1></div>
    <p class="lead">${fabrics.length} колекцій від Unitex, Dekora Group, ARTEKS, DIVOTEX, EximTextil, Toptextil та інших брендів: велюр, букле, рогожка, жакард. Надішлемо фото й відео тканин при різному освітленні.</p>
  </div></header>
  <div class="fabric-grid">
    ${fabrics.map(f => `<a class="fabric-card reveal" href="${B}${f.slug}/"><div class="fabric-card__img"><img src="${B}assets/${f.img}" alt="${esc(f.name)}" loading="lazy" width="400" height="400"></div><h2 class="h3" style="font-size:1rem">${esc(f.name.replace('Меблева тканина ', ''))}</h2><p>${[spec(f, 'Текстура'), spec(f, 'Зносостійкість'), spec(f, 'Особливості')].filter(Boolean).map(esc).join(' · ') || 'Меблева тканина'}</p></a>`).join('')}
  </div>
</div>
${leadBlock(B, { eyebrow: 'Підбір тканини', title: 'Допоможемо обрати тканину <em class="mark">за відтінком і фактурою</em>', text: 'Опишіть, для яких меблів потрібна тканина та які у вас умови (діти, тварини, сонячна кімната) — надішлемо добірку з фото та відео.', form: 'fabric', btn: 'Отримати добірку' })}`;
  emit('tkanyny', page({ B, ctx, current: 'tkanyny', canonical: 'tkanyny', title: 'Меблеві тканини: велюр, букле, рогожка — каталог | VIHOME', desc: `Каталог меблевих тканин VIHOME: ${fabrics.length} колекцій від Unitex, Dekora Group, ARTEKS, DIVOTEX та інших. Антикіготь, водовідштовхувальні, зносостійкість до 210 000 циклів.`, jsonld: [crumbsLd(crumbItems)], body }), 0.6);
}

// =================== run ===================
home();
const done = new Set();
for (const c of cats) {
  const list = catProducts(c);
  if (!list.length) continue;
  catalogPage({ slug: c.slug, name: c.name, h1: c.h1, list, parent: c.parent, children: c.children, lead: CAT_LEAD[c.slug], title: CAT_TITLE[c.slug], seo: c.seo, prio: c.parent ? 0.7 : 0.9 });
}
catalogPage({ slug: 'mebli-v-naiavnosti', name: 'Меблі в наявності', h1: 'Меблі в наявності', list: products.filter(p => p.stock), lead: CAT_LEAD['mebli-v-naiavnosti'], title: 'Меблі в наявності — відправка за 2–4 дні | VIHOME' });
const sale = products.filter(p => p.cats.includes('rozprodazh'));
if (sale.length) catalogPage({ slug: 'rozprodazh', name: 'Розпродаж', h1: 'Розпродаж меблів', list: sale, lead: CAT_LEAD.rozprodazh, title: 'Розпродаж меблів зі знижкою | VIHOME' });
fabricsPage();
for (const p of products) { if (done.has(p.slug)) continue; done.add(p.slug); productPage(p); }
for (const f of fabrics) { if (done.has(f.slug)) continue; done.add(f.slug); productPage(f, true); }

// info pages
for (const pg of infoPages({ B: B1, data, site })) {
  emit(pg.slug, page({ B: B1, ctx, current: pg.slug, canonical: pg.slug, title: pg.title, desc: pg.desc, body: pg.body, noindex: pg.noindex, jsonld: pg.jsonld || [] }), pg.prio || 0.5);
}

// 404 — порожній інтер'єр: «0» у 404 — дзеркало на стіні, а на місці дивана лише пунктирний контур
const DB = site.deployBase || '/';
const NF_CSS = `
.vh404{position:relative;overflow:hidden;padding-block:clamp(40px,5vw,88px) clamp(56px,7vw,112px)}
.vh404__grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(32px,5vw,80px);align-items:center}
.vh404__text{display:grid;justify-items:start;gap:20px}
.vh404 .lead{max-width:46ch}
.vh404__cta{display:flex;flex-wrap:wrap;gap:12px;margin-top:4px}
.vh404__label{font-size:var(--fs-xs);font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--ink-500);margin-top:8px}
.vh404 .chip{padding:10px 16px;font-size:.85rem}
.vh404 .chip:hover{border-color:var(--ink)}
.vh404__call{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:6px;padding-top:20px;border-top:1px solid var(--line);width:100%;font-size:var(--fs-sm);color:var(--ink-500)}
.vh404__call a{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:1.05rem;color:var(--ink)}
.vh404__call a svg{width:18px;height:18px;color:var(--sand-700)}
.vh404__call a:hover{color:var(--sand-800)}
.vh404__art{position:relative;width:100%;max-width:640px;justify-self:center}
.vh404__art svg{display:block;width:100%;height:auto}
.vh404__ghost{animation:vh404Ants 1.2s linear infinite}
.vh404__shine{animation:vh404Shine 5s var(--ease) infinite}
.vh404__glow{transform-box:fill-box;transform-origin:50% 0;animation:vh404Glow 4s ease-in-out infinite}
.vh404__tag{transform-box:fill-box;transform-origin:50% 0;animation:vh404Swing 3.6s ease-in-out infinite}
.vh404__sw{transform-box:fill-box;transform-origin:0 100%;animation:vh404Fan 6s var(--ease) infinite}
g:nth-child(2)>.vh404__sw{animation-delay:.12s}g:nth-child(3)>.vh404__sw{animation-delay:.24s}g:nth-child(4)>.vh404__sw{animation-delay:.36s}
.vh404__leaf{transform-box:fill-box;transform-origin:50% 100%;animation:vh404Leaf 5s ease-in-out infinite}
@keyframes vh404Ants{to{stroke-dashoffset:-20}}
@keyframes vh404Shine{0%,55%{transform:translateX(-90px)}85%,100%{transform:translateX(90px)}}
@keyframes vh404Glow{0%,100%{opacity:.55}50%{opacity:.9}}
@keyframes vh404Swing{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes vh404Fan{0%,100%{transform:rotate(0)}40%,60%{transform:rotate(-14deg)}}
@keyframes vh404Leaf{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
@media (max-width:960px){.vh404__grid{grid-template-columns:1fr}.vh404__art{order:-1;max-width:560px}}
@media (max-width:560px){.vh404__cta .btn{flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){.vh404 *{animation:none!important}}
`.replace(/\n/g, '');

const NF_ART = `<svg viewBox="0 0 600 460" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="vh404Wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf6f1"/><stop offset="1" stop-color="#f5ece2"/></linearGradient>
<linearGradient id="vh404Glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef1f3"/><stop offset=".55" stop-color="#dfe4e8"/><stop offset="1" stop-color="#cfd5db"/></linearGradient>
<linearGradient id="vh404Light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd9c4" stop-opacity=".9"/><stop offset="1" stop-color="#ecd9c4" stop-opacity="0"/></linearGradient>
<clipPath id="vh404Mirror"><ellipse cx="300" cy="190" rx="44" ry="60"/></clipPath>
</defs>
<path d="M24 372V112L576 24V372Z" fill="url(#vh404Wall)"/><path d="M24 372H576V440H24Z" fill="#fbf9f6"/>
<path d="M24 440V112L576 24v118M576 352v88H24" fill="none" stroke="#dab28c" stroke-width="2.5"/>
<path d="M24 372H576" stroke="#d6cec3" stroke-width="1.5"/>
<g stroke="#e7e1d9" stroke-width="1.2"><path d="M70 440l40-68M170 440l20-68M300 440v-68M430 440l-20-68M530 440l-40-68"/></g>
<!-- floor lamp -->
<path class="vh404__glow" d="M82 180 L52 340 H150 L108 180Z" fill="url(#vh404Light)"/>
<path d="M42 372h40M62 372V150c0-22 14-32 34-30" fill="none" stroke="#2b3138" stroke-width="3" stroke-linecap="round"/>
<path d="M82 160h30l8 20h-46Z" fill="#2b3138"/>
<!-- 404 on the wall: zero is a mirror -->
<g font-family="Montserrat,system-ui,sans-serif" font-weight="300" font-size="156" fill="#2b3138" text-anchor="middle"><text x="182" y="246">4</text><text x="418" y="246">4</text></g>
<circle cx="300" cy="104" r="3.5" fill="#b38559"/>
<path d="M300 104 L276 136M300 104 L324 136" stroke="#b38559" stroke-width="1.6"/>
<ellipse cx="300" cy="190" rx="52" ry="68" fill="#dab28c"/>
<ellipse cx="300" cy="190" rx="44" ry="60" fill="url(#vh404Glass)"/>
<g clip-path="url(#vh404Mirror)"><path d="M248 230 L300 150 H330 L278 250Z" fill="#fff" opacity=".18"/><g class="vh404__shine"><path d="M282 120 L300 120 L262 270 L244 270Z" fill="#fff" opacity=".65"/></g><path d="M256 228h88v40h-88Z" fill="#f5ece2" opacity=".5"/></g>
<!-- ghost sofa -->
<g class="vh404__ghost" fill="none" stroke="#b38559" stroke-width="2" stroke-dasharray="8 12" stroke-linecap="round">
<path d="M176 336v-46a14 14 0 0 1 14-14h220a14 14 0 0 1 14 14v46"/>
<path d="M160 366v-54a16 16 0 0 1 32 0v54M408 366v-54a16 16 0 0 1 32 0v54M192 330h216M160 366h280"/>
</g>
<path d="M160 398H440M160 390v16M440 390v16" stroke="#b38559" stroke-width="1.4"/>
<rect x="268" y="388" width="64" height="20" rx="3" fill="#fbf9f6"/>
<text x="300" y="403" text-anchor="middle" font-family="Montserrat,system-ui,sans-serif" font-weight="600" font-size="12" fill="#8a6238">? см</text>
<g class="vh404__tag"><path d="M432 352 L462 384" stroke="#b38559" stroke-width="1.2"/><g transform="translate(446 382) rotate(6)"><rect width="114" height="42" rx="4" fill="#fff" stroke="#d6cec3"/><circle cx="12" cy="21" r="3" fill="#d6cec3"/><text x="22" y="18" font-family="Montserrat,system-ui,sans-serif" font-weight="700" font-size="10.5" letter-spacing=".1em" fill="#8a6238">МОДЕЛЬ 404</text><text x="22" y="33" font-family="Montserrat,system-ui,sans-serif" font-size="10.5" fill="#4a525c">не знайдено</text></g></g>
<!-- plant -->
<g transform="translate(528 372) scale(.82)"><g class="vh404__leaf" fill="#7d8b6a"><path d="M0-40c-20-18-30-50-14-78 6 30 18 46 14 78Z"/><path d="M2-40c10-28 36-46 62-40-24 12-38 26-62 40Z" fill="#94a07f"/><path d="M-2-40c-14-20-42-28-60-16 24 2 40 8 60 16Z" fill="#94a07f"/><path d="M0-40c6-30 2-58-10-84 22 22 26 52 10 84Z" fill="#6b7a5a"/></g><path d="M-22-42h44l-6 42h-32Z" fill="#dab28c"/><path d="M-22-42h44v6h-44Z" fill="#cfa47a"/></g>
<!-- fabric swatches -->
<g transform="translate(92 430) rotate(-20)"><g transform="rotate(0 0 0)"><rect class="vh404__sw" x="0" y="-44" width="28" height="44" rx="3" fill="#ecd9c4" stroke="#fff" stroke-width="1.5"/></g><g transform="rotate(14 0 0)"><rect class="vh404__sw" x="0" y="-44" width="28" height="44" rx="3" fill="#9a8a76" stroke="#fff" stroke-width="1.5"/></g><g transform="rotate(28 0 0)"><rect class="vh404__sw" x="0" y="-44" width="28" height="44" rx="3" fill="#4f5d4a" stroke="#fff" stroke-width="1.5"/></g><g transform="rotate(42 0 0)"><rect class="vh404__sw" x="0" y="-44" width="28" height="44" rx="3" fill="#2f3b5c" stroke="#fff" stroke-width="1.5"/></g></g>
</svg>`;

const NF_LINKS = [
  ['dyvany/', 'Дивани'], ['lizhka/', 'Ліжка'], ['g82869109-stoly/', 'Столи'], ['g82869163-stulya-kresla/', 'Стільці'],
  ['indyvidualni-zamovlennia/', 'На замовлення'], ['mebli-v-naiavnosti/', 'В наявності'], ['rozprodazh/', 'Розпродаж'], ['contacts/', 'Контакти'],
];

write('404.html', page({ B: DB, ctx: { ...ctx }, title: 'Сторінку не знайдено | VIHOME', desc: 'Сторінку не знайдено.', noindex: true, body: `<style>${NF_CSS}</style>
<section class="vh404" aria-labelledby="vh404-t"><div class="container vh404__grid">
  <div class="vh404__text">
    <span class="eyebrow">Помилка 404</span>
    <h1 class="h1" id="vh404-t">Місце є, а сторінки — <em class="mark">немає</em></h1>
    <p class="lead">Ми підготували простір, але за цією адресою нічого не знайшлося: можливо, сторінку перенесли або в посиланні помилка. Оберіть модель у каталозі — або виготовимо меблі під ваш розмір.</p>
    <div class="vh404__cta"><a class="btn btn--dark btn--lg" href="${DB}">На головну ${i('arrow', 'i-arrow')}</a><button class="btn btn--outline btn--lg" type="button" data-search-open>${i('search')}Пошук по каталогу</button></div>
    <p class="vh404__label">Популярні розділи</p>
    <nav class="chips" aria-label="Популярні розділи">${NF_LINKS.map(([h, t]) => `<a class="chip" href="${DB}${h}">${t}</a>`).join('')}</nav>
    <div class="vh404__call"><span>Підкажемо з вибором:</span><a href="tel:${SITE.phones[0].tel}">${i('phone')}${SITE.phones[0].label}</a><span>${SITE.hours[0][0]} ${SITE.hours[0][1]}, ${SITE.hours[1][0]} ${SITE.hours[1][1]}</span></div>
  </div>
  <div class="vh404__art">${NF_ART}</div>
</div></section>` }));

// search index, sitemap, robots
writeFileSync(path.join(OUT, 'assets', 'search.json'), JSON.stringify([...products, ...fabrics].map(p => ({ n: p.name, u: p.slug, i: 'assets/' + p.img, p: p.price, c: (catBy[p.primary] || {}).name || '' }))));
writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(([u, pr]) => `  <url><loc>${u}</loc><priority>${pr}</priority></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /checkout/\n\nSitemap: ${SITE.origin}/sitemap.xml\n`);
writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`Built ${sitemap.length} pages (${products.length} products, ${fabrics.length} fabrics) → docs/`);
