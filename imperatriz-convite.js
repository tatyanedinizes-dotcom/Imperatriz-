// Convite direto: preenche o código da sala quando o link é aberto.
(function(){
  var params=new URLSearchParams(location.search);
  var code=(params.get("sala")||params.get("code")||"").trim().toUpperCase();
  if(!/^[A-Z0-9]{3,8}$/.test(code))return;
  var tries=0;
  function fill(){
    var input=document.querySelector('#codigo');
    if(!input){if(++tries<80)setTimeout(fill,250);return;}
    var setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;
    setter.call(input,code);
    input.dispatchEvent(new Event("input",{bubbles:true}));
    input.dispatchEvent(new Event("change",{bubbles:true}));
    input.focus();
    input.scrollIntoView({behavior:"smooth",block:"center"});
    var button=input.parentElement&&input.parentElement.querySelector("button");
    if(button){button.scrollIntoView({behavior:"smooth",block:"center"});}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fill,{once:true});else fill();
})();