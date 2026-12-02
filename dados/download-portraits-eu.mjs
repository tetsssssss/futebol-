/** Baixa os retratos (miniaturas de 250 px) do Wikimedia Commons listados em data/europa-brasil-wikidata.json.
 * Retomável: pula arquivos já baixados. Educado: 1 requisição por segundo, User-Agent identificado, espera em 429.
 * Uso (em um computador com Internet):  node tools/download-portraits-eu.mjs [--limit N]
 * Só grava JPEG/PNG válidos; falhas são listadas em assets/portraits-eu/_falhas.json, nunca substituídas por imagem inventada.
 * Cada foto tem licença própria (campo retratoFonte.license/author): respeite a atribuição ao publicar.
 */
import {readFileSync,writeFileSync,mkdirSync,existsSync,statSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('../data/europa-brasil-wikidata.json',import.meta.url),'utf8'));
const dir=new URL('../assets/portraits-eu/',import.meta.url);mkdirSync(dir,{recursive:true});
const limit=Number(process.argv[process.argv.indexOf('--limit')+1])||Infinity;
const UA='FootballUniverseDataTool/1.0 (personal non-commercial hobby project)';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ok=0,skipped=0,done=0;const falhas=[];
for(const p of data.jogadores){
 if(!p.retratoFonte?.thumb)continue;
 const file=new URL(`${p.id}.jpg`,dir);
 if(existsSync(file)&&statSync(file).size>1000){skipped++;continue}
 if(done>=limit)break;done++;
 let saved=false,last='';
 for(let t=0;t<6&&!saved;t++){
  try{
   const res=await fetch(p.retratoFonte.thumb,{headers:{'User-Agent':UA}});
   if(res.status===429||res.status===503){await sleep(5000*(t+1));last='HTTP '+res.status;continue}
   if(!res.ok){last='HTTP '+res.status;break}
   const b=new Uint8Array(await res.arrayBuffer());
   if((b[0]===0xff&&b[1]===0xd8)||(b[0]===0x89&&b[1]===0x50)){writeFileSync(file,b);saved=true;ok++}else{last='não é imagem';break}
  }catch(e){last=String(e.message||e);await sleep(2000)}
 }
 if(!saved)falhas.push({id:p.id,nome:p.name,erro:last});
 await sleep(1000);
 if(done%50===0)console.log(`${done} tentativas · ${ok} baixadas · ${falhas.length} falhas`);
}
writeFileSync(new URL('_falhas.json',dir),JSON.stringify(falhas,null,1));
console.log(`Fim: ${ok} baixadas, ${skipped} já existiam, ${falhas.length} falhas.`);
