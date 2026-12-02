const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:4173/treinador/index.html');await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-action=create-league]').click());await p.waitForTimeout(1000);
await p.evaluate(()=>document.querySelector('[data-action=tab-calendario]').click());await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('.fixture.mine button').click());await p.waitForTimeout(1500);
await p.selectOption('#view-mental','attacking');await p.selectOption('#view-formation','4-3-3');
await p.evaluate(()=>{const e=document.querySelector('#view-pressure');e.value=88;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});
for(let i=0;i<8;i++){await p.evaluate(()=>document.querySelector('[data-view=minute]').click());await p.waitForTimeout(200)}
await p.evaluate(()=>document.querySelector('[data-action=retry-save]').click());await p.waitForTimeout(1500);
const get=()=>p.evaluate(()=>({m:document.querySelector('#view-mental').value,f:document.querySelector('#view-formation').value,pr:document.querySelector('#view-pressure').value,clock:document.querySelector('.sb-clock').innerText}));
const a=await get();await p.reload();await p.waitForTimeout(2500);const c=await get();
console.log(JSON.stringify({antes:a,depois:c,igual:JSON.stringify(a)===JSON.stringify(c)}),errs);await b.close()})();
