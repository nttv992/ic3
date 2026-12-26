/* Thanh điều hướng chung: Trang chủ · Bài học (nút đang chọn theo màu level) / K12 / Ôn luyện.
   Thêm level mới thì sửa LEVELS bên dưới. */
(function(){
  const BASE=document.currentScript.src.replace(/nav\.js.*$/,'');
  const LEVELS={
    1:{h:'#ffe28a',g:'#fff3c9',c:'#ffe28a',t:'#fff6d6',d:'#754600',home:'#/0/0/0',k12:'splv1/splv1_k12.html',on:'splv1_onluyen.html'},
    2:{h:'#ffb267',g:'#ffe6cc',c:'#ffd0a1',t:'#ffefdf',d:'#8f4500',home:'#/0/0/1',k12:'splv2/splv2_k12.html',on:'splv2_onluyen.html'},
    3:{h:'#ffa9c6',g:'#ffe3ec',c:'#ffcbd8',t:'#ffeef2',d:'#94305a',home:'#/0/0/2',on:'splv3_onluyen.html'}
  };
  const SEC=[['bai','Bài học'],['k12','K12'],['on','Ôn luyện']];
  const url=(n,s)=>BASE+(s==='bai'?'index.html'+LEVELS[n].home:LEVELS[n][s]);
  function where(){
    const p=location.pathname;let m;
    if(m=p.match(/splv(\d)_onluyen/))return[+m[1],'on'];
    if(m=p.match(/splv(\d)_k12/))return[+m[1],'k12'];
    if(m=p.match(/\/splv(\d)\/splv\d_[\d]+/))return[+m[1],'bai'];
    if(m=location.hash.match(/^#\/0\/0\/([0-2])$/))return[+m[1]+1,'bai'];
    return null;
  }
  const css=document.createElement('style');
  css.textContent=`
  .lvnav{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between;padding:10px max(20px,calc((100% - 1000px)/2));background:rgba(255,253,247,.85);backdrop-filter:saturate(1.4) blur(12px);-webkit-backdrop-filter:saturate(1.4) blur(12px);border-bottom:1px solid rgba(27,35,64,.08);font:600 15px/1.2 "Be Vietnam Pro",system-ui,sans-serif;width:100%;box-sizing:border-box}
  .lvnav a{display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:10px;color:#1b2340;text-decoration:none;white-space:nowrap}
  .lvnav a:hover{background:var(--nt)}
  .lvnav a:focus-visible{outline:3px solid var(--nd);outline-offset:1px}
  .lvnav .home:hover{background:none}
  .lvnav .home{gap:12px;padding:0;font-size:18px;font-weight:700}
  .lvnav .home i{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:var(--nc);font-style:normal;font-size:21px}
  .lvnav .grp{display:flex;gap:2px;background:transparent;border-radius:12px;padding:3px}
  .lvnav .grp a[aria-current]{background:var(--nc);color:var(--nd)}
  /* thanh này thay cho thanh tiêu đề cũ; riêng trang học có nút công cụ thì giữ lại */
  body.has-lvnav>.topbar:not(:has(.tools)),body.has-lvnav .navrow .back[href="#/"],body.has-lvnav .navrow .back[href="index.html"]{display:none}
  /* trang Bài học cùng tông màu với trang Ôn luyện của level */
  body.lv-list{background:linear-gradient(var(--pg),#faf8f3 420px)!important}
  body.lv-list .hero-ol{background:linear-gradient(120deg,var(--ph),var(--pg))!important}
  @media(max-width:520px){.lvnav{padding:8px 12px;justify-content:center}.lvnav a{padding:0 10px;font-size:14px}}`;
  document.head.appendChild(css);
  function draw(){
    document.querySelector('.lvnav')?.remove();
    const w=where();document.body.classList.toggle('has-lvnav',!!w);
    const list=!!w&&!/splv\d/.test(location.pathname);
    document.body.classList.toggle('lv-list',list);
    if(!w)return;
    if(list){document.body.style.setProperty('--ph',LEVELS[w[0]].h);document.body.style.setProperty('--pg',LEVELS[w[0]].g)}
    const[n,s]=w,nav=document.createElement('nav');
    nav.className='lvnav';nav.setAttribute('aria-label','Điều hướng');
    const link=(href,text,on)=>`<a href="${href}"${on?' aria-current="page"':''}>${text}</a>`;
    const L=LEVELS[n];
    nav.style.cssText=`--nc:${L.c};--nt:${L.t};--nd:${L.d}`;
    nav.innerHTML='<a class="home" href="'+BASE+'index.html#/"><i aria-hidden="true">🚀</i>Trang chủ</a>'
      +'<span class="grp">'+SEC.filter(([k])=>k==='bai'||L[k]).map(([k,t])=>link(url(n,k),t,k===s)).join('')+'</span>';
    const top=document.querySelector('body>.topbar');
    top?top.after(nav):document.body.prepend(nav);
    if(!top?.querySelector('.tools')){ // thanh cũ đã ẩn: thanh này dính trên đầu thay chỗ
      nav.style.cssText+=';position:sticky;top:0;z-index:30';
      const search=document.querySelector('.w>.tools');if(search)search.style.top=nav.offsetHeight+'px';
    }
  }
  draw();addEventListener('hashchange',draw);
  // Mở đúng bài khi link có ?bai=30
  const bai=new URLSearchParams(location.search).get('bai');
  if(bai&&/splv\d_\d+/.test(location.pathname)){
    [...document.querySelectorAll('#tabs button')].find(b=>new RegExp('Bài\\s*'+(+bai)+'(?!\\d)').test(b.textContent+' '+(b.getAttribute('aria-label')||'')))?.click();
  }
})();
