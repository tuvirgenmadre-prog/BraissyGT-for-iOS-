const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const PORT=process.env.PORT||3000,PUB=path.join(__dirname,'public'),MAXP=6;
const MIME={'.html':'text/html; charset=utf-8','.json':'application/json','.png':'image/png','.js':'text/javascript'};
const ASSETS=['index.html','manifest.json','icon-192.png','icon-512.png','sw.js'];
function readAsset(name,cb){
 // busca en public/ y, si no está, junto a server.js (por si se subieron los archivos sin la carpeta)
 fs.readFile(path.join(PUB,name),(e,d)=>e?fs.readFile(path.join(__dirname,name),cb):cb(null,d))}
const srv=http.createServer((q,s)=>{
 let u;try{u=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{s.writeHead(400);return s.end()}
 const name=u==='/'?'index.html':path.basename(u);
 if(!ASSETS.includes(name)||(u!=='/'&&u!=='/'+name)){s.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return s.end('No encontrado. Abre la direccion principal, sin nada despues de .onrender.com')}
 readAsset(name,(e,d)=>{
  if(e){s.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});
   return s.end('El servidor funciona, pero falta el archivo '+name+'. En GitHub debe existir la carpeta public con index.html, manifest.json, icon-192.png e icon-512.png dentro.')}
  s.writeHead(200,{'Content-Type':MIME[path.extname(name)]||'application/octet-stream'});s.end(d)})});
const wss=new WebSocketServer({server:srv}),rooms=new Map();let nid=1;
const send=(w,o)=>w.readyState===1&&w.send(JSON.stringify(o));
const info=r=>({t:'players',host:r.host,players:r.p.map(p=>({id:p.id,n:p.n,c:p.c,k:p.k}))});
const clean=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,16);
function leave(ws){
 const r=ws.room;if(!r)return;ws.room=null;r.p=r.p.filter(p=>p.ws!==ws);
 if(!r.p.length)rooms.delete(r.code);
 else{if(r.host===ws.id)r.host=r.p[0].id;r.p.forEach(p=>{send(p.ws,info(r));send(p.ws,{t:'chat',sys:1,m:(ws.nick||'Alguien')+' ha salido de la sala'})})}}
wss.on('connection',ws=>{
 ws.alive=true;ws.on('pong',()=>ws.alive=true);
 ws.on('message',raw=>{
  let m;try{m=JSON.parse(raw)}catch{return}
  if(m.t==='create'||m.t==='join'){
   const name=clean(m.n);if(!name)return send(ws,{t:'err',msg:'Escribe tu nombre de usuario'});
   leave(ws);let r,code=String(m.code||'').trim();
   if(m.t==='create'){
    if(code&&!/^\d{4}$/.test(code))return send(ws,{t:'err',msg:'El código son 4 números'});
    if(!code){do{code=String(Math.floor(Math.random()*10000)).padStart(4,'0')}while(rooms.has(code))}
    else if(rooms.has(code))return send(ws,{t:'err',msg:'Ese código ya está en uso, prueba con otro'});
    r={code,p:[],host:0};rooms.set(code,r)}
   else{
    r=rooms.get(code);
    if(!r)return send(ws,{t:'err',msg:'No existe ninguna sala con ese código'});
    if(r.p.length>=MAXP)return send(ws,{t:'err',msg:'Sala llena (máx. '+MAXP+')'})}
   ws.id=nid++;ws.room=r;ws.nick=name;
   r.p.push({id:ws.id,ws,n:name,c:(m.c|0)%6,k:(m.c|0)===0&&m.k?1:0});
   if(m.t==='create')r.host=ws.id;
   send(ws,{t:'room',code:r.code,id:ws.id});
   r.p.forEach(p=>{send(p.ws,info(r));if(p.ws!==ws)send(p.ws,{t:'chat',sys:1,m:name+' se ha unido a la sala'})});return}
  const r=ws.room;if(!r)return;
  if(m.t==='chat'){
   const msg=String(m.m||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,120),now=Date.now();
   if(!msg)return;
   ws.ct=(ws.ct||[]).filter(x=>now-x<5000);
   if(ws.ct.length>=5)return send(ws,{t:'err',msg:'Vas muy rápido, espera un momento'});
   ws.ct.push(now);r.p.forEach(p=>send(p.ws,{t:'chat',n:ws.nick,m:msg,id:ws.id}));return}
  if(m.t==='start'&&ws.id===r.host){
   const order=r.p.map(p=>p.id);
   r.p.forEach(p=>send(p.ws,{t:'start',ti:m.ti|0,li:m.li|0,order}))}
  else if(m.t==='s')r.p.forEach(p=>p.ws!==ws&&send(p.ws,{t:'s',id:ws.id,T:m.T,x:m.x,v:m.v}))});
 ws.on('close',()=>leave(ws))});
setInterval(()=>wss.clients.forEach(w=>{if(!w.alive)return w.terminate();w.alive=false;w.ping()}),25000);
srv.listen(PORT,()=>console.log('Kart World online en http://localhost:'+PORT));
