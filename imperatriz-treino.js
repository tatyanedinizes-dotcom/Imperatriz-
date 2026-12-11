(function(){
"use strict";
var originalFetch=window.fetch.bind(window),arming=false,created=false,joining=false;
function request(action,args){
 return originalFetch(location.pathname.replace(/\\/?$/,"/")+"actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:action,args:args})})
 .then(function(r){return r.json();}).then(function(x){if(x.error)throw Error(x.error);return x.data||x;});
}
// Instala o interceptor ANTES do bundle React capturar window.fetch.
window.fetch=function(input,init){
 var url=typeof input==="string"?input:(input&&input.url)||"";
 var body=init&&init.body;
 if(arming&&!created&&!joining&&url.indexOf("/actions")!==-1&&body){
  var payload;try{payload=JSON.parse(body);}catch(e){payload=null;}
  if(payload&&payload.action==="createRoom"){
   payload.args=payload.args||{};payload.args.mode="treino";
   joining=true;
   var nextInit=Object.assign({},init,{body:JSON.stringify(payload)});
   return originalFetch(input,nextInit).then(async function(resp){
    try{
     var envelope=await resp.clone().json(),room=envelope.data||envelope;
     if(!resp.ok||envelope.error)throw Error(envelope.error||"Não consegui criar a sala.");
     if(!room||!room.code)throw Error("A sala foi criada, mas não recebi o código.");
     await request("joinRoom",{code:room.code,pid:"imperatriz-ia-"+room.code.toLowerCase(),name:"Morgana · IA",avatar:"bruxa",glyph:"mago",dieId:"mago"});
     created=true;arming=false;
    }catch(e){arming=false;alert(e.message||"Não consegui adicionar a adversária de treino.");}
    finally{joining=false;}
    return resp;
   });
  }
 }
 return originalFetch(input,init);
};
function add(){
 if(document.getElementById("imperatriz-training"))return;
 var home=Array.from(document.querySelectorAll("button")).find(function(b){return b.textContent.trim()==="JOGAR";});
 if(!home)return;
 var b=document.createElement("button");b.id="imperatriz-training";b.type="button";b.textContent="✦ TESTAR TABULEIRO — MODO TREINO";
 b.style.cssText="display:block;width:100%;margin:12px 0;padding:16px;border:1px solid #e8cf7e;border-radius:20px;background:linear-gradient(100deg,#38204f,#80502b);color:#fff;font-weight:900;font-size:15px;box-shadow:0 6px 22px #0008";
 b.onclick=function(){
  if(arming||joining)return;
  arming=true;created=false;b.disabled=true;b.textContent="✦ PREPARANDO SUA MESA…";
  home.click();
  setTimeout(function(){if(!created){arming=false;b.disabled=false;b.textContent="✦ TESTAR TABULEIRO — MODO TREINO";}},18000);
 };
 home.parentNode.insertBefore(b,home.nextSibling);
}
function init(){add();new MutationObserver(add).observe(document.body,{childList:true,subtree:true});setInterval(add,1200);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else if(document.body)init();
})();
