// Product card renderer. The same source is used at build time (Node) and in the
// browser for client-side filtering (serialised into the catalog pages), so markup never drifts.
export const CARD_SRC = String.raw`function (p) {
  var B = (window.VIHOME && window.VIHOME.base) || '';
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var f = function (n) { return Math.round(n).toLocaleString('uk-UA').replace(/[  ,]/g, ' '); };
  var url = B + p.u + '/';
  var badges = '';
  if (p.o && p.p) badges += '<span class="tag tag--sale">−' + Math.round((1 - p.p / p.o) * 100) + '%</span>';
  if (p.h) badges += '<span class="tag tag--hit">Хіт</span>';
  if (p.v) badges += '<span class="tag tag--video"><svg class="i i--fill" aria-hidden="true"><use href="#i-play"/></svg>Відео</span>';
  var price = p.p
    ? '<span class="price">' + (p.x ? '<small>від</small> ' : '') + f(p.p) + ' грн' + (p.o ? '<s>' + f(p.o) + ' грн</s>' : '') + '</span>'
    : '<span class="price price--ask">Ціна за запитом</span>';
  var item = { id: p.id, name: p.n, url: p.u + '/', img: p.i, price: p.p };
  var btn = p.p
    ? "<button type=\"button\" class=\"pcard__cart\" aria-label=\"Додати «" + e(p.n) + "» в кошик\" data-add='" + e(JSON.stringify(item)) + "'><svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-bag\"/></svg></button>"
    : "<button type=\"button\" class=\"pcard__cart\" aria-label=\"Дізнатися ціну «" + e(p.n) + "»\" data-modal=\"price\" data-product='" + e(JSON.stringify(item)) + "'><svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-chat\"/></svg></button>";
  return '<!--card--><article class="pcard">'
    + '<a class="pcard__media" href="' + url + '" tabindex="-1" aria-hidden="true">'
    + '<img src="' + B + p.i + '" alt="' + e(p.n) + '" loading="lazy" decoding="async" width="640" height="480">'
    + (p.a ? '<img class="is-alt" src="' + B + p.a + '" alt="" loading="lazy" decoding="async" width="640" height="480">' : '')
    + '</a>'
    + (badges ? '<div class="pcard__badges">' + badges + '</div>' : '')
    + '<div class="pcard__body">'
    + '<span class="pcard__avail' + (p.s ? ' is-stock' : '') + '">' + (p.s ? 'В наявності' : 'Під замовлення') + '</span>'
    + '<h3 class="pcard__title"><a href="' + url + '">' + e(p.n) + '</a></h3>'
    + '<div class="pcard__foot">' + price + btn + '</div>'
    + '</div></article>';
}`;

// compact record used by cards / client filtering
export const compact = p => ({
  id: p.id, n: p.name, u: p.slug, i: 'assets/' + (p.img || 'img/placeholder.webp'), a: p.alt ? 'assets/' + p.alt : '',
  p: p.price, o: p.old || 0, s: p.stock ? 1 : 0, h: p.hit ? 1 : 0, v: p.video ? 1 : 0, x: p.opts && p.opts.length ? 1 : 0
});
