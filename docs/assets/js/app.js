/* VIHOME — site interactions (vanilla JS, no dependencies) */
(() => {
  'use strict';
  const doc = document;
  const root = doc.documentElement;
  root.classList.remove('no-js');
  const CFG = window.VIHOME || {};
  const BASE = CFG.base || './';
  const $ = (s, el = doc) => el.querySelector(s);
  const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
  const fmt = n => Math.round(n).toLocaleString('uk-UA').replace(/,/g, ' ');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const track = (event, data = {}) => { try { (window.dataLayer = window.dataLayer || []).push({ event, ...data }); } catch (e) { /* noop */ } };
  const icon = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  /* ---------------- scroll lock ---------------- */
  let lockCount = 0;
  const lock = on => { lockCount = Math.max(0, lockCount + (on ? 1 : -1)); doc.body.classList.toggle('is-locked', lockCount > 0); };

  /* ---------------- header ---------------- */
  const header = $('.header');
  let lastY = 0;
  const mbar = $('.mbar');
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 10);
    if (mbar) mbar.classList.toggle('is-hidden', y > lastY && y > 400 && !doc.body.classList.contains('is-locked'));
    lastY = y;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- mega menu ---------------- */
  const megaBtn = $('[data-mega-btn]');
  const mega = $('#mega');
  if (megaBtn && mega) {
    let t;
    const open = v => { mega.classList.toggle('is-open', v); megaBtn.setAttribute('aria-expanded', v); };
    megaBtn.addEventListener('click', e => { e.preventDefault(); open(!mega.classList.contains('is-open')); });
    const enter = () => { clearTimeout(t); if (window.matchMedia('(hover: hover)').matches) t = setTimeout(() => open(true), 120); };
    const leave = () => { clearTimeout(t); t = setTimeout(() => open(false), 220); };
    megaBtn.addEventListener('mouseenter', enter);
    megaBtn.addEventListener('mouseleave', leave);
    mega.addEventListener('mouseenter', () => clearTimeout(t));
    mega.addEventListener('mouseleave', leave);
    doc.addEventListener('keydown', e => { if (e.key === 'Escape' && mega.classList.contains('is-open')) { open(false); megaBtn.focus(); } });
    doc.addEventListener('click', e => { if (!mega.contains(e.target) && !megaBtn.contains(e.target)) open(false); });
  }

  /* ---------------- phone dropdown ---------------- */
  $$('.phone-dd').forEach(dd => {
    const btn = $('.phone-dd__btn', dd);
    const set = v => { dd.classList.toggle('is-open', v); btn.setAttribute('aria-expanded', v); };
    btn.addEventListener('click', e => { e.stopPropagation(); set(!dd.classList.contains('is-open')); });
    doc.addEventListener('click', e => { if (!dd.contains(e.target)) set(false); });
    doc.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  });

  /* ---------------- drawers (menu, cart, filters) ---------------- */
  let lastFocus = null;
  const openDrawer = id => {
    const d = doc.getElementById(id); if (!d || d.classList.contains('is-open')) return;
    lastFocus = doc.activeElement;
    d.classList.add('is-open'); d.setAttribute('aria-hidden', 'false'); lock(true);
    setTimeout(() => { const f = $('[data-autofocus], button, a, input', $('.drawer__panel', d)); f && f.focus({ preventScroll: true }); }, 60);
    if (id === 'cart-drawer') renderCart();
  };
  const closeDrawer = d => {
    if (!d || !d.classList.contains('is-open')) return;
    d.classList.remove('is-open'); d.setAttribute('aria-hidden', 'true'); lock(false);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  };
  doc.addEventListener('click', e => {
    const o = e.target.closest('[data-drawer]');
    if (o) { e.preventDefault(); openDrawer(o.dataset.drawer); return; }
    const c = e.target.closest('[data-drawer-close]');
    if (c) { e.preventDefault(); closeDrawer(c.closest('.drawer')); }
  });
  doc.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.drawer.is-open').forEach(closeDrawer); });

  /* ---------------- fab ---------------- */
  const fab = $('.fab');
  if (fab) {
    const b = $('.fab__btn', fab);
    b.addEventListener('click', () => { const v = !fab.classList.contains('is-open'); fab.classList.toggle('is-open', v); b.setAttribute('aria-expanded', v); });
    doc.addEventListener('click', e => { if (!fab.contains(e.target)) { fab.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------------- toast ---------------- */
  let toastT;
  const toast = (html) => {
    let t = $('.toast');
    if (!t) { t = doc.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); doc.body.appendChild(t); }
    t.innerHTML = html;
    requestAnimationFrame(() => t.classList.add('is-on'));
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 4200);
  };

  /* ---------------- reveal ---------------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-in'));

  /* ---------------- rails ---------------- */
  const initRail = rail => {
    const track = $('.rail__track', rail);
    const prev = $('[data-rail-prev]', rail.parentElement.closest('section') || rail);
    const next = $('[data-rail-next]', rail.parentElement.closest('section') || rail);
    if (!track) return;
    const upd = () => {
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
    };
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 20 : track.clientWidth);
    prev && prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next && next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  };
  $$('.rail').forEach(initRail);

  /* ---------------- tabs ---------------- */
  $$('[data-tabs]').forEach(tabs => {
    const btns = $$('[role="tab"]', tabs);
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = doc.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      const p = doc.getElementById(b.getAttribute('aria-controls')); p && $$('.rail', p).forEach(initRail);
    }));
    tabs.addEventListener('keydown', e => {
      const i = btns.indexOf(doc.activeElement); if (i < 0) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length]; n.focus(); n.click(); }
    });
  });

  /* ---------------- cart ---------------- */
  const CART_KEY = 'vihome_cart_v1';
  const cart = {
    get() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } },
    set(items) { try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) { /* noop */ } updateCount(true); renderCart(); doc.dispatchEvent(new CustomEvent('cart:change')); },
    add(item) {
      const items = cart.get();
      const key = item.id + '|' + JSON.stringify(item.opts || {});
      const ex = items.find(i => i.key === key);
      if (ex) ex.qty += item.qty || 1; else items.push({ ...item, key, qty: item.qty || 1 });
      cart.set(items);
      track('add_to_cart', { item_id: item.id, item_name: item.name, price: item.price });
    },
    total() { return cart.get().reduce((s, i) => s + (i.price || 0) * i.qty, 0); },
    count() { return cart.get().reduce((s, i) => s + i.qty, 0); }
  };
  window.VIHOME_CART = cart;
  const updateCount = bump => {
    const n = cart.count();
    $$('[data-cart-count]').forEach(el => { el.textContent = n; el.classList.toggle('is-on', n > 0); if (bump && n) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } });
  };
  updateCount(false);

  const TIERS = [[50000, 5], [80000, 7], [120000, 10]];
  const discountInfo = total => {
    let cur = 0, next = null;
    for (const [sum, pct] of TIERS) { if (total >= sum) cur = pct; else { next = [sum, pct]; break; } }
    return { cur, next };
  };
  const discountHTML = total => {
    if (!total) return '';
    const { cur, next } = discountInfo(total);
    const pct = next ? Math.min(100, total / next[0] * 100) : 100;
    const txt = next
      ? `До знижки <b>${next[1]}%</b> залишилось <b>${fmt(next[0] - total)} грн</b>`
      : `Ваше замовлення отримує максимальну знижку <b>${cur}%</b>`;
    return `<div class="discount-meter">${txt}${cur && next ? ` · зараз діє <b>${cur}%</b>` : ''}<div class="discount-meter__bar"><i style="width:${pct}%"></i></div><div style="margin-top:6px;font-size:.72rem;color:var(--ink-500)">Знижку враховує менеджер при підтвердженні. Не діє на розпродаж та при оплаті частинами. <a href="${BASE}systema-znyzhok/" style="text-decoration:underline">Умови</a></div></div>`;
  };
  window.VIHOME_DISCOUNT = { discountInfo, discountHTML };

  function renderCart() {
    const box = $('#cart-drawer'); if (!box) return;
    const body = $('.drawer__body', box), foot = $('.drawer__foot', box);
    const items = cart.get();
    if (!items.length) {
      body.innerHTML = `<div class="cart-empty">${icon('bag')}<p><b style="color:var(--ink)">Кошик порожній</b><br>Додайте меблі з каталогу або зверніться до менеджера — підберемо під ваш простір.</p><a class="btn btn--dark" href="${BASE}dyvany/">Перейти до каталогу</a></div>`;
      foot.hidden = true; return;
    }
    foot.hidden = false;
    body.innerHTML = `<ul class="cart-items">${items.map(i => `
      <li class="cart-item" data-key="${esc(i.key)}">
        <a class="cart-item__img" href="${BASE}${esc(i.url)}"><img src="${BASE}${esc(i.img)}" alt="" loading="lazy" width="84" height="66"></a>
        <div>
          <a class="cart-item__name" href="${BASE}${esc(i.url)}">${esc(i.name)}</a>
          ${i.opts && Object.keys(i.opts).length ? `<div class="cart-item__opts">${Object.entries(i.opts).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(' · ')}</div>` : ''}
          <div class="cart-item__row">
            <div class="qty"><button type="button" data-q="-1" aria-label="Зменшити кількість">−</button><span>${i.qty}</span><button type="button" data-q="1" aria-label="Збільшити кількість">+</button></div>
            <span class="price">${i.price ? fmt(i.price * i.qty) + ' грн' : 'Ціну уточнює менеджер'}</span>
          </div>
          <button type="button" class="cart-item__rm" data-rm>Видалити</button>
        </div>
      </li>`).join('')}</ul>`;
    const total = cart.total();
    $('[data-cart-total]', foot).textContent = fmt(total) + ' грн';
    const dm = $('[data-cart-discount]', foot); if (dm) dm.innerHTML = discountHTML(total);
  }
  doc.addEventListener('click', e => {
    const li = e.target.closest('.cart-item'); if (!li) return;
    const items = cart.get(); const it = items.find(i => i.key === li.dataset.key); if (!it) return;
    if (e.target.closest('[data-q]')) { it.qty = Math.max(1, it.qty + Number(e.target.closest('[data-q]').dataset.q)); cart.set(items); }
    if (e.target.closest('[data-rm]')) { cart.set(items.filter(i => i !== it)); }
  });

  // add-to-cart buttons on cards
  doc.addEventListener('click', e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    e.preventDefault();
    const p = JSON.parse(b.dataset.add);
    cart.add(p);
    b.classList.add('is-added');
    toast(`${icon('check')}<span>«${esc(p.name)}» у кошику</span><button type="button" data-drawer="cart-drawer">Оформити</button>`);
  });

  /* ---------------- phone mask & validation ---------------- */
  const normPhone = v => v.replace(/\D/g, '');
  const maskPhone = input => {
    const f = () => {
      let d = normPhone(input.value);
      if (d.startsWith('380')) d = d.slice(3); else if (d.startsWith('80')) d = d.slice(2); else if (d.startsWith('0')) d = d.slice(1);
      if (d.startsWith('0')) d = d.slice(1); // "+380 " prefilled, then the user types 0XX… out of habit
      d = d.slice(0, 9);
      let out = '+380';
      if (d.length) out += ' ' + d.slice(0, 2);
      if (d.length > 2) out += ' ' + d.slice(2, 5);
      if (d.length > 5) out += ' ' + d.slice(5, 7);
      if (d.length > 7) out += ' ' + d.slice(7, 9);
      input.value = out;
    };
    input.addEventListener('focus', () => { if (!input.value) input.value = '+380 '; });
    input.addEventListener('blur', () => { if (normPhone(input.value).length <= 3) input.value = ''; });
    input.addEventListener('input', f);
  };
  const bindMasks = (scope = doc) => $$('input[type="tel"]', scope).forEach(i => { if (!i.dataset.masked) { i.dataset.masked = 1; maskPhone(i); } });
  bindMasks();

  /* ---------------- leads ---------------- */
  const sendLead = async payload => {
    payload = { ...payload, page: location.href, ts: new Date().toISOString(), utm: location.search };
    track('generate_lead', { form: payload.form });
    if (CFG.leadEndpoint) {
      const r = await fetch(CFG.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('send failed');
      return true;
    }
    // No endpoint configured yet (static preview): keep the request locally so nothing is lost.
    try { const k = 'vihome_leads'; const a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(payload); localStorage.setItem(k, JSON.stringify(a)); } catch (e) { /* noop */ }
    await new Promise(r => setTimeout(r, 450));
    return true;
  };
  const successHTML = (title, text) => `
    <div class="form-success">
      <div class="form-success__icon">${icon('check')}</div>
      <h3 class="h3">${title}</h3>
      <p class="muted">${text}</p>
      <div class="flex" style="justify-content:center">
        <a class="btn btn--viber btn--sm" href="${CFG.viber}" rel="noopener">${icon('viber', 'i--fill')}Viber</a>
        <a class="btn btn--tg btn--sm" href="${CFG.telegram}" target="_blank" rel="noopener">${icon('telegram', 'i--fill')}Telegram</a>
      </div>
    </div>`;
  const validate = form => {
    let ok = true;
    $$('[required]', form).forEach(inp => {
      const f = inp.closest('.field'); let bad = !inp.value.trim();
      if (inp.type === 'tel') bad = normPhone(inp.value).length !== 12;
      if (inp.type === 'checkbox') bad = !inp.checked;
      f && f.classList.toggle('is-invalid', bad); inp.setAttribute('aria-invalid', bad);
      if (bad && ok) { inp.focus(); ok = false; }
    });
    return ok;
  };
  doc.addEventListener('input', e => { const f = e.target.closest('.field.is-invalid'); if (f) { f.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); } });
  doc.addEventListener('submit', async e => {
    const form = e.target.closest('form[data-lead]'); if (!form) return;
    e.preventDefault();
    if (!validate(form)) return;
    const btn = $('button[type="submit"]', form);
    btn && btn.classList.add('is-loading');
    const data = Object.fromEntries(new FormData(form).entries());
    data.form = form.dataset.lead;
    if (form.dataset.product) data.product = JSON.parse(form.dataset.product);
    if (form.dataset.lead === 'order' || (form.dataset.lead === 'quick' && !form.dataset.product)) data.cart = cart.get(); // one-click from the cart sends the whole cart
    try {
      await sendLead(data);
      const isOrder = form.dataset.lead === 'order';
      const box = form.closest('[data-form-wrap]') || form;
      box.innerHTML = successHTML(isOrder ? 'Дякуємо! Замовлення прийнято' : 'Дякуємо! Заявку отримано',
        isOrder ? 'Менеджер зателефонує, щоб підтвердити деталі, вартість доставки та терміни. Якщо зручніше — напишіть нам у месенджер.'
                : 'Менеджер зв’яжеться з вами найближчим часом у робочий час (Пн–Пт 10:00–18:00, Сб 10:00–15:00). Можете також написати нам у месенджер.');
      if (isOrder) { const c = $('[data-checkout]'); c && (c.dataset.done = '1'); cart.set([]); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    } catch (err) {
      btn && btn.classList.remove('is-loading');
      toast(`${icon('phone')}<span>Не вдалося надіслати. Зателефонуйте: ${esc(CFG.phones?.[0]?.label || '')}</span>`);
    }
  });

  /* ---------------- modals ---------------- */
  const modal = $('#lead-modal');
  const MODALS = {
    callback: { title: 'Передзвонимо вам', sub: 'Залиште номер — менеджер проконсультує щодо моделей, тканин, термінів і вартості.', btn: 'Чекаю дзвінка', fields: ['name', 'phone'] },
    quick: { title: 'Швидке замовлення', sub: 'Вкажіть телефон — менеджер уточнить розмір, тканину й доставку та оформить замовлення за вас.', btn: 'Замовити', fields: ['name', 'phone'] },
    parts: { title: 'Купити частинами', sub: 'Monobank — до 4 платежів, ПриватБанк — до 3 платежів. Менеджер підтвердить наявність і допоможе оформити.', btn: 'Оформити частинами', fields: ['name', 'phone', 'bank'] },
    custom: { title: 'Розрахувати індивідуальне замовлення', sub: 'Опишіть, що потрібно: тип меблів, розміри, побажання. Пропозицію з кількома варіантами виконання підготуємо протягом 3 робочих днів.', btn: 'Отримати розрахунок', fields: ['name', 'phone', 'kind', 'msg', 'contact'] },
    fabric: { title: 'Підібрати тканину', sub: 'Надішлемо фото та відео тканин при різному освітленні й допоможемо обрати за відтінком, фактурою та практичністю.', btn: 'Отримати добірку тканин', fields: ['name', 'phone', 'contact', 'msg'] },
    b2b: { title: 'Обговорити співпрацю', sub: 'Для дизайнерів, архітекторів, HoReCa, будівельних компаній та корпоративних клієнтів.', btn: 'Надіслати запит', fields: ['name', 'phone', 'company', 'msg'] },
    review: { title: 'Написати відгук', sub: 'Поділіться враженнями про покупку — ми опублікуємо відгук після перевірки.', btn: 'Надіслати відгук', fields: ['name', 'phone', 'msg'] },
    price: { title: 'Дізнатися ціну', sub: 'Вкажіть телефон — менеджер повідомить актуальну вартість і терміни.', btn: 'Дізнатися ціну', fields: ['name', 'phone'] }
  };
  const FIELD = {
    name: () => `<div class="field"><label for="m-name">Ваше ім’я</label><input class="input" id="m-name" name="name" autocomplete="name" placeholder="Як до вас звертатися"></div>`,
    phone: () => `<div class="field"><label for="m-phone">Телефон *</label><input class="input" id="m-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+380 __ ___ __ __" required><span class="field__err">Вкажіть номер у форматі +380 XX XXX XX XX</span></div>`,
    msg: () => `<div class="field"><label for="m-msg">Коментар</label><textarea class="textarea" id="m-msg" name="message" placeholder="Розміри, колір, посилання на фото з Pinterest…"></textarea></div>`,
    company: () => `<div class="field"><label for="m-company">Компанія / напрям</label><input class="input" id="m-company" name="company" placeholder="Студія дизайну, ресторан, забудовник…"></div>`,
    kind: () => `<div class="field"><span class="field__label">Що потрібно виготовити</span><div class="seg">${['Диван', 'Ліжко', 'Крісло', 'Стіл', 'Інше'].map((k, i) => `<input type="radio" name="kind" id="k${i}" value="${k}" ${i ? '' : 'checked'}><label for="k${i}">${k}</label>`).join('')}</div></div>`,
    contact: () => `<div class="field"><span class="field__label">Як зручніше зв’язатися</span><div class="seg">${['Дзвінок', 'Viber', 'Telegram'].map((k, i) => `<input type="radio" name="contact" id="c${i}" value="${k}" ${i ? '' : 'checked'}><label for="c${i}">${k}</label>`).join('')}</div></div>`,
    bank: () => `<div class="field"><span class="field__label">Банк</span><div class="seg"><input type="radio" name="bank" id="b0" value="Monobank" checked><label for="b0">Monobank · до 4 платежів</label><input type="radio" name="bank" id="b1" value="ПриватБанк"><label for="b1">ПриватБанк · до 3 платежів</label></div></div>`
  };
  const openModal = (type, product) => {
    if (!modal) return;
    const m = MODALS[type] || MODALS.callback;
    lastFocus = doc.activeElement;
    const prod = product ? `<div class="modal__product"><img src="${BASE}${esc(product.img)}" alt="" width="72" height="54"><div><b>${esc(product.name)}</b><span>${product.price ? 'від ' + fmt(product.price) + ' грн' : ''}${product.opts ? ' · ' + esc(Object.entries(product.opts).map(([k, v]) => /тканин/i.test(k) ? 'тканина кат. ' + v : v).join(', ')) : ''}</span></div></div>` : '';
    $('.modal__content', modal).innerHTML = `
      <div data-form-wrap>
        <form class="form" data-lead="${type}" ${product ? `data-product='${esc(JSON.stringify(product))}'` : ''} novalidate>
          <h2 class="form__title" id="modal-title">${m.title}</h2>
          <p class="form__sub">${m.sub}</p>
          ${prod}
          ${m.fields.map(f => FIELD[f]()).join('')}
          <button class="btn btn--dark btn--lg btn--block" type="submit">${m.btn}${icon('arrow', 'i-arrow')}</button>
          <p class="form__note">Натискаючи кнопку, ви погоджуєтесь з <a href="${BASE}polityka-konfidentsiinosti/">політикою конфіденційності</a>. Без спаму — лише відповідь на ваш запит.</p>
        </form>
      </div>`;
    bindMasks(modal);
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); lock(true);
    setTimeout(() => { const f = $('input[type="tel"]', modal); f && f.focus(); }, 80);
    track('open_form', { form: type });
  };
  const closeModal = () => { if (!modal || !modal.classList.contains('is-open')) return; modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); lock(false); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };
  doc.addEventListener('click', e => {
    const o = e.target.closest('[data-modal]');
    if (o) { e.preventDefault(); const p = o.dataset.product ? JSON.parse(o.dataset.product) : ('productFrom' in o.dataset && window.__PRODUCT_CURRENT ? window.__PRODUCT_CURRENT() : null); $$('.drawer.is-open').forEach(closeDrawer); openModal(o.dataset.modal, p); return; }
    if (e.target.closest('[data-modal-close]')) closeModal();
  });
  doc.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Tab' && modal && modal.classList.contains('is-open')) {
      const f = $$('a[href], button:not([disabled]), input, textarea, select', $('.modal__box', modal)).filter(x => x.offsetParent !== null);
      if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------------- search ---------------- */
  const search = $('#search');
  let index = null;
  const loadIndex = async () => { if (index) return index; try { const r = await fetch(BASE + 'assets/search.json'); index = await r.json(); } catch (e) { index = []; } return index; };
  const norm = s => s.toLowerCase().replace(/[ʼ’'`]/g, '').replace(/ё/g, 'е');
  if (search) {
    const input = $('input', search), results = $('.search__results', search), hint = $('.search__hint', search);
    const openS = () => { search.classList.add('is-open'); search.setAttribute('aria-hidden', 'false'); lock(true); loadIndex(); setTimeout(() => input.focus(), 60); };
    const closeS = () => { if (!search.classList.contains('is-open')) return; search.classList.remove('is-open'); search.setAttribute('aria-hidden', 'true'); lock(false); };
    doc.addEventListener('click', e => { if (e.target.closest('[data-search-open]')) { e.preventDefault(); $$('.drawer.is-open').forEach(closeDrawer); openS(); } if (e.target.closest('[data-search-close]')) closeS(); });
    doc.addEventListener('keydown', e => { if (e.key === 'Escape') closeS(); if (e.key === '/' && !/input|textarea/i.test(doc.activeElement.tagName)) { e.preventDefault(); openS(); } });
    let tm;
    input.addEventListener('input', () => {
      clearTimeout(tm);
      tm = setTimeout(async () => {
        const q = norm(input.value.trim());
        const idx = await loadIndex();
        if (q.length < 2) { results.innerHTML = ''; hint.hidden = false; return; }
        const words = q.split(/\s+/);
        const found = idx.filter(p => { const n = norm(p.n + ' ' + (p.c || '')); return words.every(w => n.includes(w)); }).slice(0, 24);
        hint.hidden = true;
        results.innerHTML = found.length ? found.map(p => `<a class="search__item" href="${BASE}${p.u}/"><img src="${BASE}${p.i}" alt="" loading="lazy" width="72" height="54"><div><b>${esc(p.n)}</b><span>${p.p ? fmt(p.p) + ' грн' : 'Ціну уточнюйте'}</span></div></a>`).join('')
          : `<div class="search__hint" style="grid-column:1/-1">Нічого не знайдено за запитом «${esc(input.value)}». Не знайшли потрібне? <button type="button" class="link-arrow" data-modal="custom">Виготовимо на замовлення</button></div>`;
      }, 140);
    });
    search.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const a = $('.search__item', search); a && (location.href = a.href); });
  }

  /* ---------------- catalog filtering ---------------- */
  const cat = $('[data-catalog]');
  if (cat && window.__CATALOG) {
    const all = window.__CATALOG;
    const grid = $('.grid-products', cat);
    const state = { avail: '', sort: 'pop', min: '', max: '', shown: Number(cat.dataset.initial) || 24 };
    const PAGE = 24;
    const promo = $('#promo-tpl');
    const card = p => window.__CARD(p);
    const apply = (resetShown = true) => {
      let list = all.slice();
      if (state.avail === 'stock') list = list.filter(p => p.s);
      if (state.avail === 'order') list = list.filter(p => !p.s);
      const mn = Number(state.min) || 0, mx = Number(state.max) || Infinity;
      if (state.min || state.max) list = list.filter(p => p.p && p.p >= mn && p.p <= mx);
      if (state.sort === 'asc') list.sort((a, b) => (a.p || 1e9) - (b.p || 1e9));
      if (state.sort === 'desc') list.sort((a, b) => (b.p || 0) - (a.p || 0));
      if (resetShown) state.shown = PAGE;
      const vis = list.slice(0, state.shown);
      let html = vis.map(card).join('');
      if (promo && vis.length > 7) { const parts = html.split('<!--card-->'); parts.splice(8, 0, promo.innerHTML); html = parts.join(''); }
      grid.innerHTML = list.length ? html : `<div class="empty-state"><h3 class="h3">За цими параметрами нічого не знайдено</h3><p class="muted">Змініть фільтри — або замовте модель під ваш розмір і бюджет.</p><div class="flex" style="justify-content:center"><button class="btn btn--outline" type="button" data-reset>Скинути фільтри</button><button class="btn" type="button" data-modal="custom">Розрахувати індивідуально</button></div></div>`;
      const more = $('.load-more', cat);
      if (more) {
        more.hidden = list.length <= state.shown;
        $('.load-more__info', more).textContent = `Показано ${Math.min(state.shown, list.length)} з ${list.length}`;
        $('.progress i', more).style.width = Math.min(100, state.shown / list.length * 100) + '%';
      }
      $$('[data-count]', cat).forEach(el => el.textContent = list.length);
      $$('[data-avail]', cat).forEach(b => b.setAttribute('aria-pressed', b.dataset.avail === state.avail));
    };
    cat.addEventListener('click', e => {
      const a = e.target.closest('[data-avail]');
      if (a) { state.avail = state.avail === a.dataset.avail ? '' : a.dataset.avail; apply(); syncSheet(); }
      if (e.target.closest('[data-more]')) { state.shown += PAGE; apply(false); }
      if (e.target.closest('[data-reset]')) { Object.assign(state, { avail: '', min: '', max: '', sort: 'pop' }); $$('[data-sort]').forEach(s => s.value = 'pop'); $$('[data-min],[data-max]').forEach(i => i.value = ''); apply(); }
    });
    $$('[data-sort]').forEach(s => s.addEventListener('change', () => { state.sort = s.value; $$('[data-sort]').forEach(x => x.value = s.value); apply(); }));
    let pt;
    $$('[data-min],[data-max]').forEach(i => i.addEventListener('input', () => { clearTimeout(pt); pt = setTimeout(() => { state[i.hasAttribute('data-min') ? 'min' : 'max'] = i.value; apply(); }, 350); }));
    const sheet = $('#filters-drawer');
    const syncSheet = () => { if (!sheet) return; $$('input[name="f-avail"]', sheet).forEach(r => r.checked = r.value === state.avail); };
    if (sheet) {
      sheet.addEventListener('change', e => {
        if (e.target.name === 'f-avail') state.avail = e.target.value;
        if (e.target.matches('[data-sort]')) state.sort = e.target.value;
      });
      $('[data-apply]', sheet) && $('[data-apply]', sheet).addEventListener('click', () => {
        state.min = $('[data-min]', sheet).value; state.max = $('[data-max]', sheet).value; apply(); closeDrawer(sheet);
      });
    }
    apply();
  }

  /* ---------------- SEO text toggle ---------------- */
  $$('[data-expand]').forEach(b => b.addEventListener('click', () => { const s = b.closest('.seo-text'); const v = !s.classList.contains('is-open'); s.classList.toggle('is-open', v); b.textContent = v ? 'Згорнути' : 'Читати повністю'; b.setAttribute('aria-expanded', v); }));

  /* ---------------- product page ---------------- */
  const prod = $('[data-product-page]');
  if (prod && window.__PRODUCT) {
    const P = window.__PRODUCT;
    const sel = {};
    $$('.opt', prod).forEach(o => { const a = $('[aria-pressed="true"]', o); if (a) sel[o.dataset.opt] = a.dataset.v; });
    prod.addEventListener('click', e => {
      const b = e.target.closest('.opt__btn'); if (!b) return;
      const o = b.closest('.opt');
      $$('.opt__btn', o).forEach(x => x.setAttribute('aria-pressed', x === b));
      sel[o.dataset.opt] = b.dataset.v;
      const lbl = $('.opt__title span', o); if (lbl) lbl.textContent = b.dataset.v;
      const changed = P.opts && P.opts.some(g => g.options.some(op => op.a) && sel[g.title] !== (g.options.find(op => op.a) || {}).t);
      const note = $('[data-price-note]', prod); if (note) note.hidden = !changed;
    });
    window.__PRODUCT_CURRENT = () => ({ id: P.id, name: P.name, url: P.url, img: P.img, price: P.price, opts: { ...sel } });
    $$('[data-buy]').forEach(b => b.addEventListener('click', () => {
      const item = window.__PRODUCT_CURRENT();
      cart.add(item);
      openDrawer('cart-drawer'); // straight to the cart: totals, discount meter, checkout CTA
    }));

    // gallery
    const g = $('.gallery', prod);
    if (g) {
      const track = $('.gallery__track', g);
      const slides = $$('.gallery__slide', g);
      const thumbs = $$('.gallery__thumb', g);
      const count = $('.gallery__count', g);
      let cur = 0;
      const go = i => { cur = (i + slides.length) % slides.length; track.scrollTo({ left: cur * track.clientWidth, behavior: 'smooth' }); };
      const sync = () => {
        const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); cur = i;
        thumbs.forEach((t, k) => t.setAttribute('aria-current', k === i));
        if (count) count.textContent = `${i + 1} / ${slides.length}`;
        const t = thumbs[i]; if (t) { const tb = t.parentElement; if (t.offsetTop < tb.scrollTop || t.offsetTop > tb.scrollTop + tb.clientHeight - t.offsetHeight) tb.scrollTo({ top: t.offsetTop - 10, behavior: 'smooth' }); }
        // lazy-load neighbours
        [i - 1, i, i + 1].forEach(k => { const im = slides[k] && $('img[data-src]', slides[k]); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
      };
      track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
      thumbs.forEach((t, k) => t.addEventListener('click', () => go(k)));
      $('.gallery__arrow--prev', g) && $('.gallery__arrow--prev', g).addEventListener('click', () => go(cur - 1));
      $('.gallery__arrow--next', g) && $('.gallery__arrow--next', g).addEventListener('click', () => go(cur + 1));
      g.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
      sync();
      // lightbox
      const lb = $('#lightbox');
      if (lb) {
        const lt = $('.lightbox__track', lb), lc = $('.lightbox__count', lb);
        const big = slides.map(s => $('img', s).dataset.big || $('img', s).dataset.src || $('img', s).src);
        const openLb = i => {
          lt.innerHTML = big.map((src, k) => `<figure><img src="${k === i ? src : ''}" data-src="${src}" alt="${esc(P.name)} — фото ${k + 1}"></figure>`).join('');
          lb.classList.add('is-open'); lock(true);
          requestAnimationFrame(() => { lt.scrollLeft = i * lt.clientWidth; });
          $('.lightbox__close', lb).focus();
        };
        const syncLb = () => { const i = Math.round(lt.scrollLeft / lt.clientWidth); lc.textContent = `${i + 1} / ${big.length}`; $$('img', lt).forEach((im, k) => { if (Math.abs(k - i) < 2 && !im.getAttribute('src')) im.src = im.dataset.src; }); };
        lt.addEventListener('scroll', () => requestAnimationFrame(syncLb), { passive: true });
        const closeLb = () => { if (!lb.classList.contains('is-open')) return; lb.classList.remove('is-open'); lock(false); };
        slides.forEach((s, k) => s.addEventListener('click', () => openLb(k)));
        $('.lightbox__close', lb).addEventListener('click', closeLb);
        doc.addEventListener('keydown', e => {
          if (!lb.classList.contains('is-open')) return;
          if (e.key === 'Escape') closeLb();
          if (e.key === 'ArrowRight') lt.scrollBy({ left: lt.clientWidth, behavior: 'smooth' });
          if (e.key === 'ArrowLeft') lt.scrollBy({ left: -lt.clientWidth, behavior: 'smooth' });
        });
      }
    }

    // sticky buy bar
    const bar = $('.buybar'), ctas = $('.buybox__ctas', prod);
    if (bar && ctas && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        const on = !en.isIntersecting && en.boundingClientRect.top < 0;
        bar.classList.toggle('is-on', on); doc.body.classList.toggle('has-buybar', on);
      }).observe(ctas);
    }

    // section nav highlighting
    const links = $$('.pinfo__nav a');
    if (links.length && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(l => l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
      links.forEach(l => { const s = doc.querySelector(l.getAttribute('href')); s && io.observe(s); });
    }
  }

  /* ---------------- checkout ---------------- */
  const co = $('[data-checkout]');
  if (co) {
    const sum = $('[data-summary]', co);
    const render = () => {
      const items = cart.get();
      const empty = $('[data-checkout-empty]');
      if (!items.length) {
        if (co.dataset.done) { sum.hidden = true; co.classList.add('is-done'); return; } // keep the thank-you message
        co.hidden = true; empty && (empty.hidden = false);
        return;
      }
      co.hidden = false; empty && (empty.hidden = true);
      const total = cart.total();
      sum.innerHTML = `<h2 class="h3">Ваше замовлення</h2>
        <ul class="cart-items">${items.map(i => `<li class="cart-item" data-key="${esc(i.key)}"><a class="cart-item__img" href="${BASE}${esc(i.url)}"><img src="${BASE}${esc(i.img)}" alt="" width="84" height="66"></a><div><a class="cart-item__name" href="${BASE}${esc(i.url)}">${esc(i.name)}</a>${i.opts && Object.keys(i.opts).length ? `<div class="cart-item__opts">${Object.entries(i.opts).map(([k, v]) => `${esc(k)}: ${esc(v)}`).join(' · ')}</div>` : ''}<div class="cart-item__row"><div class="qty"><button type="button" data-q="-1" aria-label="Зменшити">−</button><span>${i.qty}</span><button type="button" data-q="1" aria-label="Збільшити">+</button></div><span class="price">${fmt(i.price * i.qty)} грн</span></div><button type="button" class="cart-item__rm" data-rm>Видалити</button></div></li>`).join('')}</ul>
        ${discountHTML(total)}
        <div class="sum-row"><span>Товари (${cart.count()})</span><span>${fmt(total)} грн</span></div>
        <div class="sum-row"><span>Доставка</span><span class="muted">за тарифами перевізника</span></div>
        <div class="sum-row sum-row--total"><span>Разом</span><span>${fmt(total)} грн</span></div>`;
    };
    doc.addEventListener('cart:change', render);
    render();
  }

  /* ---------------- year ---------------- */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();

/* YouTube facade */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-yt]');
  if (!b || b.querySelector('iframe')) return;
  const f = document.createElement('iframe');
  f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.yt) + '?autoplay=1&rel=0';
  f.title = b.getAttribute('aria-label') || 'Відео';
  f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
  f.allowFullscreen = true;
  b.append(f);
});
/* hide a YouTube thumbnail that failed to load (the play button stays on a dark tile) */
document.querySelectorAll('.yt img').forEach(img => {
  const drop = () => img.remove();
  if (img.complete && !img.naturalWidth) drop(); else img.addEventListener('error', drop);
});
