import {SHAPES} from './match-state.js';
import {teamShape} from './movement.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const options=(values,current)=>values.map(([v,n])=>`<option value="${v}" ${v===current?'selected':''}>${n}</option>`).join('');
export function liveMarkup(m,teams,side,prematch=''){const t=m.tactics[side];return `<section class="panel stadium"><div id="prematch">${prematch}</div><div id="live-score" class="scoreline" aria-live="off"></div><div id="live-event" class="live-event" role="status">Saída no círculo central</div><div id="shootout" class="shootout" hidden aria-live="polite"></div><div class="broadcast"><div><canvas id="pitch" aria-label="Campo tático 2D: jogadores, bola e ações da partida"></canvas><canvas id="pitch3d" hidden aria-label="Transmissão da partida em campo 2.5D com atletas tridimensionais"></canvas><div class="viewer-controls"><button data-view="play" class="btn primary">▶ Assistir</button><button data-view="highlight" class="btn">Próximo lance</button><button data-view="minute" class="btn">+1 minuto</button><button data-view="finish" class="btn">Simular até o fim</button><label>Velocidade<select id="view-speed">${options([1,2,4,8].map(n=>[String(n),n+'×']),'1')}</select></label><label>Câmera<select id="view-camera">${options([['broadcast','Transmissão'],['tactical','Tática'],['ball','Bola']],'broadcast')}</select></label><label>Visual<select id="view-mode"><option value="25d">2.5D · transmissão</option><option value="2d">2D · tático</option></select></label><label>Zoom<input id="view-zoom" type="range" min="1" max="1.8" step=".1" value="1"></label><label><input id="view-focus" type="checkbox"> Foco automático</label><label><input id="view-names" type="checkbox" checked> Nomes e camisas</label></div><div id="postmatch" class="postmatch" hidden></div><div id="live-stats" class="matchstats"></div><section class="inner"><h3>Replay dos lances reais</h3><div class="viewer-controls"><select id="view-replay" aria-label="Escolher replay"><option value="">Aguardando lances</option></select><button class="btn" data-view="replay">Rever lance</button><button class="btn" data-view="return">Voltar ao jogo</button><input id="view-seek" type="range" min="0" max="1000" value="0" aria-label="Posição do replay"></div><p id="replay-status" class="muted">O replay pausa a partida e não altera resultados.</p></section><button data-action="register-game" id="register-result" class="btn primary" hidden>Confirmar resultado no calendário</button></div><aside><section class="inner"><h3>Comandos · ${esc(teams[side].short||teams[side].name)}</h3><label>Formação<select id="view-formation">${options(Object.keys(SHAPES).map(x=>[x,x]),m.squads[side].formation)}</select></label><label>Mentalidade<select id="view-mental">${options([['defensive','Defensiva'],['balanced','Equilibrada'],['attacking','Ofensiva']],t.mentality)}</select></label><label>Pressão<input id="view-pressure" type="range" min="20" max="95" value="${t.pressing}"></label><label>Ritmo<input id="view-tempo" type="range" min="20" max="95" value="${t.tempo}"></label><label>Instrução<select id="view-instruction">${options([['balanced','Equilibrar'],['wide','Explorar pontas'],['through','Bolas em profundidade'],['counter','Contra-atacar'],['retain','Manter a posse'],['shoot','Finalizar mais']],t.instruction)}</select></label><label>Largura<input id="view-width" type="range" min="20" max="95" value="${t.width??55}"></label><label>Linha defensiva<input id="view-line" type="range" min="20" max="95" value="${t.line??50}"></label><label>Saída de bola<select id="view-build">${options([['short','Curta'],['mixed','Mista'],['direct','Direta']],t.buildUp||'mixed')}</select></label><p id="tactic-status" class="muted"></p><p id="shape-status" class="muted" title="Medido agora a partir das posições dos jogadores de linha"></p></section><section class="inner"><h3>Alertas do elenco</h3><div id="squad-alerts" class="alerts" aria-live="polite"></div></section><section class="inner"><h3 id="sub-title">Substituições</h3><label>Sai<select id="view-out"></select></label><label>Entra<select id="view-in"></select></label><button data-view="sub" class="btn">Substituir</button><label>Função do atleta selecionado<select id="view-duty" disabled><option value="">Selecione um atleta seu no campo</option></select></label><p id="selected-player" class="muted">Carregando transmissão da partida…</p></section><section class="inner feed"><h3>Relato ao vivo</h3><div id="live-feed"></div></section></aside></div></section>`;}

const color=t=>/^#[0-9a-f]{6}$/i.test(t.color)?t.color:'#8dcbb8';
const clockText=m=>String(Math.floor(m.clock/60)).padStart(2,'0')+':'+String(Math.floor(m.clock%60)).padStart(2,'0');
const phase=m=>m.finished?'FINAL':m.pauseSuggested?'INTERVALO':m.half>2?'PRORROGAÇÃO '+(m.half-2)+'º T':m.half+'º TEMPO';
export function scoreboard(m,teams,soTally){
 const side=(t,i)=>`<div class="sb-team ${i?'right':''}"><i style="background:${color(t)}"></i><span title="${esc(t.name)}">${esc(t.short||t.name)}</span></div>`;
 return `<div class="sb">${side(teams[0],0)}<div class="sb-score"><b>${m.score[0]}</b><em>:</em><b>${m.score[1]}</b></div>${side(teams[1],1)}</div><span class="match-clock"><span class="sb-clock">${clockText(m)}</span> · ${phase(m)}${soTally?' · Pênaltis '+soTally.join(' : '):''}</span>`;
}
const bar=(label,a,b,fmt=x=>x)=>{const t=(a+b)||1;return `<div class="pm-row"><span>${fmt(a)}</span><div class="pm-bar"><i style="width:${Math.round(100*a/t)}%"></i></div><span>${fmt(b)}</span><small>${label}</small></div>`};
/** Cartões, lesões e cansaço do seu time, direto do estado da partida. */
export function squadAlerts(m,side){
 const sq=m.squads[side],rows=[];
 const all=[...sq.playing,...(sq.out||[])];
 for(const p of all){
  const tags=[];
  if(p.dismissed)tags.push(['red','Expulso']);
  else{if(p.cards===1)tags.push(['yellow','Amarelo — risco de expulsão']);}
  if(p.injured)tags.push(['injury','Lesionado']);
  if(!p.dismissed&&p.fatigue>=75)tags.push(['tired','Cansado '+Math.round(p.fatigue)+'%']);
  for(const [k,t] of tags)rows.push({k,name:p.name,text:t,rank:{red:0,injury:1,yellow:2,tired:3}[k]});
 }
 return rows.sort((a,b)=>a.rank-b.rank||a.name.localeCompare(b.name));
}
export function postmatch(box,m,teams){
 const half=!m.finished&&m.pauseSuggested;if(!m.finished&&!half){box.hidden=true;box.dataset.done='';return}
 const key=(half?'h':'f')+m.eventSequence;if(box.dataset.done===key)return;box.dataset.done=key;
 const goals=[0,1].map(i=>m.events.filter(e=>e.type==='goal'&&e.side===i).map(e=>`${esc(e.player||'')} ${e.minute}'`).join(' · ')||'—');
 const poss=[0,1].map(i=>Math.round(100*m.stats.possession[i]/(m.tick||1))),st=m.stats,r1=x=>Math.round(x*10)/10;
 box.hidden=false;
 box.innerHTML=`<h3>${half?'Intervalo':'Fim de jogo'} · ${esc(teams[0].short||teams[0].name)} ${m.score[0]} × ${m.score[1]} ${esc(teams[1].short||teams[1].name)}</h3><div class="pm-goals"><p><b>${esc(teams[0].short||teams[0].name)}</b> ${goals[0]}</p><p><b>${esc(teams[1].short||teams[1].name)}</b> ${goals[1]}</p></div>${bar('Posse de bola',poss[0],poss[1],x=>x+'%')}${bar('Finalizações',st.shots[0],st.shots[1])}${bar('No gol',st.onTarget[0],st.onTarget[1])}${bar('Gols esperados (xG)',r1(st.xG[0]),r1(st.xG[1]),x=>x.toFixed(1))}${bar('Passes certos',st.completedPasses[0],st.completedPasses[1])}${bar('Faltas',st.fouls[0],st.fouls[1])}`;
}
export function createHUD(container,m,teams,side,isRunning){const get=id=>container.querySelector('#'+id);let attention='',clipSignature='',eventId=-1,rosterSignature='',shootoutSeenAt=null;
 function shootoutView(){
  const box=get('shootout');if(!box)return null;
  if(!m.shootout?.length){box.hidden=true;shootoutSeenAt=null;return null}
  if(shootoutSeenAt===null)shootoutSeenAt=performance.now();
  const shown=Math.min(m.shootout.length,Math.floor((performance.now()-shootoutSeenAt)/1100)+1),kicks=m.shootout.slice(0,shown),tally=[0,1].map(i=>kicks.filter(k=>k.side===i&&k.scored).length);
  box.hidden=false;
  box.innerHTML='<b>Disputa de pênaltis</b>'+teams.map((team,i)=>`<div class="so-row"><span>${esc(team.short||team.name)}</span>${kicks.filter(k=>k.side===i).map(k=>`<i class="so-kick ${k.scored?'goal':'miss'}" title="${esc(k.player)}">${k.scored?'●':'✕'}</i>`).join('')}<b>${tally[i]}</b></div>`).join('')+(shown<m.shootout.length?'':'<small>Decisão encerrada.</small>');
  return tally;
 }
 function hud(){const soTally=shootoutView();get('live-score').innerHTML=scoreboard(m,teams,soTally);if(m.tick>0&&get('prematch'))get('prematch').hidden=true;get('postmatch')&&postmatch(get('postmatch'),m,teams);const al=get('squad-alerts');if(al){const rows=squadAlerts(m,side);al.innerHTML=rows.length?rows.slice(0,8).map(r=>`<div class="alert ${r.k}"><i></i><b>${esc(r.name)}</b><span>${esc(r.text)}</span></div>`).join(''):'<p class="muted">Sem cartões, lesões ou cansaço crítico.</p>'}container.querySelector('[data-view="play"]').textContent=isRunning()?'⏸ Pausar':'▶ Continuar';get('register-result').hidden=!m.finished;get('live-stats').innerHTML=[['Finalizações','shots'],['No gol','onTarget'],['Passes certos','completedPasses'],['Passes tentados','passes'],['Defesas','saves'],['Faltas','fouls'],['Escanteios','corners'],['Amarelos','yellow'],['Vermelhos','red']].map(([label,key])=>`<span>${label}: <b>${m.stats[key].join(' × ')}</b></span>`).join('')+`<span>Posse: <b>${Math.round(100*m.stats.possession[0]/(m.tick||1))}% × ${Math.round(100*m.stats.possession[1]/(m.tick||1))}%</b></span>`;
 if(eventId!==m.eventSequence){eventId=m.eventSequence;const notable=m.events.filter(e=>!['pass','dribble','restart'].includes(e.type)).at(-1);if(notable){get('live-event').textContent=notable.minute+"' · "+notable.text;get('live-event').dataset.type=notable.type}get('live-feed').innerHTML=m.events.slice(-20).reverse().map(e=>`<div><b>${e.minute}'</b> ${esc(e.text)}</div>`).join('')}
if(attention){get('live-event').textContent=attention;get('live-event').dataset.type='alert'}
 const signature=m.squads[side].playing.map(p=>p.id+':'+p.dismissed).join('|')+m.squads[side].subs;if(signature!==rosterSignature){rosterSignature=signature;get('view-out').innerHTML=options(m.squads[side].playing.filter(p=>!p.dismissed).map(p=>[esc(p.id),esc(p.name+' · '+p.role)]),'');get('view-in').innerHTML=options(m.squads[side].bench.map(p=>[esc(p.id),esc(p.name+' · '+p.position)]),'');get('sub-title').textContent=`Substituições (${m.squads[side].subs}/5)`}
 const sig=m.replay.clips.map(c=>c.eventId).join(',');if(sig!==clipSignature){clipSignature=sig;get('view-replay').innerHTML=m.replay.clips.map((c,i)=>`<option value="${i}">${Math.floor(c.at/6)}' · ${esc(c.label)}</option>`).join('')||'<option value="">Aguardando lances</option>';get('view-replay').value=String(m.replay.clips.length-1)}
 get('tactic-status').textContent=`Pressão ${m.tactics[side].pressing} · Ritmo ${m.tactics[side].tempo} · Desgaste médio ${Math.round(m.squads[side].playing.reduce((n,p)=>n+p.fatigue,0)/11)}%`;
 const shape=teamShape(m,side);get('shape-status').textContent=`Em campo agora: bloco de ${Math.round(shape.length*1.05)} m · largura ${Math.round(shape.width*.68)} m · última linha a ${Math.round(shape.line*1.05)} m do próprio gol`;
 }

hud.setAttention=t=>{attention=t||'';hud()};
return hud;}
