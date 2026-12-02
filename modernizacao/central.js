// Central da carreira (Brasileirão): só mostra dados que o save realmente tem — nada de números inventados.
import {leagueTable,leagueFixtures,leagueRules} from './league.js';
import {crest,DIV_NAME,roundLabel} from './league-views.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pill=r=>`<i class="form-pill ${r}" title="${r==='W'?'Vitória':r==='D'?'Empate':'Derrota'}">${r==='W'?'V':r==='D'?'E':'D'}</i>`;
export const resultOf=(m,code)=>{const mine=m.home===code,gf=mine?m.hg:m.ag,ga=mine?m.ag:m.hg;return gf>ga?'W':gf<ga?'L':'D'};
/** Dados derivados do save; separado da marcação para ser testável. */
export function centralData(save,league,division){
 const table=leagueTable(league),me=table.find(r=>r.code===save.team),fixtures=leagueFixtures(league);
 const mine=fixtures.filter(m=>m.home===save.team||m.away===save.team);
 const played=mine.filter(m=>m.played).sort((a,b)=>(a.round||0)-(b.round||0)),upcoming=mine.filter(m=>!m.played).sort((a,b)=>(a.round||0)-(b.round||0));
 const zone=me?leagueRules(league).zones?.find(z=>me.position>=z.from&&me.position<=z.to):null;
 const idx=me?table.indexOf(me):-1,from=Math.max(0,Math.min(idx-3,table.length-7)),around=idx<0?[]:table.slice(from,from+7);
 return {table,me,zone,around,last:played.slice(-5).reverse(),next:upcoming.slice(0,5),total:table.length,division,
  aproveitamento:me&&me.played?Math.round(100*me.pts/(3*me.played)):null};
}
export function centralView(save,league,division,getTeam,{canPlay,nextGame,resume=null}){
 const d=centralData(save,league,division),team=getTeam(save.team),me=d.me;
 const name=c=>esc(getTeam(c).name);
 const kpi=(label,value,sub='')=>`<div class="kpi"><small>${label}</small><strong>${value}</strong>${sub?`<em>${sub}</em>`:''}</div>`;
 const form=me?.form?.length?`<span class="form-row">${me.form.slice(-5).map(pill).join('')}</span>`:'<span class="muted">sem jogos</span>';
 const row=r=>`<tr class="${r.code===save.team?'mine':''} z-${esc(r.zone||'none')}"><td>${r.position}</td><td class="tl">${crest(getTeam(r.code))} ${name(r.code)}</td><td>${r.played}</td><td>${r.gd>0?'+':''}${r.gd}</td><td><b>${r.pts}</b></td></tr>`;
 const nextRow=m=>{const home=m.home===save.team,opp=home?m.away:m.home;return `<li><span class="when">${esc(roundLabel(m))}${m.date?` · ${esc(m.date.slice(5))}`:''}</span><span class="vs">${home?'em casa':'fora'} · ${crest(getTeam(opp))} ${name(opp)}</span></li>`};
 const lastRow=m=>{const r=resultOf(m,save.team),home=m.home===save.team,opp=home?m.away:m.home;return `<li>${pill(r)}<span class="vs">${home?'':'@ '}${name(opp)}</span><b>${m.hg} : ${m.ag}</b></li>`};
 const primary=resume!==null?`<button class="btn primary big" data-action="tab-partida">▶ Retomar partida · ${resume}'</button>`:nextGame?`<button class="btn primary big" data-action="play-next">▶ Continuar · jogar a partida</button>`:canPlay?`<button class="btn primary big" data-action="simulate-round">▶ Continuar · simular rodada</button>`:`<span class="muted">Sem partidas pendentes</span>`;
 return `<section class="central" style="--club:${esc(team.color||'#6ce3ae')}">
  <div class="central-top"><div class="club-id">${crest(team)}<div><h2>${esc(team.name)}</h2><p>${DIV_NAME[division]||''} · ${esc(String(league.year))} · ${d.total} clubes</p></div></div><div class="central-cta">${primary}</div></div>
  <div class="kpis">${kpi('Classificação',me?`${me.position}º`:'–',d.zone?esc(d.zone.label):'')}${kpi('Pontos',me?me.pts:'–',me?`${me.played} ${me.played===1?'jogo':'jogos'} · ${me.w}V ${me.d}E ${me.l}D`:'')}${kpi('Aproveitamento',d.aproveitamento==null?'–':d.aproveitamento+'%',d.aproveitamento==null?'':'dos pontos possíveis')}${kpi('Saldo de gols',me?(me.gd>0?'+':'')+me.gd:'–',me?`${me.gf} pró · ${me.ga} contra`:'')}<div class="kpi"><small>Forma recente</small><strong>${form}</strong></div></div>
  <div class="central-grid">
   <div class="card"><h3>Tabela ao redor</h3><div class="tablewrap"><table class="mini"><thead><tr><th>#</th><th class="tl">Clube</th><th>J</th><th>SG</th><th>Pts</th></tr></thead><tbody>${d.around.map(row).join('')}</tbody></table></div><div class="actions">${`<button class="smallbtn" data-action="tab-classificacao">Tabela completa</button>`}</div></div>
   <div class="card"><h3>Próximos jogos</h3>${d.next.length?`<ul class="agenda">${d.next.map(nextRow).join('')}</ul>`:'<p class="muted">Nenhum jogo pendente.</p>'}<h3 class="sub">Últimos resultados</h3>${d.last.length?`<ul class="agenda results">${d.last.map(lastRow).join('')}</ul>`:'<p class="muted">Ainda sem resultados.</p>'}</div>
  </div></section>`;
}

/** Painel pré-jogo: situação dos dois clubes na tabela e forma recente, só com dados reais do save. */
export function prematchView(save,league,match,getTeam){
 const table=leagueTable(league),fixtures=leagueFixtures(league);
 const card=code=>{
  const r=table.find(x=>x.code===code),t=getTeam(code);
  const last=fixtures.filter(m=>m.played&&(m.home===code||m.away===code)).sort((a,b)=>(a.round||0)-(b.round||0)).slice(-5);
  return `<div class="pm-card" style="--club:${esc(t.color||'#6ce3ae')}"><div class="pm-head">${crest(t)}<b>${esc(t.name)}</b></div><div class="pm-meta">${r?`<span><b>${r.position}º</b> lugar</span><span><b>${r.pts}</b> pts</span><span>${r.w}V ${r.d}E ${r.l}D</span>`:''}</div><div class="pm-form">${last.length?last.map(m=>pill(resultOf(m,code))).join(''):'<span class="muted">sem jogos disputados</span>'}</div></div>`;
 };
 const ref=match.round?` · ${esc(roundLabel(match))}`:'';
 return `<div class="prematch"><div class="pm-title">Pré-jogo${ref}</div><div class="pm-cards">${card(match.home)}<span class="pm-vs">×</span>${card(match.away)}</div></div>`;
}
