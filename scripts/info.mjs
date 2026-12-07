import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crumbs, crumbsLd, esc, SITE, INFO_NAV, frameMotif } from './layout.mjs';
import { i } from './icons.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

const shell = (B, { slug, eyebrow, h1, lead, content, aside = true, crumbParent = true }) => {
  const name = (INFO_NAV.find(x => x[0] === slug) || [, h1])[1];
  const items = [['Головна', ''], ...(crumbParent && slug !== 'pokuptsiu' ? [['Покупцям', 'pokuptsiu/']] : []), [name, slug + '/']];
  return {
    crumbs: items,
    body: `<div class="container info-page">
  ${crumbs(B, items)}
  <header class="info-hero"><div class="info-hero__in"><div><span class="eyebrow">${eyebrow}</span><h1 class="h1 mt-2">${h1}</h1></div>${lead ? `<p class="lead">${lead}</p>` : ''}</div></header>
  ${aside ? `<div class="info-layout"><nav class="side-nav" aria-label="Розділ «Покупцям»"><h2>Покупцям</h2>${INFO_NAV.map(([u, t]) => `<a href="${B}${u}/"${u === slug ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><div class="stack-lg">${content}</div></div>` : content}
</div>`
  };
};

const ctaRow = (B, title = 'Залишились запитання?', text = 'Менеджер відповість щодо наявності, доставки й оплати та допоможе оформити замовлення.') => `
<div class="card-plain" style="background:var(--ink);border-color:var(--ink);color:#c9ced3">
  <div class="stack"><h2 class="h3" style="color:#fff">${title}</h2><p>${text}</p>
  <div class="flex"><button class="btn" type="button" data-modal="callback">${i('phone')}Передзвоніть мені</button><a class="btn btn--viber" href="${SITE.viber}">${i('viber')}Viber</a><a class="btn btn--tg" href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a></div></div>
</div>`;

function legal(file) {
  let lines = readFileSync(path.join(ROOT, 'data', 'legal', file), 'utf8').split('\n').map(s => s.trim()).filter(s => s && s !== ' ');
  const stop = lines.findIndex((l, k) => k > 5 && l === 'Покупцю');
  if (stop > 0) lines = lines.slice(0, stop);
  lines = lines.slice(2); // breadcrumb + h1
  return lines.map(l => {
    if (/^\d+\.\s[^.]{3,90}$/.test(l) && !/\d+\.\d+/.test(l)) return `<h2>${esc(l)}</h2>`;
    if (l.length < 70 && !/[.;:,]$/.test(l) && !/^\d/.test(l)) return `<h3>${esc(l)}</h3>`;
    return `<p>${esc(l)}</p>`;
  }).join('');
}

export function infoPages({ B, data, site }) {
  const pages = [];
  const add = (slug, title, desc, built, extra = {}) => pages.push({ slug, title, desc, body: built.body, jsonld: [crumbsLd(built.crumbs)], ...extra });

  // ---------- Покупцям (hub)
  const hubItems = [
    ['o-nas', 'Про нас', 'Підхід VIHOME до створення меблів, принципи роботи та бачення сучасного інтер’єру.'],
    ['contacts', 'Контакти', 'Телефони, месенджери, e-mail, адреса складу та графік роботи.'],
    ['oplata-i-dostavka', 'Оплата і доставка', 'Способи оплати, варіанти й терміни доставки по Україні.'],
    ['oplata-chastynamy', 'Оплата частинами', 'monobank — до 4 платежів, ПриватБанк — до 3 платежів.'],
    ['mizhnarodna-dostavka', 'Міжнародна доставка', 'Доставка меблів до країн ЄС: Польща, Чехія, Німеччина та інші.'],
    ['systema-znyzhok', 'Система знижок', 'Знижки 5%, 7% та 10% залежно від суми замовлення.'],
    ['obmen-i-vozvrat', 'Гарантія та повернення', 'Гарантія 12 місяців, обмін і повернення протягом 14 днів.'],
    ['store-reviews', 'Відгуки', 'Рейтинг 4.9 на основі 65 відгуків покупців.'],
    ['dohovir-publichnoi-oferty', 'Публічна оферта', 'Умови оформлення замовлення та взаємодії з магазином.'],
    ['polityka-konfidentsiinosti', 'Політика конфіденційності', 'Як ми обробляємо та захищаємо ваші персональні дані.']
  ];
  add('pokuptsiu', 'Покупцям — оплата, доставка, гарантія та контакти | VIHOME', 'Уся інформація для покупців VIHOME в одному місці: оплата і доставка, оплата частинами, гарантія та повернення, знижки, міжнародна доставка, контакти.',
    shell(B, { slug: 'pokuptsiu', eyebrow: 'Інформація для клієнтів', h1: 'Покупцям', lead: 'Усі важливі сторінки зібрані в одному місці, щоб вам було легко знайти інформацію про VIHOME, умови покупки, оплату, доставку та документи.', aside: false, content: `
      <div class="hub">${hubItems.map(([u, t, d]) => `<a href="${B}${u}/"><div><h2 class="h3" style="font-size:1.1rem">${t}</h2><p>${d}</p></div>${i('arrow')}</a>`).join('')}</div>
      <div class="mt-5">${ctaRow(B)}</div>` }), { prio: 0.5 });

  // ---------- Про нас
  add('o-nas', 'Про VIHOME — сучасні дизайнерські меблі власного виробництва', 'VIHOME створює сучасні меблі з любов’ю до дизайну, функціональності та комфорту: індивідуальна кастомізація, робота з дизайнерами, власне виробництво та чесні ціни.',
    shell(B, { slug: 'o-nas', eyebrow: 'Про меблеву компанію VIHOME', h1: 'Сучасні дизайнерські меблі, створені саме для вас', lead: 'Ми створюємо меблі з любов’ю до дизайну, функціональності та комфорту. Кожен виріб розробляється так, щоб ідеально вписатися у ваш простір, підтримувати стиль життя та відповідати особистим потребам.', content: `
      <div class="grid-2">
        <div class="feature">${i('ruler')}<h2 class="h3">Індивідуальна кастомізація</h2><p>Дім — це більше, ніж просто стіни. Кожну модель можна адаптувати: обрати точний розмір, тканину, колір і текстуру, додати деталі, що зроблять меблі справді вашими.</p></div>
        <div class="feature">${i('home')}<h2 class="h3">Все для дому — в одному стилі</h2><p>Облаштуйте квартиру повністю, зберігаючи єдиний стиль: дивани, ліжка, столи й стільці, тумбочки, пуфи та інші елементи інтер’єру.</p></div>
        <div class="feature">${i('sparkle')}<h2 class="h3">Дизайн, що надихає щодня</h2><p>Поєднуємо актуальні тренди з продуманими деталями, щоб меблі залишалися красивими й зручними не лише в перші тижні, а й роками.</p></div>
        <div class="feature">${i('users')}<h2 class="h3">Працюємо з дизайнерами</h2><p>3D-візуалізації у вашому інтер’єрі, виготовлення за дизайн-проєктом або точними кресленнями, повний супровід — від ідеї до доставки й монтажу.</p></div>
      </div>
      <div class="card-plain" style="background:var(--sand-100);border-color:var(--sand-200)"><div class="stack"><span class="eyebrow">Власне виробництво та чесні ціни</span><p class="lead" style="color:var(--ink)">Ми впевнені, що стильні та якісні меблі можуть бути доступними. Завдяки власному виробництву ми гарантуємо високу якість, чесні ціни та оперативне виготовлення.</p><p>Обираючи VIHOME, ви отримуєте не просто меблі, а індивідуальність, комфорт та задоволення від кожного дня у вашому домі.</p><p class="h3" style="margin-top:8px">VIHOME — ваш дім, ваш стиль.</p></div></div>
      <div class="flex"><a class="btn btn--dark btn--lg" href="${B}dyvany/">Перейти до каталогу</a><button class="btn btn--outline btn--lg" type="button" data-modal="custom">Індивідуальне замовлення</button></div>` }), { prio: 0.5 });

  // ---------- Контакти
  const map = 'https://www.google.com/maps?q=' + encodeURIComponent('Тячів, вулиця Залізнична 2') + '&output=embed';
  const contactsBuilt = shell(B, { slug: 'contacts', eyebrow: 'Зв’язатися з нами', h1: 'Контакти', lead: 'Оберіть зручний спосіб зв’язку — проконсультуємо щодо товарів, замовлення або співпраці.', aside: false, content: `
    <div class="contact-cards">
      <div class="contact-card">${i('phone')}<h2>Телефони</h2>${SITE.phones.map(p => `<a class="big" href="tel:${p.tel}">${p.label}</a>`).join('')}<button class="link-arrow mt-1" type="button" data-modal="callback">Замовити дзвінок ${i('arrow')}</button></div>
      <div class="contact-card">${i('chat')}<h2>Месенджери та пошта</h2><div class="flex"><a class="btn btn--viber" href="${SITE.viber}">${i('viber')}Viber</a><a class="btn btn--tg" href="${SITE.telegram}" target="_blank" rel="noopener">${i('telegram')}Telegram</a></div><a class="big mt-1" href="mailto:${SITE.email}">${SITE.email}</a></div>
      <div class="contact-card">${i('pin')}<h2>Адреса та графік</h2><p class="big">${SITE.address}</p><p>${SITE.hours.map(h => `<b style="color:var(--ink)">${h[0]}:</b> ${h[1]}`).join('<br>')}</p><p class="muted" style="font-size:.85rem">Самовивіз — адресу узгоджуйте з менеджером.</p></div>
    </div>
    <div class="map-wrap mt-4">
      <a class="map-wrap__fallback" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent('Тячів, вулиця Залізнична 2')}" target="_blank" rel="noopener">${i('pin')}<b>${esc(SITE.address)}</b><span>Відкрити в Google Maps</span></a>
      <iframe class="map" src="${map}" title="Мапа проїзду: ${esc(SITE.address)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div>
    <div class="socials mt-3" style="justify-content:flex-start">${SITE.socials.map(([k, u, t]) => `<a href="${u}" ${u.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${t}" style="color:var(--ink);border-color:var(--line-strong)">${i(k)}</a>`).join('')}</div>` });
  add('contacts', 'Контакти VIHOME — телефони, Viber, Telegram, адреса', 'Контакти інтернет-магазину меблів VIHOME: 097 373-20-10, 073 373-20-10, 066 373-20-17, info@vihome.com.ua. м. Тячів, вул. Залізнична 2. Пн–Пт 10:00–18:00, Сб 10:00–15:00.', contactsBuilt, { prio: 0.6 });

  // ---------- Оплата і доставка
  const delivery = [
    ['Нова пошта — на відділення', 'Столи, стільці, ліжка, крісла, матраци, опори для столів, стільниці, обідні комплекти', 'за тарифами перевізника'],
    ['Кур’єр Нової пошти за адресою', 'Столи, стільці, ліжка, крісла, матраци, опори для столів, стільниці', 'за тарифами перевізника'],
    ['Попутний транспорт за адресою по всій Україні', 'Дивани, ліжка, матраци, обідні комплекти. Розраховується індивідуально менеджером', 'за тарифами перевізника'],
    ['Delivery за адресою', 'Тільки стільці, крісла, обідні комплекти', 'за тарифами перевізника'],
    ['Самовивіз', 'Адреса узгоджується з менеджером', 'безкоштовно'],
    ['Міжнародна доставка', `Залежно від обсягу, країни та умов. <a href="${B}mizhnarodna-dostavka/">Детальніше</a>`, 'індивідуально']
  ];
  add('oplata-i-dostavka', 'Оплата і доставка меблів по Україні | VIHOME', 'Доставка меблів VIHOME Новою поштою, кур’єром, попутним транспортом, самовивіз. Терміни: в наявності 2–4 дні, під замовлення 10–40 днів. Оплата карткою, післяплата, частинами.',
    shell(B, { slug: 'oplata-i-dostavka', eyebrow: 'Покупцям', h1: 'Оплата і доставка', lead: 'Доставляємо по всій Україні, крім окупованих територій, а також до країн ЄС.', content: `
      <section class="stack"><h2 class="h2" style="font-size:1.8rem">Терміни доставки</h2>
        <div class="tiers"><div class="tier"><span class="eyebrow">В наявності</span><span class="tier__pct">2–4</span><span class="tier__sum">дні</span></div><div class="tier"><span class="eyebrow">Під замовлення</span><span class="tier__pct">10–40</span><span class="tier__sum">днів, залежно від товару та кількості</span></div><div class="tier tier--top"><span class="eyebrow">Індивідуальні проєкти</span><span class="tier__pct">30–60</span><span class="tier__sum">днів</span></div></div>
      </section>
      <section class="stack"><h2 class="h2" style="font-size:1.8rem">Способи доставки</h2>
        <div class="radio-cards">${delivery.map(([t, d, pr]) => `<div class="card-plain" style="padding:18px 22px;display:grid;grid-template-columns:1fr auto;gap:16px;align-items:center"><div><b style="color:var(--ink)">${t}</b><p class="muted" style="font-size:.86rem">${d}</p></div><span class="chip">${pr}</span></div>`).join('')}</div>
        <div class="prose"><ul>
          <li>Дивани відправляємо тільки попутним транспортом.</li>
          <li>До вартості замовлення додається вартість пакування за тарифами транспортної компанії.</li>
          <li>Вартість доставки сплачує замовник за тарифами перевізника; вона залежить від відстані, габаритів та ваги вантажу.</li>
          <li>Вартість занесення та складання меблів не входить у вартість меблів та доставки.</li>
          <li>Будь ласка, перевіряйте товар при отриманні на цілісність і комплектацію.</li>
        </ul></div>
      </section>
      <section class="stack" id="oplata"><h2 class="h2" style="font-size:1.8rem">Способи оплати</h2>
        <div class="grid-2">
          <div class="feature">${i('card')}<h3>Онлайн-оплата карткою</h3><p>Картою будь-якого банку через WayForPay або monobank. Можлива додаткова комісія вашого банку.</p></div>
          <div class="feature">${i('package')}<h3>Післяплата</h3><p>Карткою або готівкою у відділенні чи кур’єру Нової пошти (комісія за тарифами перевізника). Передплата: <b>30%</b> — якщо товар в наявності, <b>50%</b> — якщо виготовляється під замовлення.</p></div>
          <div class="feature">${i('doc')}<h3>Безготівкова оплата</h3><p>На розрахунковий рахунок ФОП. Реквізити надає менеджер після прорахунку та узгодження замовлення.</p></div>
          <div class="feature">${i('parts')}<h3>Оплата частинами</h3><p>monobank — до 4 платежів без комісії для покупця, ПриватБанк — до 3 платежів. <a href="${B}oplata-chastynamy/" style="text-decoration:underline">Як оформити</a></p></div>
        </div>
      </section>
      ${ctaRow(B)}` }), { prio: 0.6 });

  // ---------- Оплата частинами
  add('oplata-chastynamy', 'Оплата частинами monobank та ПриватБанк | VIHOME', 'Купуйте меблі VIHOME частинами: monobank — до 4 платежів без комісії для покупця (від 500 грн), ПриватБанк — до 3 платежів (від 300 грн).',
    shell(B, { slug: 'oplata-chastynamy', eyebrow: 'Покупцям', h1: 'Оплата частинами', lead: 'Облаштовуйте дім без зайвого фінансового навантаження. Наявність товару для покупки частинами уточнюйте у менеджера.', content: `
      <div class="grid-2">
        <div class="card-plain stack"><div class="flex"><span class="parts__logo parts__logo--mono" style="width:44px;height:44px">mono</span><div><h2 class="h3">monobank</h2><span class="muted" style="font-size:.85rem">до 4 платежів · мінімальна сума 500 грн · без комісії для покупця</span></div></div>
          <ol class="pay-steps"><li>Оберіть товар та покладіть у кошик</li><li>Введіть контактні дані — номер телефону, зареєстрований у застосунку monobank</li><li>Виберіть варіант доставки</li><li>Оберіть «Покупка частинами monobank»</li><li>Вкажіть кількість платежів — від 2 до 4</li><li>Підтвердіть запит у застосунку monobank свайпом вправо</li><li>Оформіть замовлення та чекайте на дзвінок менеджера</li></ol></div>
        <div class="card-plain stack"><div class="flex"><span class="parts__logo parts__logo--privat" style="width:44px;height:44px">П24</span><div><h2 class="h3">ПриватБанк</h2><span class="muted" style="font-size:.85rem">до 3 платежів · мінімальна сума 300 грн · ставка 0,01% на місяць</span></div></div>
          <ol class="pay-steps"><li>Оберіть товар та покладіть у кошик</li><li>Введіть контактні дані — номер телефону, зареєстрований у Приват24</li><li>Виберіть варіант доставки</li><li>Оберіть «Оплата частинами ПриватБанк»</li><li>Вкажіть кількість платежів — від 2 до 3 (сума розраховується автоматично)</li><li>Підтвердіть запит у застосунку ПриватБанку</li><li>Оформіть замовлення та чекайте на дзвінок менеджера</li></ol></div>
      </div>
      <p class="muted">Зверніть увагу: знижки за системою знижок не діють при оплаті частинами — товар продається за повною ціною.</p>
      <div class="flex"><button class="btn btn--dark btn--lg" type="button" data-modal="parts">Оформити покупку частинами</button><a class="btn btn--outline btn--lg" href="${B}dyvany/">Обрати меблі</a></div>` }), { prio: 0.5 });

  // ---------- Міжнародна доставка
  add('mizhnarodna-dostavka', 'Міжнародна доставка меблів у країни ЄС | VIHOME', 'Доставка меблів VIHOME до Польщі, Чехії, Словаччини, Німеччини, Румунії, Угорщини, Італії та інших країн ЄС. В середньому 3–5 робочих днів, надійне пакування.',
    shell(B, { slug: 'mizhnarodna-dostavka', eyebrow: 'Доставка за кордон', h1: 'Міжнародна доставка', lead: 'Доставляємо меблі не лише по Україні, а й до Європи. Замовляйте меблі з України — отримуйте якість, дизайн і сервіс без кордонів.', content: `
      <section class="stack"><h2 class="h2" style="font-size:1.8rem">Куди доставляємо</h2><div class="countries">${['Чехія', 'Словаччина', 'Польща', 'Німеччина', 'Румунія', 'Угорщина', 'Італія', 'Інші країни ЄС — за запитом'].map(c => `<span style="padding:10px 16px;font-size:.9rem">${c}</span>`).join('')}</div></section>
      <div class="grid-3">
        <div class="feature">${i('package')}<h3>Надійне пакування</h3><p>Плівка, гофра, захист кутів. Співпрацюємо з надійними міжнародними логістичними компаніями та приватними перевізниками.</p></div>
        <div class="feature">${i('clock')}<h3>3–5 робочих днів</h3><p>Середній термін доставки залежно від країни. Точні терміни узгоджуються з менеджером.</p></div>
        <div class="feature">${i('home')}<h3>До дверей</h3><p>Доставка «до дверей» або до обраного пункту видачі. Вартість — індивідуально, кілька варіантів на вибір.</p></div>
      </div>
      <section class="stack"><h2 class="h2" style="font-size:1.8rem">Як замовити</h2><ol class="pay-steps"><li>Оберіть товар на сайті</li><li>Зв’яжіться з менеджером — через сайт, месенджер або Instagram</li><li>Узгодьте деталі, отримайте фінальний прорахунок і терміни</li><li>Ми виготовляємо, пакуємо й відправляємо — вам залишається лише чекати доставку</li></ol></section>
      ${ctaRow(B, 'Розрахувати доставку у вашу країну', 'Напишіть, що хочете замовити та куди доставити, — підготуємо кілька варіантів доставки з вартістю.')}` }), { prio: 0.5 });

  // ---------- Система знижок
  add('systema-znyzhok', 'Система гнучких знижок до 10% | VIHOME', 'Знижки VIHOME залежно від суми замовлення: 5% від 50 000 грн, 7% від 80 000 грн, 10% від 120 000 грн. Діють на всі категорії, крім акцій і розпродажу.',
    shell(B, { slug: 'systema-znyzhok', eyebrow: 'Гнучкі знижки', h1: 'Система знижок', lead: 'Чим більша сума вашого замовлення — тим більша знижка. Знижку автоматично враховує менеджер під час підтвердження замовлення.', content: `
      <div class="tiers"><div class="tier"><span class="tier__pct">5%</span><span class="tier__sum">від 50 000 до 79 999 грн</span></div><div class="tier"><span class="tier__pct">7%</span><span class="tier__sum">від 80 000 до 119 999 грн</span></div><div class="tier tier--top"><span class="tier__pct">10%</span><span class="tier__sum">від 120 000 грн і вище</span></div></div>
      <div class="prose"><h2>Умови</h2><ul>
        <li>Система знижок діє на всі категорії товарів, крім акційних пропозицій та розпродажу.</li>
        <li>Для постійних клієнтів та партнерів передбачені спеціальні умови співпраці.</li>
        <li>Знижки не діють при оплаті частинами або покупці в кредит — у такому разі товар продається за повною ціною.</li>
      </ul><h2>Як отримати знижку</h2><ol><li>Зробіть замовлення на потрібну суму через сайт або менеджера.</li><li>Знижка буде автоматично врахована менеджером під час підтвердження замовлення.</li></ol></div>
      ${ctaRow(B, 'Облаштовуєте квартиру чи заклад повністю?', 'Розрахуємо комплект меблів одразу з урахуванням знижки та запропонуємо найкращі умови.')}` }), { prio: 0.5 });

  // ---------- Гарантія та повернення
  add('obmen-i-vozvrat', 'Гарантія 12 місяців, обмін і повернення | VIHOME', 'Гарантія на меблі VIHOME — 12 місяців. Повернення та обмін товарів належної якості протягом 14 днів згідно із Законом «Про захист прав споживачів».',
    shell(B, { slug: 'obmen-i-vozvrat', eyebrow: 'Покупцям', h1: 'Гарантія та повернення', lead: 'Ми прагнемо, щоб кожна покупка була для вас не лише приємною, а й максимально впевненою.', content: `
      <div class="grid-2"><div class="feature">${i('shield')}<h2 class="h3">Гарантія 12 місяців</h2><p>На всі товари інтернет-магазину vihome.com.ua з дня передачі товару споживачеві. Для гарантійного обслуговування потрібні документи, що підтверджують купівлю, або товарно-транспортна накладна служби доставки.</p></div>
      <div class="feature">${i('return')}<h2 class="h3">Повернення та обмін — 14 днів</h2><p>Повернення та обмін товарів належної якості — згідно із Законом «Про захист прав споживачів». Зворотна доставка здійснюється за домовленістю.</p></div></div>
      <div class="prose"><h2>Умови повернення товарів належної якості</h2><p>Ви можете повернути або обміняти товар, якщо:</p><ul>
        <li>товар не був у вживанні та не має слідів використання: подряпин, сколів, потертостей, плям тощо;</li>
        <li>товар повністю укомплектований і збережена фабрична упаковка;</li>
        <li>збережені всі ярлики та заводське маркування;</li>
        <li>товар зберігає товарний вигляд і свої споживчі властивості.</li></ul>
        <p>Згідно із Законом «Про захист прав споживачів», компанія може відмовити в обміні та поверненні товарів належної якості, якщо вони належать до категорій, зазначених у чинному Переліку непродовольчих товарів належної якості, що не підлягають поверненню та обміну.</p></div>
      ${ctaRow(B)}` }), { prio: 0.5 });

  // ---------- Відгуки
  const revs = data.reviews;
  add('store-reviews', 'Відгуки покупців про VIHOME — рейтинг 4.9 | VIHOME', 'Реальні відгуки покупців інтернет-магазину меблів VIHOME: дивани, ліжка, столи, стільці. Рейтинг 4.9 на основі 65 відгуків.',
    shell(B, { slug: 'store-reviews', eyebrow: 'Відгуки', h1: 'Що кажуть наші покупці', lead: '', aside: false, content: `
      <div class="reviews-head"><div class="score"><span class="score__num">4.9</span><div class="score__meta"><span class="stars" aria-hidden="true">${'<svg class="i i--fill"><use href="#i-star"/></svg>'.repeat(5)}</span><span>65 відгуків покупців</span></div></div><p class="lead" style="max-width:520px">Дякуємо кожному, хто ділиться враженнями — це найкраща оцінка нашої роботи.</p><button class="btn btn--dark" type="button" data-modal="review">Написати відгук</button></div>
      <div class="grid-3" style="align-items:start">${revs.map(r => `<article class="review"><div class="stars" role="img" aria-label="Оцінка 5 з 5">${'<svg class="i i--fill" aria-hidden="true"><use href="#i-star"/></svg>'.repeat(5)}</div><p class="review__text">${esc(r.text)}</p>${r.reply ? `<div class="review__reply"><b>Відповідь VIHOME:</b> ${esc(r.reply.replace(/^[^,]+,\s*/, ''))}</div>` : ''}<div class="review__who"><span class="review__ava" aria-hidden="true">${esc(r.name.split(/\s+/).map(w => w[0]).slice(0, 2).join(''))}</span><div><b>${esc(r.name)}</b><span>${esc(r.date)}</span></div></div></article>`).join('')}</div>` }),
    { prio: 0.6 });

  // ---------- Індивідуальне замовлення (landing)
  const indiv = shell(B, { slug: 'indyvidualni-zamovlennia', eyebrow: 'Індивідуальне замовлення', h1: 'Меблі за вашим проєктом', lead: 'VIHOME спеціалізується на виготовленні індивідуальних меблів за проєктом замовника: м’які ліжка, дивани, крісла та столи — з урахуванням кожної деталі.', aside: false, crumbParent: false, content: `
    <div class="split" style="align-items:start">
      <div class="stack-lg">
        <section class="stack"><h2 class="h2" style="font-size:1.9rem">Замовити можна</h2>
          <div class="grid-3"><div class="feature">${i('image')}<h3>За фото</h3><p>Картинки з Pinterest чи будь-які фото, що вам подобаються.</p></div><div class="feature">${i('pencil')}<h3>За ескізом</h3><p>Ескіз чи креслення з потрібними розмірами.</p></div><div class="feature">${i('cube')}<h3>За 3D-моделлю</h3><p>Готова 3D-модель від вашого дизайнера.</p></div></div>
        </section>
        <section class="stack"><h2 class="h2" style="font-size:1.9rem">Що робить наша команда</h2>
          <ol class="steps3">
            <li>${i('doc')}<div><b>Докладний кошторис</b><span>Опис матеріалів, вартість і терміни виготовлення — кілька варіантів реалізації.</span></div></li>
            <li>${i('cube')}<div><b>3D-візуалізація</b><span>Щоб ви чітко уявили результат ще до виготовлення.</span></div></li>
            <li>${i('check')}<div><b>Пробний зразок</b><span>Створюємо зразок для вашого схвалення, щоб меблі відповідали очікуванням.</span></div></li>
            <li>${i('truck')}<div><b>Виготовлення та доставка</b><span>Індивідуальні проєкти — 30–60 днів. Доставка по Україні та ЄС.</span></div></li>
          </ol>
        </section>
        <div class="card-plain" style="background:var(--sand-100);border-color:var(--sand-200)"><p class="lead" style="color:var(--ink)">Протягом <b>3-х робочих днів</b> підготуємо для вас пропозицію: кілька варіантів виконання, опис матеріалів, терміни виготовлення та вартість.</p></div>
      </div>
      <div style="position:sticky;top:calc(var(--header-h) + 24px)" data-form-wrap>
        <form class="form card-plain" data-lead="custom" novalidate style="box-shadow:var(--shadow)">
          <h2 class="form__title">Отримати розрахунок</h2>
          <p class="form__sub">Опишіть ідею — фото чи ескіз зможете надіслати в месенджер або на ${SITE.email}.</p>
          <div class="field"><span class="field__label">Що потрібно виготовити</span><div class="seg">${['Диван', 'Ліжко', 'Крісло', 'Стіл', 'Інше'].map((k, n) => `<input type="radio" name="kind" id="ik${n}" value="${k}" ${n ? '' : 'checked'}><label for="ik${n}">${k}</label>`).join('')}</div></div>
          <div class="form__row"><div class="field"><label for="i-name">Ім’я</label><input class="input" id="i-name" name="name" autocomplete="name"></div><div class="field"><label for="i-phone">Телефон *</label><input class="input" id="i-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __" required><span class="field__err">Вкажіть коректний номер</span></div></div>
          <div class="field"><label for="i-msg">Розміри та побажання</label><textarea class="textarea" id="i-msg" name="message" placeholder="Наприклад: кутовий диван 320×170, букле молочного кольору, посилання на фото…"></textarea></div>
          <div class="field"><span class="field__label">Як зручніше зв’язатися</span><div class="seg">${['Дзвінок', 'Viber', 'Telegram'].map((k, n) => `<input type="radio" name="contact" id="ic${n}" value="${k}" ${n ? '' : 'checked'}><label for="ic${n}">${k}</label>`).join('')}</div></div>
          <button class="btn btn--dark btn--lg btn--block" type="submit">Отримати пропозицію${i('arrow', 'i-arrow')}</button>
          <p class="form__note">Або надішліть запит одразу в месенджер: <a href="${SITE.viber}">Viber</a> · <a href="${SITE.telegram}" target="_blank" rel="noopener">Telegram</a> · <a href="mailto:${SITE.email}">${SITE.email}</a></p>
        </form>
      </div>
    </div>` });
  add('indyvidualni-zamovlennia', 'Меблі на замовлення за вашим проєктом — дивани, ліжка, столи | VIHOME', 'Виготовлення меблів на замовлення за фото з Pinterest, ескізом, кресленням або 3D-моделлю. Кошторис, 3D-візуалізація, пробний зразок. Пропозиція протягом 3 робочих днів.', indiv, { prio: 0.8 });

  // ---------- Співпраця
  const coop = shell(B, { slug: 'spivpratsia', eyebrow: 'Співпраця', h1: 'Оптовим клієнтам, дилерам і постачальникам', lead: 'Запрошуємо до співпраці дизайнерів, архітекторів, бізнес HoReCa, будівельні компанії, корпоративних клієнтів, блогерів і лідерів думок.', aside: false, crumbParent: false, content: `
    <div class="b2b">
      <div class="b2b__body">
        <span class="eyebrow">Що ми пропонуємо</span>
        <h2 class="h2">Спеціальні умови для партнерів</h2>
        <ul class="checks"><li>Спеціальні ціни зі знижками на весь асортимент меблів</li><li>Постійна підтримка та допомога в підборі меблів</li><li>Індивідуальні замовлення: виготовлення за 3D-моделями, проєктами та фото</li><li>3D-моделі наших меблів для ваших проєктів</li></ul>
        <div class="flex"><button class="btn btn--lg" type="button" data-modal="b2b">Обговорити співпрацю${i('arrow', 'i-arrow')}</button></div>
        <p style="font-size:.9rem">Директор: ${SITE.b2bPhones.map(p => `<a href="tel:${p.tel}" style="color:#fff;font-weight:600">${p.label}</a>${p.note ? ` (${p.note})` : ''}`).join(', ')} · <a href="mailto:${SITE.email}" style="color:#fff">${SITE.email}</a></p>
      </div>
      <div class="b2b__body" style="background:var(--ink-800)">
        <span class="eyebrow">Кого запрошуємо</span>
        <div class="b2b__who" style="gap:10px">${['Дизайнери, архітектори та дизайн-студії', 'Власники бізнесу HoReCa', 'Будівельні фірми', 'Корпоративні клієнти', 'Блогери та лідери думок'].map(t => `<span style="font-size:.9rem;padding:10px 16px">${t}</span>`).join('')}</div>
        <a class="link-arrow" href="${B}mebli-dlia-kafe/" style="color:#fff">Меблі для кафе, ресторанів та офісів ${i('arrow')}</a>
      </div>
    </div>
    <section class="section--tight" style="padding-bottom:0">
      <div class="split" style="align-items:start">
        <div class="stack"><span class="eyebrow">Постачальникам</span><h2 class="h2" style="font-size:1.9rem">Розглядаємо співпрацю з виробниками меблів</h2><p class="lead">Ми завжди відкриті до нових можливостей і готові розглянути всі пропозиції.</p></div>
        <div class="prose"><p>Віддаємо перевагу виробникам, які можуть запропонувати:</p><ul><li>Сучасні та стильні моделі меблів, що співпадають із загальним стилем нашої компанії.</li><li>Високу якість товарів, що відповідає нашим стандартам та вимогам клієнтів.</li><li>Якісний контент: фотографії високої якості, докладні описи, характеристики.</li><li>Дотримання політики рекомендованої роздрібної ціни (РРЦ).</li></ul><p>Обговорити деталі можна з директором за телефонами ${SITE.b2bPhones.map(p => `<a href="tel:${p.tel}">${p.label}</a>`).join(', ')} або на <a href="mailto:${SITE.email}">${SITE.email}</a>.</p></div>
      </div>
    </section>` });
  add('spivpratsia', 'Співпраця з VIHOME: дизайнерам, HoReCa, оптовим клієнтам', 'Спеціальні ціни, 3D-моделі меблів, виготовлення за проєктами для дизайнерів, архітекторів, HoReCa, будівельних компаній та корпоративних клієнтів.', coop, { prio: 0.6 });

  // ---------- Legal
  add('dohovir-publichnoi-oferty', 'Договір публічної оферти | VIHOME', 'Договір публічної оферти інтернет-магазину меблів VIHOME: умови оформлення замовлення, оплати, доставки та повернення.',
    shell(B, { slug: 'dohovir-publichnoi-oferty', eyebrow: 'Документи', h1: 'Договір публічної оферти', content: `<div class="prose card-plain">${legal('oferta.txt')}</div>` }), { prio: 0.2 });
  add('polityka-konfidentsiinosti', 'Політика конфіденційності | VIHOME', 'Політика конфіденційності інтернет-магазину VIHOME: які дані ми збираємо, як використовуємо та захищаємо.',
    shell(B, { slug: 'polityka-konfidentsiinosti', eyebrow: 'Документи', h1: 'Політика конфіденційності', content: `<div class="prose card-plain">${legal('privacy.txt')}</div>` }), { prio: 0.2 });

  // ---------- Checkout
  const radio = (name, id, val, title, sub, checked, em = '') => `<div class="radio-card"><input type="radio" name="${name}" id="${id}" value="${esc(val)}" ${checked ? 'checked' : ''}><label for="${id}"><div><b>${title}</b><small>${sub}</small></div>${em ? `<em>${em}</em>` : '<span></span>'}</label></div>`;
  pages.push({ slug: 'checkout', title: 'Оформлення замовлення | VIHOME', desc: 'Оформлення замовлення в інтернет-магазині меблів VIHOME.', noindex: true, prio: 0.1, body: `<div class="container">
    ${crumbs(B, [['Головна', ''], ['Оформлення замовлення', 'checkout/']])}
    <header class="info-hero" style="padding-bottom:24px"><h1 class="h1">Оформлення замовлення</h1></header>
    <div class="checkout" data-checkout>
      <div data-form-wrap>
        <form data-lead="order" data-checkout-form novalidate>
          <div class="checkout__step" style="border-top:0;padding-top:0"><h2><span>1</span>Контактні дані</h2>
            <div class="form__row"><div class="field"><label for="co-name">Ім’я та прізвище *</label><input class="input" id="co-name" name="name" autocomplete="name" required><span class="field__err">Вкажіть ім’я</span></div><div class="field"><label for="co-phone">Телефон *</label><input class="input" id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __" required><span class="field__err">Вкажіть коректний номер</span></div></div>
            <div class="field"><label for="co-email">E-mail</label><input class="input" id="co-email" name="email" type="email" autocomplete="email" placeholder="Для копії замовлення (необов’язково)"></div>
          </div>
          <div class="checkout__step"><h2><span>2</span>Доставка</h2>
            <div class="field"><label for="co-city">Місто / населений пункт *</label><input class="input" id="co-city" name="city" autocomplete="address-level2" required><span class="field__err">Вкажіть місто</span></div>
            <div class="radio-cards">
              ${radio('delivery', 'd1', 'Нова пошта — відділення', 'Нова пошта — на відділення', 'Столи, стільці, ліжка, крісла, матраци, обідні комплекти', true, 'за тарифами')}
              ${radio('delivery', 'd2', 'Кур’єр Нової пошти', 'Кур’єр Нової пошти за адресою', 'Столи, стільці, ліжка, крісла, матраци', false, 'за тарифами')}
              ${radio('delivery', 'd3', 'Попутний транспорт', 'Попутний транспорт за адресою', 'Дивани, ліжка, матраци, обідні комплекти · розрахує менеджер', false, 'індивідуально')}
              ${radio('delivery', 'd4', 'Самовивіз', 'Самовивіз', 'Адреса узгоджується з менеджером', false, 'безкоштовно')}
              ${radio('delivery', 'd5', 'Міжнародна доставка', 'Міжнародна доставка (ЄС)', 'Розраховується індивідуально', false, 'індивідуально')}
            </div>
            <div class="field"><label for="co-addr">Адреса або № відділення</label><input class="input" id="co-addr" name="address" autocomplete="street-address"></div>
          </div>
          <div class="checkout__step"><h2><span>3</span>Оплата</h2>
            <div class="radio-cards">
              ${radio('payment', 'p1', 'Узгодити з менеджером', 'Узгодити з менеджером', 'Менеджер зателефонує й запропонує зручний спосіб', true)}
              ${radio('payment', 'p2', 'Онлайн карткою', 'Онлайн-оплата карткою', 'WayForPay або monobank — посилання надішле менеджер після підтвердження', false)}
              ${radio('payment', 'p3', 'Післяплата', 'Післяплата у Новій пошті', 'Передплата 30% (в наявності) або 50% (під замовлення)', false)}
              ${radio('payment', 'p4', 'Частинами monobank', 'Покупка частинами monobank', 'До 4 платежів, без комісії для покупця', false)}
              ${radio('payment', 'p5', 'Частинами ПриватБанк', 'Оплата частинами ПриватБанк', 'До 3 платежів', false)}
              ${radio('payment', 'p6', 'Безготівковий розрахунок', 'Безготівковий розрахунок', 'На рахунок ФОП, реквізити надасть менеджер', false)}
            </div>
            <div class="field"><label for="co-msg">Коментар до замовлення</label><textarea class="textarea" id="co-msg" name="message" placeholder="Обрана тканина, побажання щодо доставки…"></textarea></div>
            <label class="check"><input type="checkbox" name="noCall" value="1"> Не телефонувати — підтвердіть замовлення в месенджері</label>
          </div>
          <div class="checkout__step">
            <button class="btn btn--dark btn--lg btn--block" type="submit">Підтвердити замовлення${i('arrow', 'i-arrow')}</button>
            <p class="form__note">Підтверджуючи замовлення, ви приймаєте умови <a href="${B}dohovir-publichnoi-oferty/">публічної оферти</a> та <a href="${B}polityka-konfidentsiinosti/">політики конфіденційності</a>. Остаточну вартість доставки та знижку підтвердить менеджер.</p>
          </div>
        </form>
      </div>
      <aside class="checkout__summary" data-summary aria-label="Ваше замовлення"></aside>
    </div>
    <section class="checkout-empty" data-checkout-empty hidden>
      <div class="checkout-empty__msg">${i('bag')}<h2 class="h3">Кошик поки порожній</h2><p>Оберіть меблі в каталозі — або залиште номер, і менеджер підбере модель, розмір і тканину під ваш простір.</p>
        <div class="flex"><a class="btn btn--dark btn--lg" href="${B}dyvany/">Перейти до каталогу</a><button class="btn btn--outline btn--lg" type="button" data-modal="callback">${i('phone')}Отримати консультацію</button></div></div>
      <nav class="checkout-empty__cats" aria-label="Популярні категорії">${[['Дивани', 'dyvany/'], ['Ліжка', 'lizhka/'], ['Обідні столи', 'g82869109-stoly/'], ['Стільці та крісла', 'g82869163-stulya-kresla/'], ['Меблі в наявності', 'mebli-v-naiavnosti/'], ['Розпродаж', 'rozprodazh/']].map(([n, u]) => `<a href="${B}${u}">${n}${i('arrow')}</a>`).join('')}</nav>
    </section>
  </div>` });

  return pages;
}
