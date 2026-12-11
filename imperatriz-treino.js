(function(){
"use strict";
var originalFetch=window.fetch.bind(window),arming=false,created=false;
function request(action,args){return originalFetch(location.pathname.replace(/\/?$/,"/")+"actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:action,args:args})}).then(function(r){return r.json();}).then(function(x){if(x.error)throw Error(x.error);return x.data||x;});}
function add(){
 if(document.getElementById("imperatriz-training"))return;
 var home=Array.from(document.querySelectorAll("button")).find(function(b){return b.textContent.trim()==="JOGAR";});
 if(!home)return;
 var b=document.createElement("button");b.id="imperatriz-training";b.type="button";b.textContent="✦ TESTAR TABULEIRO — MODO TREINO";
 b.style.cssText="display:block;width:100%;margin:12px 0;padding:16px;border:1px solid #e8cf7e;border-radius:20px;background:linear-gradient(100deg,#38204f,#80502b);color:#fff;font-weight:900;font-size:15px;box-shadow:0 6px 22px #0008";
 b.onclick=async function(){if(arming)return;arming=true;b.disabled=true;b.textContent="✦ PREPARANDO SUA MESA…";
 try{var wrapped=function(input,init){var url=typeof input==="string"?input:(input&&input.url)||"";if(url.indexOf("/actions")!==-1){var body=(init&&init.body)||"{}",payload;try{payload=JSON.parse(body)}catch(e){payload={}}if(payload.action==="createRoom"){payload.args=payload.args||{};payload.args.mode="treino";init=Object.assign({},init,{body:JSON.stringify(payload)});}return originalFetch(input,init).then(async function(resp){if(payload.action==="createRoom"&&!created){var data=await resp.clone().json(),room=data.data||data;if(room&&room.code&&room.state&&room.state.players&&room.state.players[0]){created=true;await request("joinRoom",{code:room.code,pid:"imperatriz-ia-"+room.code.toLowerCase(),name:"Morgana · IA",avatar:"bruxa",glyph:"mago",dieId:"mago"});}}return resp;});}return originalFetch(input,init);};
 window.fetch=wrapped;home.click();setTimeout(function(){window.fetch=originalFetch;if(!created){b.disabled=false;b.textContent="✦ TENTAR NOVAMENTE";arming=false;}},12000);
 }catch(e){window.fetch=originalFetch;b.disabled=false;b.textContent="✦ TESTAR TABULEIRO — MODO TREINO";arming=false;alert(e.message||"Não consegui preparar o treino.");}};
 home.parentNode.insertBefore(b,home.nextSibling);
}
var obs=new MutationObserver(add);function init(){add();obs.observe(document.body,{childList:true,subtree:true});setInterval(add,1200);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();