const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out={};
for(const th of ['light','dark']){const ctx=await b.newContext({viewport:{width:1280,height:900}});const p=await ctx.newPage();
await p.addInitScript(t=>{try{localStorage.setItem('fu-theme',t)}catch{}},th);
await p.goto('http://127.0.0.1:4173/treinador/index.html');await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('[data-action=create-league]').click());await p.waitForTimeout(1000);
for(let i=0;i<3;i++){await p.evaluate(()=>document.querySelector('[data-action=tab-painel]').click());await p.waitForTimeout(150);await p.evaluate(()=>document.querySelector('[data-action=simulate-round]')?.click());await p.waitForTimeout(4200);}
for(const t of ['painel','calendario','classificacao','conmebol','estatisticas','elenco','historico']){
 await p.evaluate(t=>document.querySelector(`[data-action=tab-${t}]`).click(),t);await p.waitForTimeout(500);
 out[th+':'+t]=await p.evaluate(()=>{const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(',').map(Number);return {r:a[0],g:a[1],b:a[2],a:a.length>3?a[3]:1}};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c.r)+.7152*f(c.g)+.0722*f(c.b)};
 const bgOf=e=>{let bg={r:0,g:0,b:0};const chain=[];for(let n=e;n;n=n.parentElement)chain.push(n);let base=getComputedStyle(document.body).backgroundColor;let res=parse(getComputedStyle(document.documentElement).backgroundColor)||{r:255,g:255,b:255,a:1};if(res.a===0)res={r:255,g:255,b:255,a:1};
  for(const n of chain.reverse()){const c=parse(getComputedStyle(n).backgroundColor);if(c&&c.a>0){res={r:c.r*c.a+res.r*(1-c.a),g:c.g*c.a+res.g*(1-c.a),b:c.b*c.a+res.b*(1-c.a),a:1}}}return res};
 const bad=new Map();for(const e of document.querySelectorAll('main *, aside *')){if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||e.offsetParent===null)continue;const fg=parse(cs.color);if(!fg)continue;const bg=bgOf(e);const L1=lum(fg),L2=lum(bg),r=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);if(r<3){const k=e.tagName+'.'+e.className+'|'+cs.color+'|'+Math.round(r*10)/10;bad.set(k,(bad.get(k)||0)+1)}}
 return [...bad.entries()].slice(0,8)});}
await ctx.close()}
console.log(JSON.stringify(out,null,0));await b.close()})();
