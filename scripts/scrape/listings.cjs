// crawl category listings (all pages) and collect product cards
const { chromium } = require('playwright');
const fs = require('fs');
const cats = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const outFile = process.argv[3];
(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext()).newPage();
  await page.goto('https://vihome.com.ua/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3500);
  const res = {};
  for (const c of cats) {
    res[c] = { items: [], meta: null };
    for (let p = 1; p < 30; p++) {
      const url = 'https://vihome.com.ua/' + c + '/' + (p > 1 ? `filter/page=${p}/` : '');
      try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); } catch(e) { console.log('fail', url); break; }
      const data = await page.evaluate(() => {
        const items = [...document.querySelectorAll('.catalogCard')].map(el => {
          const a = el.querySelector('.catalogCard-title a');
          const img = el.querySelector('img.catalogCard-img');
          return {
            id: el.querySelector('[data-id]')?.dataset.id,
            name: a?.textContent.trim(),
            url: a?.getAttribute('href'),
            img: img?.getAttribute('src'),
            price: el.querySelector('.catalogCard-price')?.textContent.replace(/\s+/g,' ').trim(),
            oldPrice: el.querySelector('.catalogCard-oldPrice')?.textContent.replace(/\s+/g,' ').trim(),
            avail: el.querySelector('.catalogCard-availability')?.textContent.trim(),
            stickers: [...el.querySelectorAll('.productSticker-item')].map(s=>s.className.replace('productSticker-item','').trim()+':'+s.textContent.trim()),
          };
        });
        const h1 = document.querySelector('h1')?.textContent.trim();
        const sub = [...document.querySelectorAll('.catalog-categories a, .categories a, .catalogCategories a, [class*="subcat"] a')].map(a=>[a.getAttribute('href'), a.textContent.trim()]);
        const desc = document.querySelector('.seo-text, .text, .catalog-description, .seoText')?.innerText?.slice(0,4000);
        const title = document.title; const md = document.querySelector('meta[name=description]')?.content;
        return { items, h1, sub, desc, title, md };
      });
      if (p === 1) res[c].meta = { h1: data.h1, sub: data.sub, desc: data.desc, title: data.title, md: data.md };
      const before = res[c].items.length;
      const known = new Set(res[c].items.map(i=>i.id));
      data.items.forEach(i => { if (!known.has(i.id)) res[c].items.push(i); });
      if (res[c].items.length === before || data.items.length < 20) break;
    }
    console.log(c, res[c].items.length);
    fs.writeFileSync(outFile, JSON.stringify(res, null, 1));
  }
  await browser.close();
})();
