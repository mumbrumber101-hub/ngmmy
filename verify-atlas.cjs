const fs=require('fs'),vm=require('vm'),assert=require('assert');
const dir=process.argv[2]||__dirname;
const data=fs.readFileSync(dir+'/atlas-data.js','utf8');
assert(!/typescript|sourceFilePages|sourceId|verificationMethod|library_file_id|supplied digital|file p\./i.test(data),'private metadata in public data');
const scripts=fs.readFileSync(dir+'/atlas.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const context={document:{createElement:()=>({setAttribute(){}})},console};vm.createContext(context);
vm.runInContext(data+'\n'+scripts.slice(0,scripts.indexOf("document.addEventListener('DOMContentLoaded'")),context);
console.log(vm.runInContext(`(()=>{
 const assert=(c,m)=>{if(!c)throw Error(m)};const errors=[];
 assert(locations.length===180,'count');assert(new Set(locations.map(x=>x.id)).size===180,'id uniqueness');
 for(const e of register.entities){assert(e.citations.length>0,e.id+' lacks evidence');assert(byId.has(e.catalogueTarget||e.id),e.id+' no destination');}
 for(const e of locations){assert(systems[e.system],e.id+' invalid system');if(e.subsystem)assert(systems[e.system].subsystems[e.subsystem],e.id+' invalid subsystem');for(const id of e.related||[])assert(byId.has(id),e.id+' bad related '+id);}
 for(const id of ['cercyon-belt','clashing-rocks'])assert(matches(byId.get(id),{type:'asteroid',work:'all',system:'all',search:''}),id+' filter');
 for(const c of [...register.entities.flatMap(x=>x.citations),...Object.values(register.evidence)])assert(c.locator&&c.story&&c.quote,'incomplete reference '+c.story);
 for(const [q,id] of [['Hegel','selkirk-hegel'],['Kentauron-Mikron','kentauron-mikron'],['Valhal','lamos'],['Hasty Planet','aphthonia'],['Di Carissimus','di-carissimus'],['Dog Robber','selkirk-name-not-supplied']]){
  const key=normalize(q);
  assert([...locations].sort((a,b)=>rank(a,key)-rank(b,key))[0].id===id,'search: '+q);
 }
 assert(!byId.get('woomago').altName,'Woomago false alias');
 for(const id of ['salamanca','phantasmopolis','sun-proxima','selkirk-yellow-dog']){assert(byId.has(id),id+' missing');assert(card(byId.get(id)).innerHTML,id+' cannot render');}
 assert(card(byId.get('selkirk-planets')).innerHTML.includes('<details class="related">'),'large related list not collapsed');
 for(const x of locations)for(const c of x.citations)assert(!/file p|supplied|Dark Shine Edit/i.test(sourceDetails(c)),'private locator');
 const plate=register.scenes.find(s=>s.kind==='interpretive');
 assert(plate.nodes.length===5,'five drawings');
 const studies=locations.filter(x=>matches(x,{type:'inhabited',work:'all',system:'all',search:''}));
 assert(studies.length===5,'Inhabited Space filter');
 for(const n of plate.nodes){
  const x=byId.get(n.id),d=x.diagram;
  assert(d&&d.labels.length===2&&d.steps.length>=2&&x.citations.every(c=>c.story===d.story),n.id+' missing comparison');
  assert(card(x).innerHTML.includes('data-diagram')&&d.essay.startsWith('https://www.arriveateasterwine.com/post/'),n.id+' no diagram link');
 }
 const allCitations=locations.flatMap(x=>x.citations);
 const works=[...new Set(allCitations.map(c=>c.story))];
 const counts=new Map();
 for(const work of works){
  const included=locations.filter(x=>matches(x,{work,search:'',system:'all',type:'all'}));
  counts.set(work,new Set(included.map(x=>x.id)));
  for(const x of included){
   const refs=x.citations.filter(c=>c.story===work);
   const html=card(x,work).innerHTML;
   assert(refs.length>0 && (html.match(/<figure class="citation">/g)||[]).length===refs.length,'wrong citation count for '+work+' / '+x.name);
   for(const c of refs)assert(html.includes('<blockquote>'+esc(c.quote)+'</blockquote>'),work+' / '+x.name+' missing text');
  }
 }
 for(const [work,ids] of Object.entries({
  'Hands of the Man':'astrobe pudibundia bellota ganymede hokey-planet',
  'Primary Education of the Camiroi':'camiroi dahae earth kentauron-mikron astrobe',
  'Quiz Ship Loose':'dahae paleder-world sun-proxima camiroi kentauron-mikron astrobe',
  'Annals of Klepsis':'earth sun-sol sun-proxima sun-alpha sun-beta particular-universe',
  'Six Leagues from Lop':'earth earth-moon mercury venus jupiter saturn saturn-moons jupiter-moons',
  'Aurelia':'klepsis','In the Turpentine Trees':'eagnach-tramway earth earth-moon','Iron Tongue of Midnight':'venus venus-noga prime-world woomago earth'
 }))for(const id of ids.split(' '))assert(counts.get(work).has(id),work+' missing '+id);
 for(const c of Object.values(register.evidence)){
  assert(allCitations.some(a=>a.story===c.story && a.quote.includes(c.quote)),c.story+' map passage missing from index: '+c.locator);
 }
 // Check each work against names and variants attested in its passages.
 // A generic "world" and an unnamed trader planet are context-dependent.
 const words=s=>' '+normalize(s).replace(/[^a-z0-9]+/g,' ').trim()+' ';
 const corpus=new Map(works.map(work=>[work,words(allCitations.filter(c=>c.story===work).map(c=>c.quote).join(' zzz '))]));
 for(const x of locations){
  if(x.id==='world'||x.id==='trader-planet-unspecified'||x.id.startsWith('selkirk-'))continue;
  const labels=[x.name,...(x.altName||'').split(' / '),...(x.searchNames||[])].filter(Boolean);
  for(const [work,corpusText] of corpus){
   if(counts.get(work).has(x.id))continue;
   let text=corpusText;
   if(x.id==='earth')text=text.replaceAll(' earth type ',' ');
   if(x.id==='sun-proxima')text=text.replaceAll(' nebula proxima ',' ');
   if(x.id==='yellow-dog' && work==='The Forty-Seventh Island')continue;
   for(const n of labels){
    if((x.id==='earth-moon' && ['Moon','The Moon'].includes(n))||n==='The World')continue;
    assert(!text.includes(words(n)),work+' has an unindexed reference to '+n);
   }
  }
 }
 assert(!counts.get('Bubbles When They Burst').has('sun-proxima'),'Nebula Proxima is not identified with the sun');
 assert(counts.get('The Forty-Seventh Island').has('selkirk-yellow-dog')&&!counts.get('The Forty-Seventh Island').has('yellow-dog'),'two Yellow Dogs were conflated');
 assert(!matches(byId.get('earth'),{work:'Annals of Klepsis',type:'all',system:'all',search:'weather domes'}),'unrelated text');
 console.log({works:works.length,associations:[...counts.values()].reduce((n,v)=>n+v.size,0),mapSources:Object.keys(register.evidence).length});
 return {entities:register.entities.length,entries:locations.length,citations:locations.reduce((a,e)=>a+e.citations.length,0)};
})()`,context));

const index=fs.readFileSync(dir+'/index.html','utf8');
const atlas=fs.readFileSync(dir+'/atlas.html','utf8');
for(const [name,html] of [['index',index],['atlas',atlas]]){
 const source=html.indexOf('<script src="atlas-data.js?v=');
 assert(source>=0&&source<html.indexOf('<script>'), name+' data must load before code');
 new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
}
assert(!scripts.includes("querySelector('details')"),'generic details lookup conflicts with related places');
assert(index.includes('href="atlas.html#${encodeURIComponent(x.catalogueTarget||id)}"'),'map lacks correct catalogue link');
assert(index.includes('nodeMap.has(id)?`<a class="panel-link"'), 'unmapped entries should not offer map links');
assert(!scripts.slice(scripts.indexOf("function revealHash()"),scripts.indexOf("document.addEventListener('DOMContentLoaded'")).includes("scrollIntoView("),'browse controls must not scroll with the article');
console.log('Both scripts parse, shared data loads first, cross-view links valid.');

