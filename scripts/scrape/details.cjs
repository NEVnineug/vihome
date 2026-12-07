// crawl product pages: description, specs, gallery, options
const { chromium } = require('playwright');
const fs = require('fs');
const urls = JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const outFile = process.argv[3];
const res = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile,'utf8')) : {};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.route(/googletagmanager|facebook|elfsight|binotel|key\.live|apis\.google/, r => r.abort());
  const page0 = await ctx.newPage();
  await page0.goto('https://vihome.com.ua/', { waitUntil: 'domcontentloaded' });
  await page0.waitForTimeout(3500);
  let n = 0; const fails = {};
  const queue = urls.filter(u => !res[u]);
  const worker = async () => { const page = await ctx.newPage(); while (queue.length) { const u = queue.shift();
    try {
      await page.goto('https://vihome.com.ua' + u, { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.waitForSelector('.product-features, .product-description', {timeout: 8000}).catch(()=>{});
      const d = await page.evaluate(() => {
        const q = s => document.querySelector(s);
        const t = s => q(s)?.textContent.replace(/\s+/g,' ').trim();
        const gal = [...document.querySelectorAll('.gallery__photos .gallery__photo-img')].map(i => i.getAttribute('src') || i.dataset.src).filter(Boolean);
        const desc = q('.product-description');
        let descBlocks = [];
        if (desc) {
          desc.querySelectorAll('h2,h3,h4,p,li,strong').forEach(e => {
            const tx = e.innerText.replace(/\s+/g,' ').trim();
            if (!tx) return;
            if (e.tagName === 'STRONG' && e.parentElement.tagName !== 'P' && e.parentElement.tagName !== 'LI') { descBlocks.push(['h', tx]); return; }
            if (e.tagName === 'STRONG') return;
            descBlocks.push([e.tagName === 'LI' ? 'li' : /^H/.test(e.tagName) ? 'h' : 'p', tx]);
          });
        }
        const feats = [...document.querySelectorAll('.product-features__row')].map(r => [...r.querySelectorAll('.product-features__cell')].map(c => c.textContent.replace(/\s+/g,' ').trim()));
        const mods = [...document.querySelectorAll('.modification')].map(m => ({ title: m.querySelector('.modification__title')?.textContent.replace(/\s+/g,' ').trim(), options: [...m.querySelectorAll('.modification__button, .modification__list a, option')].map(b => ({ t: (b.textContent || b.title).replace(/\s+/g,' ').trim(), a: b.className.includes('active') || b.selected, img: b.querySelector('img')?.getAttribute('src') })) }));
        const crumbs = [...document.querySelectorAll('.breadcrumbs a, [class*=breadcrumb] a')].map(a => [a.textContent.trim(), a.getAttribute('href')]);
        const videos = [...document.querySelectorAll('iframe[src*=youtube], [data-src*=youtube], [data-video], a[href*="youtu"]')].map(v => v.getAttribute('src') || v.dataset.src || v.dataset.video || v.getAttribute('href'));
        return {
          h1: t('h1'), sku: t('.product-header__code, [class*=product-code], [class*=article] [class*=value]'),
          price: t('.product-price__item, .product-price, [class*=product-price]'),
          old: t('.product-price__old, [class*=price__old]'),
          avail: t('.product-header__availability, [class*=availability]'),
          gal, descBlocks, feats, mods, crumbs, videos,
          md: q('meta[name=description]')?.content, title: document.title,
        };
      });
      res[u] = d;
      if (++n % 10 === 0) { fs.writeFileSync(outFile, JSON.stringify(res)); console.log(n); }
    } catch (e) { console.log('fail', u, e.message.slice(0,100)); const k = (fails[u] = (fails[u] || 0) + 1); if (k < 3) { queue.push(u); await page.waitForTimeout(4000); } }
  } };
  await Promise.all(Array.from({length: +(process.env.CONC || 4)}, worker));
  fs.writeFileSync(outFile, JSON.stringify(res));
  console.log('done', Object.keys(res).length);
  await browser.close();
})();
