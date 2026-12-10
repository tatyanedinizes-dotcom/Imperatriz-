(function(){
"use strict";
// Imagens embutidas (mesma arte, otimizada) — sem ficheiros binários no repo.
var A=window.__ASSETS__||{};
function mapSrc(v){if(typeof v!=="string")return v;var m=v.match(/assets\/[A-Za-z0-9._-]+/);return m&&A[m[0]]?A[m[0]]:v;}
try{var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,"src");
Object.defineProperty(HTMLImageElement.prototype,"src",{configurable:true,enumerable:true,get:function(){return d.get.call(this);},set:function(v){d.set.call(this,mapSrc(v));}});}catch(e){}
var origSet=Element.prototype.setAttribute;
Element.prototype.setAttribute=function(n,v){if(this.tagName==="IMG"&&(n==="src"||n==="srcset"))v=mapSrc(v);return origSet.call(this,n,v);};
new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;var imgs=n.tagName==="IMG"?[n]:n.querySelectorAll?n.querySelectorAll("img"):[];imgs.forEach(function(i){var s=i.getAttribute("src");if(s&&mapSrc(s)!==s)i.src=mapSrc(s);});});});}).observe(document.documentElement,{childList:true,subtree:true});

// KV local (anfitrião da sala guarda o estado; convidados falam com ele via MQTT)
var kv={
 get:function(k,type){var v=null;try{v=localStorage.getItem("impkv:"+k);}catch(e){}if(v==null)return Promise.resolve(null);return Promise.resolve(type==="json"?JSON.parse(v):v);},
 put:function(k,v){try{localStorage.setItem("impkv:"+k,v);}catch(e){}return Promise.resolve();},
 delete:function(k){try{localStorage.removeItem("impkv:"+k);}catch(e){}return Promise.resolve();}
};
var queue=Promise.resolve();
function executeLocal(action,args){
 var run=function(){
  var req={url:location.origin+location.pathname.replace(/\/?$/,"/")+"actions",method:"POST",json:function(){return Promise.resolve({action:action,args:args});}};
  var env={GAME_KV:kv,ASSETS:{fetch:function(){return Promise.resolve(new Response(JSON.stringify({error:"Ação desconhecida"}),{status:404,headers:{"content-type":"application/json"}}));}}};
  return window.__ENGINE__.fetch(req,env).then(function(r){return r.text();}).then(function(t){var j;try{j=JSON.parse(t);}catch(e){throw new Error("Resposta inválida do jogo. Recarrega a página.");}
   if(j&&j.error)throw new Error(j.error);
   return j&&j.data!==undefined?j.data:j;
  });
 };
 queue=queue.then(run,run);return queue;
}

// MQTT público gratuito (EMQX) — transporte das salas partilhadas.
var client=null,pending={},hostCodes={},myId="imp"+Math.random().toString(36).slice(2,10);
function topic(code,kind){return "imperatriz/v1/"+String(code).toUpperCase()+"/"+kind;}
function ensureClient(){
 if(client)return client;
 client=window.mqtt.connect("wss://broker.emqx.io:8084/mqtt",{clientId:myId+"_"+Math.random().toString(36).slice(2,6),clean:true,connectTimeout:8000,reconnectPeriod:2000});
 client.on("message",function(t,payload){
  var parts=t.split("/");var code=parts[2],kind=parts[3];var msg;try{msg=JSON.parse(payload.toString());}catch(e){return;}
  if(kind==="req"&&hostCodes[code]&&msg.from!==myId){
   executeLocal(msg.action,msg.args).then(function(data){
    client.publish(topic(code,"res"),JSON.stringify({id:msg.id,ok:true,data:data}),{qos:1});
   }).catch(function(err){
    client.publish(topic(code,"res"),JSON.stringify({id:msg.id,ok:false,error:String(err&&err.message||err)}),{qos:1});
   });
  }else if(kind==="res"&&pending[msg.id]){
   var p=pending[msg.id];delete pending[msg.id];clearTimeout(p.timer);
   if(msg.ok)p.resolve(msg.data);else p.reject(new Error(msg.error||"Erro na sala"));
  }
 });
 client.on("connect",function(){Object.keys(knownHost).forEach(function(code){subscribe(client,topic(code,"req")).then(function(){hostCodes[code]=true;}).catch(function(){});});});
 return client;
}
function waitConnect(c){
 return new Promise(function(resolve,reject){
  if(c.connected)return resolve();
  var t=setTimeout(function(){reject(new Error("Sem ligação à sala. Confere a internet e tenta de novo."));},9000);
  c.once("connect",function(){clearTimeout(t);resolve();});
  c.once("error",function(){clearTimeout(t);reject(new Error("Sem ligação à sala. Confere a internet e tenta de novo."));});
 });
}
function subscribe(c,t){return new Promise(function(res,rej){c.subscribe(t,{qos:1},function(e){e?rej(e):res();});});}
function remote(code,action,args){
 var c=ensureClient();
 return waitConnect(c).then(function(){return subscribe(c,topic(code,"res"));}).then(function(){
  return new Promise(function(resolve,reject){
   var id=myId+"_"+Date.now()+"_"+Math.random().toString(36).slice(2,7);
   var timer=setTimeout(function(){delete pending[id];reject(new Error("Sala não encontrada ou quem criou saiu. Confere o código."));},9000);
   pending[id]={resolve:resolve,reject:reject,timer:timer};
   c.publish(topic(code,"req"),JSON.stringify({id:id,from:myId,action:action,args:args}),{qos:1});
  });
 });
}
function becomeHost(code){
 var c=ensureClient();
 return waitConnect(c).then(function(){return subscribe(c,topic(code,"req"));}).then(function(){hostCodes[code]=true;return true;});
}
var knownHost={}; // code -> true se esta aba criou a sala
try{JSON.parse(localStorage.getItem("imp-host-codes")||"[]").forEach(function(c){knownHost[c]=true;});}catch(e){}
function rememberHost(code){knownHost[code]=true;try{localStorage.setItem("imp-host-codes",JSON.stringify(Object.keys(knownHost)));}catch(e){}return becomeHost(code);}
// Reanfitriar salas desta pessoa ao recarregar
Object.keys(knownHost).forEach(function(c){becomeHost(c);});

function handle(action,args){
 args=args||{};
 if(action==="createRoom"){
  return executeLocal(action,args).then(function(data){if(data&&data.code)return rememberHost(data.code).then(function(){return data;});return data;});
 }
 var code=args.code?String(args.code).toUpperCase():null;
 if(code&&knownHost[code])return executeLocal(action,args);
 if(code)return remote(code,action,args);
 return executeLocal(action,args);
}
var origFetch=window.fetch.bind(window);
window.fetch=function(input,init){
 var url=typeof input==="string"?input:(input&&input.url)||"";
 if(url.indexOf("/actions")!==-1||url.endsWith("actions")){
  var body=(init&&init.body)||"{}";
  var parsed;try{parsed=JSON.parse(body);}catch(e){parsed={};}
  return handle(parsed.action,parsed.args).then(function(data){
   return new Response(JSON.stringify({data:data}),{status:200,headers:{"content-type":"application/json"}});
  }).catch(function(err){
   return new Response(JSON.stringify({error:String(err&&err.message||err)}),{status:400,headers:{"content-type":"application/json"}});
  });
 }
 return origFetch(input,init);
};
})();
