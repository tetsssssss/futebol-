const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('http://127.0.0.1:4173/treinador/index.html');await p.waitForTimeout(800);
await p.evaluate(()=>document.querySelector('[data-action=create-league]').click());await p.waitForTimeout(1200);
for(let i=0;i<4;i++){await p.evaluate(()=>document.querySelector('[data-action=tab-painel]').click());await p.waitForTimeout(200);
 await p.evaluate(()=>document.querySelector('[data-action=simulate-round]')?.click());await p.waitForTimeout(4500);}
await p.evaluate(()=>document.querySelector('[data-action=backups]').click());await p.waitForTimeout(500);
console.log('antes-novo',await p.evaluate(()=>document.querySelector('.backups')?.innerText.slice(0,160)));
await p.evaluate(()=>document.querySelector('[data-action=close-backups]').click());
await p.evaluate(()=>document.querySelector('[data-action=new]').click());await p.waitForTimeout(800);
console.log('apos-novo tela', await p.evaluate(()=>!!document.querySelector('[data-action=create-league]')));
await p.evaluate(()=>document.querySelector('[data-action=backups]').click());await p.waitForTimeout(500);
console.log('lista',await p.evaluate(()=>document.querySelector('.backups')?.innerText.slice(0,260)));
await p.evaluate(()=>document.querySelector('[data-action=restore-backup]').click());await p.waitForTimeout(1200);
console.log('restaurado',await p.evaluate(()=>({central:!!document.querySelector('.central'),pts:[...document.querySelectorAll('.kpi strong')].map(e=>e.innerText).slice(0,3)})));
await p.screenshot({path:'shots/backup.png'});console.log(errs);await b.close()})();
