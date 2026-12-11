(function(){
"use strict";
var botPid="",botRoom="",running=false,busy=false,timer=null;
function action(name,args){return fetch(location.pathname.replace(/\/?$/,"/")+"actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:name,args:args})}).then(function(r){return r.json();}).then(function(x){if(x.error)throw Error(x.error);return x.data||x;});}
function codeFromUrl(){var q=new URLSearchParams(location.search);return (q.get("sala")||q.get("code")||"").toUpperCase();}
function currentCode(){var c=codeFromUrl();if(c)return c;var el=Array.from(document.querySelectorAll("p")).find(function(x){return x.textContent.trim()==="Código da sala — manda pra quem vai jogar";});var next=el&&el.nextElementSibling;return next?next.textContent.trim():"";}
function addButton(){
 if(document.getElementById("imperatriz-ai-join"))return;
 var code=currentCode();
 var txt=Array.from(document.querySelectorAll("h1,h2,h3,p,div")).find(function(x){return x.children.length<3&&/Quem já chegou/i.test(x.textContent||"");});
 if(!code&&!txt)return;
 var btn=document.createElement("button");btn.id="imperatriz-ai-join";btn.type="button";btn.textContent="✦ JOGAR CONTRA A MORGANA (IA)";
 btn.style.cssText="position:fixed;z-index:2147483000;left:16px;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));width:calc(100% - 32px);max-width:520px;margin:auto;padding:16px 18px;border:1px solid #e6c77b;border-radius:18px;background:linear-gradient(105deg,#38204f,#80502b);color:#fff;font-weight:900;font-size:15px;letter-spacing:.3px;box-shadow:0 8px 28px #000b;cursor:pointer";
 btn.onclick=async function(){
  btn.disabled=true;btn.textContent="✦ INVOCANDO MORGANA…";
  try{
   var room=currentCode();if(!/^[A-Z0-9]{3,8}$/.test(room))throw Error("Não encontrei o código da sala. Abra a sala pelo link com ?sala=CODIGO.");
   botRoom=room;botPid="imperatriz-ia-"+room.toLowerCase();
   await action("joinRoom",{code:room,pid:botPid,name:"Morgana · IA",avatar:"bruxa",glyph:"mago",dieId:"mago"});
   btn.textContent="✦ MORGANA ENTROU — INICIE A PARTIDA";
   btn.style.background="linear-gradient(100deg,#285b46,#8b6a2c)";
   btn.onclick=function(){btn.remove();};
   startBot();
  }catch(e){btn.disabled=false;btn.textContent="✦ JOGAR CONTRA A MORGANA (IA)";alert(e.message||"Não consegui adicionar a IA.");}
 };
 document.body.appendChild(btn);
}
function chooseMove(s){
 var p=s.players[s.turn],best=0,score=-1e9;
 s.movable.forEach(function(ti){
  var prog=p.tokens[ti],v=0;
  if(prog<0)v+=120;
  else v+=prog*1.5;
  if(prog>=0&&prog<52){var ab=(p.start+prog+s.dice)%52;var danger=s.players.some(function(op){if(op.pid===p.pid)return false;return op.tokens.some(function(x){return x>=0&&x<52&&(op.start+x)%52===ab&&!op.prot[op.tokens.indexOf(x)]);});});if(danger)v+=22;}
  if(prog>=0&&prog+s.dice>=57)v+=100;
  if(s.dice===6&&prog<0)v+=80;
  v+=Math.random()*3;
  if(v>score){score=v;best=ti;}
 });
 return best;
}
async function tick(){
 if(!running||busy||!botRoom)return;
 busy=true;
 try{
  var res=await action("getRoom",{code:botRoom}),s=res.state;
  if(!s||s.phase!=="playing"||!s.players.some(function(p){return p.pid===botPid;})){busy=false;return;}
  var p=s.players[s.turn];
  if(p&&p.pid===botPid){
   if(s.awaiting==="roll"){
    await action("rollDice",{code:botRoom,pid:botPid});
   }else if(s.awaiting==="move"&&s.movable&&s.movable.length){
    await new Promise(function(r){setTimeout(r,650);});
    await action("moveToken",{code:botRoom,pid:botPid,token:chooseMove(s)});
   }else if(s.awaiting==="choice"){
    await action("resolveExuChoice",{code:botRoom,pid:botPid,advance:true});
   }else if(s.awaiting==="move"&&!s.movable.length){
    try{await action("passTurn",{code:botRoom,pid:botPid});}catch(e){}
   }
  }
 }catch(e){/* retry on next cycle */}
 busy=false;
}
function startBot(){if(running)return;running=true;timer=setInterval(tick,1050);}
var obs=new MutationObserver(addButton);
function init(){addButton();obs.observe(document.body,{childList:true,subtree:true});window.addEventListener("load",addButton);var tries=0;var retry=setInterval(function(){addButton();if(document.getElementById("imperatriz-ai-join")||++tries>=30)clearInterval(retry);},1000);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
window.addEventListener("beforeunload",function(){running=false;if(timer)clearInterval(timer);});
})();