const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-gl=angle']});const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:4173/treinador/index.html');await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-action=create-league]').click());await p.waitForTimeout(1000);
await p.evaluate(()=>document.querySelector('[data-action=tab-calendario]').click());await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('.fixture.mine button').click());await p.waitForTimeout(1500);
await p.selectOption('#view-speed','8');await p.evaluate(()=>document.querySelector('[data-view=minute]').click());
for(let i=0;i<5;i++){await p.evaluate(()=>document.querySelector('[data-view=minute]').click());await p.waitForTimeout(300)}
await p.evaluate(()=>document.querySelector('[data-view=play]').click());await p.waitForTimeout(6000);
await p.evaluate(()=>document.querySelector('[data-view=play]').click());await p.waitForTimeout(800);
const before=await p.evaluate(()=>document.querySelector('#live-score').innerText.replace(/\n/g,' '));console.log('antes',before);
await p.evaluate(()=>document.querySelector('[data-action=retry-save]').click());await p.waitForTimeout(1500);
await p.reload();await p.waitForTimeout(2500);
console.log('tela apos reload:',await p.evaluate(()=>document.querySelector('h1')?.innerText),'| nav on:',await p.evaluate(()=>document.querySelector('.nav.on')?.innerText));
await p.evaluate(()=>document.querySelector('[data-action=tab-partida]')?.click());await p.waitForTimeout(1500);
console.log('depois',await p.evaluate(()=>document.querySelector('#live-score')?.innerText.replace(/\n/g,' ')),await p.evaluate(()=>document.querySelector('#pitch3d')?.hidden));
console.log(errs);await b.close()})();
