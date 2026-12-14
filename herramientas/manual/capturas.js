// Rehace las capturas del manual de identidad (manual/img/) con la hoja inventada demo.xlsx, nunca con datos reales.
// Uso: node herramientas/manual/capturas.js . /tmp/capturas  y luego  node herramientas/manual/menu.js . /tmp/capturas
// Después, pasar los PNG a WebP (PC a 1600 px de ancho, móvil a 780) con calidad 80 y dejarlos en manual/img/ con el mismo nombre.
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const WEB=require('path').resolve(process.argv[2]||'.'), OUT=process.argv[3]||'/tmp/capturas'; require('fs').mkdirSync(OUT,{recursive:true});
const ruta=async p=>{ await p.clock.setFixedTime(new Date('2026-12-11T19:30:00+01:00')); await p.route('**/*',r=>{const u=new URL(r.request().url()); if(u.host!=='cartera.test') return r.abort(); const f=path.join(WEB,decodeURIComponent(u.pathname).replace(/^\/+/,'')||'index.html'); if(!fs.existsSync(f)) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.woff2')?'font/woff2':undefined});});
 await p.goto('http://cartera.test/index.html'); await p.waitForSelector('#file',{state:'attached'}); await p.setInputFiles('#file',WEB+'/herramientas/prueba/demo.xlsx'); await p.waitForTimeout(2500); };
const shot=async(p,sel,nom,maxH)=>{ const e=await p.$(sel); if(!e){ console.log('NO',sel); return; } await e.scrollIntoViewIfNeeded(); await p.waitForTimeout(250); const bb=await e.boundingBox(); if(!bb){console.log('nobb',sel);return;}
  const y=await p.evaluate(()=>scrollY); await p.screenshot({path:path.join(OUT,nom+'.png'),clip:{x:bb.x,y:bb.y+y,width:bb.width,height:Math.min(bb.height,maxH||1e4)},fullPage:true}); };
(async()=>{ const b=await chromium.launch();
for (const tema of ['light','dark']) { const T=tema==='light'?'claro':'oscuro';
 // PC
 { const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,colorScheme:tema,reducedMotion:'reduce',locale:'es-ES',timezoneId:'Europe/Madrid'}); const p=await ctx.newPage(); await ruta(p);
  const ve=async v=>{ await p.click('#nav a[data-v='+v+']'); await p.waitForTimeout(800); };
  await ve('resumen'); await p.evaluate(()=>scrollTo(0,0)); await p.screenshot({path:`${OUT}/pc-portada-${T}.png`});
  await shot(p,'header.top',`pc-barra-${T}`); await shot(p,'#v-resumen .gx-t',`pc-frase-${T}`); await shot(p,'#s-today',`pc-hoy-${T}`); await shot(p,'#s-evo',`pc-evolucion-${T}`); await shot(p,'#s-pos',`pc-tabla-${T}`,560);
  await ve('analisis'); await shot(p,'#v-analisis > section.gx3',`pc-industrias-${T}`); await shot(p,'#gxdv',`pc-dividendos-${T}`); await shot(p,'#gxret',`pc-cascada-${T}`); await shot(p,'#gxmes',`pc-mapacalor-${T}`); await shot(p,'#gxcaida',`pc-caida-${T}`); await shot(p,'#s-tray',`pc-proyeccion-${T}`);
  await ve('movimientos'); await shot(p,'#s-mov',`pc-movimientos-${T}`,620);
  await ve('calendario'); await shot(p,'#v-calendario > section.gx3',`pc-calendario-${T}`);
  await ve('universo'); await shot(p,'#v-universo > section.gx3',`pc-universo-${T}`); await shot(p,'#s-plist',`pc-universo-tabla-${T}`,520);
  await p.evaluate(()=>scrollTo(0,0)); const fila=await p.$('#v-universo tr.pr'); if(fila){ await fila.click(); await p.waitForTimeout(1000); await p.screenshot({path:`${OUT}/pc-ficha-${T}.png`}); await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
  await ctx.close(); }
 // móvil
 { const ctx=await b.newContext({viewport:{width:390,height:844},screen:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true,colorScheme:tema,reducedMotion:'reduce',locale:'es-ES',timezoneId:'Europe/Madrid',userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}); const p=await ctx.newPage(); await ruta(p);
  await p.evaluate(()=>{ const R=document.documentElement; R.classList.remove('m-splash','m-con','m-sp-out'); document.body.classList.remove('nodata'); });
  for (const [v,n] of [['resumen','resumen'],['analisis','analisis'],['movimientos','movimientos'],['calendario','calendario'],['universo','universo']]) { await p.tap(`[data-mv="${v}"]`).catch(()=>{}); await p.waitForTimeout(1200); await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(300); await p.screenshot({path:`${OUT}/movil-${n}-${T}.png`}); }
  await p.tap('[data-mv="resumen"]'); await p.waitForTimeout(1000); await p.evaluate(()=>scrollTo(0,0));
  await p.evaluate(()=>{ const b=document.getElementById('m-opc'); b&&b.click(); }); await p.waitForTimeout(700); await p.screenshot({path:`${OUT}/movil-menu-${T}.png`});
  await ctx.close(); }
}
await b.close(); })().catch(e=>{console.error(e);process.exit(1)});
