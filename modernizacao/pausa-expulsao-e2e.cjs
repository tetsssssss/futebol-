const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:4173/treinador/index.html');await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-action=create-league]').click());await p.waitForTimeout(1000);
await p.evaluate(()=>document.querySelector('[data-action=simulate-round]').click());await p.waitForTimeout(5000);
await p.evaluate(()=>document.querySelector('[data-action=tab-calendario]').click());await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('.fixture.mine button').click());await p.waitForTimeout(1500);
await p.selectOption('#view-speed','8');await p.evaluate(()=>document.querySelector('[data-view=play]').click());
let got=null;for(let i=0;i<150;i++){await p.waitForTimeout(1000);const t=await p.evaluate(()=>({type:document.querySelector('#live-event').dataset.type,txt:document.querySelector('#live-event').innerText,btn:document.querySelector('[data-view=play]').innerText,clock:document.querySelector('.sb-clock')?.innerText}));if(t.type==='alert'){got=t;break}if(t.clock&&t.clock.startsWith('90')){got={fim:t};break}}
console.log(JSON.stringify(got));
if(got&&got.type){await p.waitForTimeout(1500);console.log('parado:',await p.evaluate(()=>document.querySelector('.sb-clock').innerText),await p.evaluate(()=>document.querySelector('[data-view=play]').innerText));
await p.evaluate(()=>document.querySelector('[data-view=play]').click());await p.waitForTimeout(1500);console.log('retomou:',await p.evaluate(()=>[document.querySelector('#live-event').dataset.type,document.querySelector('[data-view=play]').innerText]))}
console.log(errs);await b.close()})();
