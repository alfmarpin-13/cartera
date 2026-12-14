// Prueba de humo (L-37 · T-32): abre la web de verdad, con su CSP, en un PC y en un móvil, con una hoja inventada
// (demo.xlsx: los datos NO son los tuyos), recorre las cinco secciones y la ficha, y falla si:
//   · hay algún error de JavaScript o de consola, o la CSP bloquea algo;
//   · no se llega a pintar el valor de la cartera;
//   · con una hoja trampa (trampa.xlsx: nombres con <u class="xss">…</u>) algún nombre se cuela como HTML.
// Uso: node herramientas/prueba/prueba_humo.js [carpeta de la web]   (hace falta Playwright con Chromium)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const WEB = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };
const VISTAS = ['resumen', 'analisis', 'movimientos', 'calendario', 'universo'];
const fallos = [];

async function abre(browser, { movil, hoja }) {
  const ctx = await browser.newContext(movil
    ? { viewport: { width: 390, height: 844 }, screen: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'es-ES', timezoneId: 'Europe/Madrid',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' }
    : { viewport: { width: 1440, height: 900 }, locale: 'es-ES', timezoneId: 'Europe/Madrid' });
  const page = await ctx.newPage(), errores = [];
  page.on('pageerror', e => errores.push('JS: ' + String(e)));
  page.on('console', m => { if (m.type() === 'error') errores.push('consola: ' + m.text().slice(0, 300)); });
  await page.addInitScript(() => document.addEventListener('securitypolicyviolation', e => console.error('CSP bloquea ' + e.violatedDirective + ' ' + e.blockedURI)));
  await page.clock.setFixedTime(new Date('2026-12-11T19:30:00+01:00'));   // el día para el que se hizo la hoja inventada
  await page.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.host !== 'cartera.test') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', f = path.join(WEB, rel);
    if (!f.startsWith(WEB) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: TIPOS[path.extname(f)] || 'application/octet-stream' });
  });
  await page.goto('http://cartera.test/index.html');
  await page.waitForSelector('#file', { state: 'attached', timeout: 20000 });
  await page.setInputFiles('#file', path.join(__dirname, hoja));
  await page.waitForFunction(() => document.body.classList.contains('hay-datos') || document.documentElement.classList.contains('hay-datos'), null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return { ctx, page, errores };
}

const ve = (page, v, movil) => page.evaluate(([v, movil]) => {
  if (movil) { const R = document.documentElement; R.classList.remove('m-splash', 'm-con', 'm-sp-out'); document.body.classList.remove('nodata'); }
  const b = document.querySelector(movil ? `[data-mv="${v}"]` : `#nav a[data-v="${v}"]`); if (b) b.click(); return !!b;
}, [v, movil]);

(async () => {
  const browser = await chromium.launch();
  for (const movil of [false, true]) {
    const nom = movil ? 'móvil' : 'PC';
    // 1 · la hoja inventada: todo se pinta y sin errores
    const { ctx, page, errores } = await abre(browser, { movil, hoja: 'demo.xlsx' });
    const valor = await page.evaluate(() => document.body.innerText.includes('256.864'));
    if (!valor) fallos.push(`${nom}: no se ve el valor de la cartera (256.864 €)`);
    for (const v of VISTAS) { if (!(await ve(page, v, movil))) fallos.push(`${nom}: no encuentro la pestaña ${v}`); await page.waitForTimeout(700); }
    if (!movil) {   // la ficha de la primera empresa de Universo, sección a sección
      const fila = await page.$('#v-universo tr.pr');
      if (fila) { await fila.click(); await page.waitForTimeout(700);
        for (const s of ['res', 'pos', 'val', 'pj', 'tes', 'cot']) { const b = await page.$(`#sheet button[data-zf-s="${s}"]:not([disabled])`); if (b) { await b.click(); await page.waitForTimeout(300); } }
        await page.keyboard.press('Escape'); }
      else fallos.push('PC: no hay empresas en Universo');
    }
    errores.forEach(e => fallos.push(`${nom}: ${e}`));
    console.log(`${nom}: valor ${valor ? 'bien' : 'MAL'}, ${errores.length} errores`);
    await ctx.close();
    // 2 · la hoja trampa: ningún nombre se convierte en HTML
    const t = await abre(browser, { movil, hoja: 'trampa.xlsx' });
    let cuela = 0;
    for (const v of VISTAS) { await ve(t.page, v, movil); await t.page.waitForTimeout(600); cuela += await t.page.evaluate(() => document.querySelectorAll('u.xss').length); }
    if (cuela) fallos.push(`${nom}: ${cuela} nombres de la hoja trampa se cuelan como HTML`);
    console.log(`${nom}: hoja trampa, ${cuela} elementos colados`);
    await t.ctx.close();
  }
  await browser.close();
  if (fallos.length) { console.error('\nLa prueba de humo ha fallado:\n· ' + fallos.join('\n· ')); process.exit(1); }
  console.log('\nPrueba de humo: todo en orden.');
})().catch(e => { console.error(e); process.exit(1); });
