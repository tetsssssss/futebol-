// Resumo da escalação (E3): só usa overall, posição, condição e indisponibilidade que o save já tem.
const LINE={GK:'GK',CB:'DEF',LB:'DEF',RB:'DEF',DM:'MID',CM:'MID',AM:'MID',LW:'ATT',RW:'ATT',ST:'ATT'};
const avg=a=>a.length?Math.round(a.reduce((n,x)=>n+x,0)/a.length):null;
export function xiReport(roster,selected,{tired={},gone={}}={}){
 const xi=roster.filter(p=>selected.includes(p.id)),by={GK:[],DEF:[],MID:[],ATT:[]};
 for(const p of xi)(by[LINE[p.position]]||by.MID).push(Math.round(p.overall||65));
 const warnings=[];
 if(xi.length!==11)warnings.push(`Escalação com ${xi.length} jogadores (precisa de 11).`);
 if(by.GK.length!==1)warnings.push(by.GK.length?'Mais de um goleiro entre os titulares.':'Sem goleiro entre os titulares.');
 for(const p of xi){if(gone[p.id])warnings.push(`${p.name} está indisponível.`);else if((tired[p.id]||0)>=35)warnings.push(`${p.name} está cansado (condição ${100-Math.round(tired[p.id])}%).`)}
 const bench=roster.filter(p=>!selected.includes(p.id)&&!gone[p.id]);
 const best=pos=>bench.filter(p=>LINE[p.position]===pos).reduce((m,p)=>Math.max(m,p.overall||0),0);
 return {count:xi.length,overall:avg(xi.map(p=>Math.round(p.overall||65))),lines:{GK:avg(by.GK),DEF:avg(by.DEF),MID:avg(by.MID),ATT:avg(by.ATT)},
  fitness:xi.length?100-Math.round(xi.reduce((n,p)=>n+(tired[p.id]||0),0)/xi.length):null,warnings,benchBest:{GK:best('GK'),DEF:best('DEF'),MID:best('MID'),ATT:best('ATT')}};
}
export const reportMarkup=(r,esc=s=>s)=>{const cell=(l,v)=>`<div class="xi-cell"><small>${l}</small><strong>${v??'–'}</strong></div>`;return `<div class="xi-report">${cell('Força do XI',r.overall)}${cell('Goleiro',r.lines.GK)}${cell('Defesa',r.lines.DEF)}${cell('Meio',r.lines.MID)}${cell('Ataque',r.lines.ATT)}${cell('Condição',r.fitness==null?null:r.fitness+'%')}</div>${r.warnings.length?`<ul class="xi-warn">${r.warnings.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:'<p class="muted">Escalação válida: 11 titulares, 1 goleiro, todos disponíveis.</p>'}`};
