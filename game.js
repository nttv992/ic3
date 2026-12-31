// ===== Giao diện game (Phi hành gia / Tiêu diệt Virus) =====
// Chỉ lo phần hình ảnh + âm thanh. Câu hỏi, chấm điểm, lưu điểm vẫn do quiz.html xử lý.
(function(){
  const NAMES=['normal','space','virus'];
  const load=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}};
  const keep=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const fromUrl=new URLSearchParams(location.search).get('ui'); // ?ui=space hoặc ?ui=virus: chọn sẵn
  let theme=NAMES.includes(fromUrl)?fromUrl:load('qui','normal');
  if(!NAMES.includes(theme))theme='normal';
  let sound=load('qsound','1')==='1',ac,scene,sky,lv=-1,shown='normal',refill=0;
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const node=(tag,cls,parent,html)=>{const e=document.createElement(tag);e.className=cls;if(html)e.innerHTML=html;parent.appendChild(e);return e};
  const ROCKET='<svg viewBox="0 0 100 140" aria-hidden="true"><path d="M36 98Q50 145 64 98Z" fill="#ff8a1f"/><path d="M30 65L8 108L34 98ZM70 65L92 108L66 98Z" fill="#e8364f"/><path d="M50 4Q82 36 68 100H32Q18 36 50 4Z" fill="#fff" stroke="#5566b0" stroke-width="3"/><path d="M50 4Q64 17 69 32H31Q36 17 50 4Z" fill="#e8364f"/><circle cx="50" cy="55" r="12" fill="#63c7ff" stroke="#5566b0" stroke-width="4"/></svg>';
  const LV=['Mặt đất','Tầng mây','Không gian, gần Mặt Trăng','Dải Ngân Hà'];

  function tone(f,d,w,type){
    if(!sound)return;
    try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+(w||0);
      o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
      o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}
  }

  // ---------- Khung cảnh ----------
  function thing(cls,css,text){const e=node('span',cls,scene);e.style.cssText=css;if(text)e.textContent=text}
  function level(n){
    if(n===lv)return;lv=n;document.body.dataset.glv=n;scene.innerHTML='';
    scene.style.background=['linear-gradient(#69c4ff,#d8f3ff)','linear-gradient(#2f7fe0,#bfe6ff)','linear-gradient(#050a2b,#1b2a6b)','linear-gradient(#12052e,#4a1b6d 55%,#10245c)'][n];
    if(n>1)for(let k=0;k<70;k++)thing('g-star',`left:${Math.random()*100}%;top:${Math.random()*100}%;width:${1+Math.random()*3}px;aspect-ratio:1;animation-delay:-${Math.random()*3}s`);
    const deco=list=>list.forEach(([t,css,size])=>thing('g-deco',css+';font-size:'+size+'px',t));
    const fly=(t,y,sec,size,delay)=>thing('g-fly',`top:${y}%;font-size:${size}px;animation-duration:${sec}s;animation-delay:-${delay}s`,t);
    if(n===0){deco([['☀️','right:5%;top:12%',64],['🏫','left:4%;bottom:2%',72],['🌳','left:1%;bottom:14%',56],['🏠','right:6%;bottom:2%',72],['🌻','right:2%;bottom:14%',48]]);fly('🐝',72,11,30,4);fly('🐦',16,13,34,7)}
    if(n===1){[[2,12],[70,20],[-4,55],[80,65],[10,85]].forEach(([x,y],k)=>thing('g-cloud',`left:${x}%;top:${y}%;width:${140+k%3*50}px;animation-delay:-${k*2}s`));deco([['🎈','left:3%;top:62%',48]]);fly('✈️',30,10,52,3)}
    if(n===2){deco([['🌕','right:4%;top:12%',80],['🛰️','left:3%;top:20%',52],['👨‍🚀','left:4%;bottom:6%',64],['🌎','right:3%;bottom:4%',100]]);fly('🚀',68,14,40,3)}
    if(n===3){deco([['🪐','left:3%;top:14%',90],['🛸','right:6%;top:20%',60],['☄️','left:6%;top:62%',60],['👽','right:5%;top:68%',52],['🌌','left:40%;bottom:1%',70]]);fly('🛰️',40,20,34,9)}
  }
  // Nền "Thành phố Mạng": toà nhà, đường mạng và virus bay lượn
  function city(){
    let b='',x=0,k=0;
    const H=[70,110,85,140,60,125,95,150,75,105,130,65,115,90];
    while(x<800){const w=42+(k*17)%28,h=H[k%H.length],y=180-h;
      b+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${['#5b7fd6','#4668bd','#6d93e6'][k%3]}"/>`;
      for(let wy=y+10;wy<170;wy+=18)for(let wx=x+8;wx<x+w-10;wx+=14)b+=`<rect x="${wx}" y="${wy}" width="7" height="8" rx="1" fill="${(wx+wy+k)%3?'#cfe4ff':'#ffe27a'}"/>`;
      x+=w+4;k++}
    const N=[[60,90],[210,40],[330,150],[470,60],[610,170],[740,80],[120,260],[680,290]];
    const E=[[0,1],[1,2],[2,3],[3,4],[4,5],[0,6],[2,6],[4,7],[5,7]];
    scene.innerHTML='<svg class="g-net" viewBox="0 0 800 360" preserveAspectRatio="xMidYMid slice">'+E.map(([p,q])=>`<path d="M${N[p]}L${N[q]}"/>`).join('')+N.map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="7"/>`).join('')+'</svg>'+
      '<svg class="g-city" viewBox="0 0 800 180" preserveAspectRatio="xMidYMax slice">'+b+'</svg>';
    [['🦠','left:4%;top:18%',60],['🦠','right:6%;top:30%',84],['🦠','left:8%;top:58%',42],['🦠','right:12%;top:66%',36],['💻','left:3%;bottom:16%',58],['📱','right:4%;bottom:22%',46],['🛡️','right:3%;top:12%',52],['🔒','left:14%;top:38%',36],['📡','right:18%;bottom:6%',48]]
      .forEach(([t,css,size],n)=>thing('g-deco',`${css};font-size:${size}px;animation-delay:-${n*.6}s`,t));
  }

  // Hết 4 tim: hiện hộp thoại, bấm "Tiếp tục" thì đầy lại 4 tim
  function closeRefill(){const e=document.querySelector('.g-over');if(e)e.remove();removeEventListener('keydown',refillKey,true)}
  function refillKey(e){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&(e.key==='Enter'||e.key===' '||e.key==='Escape'))fill()}
  function fill(){
    closeRefill();
    const hearts=document.querySelector('.g-hearts');if(hearts)hearts.textContent='❤️'.repeat(4);
    [523,659,784,1046].forEach((f,k)=>tone(f,.2,k*.08));
  }
  function askRefill(){
    closeRefill();
    const el=node('div','dlg g-over',document.body,'<div class="dbox g-end"><div class="g-big">💔</div><p class="dmsg">Em đã hết 4 tim rồi!<br>Bấm Tiếp tục để hồi đầy tim và diệt Virus nhé.</p><div class="dbtn"><button type="button" class="go">Tiếp tục ❤️</button></div></div>');
    el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');
    const b=el.querySelector('button');b.onclick=fill;b.focus();
    addEventListener('keydown',refillKey,true);
  }

  function off(){
    clearTimeout(refill);refill=0;closeRefill();
    document.body.classList.remove('g-space','g-virus','g-rage');delete document.body.dataset.glv;
    if(scene){scene.remove();scene=null}if(sky){sky.remove();sky=null}
    document.querySelectorAll('.g-warp').forEach(w=>w.remove());lv=-1;shown='normal';
  }
  function apply(){
    if(shown===theme)return;off();if(theme==='normal')return;shown=theme;
    document.body.classList.add('g-'+theme);
    sky=node('div','g-sky',document.body);sky.setAttribute('aria-hidden','true');
    scene=node('div','g-scene',document.body);scene.setAttribute('aria-hidden','true');
    if(theme==='space')level(0);else city();
  }

  // ---------- Hiệu ứng ----------
  function temp(e,ms){setTimeout(()=>e.remove(),ms)}
  function celebrate(){
    if(!sky||calm())return;
    if(theme==='space')temp(node('div','g-boost',sky,ROCKET),1400);
    for(let k=0;k<12;k++){const s=node('span','g-spark',sky);s.textContent=['⭐','✨','🌟'][k%3];s.style.left=Math.random()*90+'%';s.style.top=20+Math.random()*60+'%';temp(s,1300)}
  }
  function warp(n){
    if(calm())return;
    const w=node('div','g-warp',document.body);w.setAttribute('aria-hidden','true');
    for(let k=0;k<45;k++)node('i','',w).style.cssText=`left:${Math.random()*100}%;height:${60+Math.random()*180}px;animation-delay:-${Math.random()}s;animation-duration:${.25+Math.random()*.35}s`;
    node('div','g-ship',w,ROCKET);node('b','',w).textContent='Lên tầng mới: '+LV[n]+' 🎉';
    tone(200,1.6,0,'sawtooth');temp(w,2000);
  }

  // ---------- Bảng trạng thái ----------
  // s = {i, total, res (điểm từng câu đã chấm), done (số câu đã làm), exam, review}
  const stats=s=>{const res=s.res.slice(0,s.total);return{good:res.filter(f=>f>=1).length,bad:res.filter(f=>f!==undefined&&f<1).length}};
  const muteBtn=()=>`<button type="button" class="g-mute" aria-label="Bật hoặc tắt âm thanh">${sound?'🔊':'🔇'}</button>`;
  function hudHtml(s){
    const t=stats(s);
    if(theme==='space'){
      const pos=(s.exam?s.done:s.review?s.i+1:t.good+t.bad)/s.total*100;
      return `<div class="g-row"><span>🌍 ${LV[lv]}</span><span>${s.exam?'📝 Đã làm '+s.done+'/'+s.total:'⭐ '+t.good+' sao'}</span>${muteBtn()}</div><div class="g-track"><span class="g-rocket" style="left:${pos}%"><i>🚀</i></span><span class="g-goal">🪐</span></div>`;
    }
    const bad=s.review?stats({res:s.res,total:s.i+1}).bad:t.bad,hp=refill?0:4-bad%4,life=s.exam?100:(s.total-t.good)/s.total*100;
    const title=s.i===s.total-1?'Câu cuối cùng!':s.i>=s.total-3?'Tăng tốc!':'Virus đang quậy phá!';
    return `<div class="g-boss"><span class="g-face">🦠</span><div><div class="g-row"><span>${title}</span><span>${s.exam?'📝 Đã làm '+s.done+'/'+s.total:'<span class="g-hearts">'+'❤️'.repeat(hp)+'🤍'.repeat(4-hp)+'</span>'}</span>${muteBtn()}</div><div class="g-bar"><i style="width:${life}%"></i></div></div></div>`;
  }
  function paint(hud,s){
    hud.innerHTML=hudHtml(s);
    hud.querySelector('.g-mute').onclick=e=>{sound=!sound;keep('qsound',sound?'1':'0');e.currentTarget.textContent=sound?'🔊':'🔇'};
    if(theme==='virus'){const t=stats(s);document.body.classList.toggle('g-rage',!s.exam&&(s.i>=s.total-3||t.bad%4===3))}
  }

  window.Game={
    get theme(){return theme},
    set(t){if(NAMES.includes(t)){theme=t;keep('qui',t)}apply()},
    apply,off,
    // gọi sau khi quiz.html vẽ xong một câu hỏi
    question(s){
      apply();if(theme==='normal')return;
      if(theme==='space'){
        const n=Math.min(3,Math.floor(s.i/Math.max(1,Math.ceil(s.total/4)))),up=n>lv&&lv>=0&&!s.exam&&!s.review&&s.i>0;
        level(n);if(up)warp(n);
      }
      const main=document.querySelector('.qmain');if(!main)return;
      paint(node('div','g-hud',main),s);main.insertBefore(main.lastChild,main.firstChild);
    },
    // gọi khi vừa bấm "Kiểm Tra" (chế độ Ôn tập)
    answered(good,s){
      const hud=document.querySelector('.g-hud');if(theme==='normal'||!hud)return;
      // vừa sai lần thứ 4, 8, 12…: cho thấy hết tim rồi mới hiện hộp thoại
      const out=theme==='virus'&&!good&&stats(s).bad%4===0&&stats(s).bad>0;
      if(out){clearTimeout(refill);refill=setTimeout(()=>{refill=0;askRefill()},900)}
      paint(hud,s);
      if(good){[523,659,784].forEach((f,k)=>tone(f,.2,k*.1));celebrate();hud.classList.add('g-hit')}
      else{[300,220].forEach((f,k)=>tone(f,.25,k*.12));hud.classList.add('g-shake');if(theme==='virus'&&sky&&!calm())temp(node('div','g-flash',sky),700)}
    },
    // gọi ở màn hình kết quả
    result(rec){
      apply();document.body.classList.remove('g-rage');if(theme==='normal')return;
      const main=document.querySelector('.qmain');if(!main)return;
      const p=rec.right/rec.total,full=rec.right===rec.total;
      let ic,msg;
      if(theme==='space'){level(3);ic=p>=.9?'🏆':p>=.6?'🥈':'🛰️';msg=(p>=.9?'Chỉ huy vũ trụ!':p>=.6?'Phi công cừ khôi!':'Phi hành gia tập sự!')+' Em gom được '+rec.right+' ⭐'}
      else{ic=full?'🏆':'🦠';msg=full?'Thành phố Mạng được cứu!':'Virus còn lại '+Math.round((1-p)*100)+'% sức mạnh. Cố lên nhé!'}
      main.insertAdjacentHTML('afterbegin',`<div class="g-hud g-end"><div class="g-big">${ic}</div>${msg}</div>`);
    }
  };
})();
