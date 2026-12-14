// Capturas del menú de opciones y del buscador del PC para el manual (ver capturas.js).
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path');
const WEB=require('path').resolve(process.argv[2]||'.'), OUT=process.argv[3]||'/tmp/capturas'; require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{ const b=await chromium.launch();
for (const tema of ['light','dark']) { const T=tema==='light'?'claro':'oscuro';
 const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,colorScheme:tema,reducedMotion:'reduce'}); const p=await ctx.newPage();
 await p.clock.setFixedTime(new Date('2026-12-11T19:30:00+01:00')); await p.route('**/*',r=>{const u=new URL(r.request().url()); if(u.host!=='cartera.test') return r.abort(); const f=path.join(WEB,decodeURIComponent(u.pathname).replace(/^\/+/,'')||'index.html'); if(!fs.existsSync(f)) return r.fulfill({status:404,body:''}); r.fulfill({status:200,body:fs.readFileSync(f),contentType:f.endsWith('.html')?'text/html; charset=utf-8':undefined});});
 await p.goto('http://cartera.test/index.html'); await p.waitForSelector('#file',{state:'attached'}); await p.setInputFiles('#file',WEB+'/herramientas/prueba/demo.xlsx'); await p.waitForTimeout(2500);
 await p.click('#more'); await p.waitForTimeout(900);
 const bb=await (await p.$('#more-m')).boundingBox(); const m=24;
 await p.screenshot({path:`${OUT}/pc-menu-${T}.png`,clip:{x:bb.x-m,y:bb.y-m,width:bb.width+2*m,height:bb.height+2*m}});
 await p.keyboard.press('Escape'); await p.mouse.click(700,700); await p.waitForTimeout(400);
 await p.click('#kbtn'); await p.waitForTimeout(500); await p.keyboard.type('mic'); await p.waitForTimeout(800);
 const kb=await (await p.$('.kx-p')).boundingBox(); await p.screenshot({path:`${OUT}/pc-buscador-${T}.png`,clip:{x:kb.x-m,y:kb.y-m,width:kb.width+2*m,height:kb.height+2*m}});
 await ctx.close(); }
await b.close(); })();
