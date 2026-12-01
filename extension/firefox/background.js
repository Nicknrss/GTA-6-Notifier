
// Render the extension toolbar icon with the selected theme accent.
function updateThemeIcon(theme){const colors={'vice-city-light':'#d93691','sunset-light':'#e66a4c','ocean-light':'#168e9a','vice-city-dark':'#ff4db8','neon-nights':'#35c9ed','midnight-sunset':'#ff806c'};const accent=colors[theme]||colors['vice-city-dark'];try{const action=api.action||api.browserAction;if(typeof OffscreenCanvas==='undefined'||!action?.setIcon)return;const canvas=new OffscreenCanvas(32,32),ctx=canvas.getContext('2d');ctx.clearRect(0,0,32,32);ctx.fillStyle='#17101b';ctx.beginPath();ctx.roundRect(2,2,28,28,8);ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.stroke();ctx.fillStyle=accent;ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('6',16,17);action.setIcon({imageData:ctx.getImageData(0,0,32,32)});}catch(e){console.debug('Theme icon unavailable',e);}}
try{api.storage.local.get('appearanceTheme').then(v=>updateThemeIcon(v.appearanceTheme));api.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.appearanceTheme)updateThemeIcon(changes.appearanceTheme.newValue);});}catch(e){}
/* GTA 6 Notifier 3.0.0
 * GitHub Releases via public per-repository Atom feeds (latest feed entry only).
 * PortWatch VI via community Lab leaderboard + tracker JSON for discovery.
 */
try { importScripts('locale.js'); } catch (e) { console.warn('Localization load:', e); }
const api = globalThis.browser || globalThis.chrome;
const netFetch = (url, options={}) => { if(typeof globalThis.fetch==='function') return globalThis.fetch(url, options); throw new Error('Fetch API indisponível neste contexto da extensão.'); };
const t = globalThis.GTA6I18N?.t || ((key, vars={}) => key.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`));
const REPOS = [
  {owner:'dazacode',repo:'vilauncher',name:'VILauncher',developer:'dazacode'},
  {owner:'readmet3xt-lab',repo:'foxhound',name:'Foxhound',developer:'readmet3xt-lab'},
  {owner:'xcl-dev',repo:'xcl',name:'XCL',developer:'xcl-dev'},
  {owner:'Marvisak',repo:'VIctory',name:'Project Victory',developer:'Marvisak'},
  {owner:'uiliannn',repo:'VItoriaBr',name:'VItoriaBr',developer:'uiliannn'},
  {owner:'fxceless',repo:'victory-fork',name:'VIctory Fork',developer:'fxceless'},
  {owner:'stellarr-studio',repo:'kelvaroq',name:'Kelvaroq',developer:'stellarr-studio'},
  {owner:'DexNom',repo:'VIctory',name:'VIctory',developer:'DexNom'},
  {owner:'avatarmanz',repo:'VIctory-7900XTX',name:'VIctory 7900XTX',developer:'avatarmanz'},
  {owner:'Belobug',repo:'VIctory-Belobug-AMD',name:'VIctory AMD',developer:'Belobug'}
];
const PORTWATCH = {
  tracker:'https://portwatch-vi.xyz/data/tracker.json',
  community:'https://portwatch-vi.xyz/data/community.json',
  feed:'https://portwatch-vi.xyz/news/feed.xml',
  home:'https://portwatch-vi.xyz/'
};
const ALARM='gta6-notifier-monitor';
const CENTRAL_ALARM='gta6-notifier-central-sync';
const DEFAULT_INTERVAL=1;
const K=(owner,repo)=>`${owner}/${repo}`;
const safeJson=async r=>{try{return await r.json()}catch{return null}};
function parseAtom(xml){
 const entries=[]; const blocks=xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi)||[];
 for(const b of blocks){
  const val=(tag)=>{const m=b.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`,'i'));return m?m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").trim():''};
  const link=(b.match(/<link[^>]+href=["']([^"']+)["']/i)||[])[1]||val('link');
  const id=val('id')||link;
  entries.push({id,link,title:val('title')||'Novo Release',updated:val('updated')||val('published'),published:val('published')||val('updated'),summary:val('content')||val('summary')});
 }
 return entries;
}
async function getText(url){
 const h={'Accept':'application/atom+xml, application/xml, application/json, text/plain, */*'};
 // Public GET without cookies or conditional headers: avoids unnecessary CORS preflights.
 const r=await netFetch(url,{method:'GET',headers:h,credentials:'omit',redirect:'follow',cache:'no-store'});
 if(!r.ok)throw new Error(`HTTP ${r.status} em ${url}`);
 return {text:await r.text(),etag:null};
}
async function getJson(url,etag){
 const x=await getText(url); 
 let data;try{data=JSON.parse(x.text)}catch{throw new Error(`Resposta JSON inválida: ${url}`)}
 return {...x,data};
}
async function saveHistory(item){
 const s=await api.storage.local.get(['eventHistory','progressHistory']);
 const history=Array.isArray(s.eventHistory)?s.eventHistory:[];
 history.unshift({...item,id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,timestamp:Date.now()});
 await api.storage.local.set({eventHistory:history.slice(0,300)});
}
const WEBHOOK_GPU_CATEGORIES=['nvidia','amd','both','xbox_emulator','other'];
function getEventGpuCategory(url,source,category,stored){
 if(source!=='github'||category!=='githubRelease')return 'other';
 const match=String(url||'').match(/^https?:\/\/github\.com\/([^/]+\/[^/]+)\/releases/i);
 const repo=match?.[1];if(!repo)return 'other';
 const meta=(stored?.[repo]||stored?.[repo.toLowerCase()]||Object.entries(stored||{}).find(([key])=>String(key).toLowerCase()===repo.toLowerCase())?.[1]||{});
 const value=String(meta.category||'unclassified').toLowerCase();
 return ['nvidia','amd','both','xbox_emulator'].includes(value)?value:'other';
}
function webhookAllowsCategory(hook,category){
 const selected=Array.isArray(hook?.categories)?hook.categories:null;
 return !selected||selected.includes('all')||selected.includes(category);
}
function webhookEmbed(title,message,url,gpuCategory){
 const styles={nvidia:{label:'NVIDIA',color:0x57d163},amd:{label:'AMD',color:0xe53935},both:{label:'AMBAS',color:0x9b59b6},xbox_emulator:{label:'XBOX GERAL',color:0x107c10},other:{label:'OUTROS',color:0x3498db}};
 const style=styles[gpuCategory]||styles.other;
 return {title:`[${style.label}] ${String(title||'GTA 6 Notifier').slice(0,240)}`,description:String(message||'').slice(0,3500),url:/^https?:\/\//i.test(String(url||''))?String(url):undefined,color:style.color,footer:{text:'GTA 6 Notifier'}};
}
async function notify(title,message,url,source='github',category='githubRelease'){
 const s=await api.storage.local.get(['webhookUrl','discordWebhooks','discordEnabled','discordAlertPreferences','fluxerWebhooks','fluxerEnabled','fluxerAlertPreferences','systemNotificationsEnabled','alertPreferences','systemAlertPreferences','repositoryCategories','centralSnapshot']);
 const defaults={githubRelease:true,portRanking:true,portGeneral:true};
 const systemPrefs={...defaults,...(s.systemAlertPreferences||s.alertPreferences||{})};
 const discordPrefs={...defaults,...(s.discordAlertPreferences||s.alertPreferences||{})};
 const systemAllowed=systemPrefs[category]!==false,discordAllowed=discordPrefs[category]!==false;
 let repoNotificationAllowed=true;
 if(source==='github'&&category==='githubRelease'&&url){const match=String(url).match(/^https?:\/\/github\.com\/([^/]+\/[^/]+)\/releases/i);const repo=match?.[1];if(repo){const prefs=await api.storage.local.get('notificationRepositories');if(Array.isArray(prefs.notificationRepositories))repoNotificationAllowed=prefs.notificationRepositories.includes(repo);}}
 const categoryMap=s.repositoryCategories||s.centralSnapshot?.['repository-categories.json']?.repositories||{};const gpuCategory=getEventGpuCategory(url,source,category,categoryMap);
 await saveHistory({title,message:String(message),url:url||'',source,category,gpuCategory});
 if(repoNotificationAllowed&&systemAllowed&&s.systemNotificationsEnabled!==false){try{await api.notifications.create('',{type:'basic',iconUrl:api.runtime.getURL('icon.png'),title:`[${gpuCategory.toUpperCase()}] ${title}`,message:String(message).slice(0,240),priority:2});}catch(e){console.warn('System notification:',e);}}
 const embed=webhookEmbed(title,message,url,gpuCategory),body=`**[${gpuCategory.toUpperCase()}] ${title}**\n${message}\n${url||''}`;
 if(repoNotificationAllowed&&discordAllowed&&s.discordEnabled!==false){
  const hooks=(Array.isArray(s.discordWebhooks)&&s.discordWebhooks.length?s.discordWebhooks:(s.webhookUrl?[{url:s.webhookUrl,enabled:true,name:'Canal principal'}]:[])).filter(w=>w&&w.enabled!==false&&validDiscordWebhook(w.url)&&webhookAllowsCategory(w,gpuCategory));
  for(const hook of hooks){try{const r=await netFetch(hook.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:body.slice(0,1900),embeds:[embed],allowed_mentions:{parse:[]}})});if(!r.ok)console.warn(`Discord HTTP (${hook.name||'canal'}):`,r.status);}catch(e){console.warn(`Discord (${hook.name||'canal'}):`,e);}}
 }
 const fluxerPrefs={...defaults,...(s.fluxerAlertPreferences||{})};
 if(repoNotificationAllowed&&fluxerPrefs[category]!==false&&s.fluxerEnabled===true){
  const hooks=(Array.isArray(s.fluxerWebhooks)?s.fluxerWebhooks:[]).filter(w=>w&&w.enabled!==false&&validFluxerWebhook(w.url)&&webhookAllowsCategory(w,gpuCategory));
  for(const hook of hooks){try{const r=await netFetch(hook.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:body.slice(0,3900),embeds:[embed],allowed_mentions:{parse:[]}})});if(!r.ok)console.warn(`Fluxer HTTP (${hook.name||'canal'}):`,r.status);}catch(e){console.warn(`Fluxer (${hook.name||'canal'}):`,e);}}
 }
}
async function recordProgress(value,name){
 if(!Number.isFinite(Number(value)))return;
 const s=await api.storage.local.get('progressHistory');
 const rows=Array.isArray(s.progressHistory)?s.progressHistory:[];
 const v=Number(value),last=rows[rows.length-1];
 if(!last||last.value!==v)rows.push({timestamp:Date.now(),value:v,name:name||''});
 await api.storage.local.set({progressHistory:rows.slice(-240)});
}
// Discover projects from the live PortWatch tracker. Projects without a verified
// GitHub repository are retained in pendingProjects instead of breaking polling.
function githubRepoFromEffort(e){
 const candidates=[e.github,e.githubUrl,e.github_url,e.repositoryUrl,e.repository_url,e.repoUrl,e.repo_url,e.repository,e.repo];
 for(const raw of candidates){
  if(!raw)continue;
  if(typeof raw==='object'){
   const owner=raw.owner?.login||raw.owner?.name||raw.owner||raw.organization;
   const repo=raw.name||raw.repo;
   if(typeof owner==='string'&&typeof repo==='string')return {owner,repo};
   continue;
  }
  const value=String(raw).trim();
  const m=value.match(/(?:github\.com[/:])([^/\s]+)\/([^/\s#?]+)|^([^/\s]+)\/([^/\s]+)$/i);
  if(m)return {owner:m[1]||m[3],repo:(m[2]||m[4]).replace(/\.git$/i,'')};
 }
 const owner=e.githubOwner||e.github_owner||e.owner;
 const repo=e.githubRepo||e.github_repo;
 if(typeof owner==='string'&&typeof repo==='string')return {owner,repo};
 return null;
}
async function discoverProjects(){
 const response=await getJson(PORTWATCH.tracker);
 const data=response.data||{};
 const efforts=[...(Array.isArray(data.efforts)?data.efforts:[]),...(Array.isArray(data.candidates)?data.candidates:[])];
 // Lab builds are the current public race participants and may not yet exist
 // in tracker.json's hand-maintained efforts list.
 let community={};
 try{community=(await getJson(PORTWATCH.community)).data||{};}catch(e){console.warn('PortWatch Lab discovery:',e.message||e);}
 for(const [id,build] of Object.entries(community.builds||{})){
  if(build&&typeof build==='object'&&build.repo)efforts.push({id,name:build.name||id,repo:build.repo,tier:'tracked'});
 }
 const discovered=[],pending=[],seen=new Set();
 for(const effort of efforts){
  if(!effort||effort.nuked)continue;
  const name=effortName(effort);
  const id=String(effort.id||effort.slug||effort.repo||effort.repository||name);
  const gh=githubRepoFromEffort(effort);
  if(gh){
   const owner=String(gh.owner||'').trim(),repo=String(gh.repo||'').trim();
   if(!owner||!repo)continue;
   const key=K(owner,repo).toLowerCase();
   if(seen.has(key))continue;seen.add(key);
   discovered.push({owner,repo,name,developer:owner,source:'portwatch',portwatchId:id});
  }else pending.push({id,name,status:'github-pending',portwatchId:id,portwatchUrl:effort.url||effort.link||PORTWATCH.home});
 }
 await api.storage.local.set({pendingProjects:pending,discoveredProjects:discovered.map(r=>({owner:r.owner,repo:r.repo,name:r.name,portwatchId:r.portwatchId,status:'identified'})),projectDiscoveryLastCheck:Date.now(),projectDiscoveryError:null});
 return discovered;
}

// GitHub Releases monitor: use each repository's public Atom feed.
// The feed is polled without the REST API; only its newest entry is compared.
async function monitorGithub(storage,bootstrap=false){
 let discovered=[];
 const discoveryErrors=[];
 try{discovered=await discoverProjects();}catch(e){discoveryErrors.push(`Project discovery: ${e.message||String(e)}`);await api.storage.local.set({projectDiscoveryError:e.message||String(e),projectDiscoveryLastCheck:Date.now()});}
 const repos=[...new Map([...REPOS,...discovered].map(r=>[K(r.owner,r.repo).toLowerCase(),r])).values()];
 const out={events:0,errors:discoveryErrors,successes:0,repoHealth:{}};
 const state={...(storage.githubReleaseState||{})};
 // On install/startup, perform a fast initial sweep of every repository.
 // After the initial sweep, keep the normal one-repository-per-minute rotation.
 const cursor=Number(storage.githubRepoCursor)||0;
 const selected=bootstrap?repos:(repos.length?[repos[cursor%repos.length]]:[]);
 let nextIndex=0;
 const worker=async()=>{while(true){
  const repo=selected[nextIndex++];
  if(!repo)return;
  const key=K(repo.owner,repo.repo);
  const repoUrl=`https://github.com/${repo.owner}/${repo.repo}`;
  const releasesUrl=`${repoUrl}/releases`;
  const feedUrl=`${repoUrl}/releases.atom`;
  try{
   const response=await netFetch(feedUrl,{method:'GET',headers:{'Accept':'application/atom+xml, application/xml, text/xml, */*'},credentials:'omit',redirect:'follow',cache:'no-store'});
   if(response.status===404){
    out.repoHealth[key]={ok:false,status:'unavailable',entries:0,lastError:Date.now(),error:'HTTP 404 — repositório não encontrado, privado ou inacessível',repoUrl,releasesUrl};
    return;
   }
   if(!response.ok)throw new Error(`Feed Atom HTTP ${response.status}`);
   const xml=await response.text();
   if(!/<feed(?:\s|>)/i.test(xml))throw new Error('Resposta do feed Atom inválida');
   const entries=parseAtom(xml);
   const latest=entries[0]||null;
   out.successes++;
   out.repoHealth[key]={ok:true,status:latest?'releases-found':'no-releases',lastSuccess:Date.now(),entries:entries.length,lastRelease:latest?{title:latest.title,published:latest.published||latest.updated,link:latest.link}:null,error:null,repoUrl,releasesUrl};
   const known=new Set(state[key]?.ids||[]);
   if(!state[key]?.baseline){state[key]={baseline:true,ids:latest?.id?[latest.id]:[]};return;}
   if(latest?.id&&!known.has(latest.id)){
    await notify(t('newRelease',{name:repo.name}),t('newReleaseDetail',{title:latest.title,repo:key}),latest.link,'github','githubRelease');
    out.events++;
   }
   state[key]={baseline:true,ids:[...(latest?.id?[latest.id]:[]),...(state[key]?.ids||[])].filter((v,i,a)=>a.indexOf(v)===i).slice(0,10)};
  }catch(e){out.errors.push(`${key}: ${e.message||String(e)}`);out.repoHealth[key]={ok:false,status:'error',lastError:Date.now(),error:e.message||String(e),repoUrl,releasesUrl};}
 }};
 await Promise.all(Array.from({length:Math.min(6,selected.length)},()=>worker()));
 const allRepoNames=[...new Set([...REPOS,...discovered].map(r=>K(r.owner,r.repo)))];
 await api.storage.local.set({githubReleaseState:state,githubRepoCursor:repos.length?(cursor+1)%repos.length:0,discoveredRepoCount:discovered.length,monitoredRepoCount:allRepoNames.length,monitoredRepositories:allRepoNames});
 return out;
}

function flattenDiff(a,b,p='',out=[]){
 if(out.length>250)return out;
 if(a===b)return out;
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){
  for(const k of new Set([...Object.keys(a),...Object.keys(b)]))flattenDiff(a[k],b[k],p?`${p}.${k}`:k,out);
 }else if(JSON.stringify(a)!==JSON.stringify(b))out.push(p||'root');
 return out;
}
// The public PortWatch tracker stores the race in efforts[]. Only entries
// explicitly marked tier="tracked" belong to the leaderboard.
function effortName(e){
 return e.name||e.title||e.owner||e.slug||e.repo||e.repository||'Projeto sem nome';
}
function clamp01(v){const n=Number(v);return Number.isFinite(n)?Math.min(1,Math.max(0,n)):0;}
function ladderValue(v){if(v===true)return 1;if(v===false||v==null)return 0;return clamp01(v);}
function scoreEffort(e){
 const gw=e.groundwork||{};
 const groundwork=0.2*clamp01(gw.loader)+0.28*clamp01(gw.shaders)+0.32*clamp01(gw.graphics)+0.2*clamp01(gw.proven);
 const gta=e.gta||{};
 const ticks={loads:10,boots:20,menu:30,world:40,playable:50};
 const ladder=['loads','boots','menu','world','playable'];
 let score=10*groundwork,previous=score,reached='groundwork';
 for(const key of ladder){
  const value=ladderValue(gta[key]);
  if(value>=1){score=ticks[key];previous=score;reached=key;continue;}
  if(value>0)score=Math.max(score,previous+value*(ticks[key]-previous));
  break;
 }
 if(reached==='playable'){
  const stabilityMap={unknown:0,constant:0,often:0.25,sometimes:0.55,rarely:0.8,stable:1};
  const stability=typeof gta.stability==='number'?clamp01(gta.stability):(stabilityMap[gta.stability]??0);
  const quality=0.35*clamp01(gta.story)+0.25*clamp01(gta.render)+0.2*clamp01((Number(gta.fps)||0)/30)+0.2*stability;
  score=50+quality*50;
 }
 if(Number.isFinite(e.manualScore))score=Math.min(100,Math.max(0,e.manualScore));
 return Math.round(score*10)/10;
}
// PortWatch VI switched its public race to PortWatch Lab on 2026-11-30.
// community.json is now the source of the live ranked race; tracker.json remains
// the source for repository discovery, private efforts and the watchlist.
const PORTWATCH_LAB_MIN_TESTERS=25;
function extractCommunityRace(data){
 const builds=data?.builds;
 if(!builds||typeof builds!=='object'||Array.isArray(builds))throw new Error('PortWatch community.json sem builds válidos');
 const ranked=[],waiting=[];
 for(const [id,b] of Object.entries(builds)){
  if(!b||typeof b!=='object'||(b.status??'testing')!=='testing')continue;
  const views=[];
  for(const mode of ['on','off']){
   const m=b.modes?.[mode];
   if(b.rt===mode){
    const testers=Number(m?.testers??b.testers)||0;
    const score=Number(b.lab?.score);
    if(Number.isFinite(score))views.push({mode,testers,score});
    continue;
   }
   if(!(Number(m?.testers)>0))continue;
   const score=Number(m?.lab?.score??m?.score);
   if(Number.isFinite(score))views.push({mode,testers:Number(m.testers)||0,score});
  }
  const eligible=views.filter(v=>v.testers>=PORTWATCH_LAB_MIN_TESTERS).sort((a,b)=>b.score-a.score||b.testers-a.testers);
  if(!views.length)continue;
  const row={id:String(id),name:String(b.name||id),score:eligible[0]?.score??Math.max(0,...views.map(v=>v.score)),testers:eligible[0]?.testers??Math.max(0,...views.map(v=>v.testers)),mode:eligible[0]?.mode??null,repo:typeof b.repo==='string'?b.repo:null};
  if(eligible.length)ranked.push(row); else waiting.push(row);
 }
 ranked.sort((a,b)=>b.score-a.score||b.testers-a.testers||a.name.localeCompare(b.name));
 waiting.sort((a,b)=>b.testers-a.testers||a.name.localeCompare(b.name));
 return {entries:ranked.map((r,i)=>({...r,position:i+1})),waiting};
}
// Compatibility parser for the pre-Lab tracker format. It is only used to
// discover legacy projects, never to replace a valid community leaderboard.
function extractRace(data){
 const efforts=Array.isArray(data?.efforts)?data.efforts:[];
 return efforts.filter(e=>String(e?.tier||'').toLowerCase()==='tracked'&&!e.nuked)
  .map(e=>({name:effortName(e),score:scoreEffort(e),stars:Number(e.stats?.stars)||0,id:String(e.id||e.repo||e.slug||e.repository||effortName(e))}))
  .sort((a,b)=>b.score-a.score||b.stars-a.stars||a.name.localeCompare(b.name))
  .map(({name,score,id},i)=>({name,score,id,position:i+1}));
}
function sameRanking(a,b){
 return JSON.stringify(a.map(x=>[x.id,x.name,x.score]))===JSON.stringify(b.map(x=>[x.id,x.name,x.score]));
}
function fmtPct(n){return `${Number(n).toFixed(1).replace('.',',')}%`;}
async function monitorPortwatch(s){
 const out={events:0,errors:[],success:false};
 try{
  // The current race is sourced from community.json. Do not turn a fetch/schema
  // failure into an empty ranking: retain the last good snapshot instead.
  const x=await getJson(PORTWATCH.community);
  const parsed=extractCommunityRace(x.data);
  const current=parsed.entries;
  if(!current.length)throw new Error('PortWatch Lab retornou zero projetos elegíveis; snapshot anterior preservado');
  out.success=true;
  const previous=Array.isArray(s.portRaceSnapshot)?s.portRaceSnapshot:[];
  if(!s.portRaceBaseline||s.portRaceSource!=='community.json'){
   await api.storage.local.set({portRaceSnapshot:current,portRaceWaiting:parsed.waiting,portRaceBaseline:true,portCommunityUpdated:x.data.updated||x.data.lastUpdated||null,portRaceSource:'community.json'});
   if(current[0])await recordProgress(current[0].score,current[0].name);
  }else{
   const oldById=new Map(previous.map(e=>[String(e.id),e]));
   const newById=new Map(current.map(e=>[String(e.id),e]));
   const changes=[];
   for(const now of current){
    const old=oldById.get(String(now.id));
    if(old&&Number(old.score)!==Number(now.score))changes.push(t('scoreChange',{name:now.name,old:fmtPct(old.score),now:fmtPct(now.score)}));
    else if(!old)changes.push(t('entered',{name:now.name,score:fmtPct(now.score)}));
   }
   for(const old of previous)if(!newById.has(String(old.id)))changes.push(t('left',{name:old.name}));
   const oldLeader=previous[0],newLeader=current[0];
   if(oldLeader&&newLeader&&String(oldLeader.id)!==String(newLeader.id))changes.unshift(t('newLeader',{name:newLeader.name,old:oldLeader.name}));
   const oldPositions=new Map(previous.map((e,i)=>[String(e.id),Number(e.position)||i+1]));
   for(let i=0;i<current.length;i++){
    const now=current[i],oldPos=oldPositions.get(String(now.id));
    if(oldPos&&oldPos!==i+1&&String(now.id)!==String(newLeader?.id))changes.push(t('position',{name:now.name,old:oldPos,now:i+1}));
   }
   if(changes.length){await notify(t('portRaceTitle'),changes.slice(0,30).join('\n'),PORTWATCH.home,'portwatch','portRanking');out.events++;}
   if(oldLeader&&newLeader&&Number(oldLeader.score)!==Number(newLeader.score)){
    await notify(t('portGeneralTitle'),t('overall',{old:fmtPct(oldLeader.score),now:fmtPct(newLeader.score),name:newLeader.name}),PORTWATCH.home,'portwatch','portGeneral');out.events++;
   }
   await api.storage.local.set({portRaceSnapshot:current,portRaceWaiting:parsed.waiting,portCommunityUpdated:x.data.updated||x.data.lastUpdated||null,portRaceSource:'community.json'});
   if(newLeader)await recordProgress(newLeader.score,newLeader.name);
  }
 }catch(e){out.errors.push(`PortWatch Lab ranking: ${e.message||String(e)}`);}
 return out;
}
const CENTRAL_DATA_BASE='https://raw.githubusercontent.com/Nicknrss/GTA-6-Notifier/main/data';
const CENTRAL_SNAPSHOT_FILES=['status.json','history.json','github-releases.json','portwatch-leaderboard.json','portwatch-progress.json','repository-categories.json'];
async function syncCentralSnapshot(){
 const started=Date.now(),snapshot={},errors=[];
 await Promise.all(CENTRAL_SNAPSHOT_FILES.map(async file=>{try{const response=await fetch(`${CENTRAL_DATA_BASE}/${file}?v=${Date.now()}`,{method:'GET',cache:'no-store',headers:{'Accept':'application/json'}});if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json();if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('JSON central inválido');snapshot[file]=data;}catch(error){errors.push(`${file}: ${error?.message||String(error)}`);}}));
 const complete=CENTRAL_SNAPSHOT_FILES.every(file=>snapshot[file]);
 const status=snapshot['status.json']||{};
 const meta={connected:complete,dataVersion:status.dataVersion||null,serverUpdatedAt:status.monitorCompletedAt||status.historyLastUpdated||null,lastSyncAt:new Date().toISOString(),durationMs:Date.now()-started,errors};
 await api.storage.local.set({centralSnapshot:snapshot,centralSync:meta,centralSnapshotLastSync:Date.now(),centralSnapshotError:errors.length?errors.join(' | '):null});
 return meta;
}
const CENTRAL_HISTORY_URL='https://raw.githubusercontent.com/Nicknrss/GTA-6-Notifier/main/data/history.json';
async function syncCentralReleaseEvents(storage){
 try{
  const response=await fetch(`${CENTRAL_HISTORY_URL}?t=${Date.now()}`,{method:'GET',cache:'no-store',headers:{'Accept':'application/json'}});
  if(!response.ok)throw new Error(`Central history HTTP ${response.status}`);
  const data=await response.json();
  const events=Array.isArray(data?.events)?data.events:[];
  const known=new Set(Array.isArray(storage.centralEventIds)?storage.centralEventIds:[]);
  if(!storage.centralSyncInitialized){
   await api.storage.local.set({centralSyncInitialized:true,centralEventIds:events.slice().sort((a,b)=>String(b.timestamp||'').localeCompare(String(a.timestamp||''))).map(e=>e.id).filter(Boolean).slice(0,2000),centralHistoryLastSync:data.lastUpdated||new Date().toISOString()});
   return {checked:events.length,notified:0,baseline:true,error:null};
  }
  const releaseState=storage.githubReleaseState||{};
  const fresh=events.filter(e=>e?.id&&!known.has(e.id)&&e.source==='github'&&e.category==='githubRelease'&&!e.historical&&e.notify!==false)
   .sort((a,b)=>String(a.timestamp||'').localeCompare(String(b.timestamp||'')));
  let notified=0;
  for(const event of fresh){
   const match=String(event.url||'').match(/^https?:\/\/github\.com\/([^/]+\/[^/]+)\/releases/i);
   const repo=match?.[1];
   const alreadyLocal=repo&&releaseState[repo]?.ids?.includes(event.externalId);
   if(!alreadyLocal){
    await notify(event.title||'Novo Release no GitHub',event.message||'Um novo Release foi publicado.',event.url||'', 'github','githubRelease');
    notified++;
   }
   known.add(event.id);
  }
  for(const event of events)if(event?.id)known.add(event.id);
  await api.storage.local.set({centralEventIds:[...known].slice(-2000),centralHistoryLastSync:data.lastUpdated||new Date().toISOString(),centralHistoryError:null});
  return {checked:events.length,notified,baseline:false,error:null};
 }catch(error){
  const message=error?.message||String(error);
  await api.storage.local.set({centralHistoryError:message});
  return {checked:0,notified:0,error:message};
 }
}


let running=false,rerunRequested=false;
async function applySavedLanguage(){try{const saved=await api.storage.local.get('language');if(saved.language)globalThis.GTA6I18N?.setLocale?.(saved.language);}catch(e){console.warn('Language preference:',e);}}
async function poll(force=false,bootstrap=false){
 await applySavedLanguage();
 if(running){if(force)rerunRequested=true;while(running)await new Promise(resolve=>setTimeout(resolve,50));return;}
 running=true;
 try{
  do{
   rerunRequested=false;
   const s=await api.storage.local.get(null);if(s.enabled===false)break;
  let gh={events:0,errors:[],successes:0,repoHealth:{}},pw={events:0,errors:[],success:false};
  try{gh=await monitorGithub(s,bootstrap);}catch(e){gh.errors.push(`GitHub: ${e.message||String(e)}`);}
  try{const fresh=await api.storage.local.get(null);pw=await monitorPortwatch(fresh);}catch(e){pw.errors.push(`PortWatch: ${e.message||String(e)}`);}
  const centralSnapshot=await syncCentralSnapshot();
  const central=await syncCentralReleaseEvents(await api.storage.local.get(null));
  if(central.error)pw.errors.push(`Central history: ${central.error}`);
  if(!centralSnapshot.connected)pw.errors.push(`Central snapshot: ${centralSnapshot.errors.join(" | ")}`);
  const errors=[...gh.errors,...pw.errors];
  const oldHealth=(await api.storage.local.get('sourceHealth')).sourceHealth||{};
  const mergedRepos={...(oldHealth.repos||{}),...gh.repoHealth};
  const monitored=(await api.storage.local.get(['monitoredRepoCount'])).monitoredRepoCount||Math.max(REPOS.length,Object.keys(mergedRepos).length);
  const checked=Object.values(mergedRepos).filter(x=>x&&(['releases-found','no-releases'].includes(x.status))).length;
  await api.storage.local.set({lastCheck:Date.now(),lastError:errors.length?errors.join(' | '):null,lastCheckedCount:checked,monitoredRepoCount:monitored,lastGithubEvents:gh.events,lastPortwatchEvents:pw.events,lastEventCount:gh.events+pw.events,repoHealth:mergedRepos,sourceHealth:{github:{ok:checked>0,total:monitored,successes:checked,errors:gh.errors,lastCheck:Date.now()},portwatch:{ok:pw.success,errors:pw.errors,lastCheck:Date.now()},repos:mergedRepos}});
  }while(rerunRequested);
 }finally{running=false;}
}
async function schedule(){
 const {interval=DEFAULT_INTERVAL}=await api.storage.local.get('interval');
 await api.alarms.clear(ALARM);
 // Chromium 120+ supports 0.5-minute alarms; use 1 minute for broad compatibility.
 api.alarms.create(ALARM,{periodInMinutes:Math.max(1,Math.min(60,Number(interval)||1)),delayInMinutes:0.1});
 await api.alarms.clear(CENTRAL_ALARM);
 api.alarms.create(CENTRAL_ALARM,{periodInMinutes:1,delayInMinutes:0.2});
}
async function resendEventToDiscord(event,platformOnly=null){
 const saved=await api.storage.local.get(['webhookUrl','discordWebhooks','discordEnabled','discordManualSent','fluxerWebhooks','fluxerEnabled','fluxerManualSent','repositoryCategories','centralSnapshot']);
 if(!event||typeof event!=='object'||!String(event.title||'').trim())throw new Error('Evento inválido.');
 const key=String(event.id||event.url||`${event.timestamp||''}-${event.title||event.message||''}`).slice(0,500);
 const gpuCategory=event.gpuCategory||getEventGpuCategory(event.url,event.source||'github',event.category||'githubRelease',saved.repositoryCategories||saved.centralSnapshot?.['repository-categories.json']?.repositories||{});const embed=webhookEmbed(event.title,event.message,event.url,gpuCategory);const body=`**[${gpuCategory.toUpperCase()}] ${String(event.title).slice(0,300)}**\n${String(event.message||'').slice(0,1200)}\n${String(event.url||'').slice(0,500)}`;
 const platforms=[
  {name:'Discord',hooks:(saved.discordEnabled===false?[]:(Array.isArray(saved.discordWebhooks)&&saved.discordWebhooks.length?saved.discordWebhooks:(saved.webhookUrl?[{id:'legacy',url:saved.webhookUrl,name:'Canal principal',enabled:true}]:[]))).filter(w=>w&&w.enabled!==false&&validDiscordWebhook(w.url)&&webhookAllowsCategory(w,gpuCategory)),valid:validDiscordWebhook,store:'discordManualSent',sent:saved.discordManualSent||{}},
  {name:'Fluxer',hooks:(saved.fluxerEnabled===true?(Array.isArray(saved.fluxerWebhooks)?saved.fluxerWebhooks:[]):[]).filter(w=>w&&w.enabled!==false&&validFluxerWebhook(w.url)&&webhookAllowsCategory(w,gpuCategory)),valid:validFluxerWebhook,store:'fluxerManualSent',sent:saved.fluxerManualSent||{}}
 ].filter(p=>!platformOnly||p.name.toLowerCase()===platformOnly);
 if(!platforms.some(p=>p.hooks.length))throw new Error(`Nenhum webhook ativo configurado para ${platformOnly==='fluxer'?'Fluxer':'Discord'}.`);
 let delivered=0,failed=0,duplicates=0;const writes={};
 for(const platform of platforms){const updated={...platform.sent};for(const hook of platform.hooks){const hookKey=`${key}:${hook.id||hook.url.slice(-8)}`;if(updated[hookKey]){duplicates++;continue;}try{const response=await netFetch(hook.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:body.slice(0,platform.name==='Discord'?1900:3900),embeds:[embed],allowed_mentions:{parse:[]}})});if(!response.ok)throw new Error(`${platform.name} HTTP ${response.status}`);updated[hookKey]=Date.now();delivered++;}catch(e){failed++;console.warn(`${platform.name} resend:`,e);}}writes[platform.store]=updated;}
 await api.storage.local.set(writes);return {ok:delivered>0||failed===0,duplicate:delivered===0&&failed===0,delivered,failed,duplicates};
}
function validDiscordWebhook(value){try{const u=new URL(String(value||''));return u.protocol==='https:'&&['discord.com','discordapp.com'].includes(u.hostname)&&/^\/api\/webhooks\/\d+\//.test(u.pathname);}catch{return false;}}
function validFluxerWebhook(value){try{const u=new URL(String(value||''));return u.protocol==='https:'&&(['api.fluxer.app','fluxer.com','fluxer.app'].includes(u.hostname)||u.hostname.endsWith('.fluxer.com')||u.hostname.endsWith('.fluxer.app'))&&/^\/(?:api\/)?v1\/webhooks\/\d+\/[^/]+\/?$/.test(u.pathname)&&!u.username&&!u.password;}catch{return false;}}
async function testFluxer(providedUrl){const saved=await api.storage.local.get('fluxerWebhooks');const url=String(providedUrl||(saved.fluxerWebhooks||[]).find(w=>w.enabled!==false&&w.url)?.url||'').trim();if(!validFluxerWebhook(url))throw new Error('Informe uma URL válida de webhook do Fluxer.');const r=await netFetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:'**GTA 6 Notifier — teste de integração**\nA conexão com este canal do Fluxer está funcionando.',allowed_mentions:{parse:[]}})});if(!r.ok)throw new Error(`Fluxer HTTP ${r.status}`);return {ok:true};}
async function testDiscord(providedUrl){await applySavedLanguage();const saved=await api.storage.local.get(['webhookUrl','discordWebhooks']);const webhookUrl=String(providedUrl||(saved.discordWebhooks||[]).find(w=>w.enabled!==false&&w.url)?.url||saved.webhookUrl||'').trim();if(!validDiscordWebhook(webhookUrl))throw new Error(t('configureWebhook'));const r=await netFetch(webhookUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({content:`**${t('discordTestTitle')}**\n${t('discordTestMessage')}`,allowed_mentions:{parse:[]}})});if(!r.ok)throw new Error(`Discord HTTP ${r.status}`);return {ok:true};}
async function testSystemNotification(){
 await applySavedLanguage();
 if(!api.notifications?.create)throw new Error('Notifications API unavailable in this browser.');
 await api.notifications.create('gta6-test',{type:'basic',iconUrl:api.runtime.getURL('icon.png'),title:t('testNoticeTitle'),message:t('testNoticeMessage'),priority:2});
 return {ok:true};
}
api.runtime.onInstalled.addListener(async(details)=>{
 const existing=await api.storage.local.get(null);if(!Array.isArray(existing.discordWebhooks)&&existing.webhookUrl){existing.discordWebhooks=[{id:'legacy-'+String(existing.webhookUrl).slice(-8),name:'Canal principal',url:existing.webhookUrl,enabled:true}];await api.storage.local.set({discordWebhooks:existing.discordWebhooks});}
 const defaults={enabled:true,interval:1,discordEnabled:true,systemNotificationsEnabled:true,alertPreferences:{githubRelease:true,portRanking:true,portGeneral:true},systemAlertPreferences:{githubRelease:true,portRanking:true,portGeneral:true},discordAlertPreferences:{githubRelease:true,portRanking:true,portGeneral:true},fluxerEnabled:false,fluxerWebhooks:[],fluxerAlertPreferences:{githubRelease:true,portRanking:true,portGeneral:true},eventHistory:[],progressHistory:[]};
 if(details.reason==='install')await api.storage.local.set({...defaults,...existing});
 else {const missing={};for(const [k,v] of Object.entries(defaults))if(existing[k]===undefined)missing[k]=v;if(Object.keys(missing).length)await api.storage.local.set(missing);}
 await schedule();await poll(false,true);
});
api.runtime.onStartup.addListener(async()=>{await schedule();await poll(false,true);});
api.alarms.onAlarm.addListener(a=>{if(a.name===ALARM)poll();else if(a.name===CENTRAL_ALARM){(async()=>{await syncCentralSnapshot();await syncCentralReleaseEvents(await api.storage.local.get(null));})().catch(e=>console.warn('Central sync:',e));}});
api.storage.onChanged.addListener((c,area)=>{if(area==='local'&&c.interval)schedule();});
api.runtime.onMessage.addListener((m,s,reply)=>{
 if(m?.type==='DOWNLOAD_UPDATE'){(async()=>{try{if(!m.url||!/^https:\/\//i.test(m.url))throw new Error('Invalid download URL');const result=await api.downloads.download({url:m.url,filename:String(m.filename||'GTA-6-Notifier-Extension-update.zip').replace(/[\\/:*?\"<>|]/g,'_'),saveAs:true,conflictAction:'uniquify'});reply({ok:true,downloadId:result});}catch(e){reply({ok:false,error:e.message||String(e)});}})();return true;}
 if(m?.type==='CHECK_NOW'){poll(true).then(()=>api.storage.local.get(['lastCheck','lastError','lastEventCount','lastCheckedCount','lastGithubEvents','lastPortwatchEvents'])).then(reply).catch(e=>reply({lastError:String(e)}));return true;}
 if(m?.type==='RESEND_EVENT_DISCORD'){resendEventToDiscord(m.event,'discord').then(reply).catch(e=>reply({ok:false,error:e.message||String(e)}));return true;}
 if(m?.type==='RESEND_EVENT_PLATFORM'){resendEventToDiscord(m.event,['discord','fluxer'].includes(m.platform)?m.platform:null).then(reply).catch(e=>reply({ok:false,error:e.message||String(e)}));return true;}
 if(m?.type==='TEST_DISCORD'){testDiscord(m.webhookUrl).then(reply).catch(e=>reply({ok:false,error:e.message||String(e)}));return true;}
 if(m?.type==='TEST_FLUXER'){testFluxer(m.webhookUrl).then(reply).catch(e=>reply({ok:false,error:e.message||String(e)}));return true;}
 if(m?.type==='TEST_NOTIFICATION'||m?.type==='TEST_WINDOWS'){testSystemNotification().then(reply).catch(e=>reply({ok:false,error:e.message||String(e)}));return true;}
 if(m?.type==='GET_DASHBOARD'){api.storage.local.get(null).then(reply).catch(e=>reply({error:String(e)}));return true;}
 if(m?.type==='SAVE_DASHBOARD_SETTINGS'){api.storage.local.set(m.settings||{}).then(()=>schedule()).then(()=>reply({ok:true})).catch(e=>reply({ok:false,error:String(e)}));return true;}
 if(m?.type==='CLEAR_HISTORY'){api.storage.local.set({eventHistory:[]}).then(()=>reply({ok:true})).catch(e=>reply({ok:false,error:String(e)}));return true;}
 if(m?.type==='OPEN_DASHBOARD'){reply({url:api.runtime.getURL('dashboard.html')});return false;}
});
