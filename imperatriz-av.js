/* IMPERATRIZ — camada audiovisual. Web Audio local, sem ficheiros externos. */
(()=>{
 if(window.__imperatrizAV) return; window.__imperatrizAV=true;
 const KEY='imperatriz-av-settings';
 let settings={enabled:true,volume:.55};
 try{settings={...settings,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
 let ctx=null, master=null, unlocked=false;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(settings))}catch(e){}};
 function audio(){if(!settings.enabled)return null;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=settings.volume;master.connect(ctx.destination)}if(ctx.state==='suspended')ctx.resume();unlocked=true;return ctx}catch(e){return null}}
 function tone(freq,dur=.12,wave='sine',gain=.12,when=0,slide=null){
  const c=audio();if(!c)return;const t=c.currentTime+when,o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(freq,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,slide),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,gain),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.025);
 }
 function noise(dur=.18,gain=.08,filter=1200){const c=audio();if(!c)return;const n=Math.floor(c.sampleRate*dur),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=b;f.type='lowpass';f.frequency.value=filter;g.gain.setValueAtTime(gain,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+dur);src.connect(f);f.connect(g);g.connect(master);src.start();src.stop(c.currentTime+dur)}
 const sounds={
  tap:()=>{tone(520,.055,'triangle',.045);tone(760,.07,'sine',.025,.035)},
  dice:()=>{noise(.22,.11,2300);tone(180,.2,'triangle',.07,.08,90);tone(430,.12,'sine',.045,.24)},
  move:()=>{tone(380,.09,'sine',.055,0,520);tone(520,.1,'sine',.045,.08,680)},
  capture:()=>{noise(.32,.16,900);tone(150,.3,'sawtooth',.09,0,55);tone(740,.2,'triangle',.055,.1,220)},
  power:()=>{tone(260,.38,'sine',.07,0,720);tone(520,.34,'triangle',.065,.08,1040);tone(1040,.24,'sine',.045,.2,1500)},
  fusion:()=>{tone(190,.42,'sine',.08,0,440);tone(390,.45,'triangle',.075,.12,880);tone(780,.5,'sine',.07,.25,1560);noise(.24,.09,3000)},
  win:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.42,'sine',.07,i*.13,f*1.03));noise(.5,.055,3600)},
  open:()=>{tone(330,.12,'triangle',.045);tone(495,.18,'sine',.04,.1,660)}
 };
 function classify(el){
  if(el.matches?.('.board-token'))return 'move';
  const s=((el.innerText||el.getAttribute('aria-label')||el.title||'')+' '+(el.className?.baseVal||el.className||'')).toLowerCase();
  if(/fundir|fusão|fusao|torre|combinar/.test(s))return 'fusion';
  if(/captur|elimin|comer peça|comer peca/.test(s))return 'capture';
  if(/poder|habilidade|ativar|usar carta|skill/.test(s))return 'power';
  if(/lançar dado|lancar dado|rolar|dado|jogar/.test(s))return 'dice';
  if(/vitória|vitoria|venceu|ganhou|campeã|campea/.test(s))return 'win';
  if(/leque|almanaque|loja|museu|álbum|album|coleção|colecao|abrir/.test(s))return 'open';
  return 'tap';
 }
 function burst(x,y,type='power'){
  const wrap=document.createElement('div');wrap.className='imperatriz-vfx '+type;wrap.style.left=x+'px';wrap.style.top=y+'px';
  for(let i=0;i<12;i++){const p=document.createElement('i');p.style.setProperty('--a',(i*30)+'deg');p.style.setProperty('--d',(32+(i%4)*15)+'px');wrap.appendChild(p)}
  document.body.appendChild(wrap);setTimeout(()=>wrap.remove(),1000);
 }
 function control(){
  if(document.getElementById('imperatriz-av-control'))return;
  const b=document.createElement('div');b.id='imperatriz-av-control';b.innerHTML='<button type="button" aria-label="Ativar ou desligar sons" title="Som ligado/desligado">♫ <span>Som</span></button><input aria-label="Volume dos efeitos" type="range" min="0" max="100" value="'+Math.round(settings.volume*100)+'" title="Volume">';
  document.body.appendChild(b);
  const btn=b.querySelector('button'),range=b.querySelector('input');
  const paint=()=>{btn.classList.toggle('off',!settings.enabled);btn.querySelector('span').textContent=settings.enabled?'Som':'Mudo';range.value=Math.round(settings.volume*100)};
  btn.addEventListener('click',()=>{settings.enabled=!settings.enabled;save();paint();if(settings.enabled){audio();sounds.open()}});
  range.addEventListener('input',()=>{settings.volume=Number(range.value)/100;if(master)master.gain.value=settings.volume;save();if(settings.volume>0){settings.enabled=true;paint()}});
  paint();
 }
 document.addEventListener('pointerdown',()=>{audio();},{once:true,passive:true});
 document.addEventListener('click',e=>{
  const el=e.target.closest('button,[role="button"],[data-action],.dice-btn');if(!el||el.disabled)return;
  const kind=classify(el);sounds[kind]?.();
  const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,kind);
 },true);
 const obs=new MutationObserver(records=>{
  for(const rec of records){if(rec.type!=='attributes')continue;const el=rec.target;if(!(el instanceof Element))continue;
   if(el.matches('.dice-btn.landing,.dice-btn.rolling')){if(el.classList.contains('landing'))sounds.dice()}
   if(el.matches('[data-effect="fusion"],.fusion-effect')){sounds.fusion();const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,'fusion')}
   if(el.matches('[data-effect="capture"],.capture-effect')){sounds.capture();const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,'capture')}
  }
 });
 obs.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class','data-effect']});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',control);else control();
 new MutationObserver(control).observe(document.documentElement,{childList:true,subtree:true});
 window.ImperatrizAV={play:(name)=>sounds[name]?.(),effect:(name,x=innerWidth/2,y=innerHeight/2)=>{sounds[name]?.();burst(x,y,name)},setEnabled(v){settings.enabled=!!v;save();control()},setVolume(v){settings.volume=Math.max(0,Math.min(1,Number(v)));if(master)master.gain.value=settings.volume;save()}};
})();