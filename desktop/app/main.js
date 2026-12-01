/* GTA 6 Notify Desktop 5.2.1 — serviço de monitoramento independente da janela */
const {app,BrowserWindow,ipcMain,shell,Menu,Tray,nativeImage,Notification,powerSaveBlocker,powerMonitor}=require('electron');
const path=require('path'),fs=require('fs'),os=require('os'),{spawn}=require('child_process');
const storeFile=()=>path.join(app.getPath('userData'),'gta6-notifier-data.json');
function readStore(){try{return JSON.parse(fs.readFileSync(storeFile(),'utf8'));}catch{return {};}}
function writeStore(data){const f=storeFile();fs.mkdirSync(path.dirname(f),{recursive:true});const t=f+'.tmp';fs.writeFileSync(t,JSON.stringify(data,null,2));fs.renameSync(t,f);}
const ALLOWED_HOSTS=new Set(['github.com','api.github.com','raw.githubusercontent.com','portwatch-vi.xyz','discord.com','discordapp.com','fluxer.com','fluxer.gg','fluxer.app','api.fluxer.app','objects.githubusercontent.com','release-assets.githubusercontent.com']);
function allowed(host){return [...ALLOWED_HOSTS].some(x=>host===x||host.endsWith('.'+x));}
let dashboard=null,service=null,tray=null,quitting=false,alarmTimers=new Map(),backgroundPollTimer=null,serviceReady=false,powerBlockerId=null,backgroundCheckInFlight=false;
function syncPowerSaveBlocker(){
 // Keep Windows awake only while monitoring is enabled. This prevents system sleep,
 // but deliberately does NOT prevent the display from turning off or the screensaver
 // / Wallpaper Engine from starting.
 const shouldKeepAwake=readStore().enabled!==false;
 if(shouldKeepAwake){
  if(powerBlockerId===null||!powerSaveBlocker.isStarted(powerBlockerId)){
   try{powerBlockerId=powerSaveBlocker.start('prevent-app-suspension');
    console.log('[Power] System-sleep prevention active; display/screensaver remain enabled.');
   }catch(error){powerBlockerId=null;console.error('[Power] Could not activate sleep prevention:',error);}
  }
 }else if(powerBlockerId!==null){
  try{if(powerSaveBlocker.isStarted(powerBlockerId))powerSaveBlocker.stop(powerBlockerId);}catch(error){console.warn('[Power] Could not stop sleep blocker:',error);}
  powerBlockerId=null;
  console.log('[Power] Monitoring paused; sleep prevention released.');
 }
}
async function runBackgroundCheck(reason='scheduled'){
 if(quitting||!serviceReady||backgroundCheckInFlight)return;
 backgroundCheckInFlight=true;
 try{await requestWorker({type:'CHECK_NOW',reason},120000);}
 catch(error){console.warn(`[Monitor] ${reason} check failed:`,error?.message||error);}
 finally{backgroundCheckInFlight=false;}
}
const pending=new Map();
function requestWorker(message,timeout=30000){
 if(!service||service.isDestroyed())return Promise.reject(new Error('Serviço de monitoramento ainda não iniciou.'));
 const id=`${Date.now()}-${Math.random().toString(36).slice(2)}`;
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{pending.delete(id);reject(new Error('Tempo limite do serviço de monitoramento.'));},timeout);pending.set(id,{resolve:v=>{clearTimeout(timer);resolve(v);},reject:e=>{clearTimeout(timer);reject(e);}});service.webContents.send('worker:request',{id,message});});
}
ipcMain.on('worker:response',(_,p)=>{const x=pending.get(p.id);if(!x)return;pending.delete(p.id);p.error?x.reject(new Error(p.error)):x.resolve(p.result);});
ipcMain.handle('runtime:message',(_,m)=>requestWorker(m,120000));

ipcMain.handle('app:version',()=>app.getVersion());
ipcMain.handle('updates:downloadAndInstall',async(_,url,filename)=>{
 const parsed=new URL(url);if(parsed.protocol!=='https:'||!allowed(parsed.hostname))throw new Error('Servidor de atualização não permitido.');
 const safeName=String(filename||'GTA-6-Notifier-Setup.exe').replace(/[^a-zA-Z0-9._-]/g,'_');
 if(!/\.(exe|msi)$/i.test(safeName))throw new Error('O release não contém um instalador .exe ou .msi.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),180000);
 try{
  let current=parsed,response;
  for(let hop=0;hop<=5;hop++){
   response=await fetch(current.href,{headers:{'User-Agent':'GTA-6-Notify-Updater/5.2.1','Accept':'application/octet-stream'},redirect:'manual',signal:controller.signal});
   if(response.status<300||response.status>=400)break;
   const location=response.headers.get('location');if(!location)throw new Error('Redirecionamento de download inválido.');
   current=new URL(location,current);if(current.protocol!=='https:'||!allowed(current.hostname))throw new Error('Destino de download não permitido.');
  }
  if(!response.ok)throw new Error(`Falha no download: HTTP ${response.status}`);
  const data=Buffer.from(await response.arrayBuffer());if(data.length<100000)throw new Error('O arquivo baixado parece incompleto.');
  const destination=path.join(app.getPath('temp'),safeName);fs.writeFileSync(destination,data);
  const args=/\.msi$/i.test(destination)?['/i',destination,'/passive','/norestart']:['/S'];
  const command=/\.msi$/i.test(destination)?'msiexec.exe':destination;const child=spawn(command,args,{detached:true,stdio:'ignore',windowsHide:true});child.unref();
  setTimeout(()=>app.quit(),800);return {ok:true,path:destination};
 }finally{clearTimeout(timer);}
});

ipcMain.handle('store:get',(_,keys)=>{const s=readStore();if(keys==null)return s;if(typeof keys==='string')return {[keys]:s[keys]};if(Array.isArray(keys))return Object.fromEntries(keys.filter(k=>k in s).map(k=>[k,s[k]]));if(typeof keys==='object')return {...keys,...Object.fromEntries(Object.keys(keys).filter(k=>k in s).map(k=>[k,s[k]]))};return s;});
ipcMain.handle('store:set',(_,v)=>{if(!v||typeof v!=='object'||Array.isArray(v))throw new Error('Dados inválidos.');writeStore({...readStore(),...v});if(Object.prototype.hasOwnProperty.call(v,'enabled'))syncPowerSaveBlocker();for(const w of [dashboard,service])if(w&&!w.isDestroyed())w.webContents.send('store:changed',{changes:Object.fromEntries(Object.keys(v).map(k=>[k,{newValue:v[k]}])),area:'local'});return true;});
ipcMain.handle('network:fetch',async(_,url,options={})=>{
 const u=new URL(url);if(u.protocol!=='https:'||!allowed(u.hostname))throw new Error('Destino HTTPS não permitido: '+u.hostname);
 const controller=new AbortController(),ms=Math.min(60000,Math.max(3000,Number(options.timeout)||20000)),timer=setTimeout(()=>controller.abort(),ms);
 try{let current=u;let r;for(let hop=0;hop<=5;hop++){r=await fetch(current.href,{method:options.method||'GET',headers:{'User-Agent':'GTA-6-Notify-Desktop/5.2.1','Accept':'application/atom+xml,application/xml,application/json,text/plain,*/*',...(options.headers||{})},body:options.body,signal:controller.signal,redirect:'manual'});if(r.status<300||r.status>=400)break;const location=r.headers.get('location');if(!location)throw new Error('Redirecionamento sem destino informado.');const next=new URL(location,current);if(next.protocol!=='https:'||!allowed(next.hostname))throw new Error('Redirecionamento para destino não permitido: '+next.hostname);if(hop===5)throw new Error('Limite de redirecionamentos excedido.');current=next;}return {ok:r.ok,status:r.status,statusText:r.statusText,text:await r.text(),url:current.href};}
 catch(e){throw new Error(e.name==='AbortError'?'Tempo limite ao acessar '+u.hostname:e.message||String(e));}finally{clearTimeout(timer);}
});
ipcMain.handle('network:diagnostics',async()=>{
 const checks=[];
 async function probe(name,url,{accept404=false}={}){
  const started=Date.now();
  try{
   const parsed=new URL(url);
   if(parsed.protocol!=='https:')throw new Error('A URL de diagnóstico não usa HTTPS.');
   const response=await fetch(parsed.href,{headers:{'User-Agent':'GTA-6-Notify-Desktop/5.2.1','Accept':'*/*'},signal:AbortSignal.timeout(15000),redirect:'follow'});
   const ok=response.ok||(accept404&&response.status===404);
   checks.push({name,url:parsed.href,ok,status:response.status,ms:Date.now()-started,detail:ok?(response.status===404?'Servidor acessível; arquivo não encontrado (404).':'Conexão estabelecida.'):`HTTP ${response.status} ${response.statusText}`});
  }catch(error){checks.push({name,url,ok:false,ms:Date.now()-started,error:error?.message||String(error),detail:'Não foi possível estabelecer conexão.'});}
 }
 await Promise.all([
  probe('Internet / GitHub','https://github.com/'),
  probe('GitHub Releases','https://github.com/xcl-dev/xcl/releases.atom'),
  probe('GitHub Raw','https://raw.githubusercontent.com/Nicknrss/GTA-6-Notifier/main/README.md',{accept404:true}),
  probe('PortWatch VI — tracker / discovery','https://portwatch-vi.xyz/data/tracker.json'),
  probe('PortWatch Lab — live race','https://portwatch-vi.xyz/data/community.json')
 ]);
 const saved=readStore();
 checks.push(
  {name:'Armazenamento local',ok:true,detail:'Arquivo local acessível.'},
  {name:'Monitoramento',ok:saved.enabled!==false,detail:saved.enabled===false?'Pausado nas configurações.':'Habilitado nas configurações; última execução: '+(saved.lastCheck?new Date(saved.lastCheck).toLocaleString():'ainda não executado')},
  {name:'Energia / suspensão do Windows',ok:powerBlockerId!==null&&powerSaveBlocker.isStarted(powerBlockerId),detail:powerBlockerId!==null&&powerSaveBlocker.isStarted(powerBlockerId)?'Bloqueio de suspensão ativo enquanto o monitoramento está habilitado; a tela pode apagar.':'Monitoramento pausado ou bloqueio de suspensão inativo.'},
  {name:'Notificações do Windows',ok:Notification.isSupported(),detail:Notification.isSupported()?'API de notificações do Electron disponível; teste de exibição separado.':'API de notificações indisponível.'},
  {name:'Discord',ok:Array.isArray(saved.discordWebhooks)?saved.discordWebhooks.some(w=>w.enabled!==false&&w.url):!!saved.webhookUrl,detail:Array.isArray(saved.discordWebhooks)?`${saved.discordWebhooks.filter(w=>w.enabled!==false&&w.url).length} canal(is) configurado(s); teste o envio.`:(saved.webhookUrl?'Webhook salvo; é necessário testar o envio.':'Webhook não configurado.')},
  {name:'Fluxer',ok:Array.isArray(saved.fluxerWebhooks)&&saved.fluxerWebhooks.some(w=>w.enabled!==false&&w.url),detail:Array.isArray(saved.fluxerWebhooks)?`${saved.fluxerWebhooks.filter(w=>w.enabled!==false&&w.url).length} canal(is) configurado(s); teste o envio.`:'Nenhum webhook Fluxer configurado.'}
 );
 return {checks,checkedAt:Date.now()};
});
ipcMain.handle('notification:show',async(_,o={})=>{
 if(!Notification.isSupported())throw new Error('Notificações do Windows não estão disponíveis neste ambiente.');
 const n=new Notification({title:o.title||'GTA 6 Notifier',body:o.message||o.body||'',icon:path.join(__dirname,'icon-128.png'),silent:false});
 n.on('click',()=>showDashboard());n.show();return {ok:true};
});
ipcMain.handle('notification:test',async()=>{
 if(!Notification.isSupported())throw new Error('O Windows/Electron não disponibilizou a API de notificações.');
 try{
  const n=new Notification({title:'GTA 6 Notifier',body:'Teste de notificação do Windows. Se esta mensagem apareceu, o canal está funcionando.',silent:false});
  n.show();
  return {ok:true,device:require('os').hostname()};
 }catch(error){throw new Error('Falha ao criar notificação nativa: '+(error?.message||String(error)));}
});
ipcMain.on('notification:show',(_,o)=>{if(Notification.isSupported()){const n=new Notification({title:o.title||'GTA 6 Notifier',body:o.message||'',icon:path.join(__dirname,'icon-128.png')});n.on('click',()=>showDashboard());n.show();}});
ipcMain.on('alarm:create',(_,name,o={})=>{if(alarmTimers.has(name))clearInterval(alarmTimers.get(name));const mins=Math.max(1,Math.min(60,Number(o.periodInMinutes)||1));const timer=setInterval(()=>requestWorker({type:'__ALARM__',name}).catch(()=>{}),mins*60000);alarmTimers.set(name,timer);});
ipcMain.on('alarm:clear',(_,name)=>{if(alarmTimers.has(name)){clearInterval(alarmTimers.get(name));alarmTimers.delete(name);}});
function showDashboard(){if(!dashboard||dashboard.isDestroyed())createDashboard();else{dashboard.show();dashboard.focus();}}
function createDashboard(){dashboard=new BrowserWindow({width:1280,height:850,minWidth:900,minHeight:650,show:true,autoHideMenuBar:true,icon:path.join(__dirname,'icon-256.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});dashboard.loadFile(path.join(__dirname,'dashboard.html'));dashboard.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return {action:'deny'};});dashboard.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){e.preventDefault();dashboard.setFullScreen(!dashboard.isFullScreen());}if(i.type==='keyDown'&&i.key==='Escape'&&dashboard.isFullScreen()){e.preventDefault();dashboard.setFullScreen(false);}});dashboard.on('close',e=>{if(!quitting&&process.platform==='win32'){e.preventDefault();dashboard.hide();}});dashboard.on('closed',()=>dashboard=null);}
function startService(){service=new BrowserWindow({show:false,width:400,height:300,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});service.loadFile(path.join(__dirname,'background-runner.html'));service.webContents.on('did-finish-load',async()=>{serviceReady=true;service.webContents.send('worker:init',{reason:'startup'});if(backgroundPollTimer)clearInterval(backgroundPollTimer);backgroundPollTimer=setInterval(()=>runBackgroundCheck('scheduled'),60000);});}
// Register power events only after Electron has initialized its power monitor.
app.whenReady().then(()=>{app.setAppUserModelId('com.gta6notifier.desktop');Menu.setApplicationMenu(null);
 // If Windows wakes after a sleep/hibernation event, immediately resume monitoring.
 // The blocker prevents normal sleep while monitoring is enabled; this also recovers
 // from power-policy overrides and laptop lid/power transitions.
 powerMonitor.on('resume',()=>{console.log('[Power] System resumed; restoring monitor.');syncPowerSaveBlocker();setTimeout(()=>runBackgroundCheck('resume'),1500);});
 powerMonitor.on('unlock-screen',()=>{console.log('[Power] Session unlocked; monitor remains active.');syncPowerSaveBlocker();});
 syncPowerSaveBlocker();startService();createDashboard();try{tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'icon-256.png')));tray.setToolTip('GTA 6 Notify — monitoramento em segundo plano; suspensão bloqueada enquanto ativo');tray.setContextMenu(Menu.buildFromTemplate([{label:'Abrir GTA 6 Notifier',click:showDashboard},{label:'Verificar agora',click:()=>requestWorker({type:'CHECK_NOW'}).catch(()=>{})},{type:'separator'},{label:'Encerrar',click:()=>{quitting=true;app.quit();}}]));tray.on('double-click',showDashboard);}catch(e){console.error('Tray:',e.message);}app.on('activate',showDashboard);});
app.on('before-quit',()=>{quitting=true;if(backgroundPollTimer)clearInterval(backgroundPollTimer);for(const t of alarmTimers.values())clearInterval(t);if(powerBlockerId!==null){try{if(powerSaveBlocker.isStarted(powerBlockerId))powerSaveBlocker.stop(powerBlockerId);}catch{}powerBlockerId=null;}});
app.on('window-all-closed',()=>{});
