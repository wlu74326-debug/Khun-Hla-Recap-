/* Khun Hla Recap stage 5: real editing on the user's own video. Stage 6 renders with KHR.draw(). */
(()=>{const host=document.getElementById('studioCanvas');if(!host)return;const $=id=>document.getElementById(id);
['studioTabContent','studioBottomBar','playerPlayBtn','playerTimeText','playerScrub','triggerFreezeDemoBtn','previewCenterPlayBtn','previewResBadge','previewFreezeBadge','previewFlipBadge','previewExtVoiceBadge'].forEach(id=>$(id)&&($(id).style.display='none'));host.style.display='none';
if(!document.getElementById('khRecapUiStyle')){
  const st=document.createElement('style');
  st.id='khRecapUiStyle';
  st.textContent=`
    .khr-stage{width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}
    .khr-canvas-frame{position:relative;width:100%;max-width:340px;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.12);background:#000;box-shadow:0 16px 38px rgba(0,0,0,.55)}
    .khr-canvas-frame canvas{display:block;margin:auto;max-width:100%;max-height:46vh;touch-action:none;background:#000}
    .khr-empty-hint{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:16px;text-align:center;color:#94a3b8;font-size:12px;pointer-events:none;background:radial-gradient(circle at center,rgba(245,158,11,.08),rgba(0,0,0,.55))}
    .khr-empty-hint b{color:#f8fafc;font-size:13px}
    .khr-panel{display:flex;flex-direction:column;gap:10px;padding:12px;font-size:12px;color:#e2e8f0}
    .khr-card{background:var(--bg-surface,#12141d);border:1px solid rgba(255,255,255,.09);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px}
    .khr-upload{display:flex;align-items:center;gap:10px;padding:12px;border-radius:14px;border:1.5px dashed rgba(245,158,11,.42);background:rgba(245,158,11,.06);cursor:pointer;min-height:54px;transition:border-color .15s,background .15s}
    .khr-upload:active{transform:scale(.99)}
    .khr-upload input[type=file]{display:none}
    .khr-upload-ico{width:38px;height:38px;border-radius:12px;background:rgba(245,158,11,.18);color:var(--accent,#f59e0b);display:flex;align-items:center;justify-content:center;font-size:17px;flex-shrink:0}
    .khr-upload-txt{min-width:0;flex:1}
    .khr-upload-title{font-size:13px;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .khr-upload-sub{font-size:11px;color:#94a3b8;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .khr-player-row{display:flex;align-items:center;gap:10px}
    .khr-play-btn{min-height:44px;padding:0 16px;border-radius:12px;font-weight:700;font-size:13px;white-space:nowrap;flex-shrink:0;border:none;cursor:pointer;transition:transform .12s,opacity .15s}
    .khr-play-btn:active{transform:scale(.97)}
    .khr-seek-wrap{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
    .khr-time-row{display:flex;justify-content:space-between;font-size:11px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;color:#94a3b8}
    .khr-panel input[type=range]{width:100%;height:6px;accent-color:var(--accent,#f59e0b);cursor:pointer}
    .khr-sec-head{display:flex;align-items:center;justify-content:space-between;padding:2px 2px 0}
    .khr-sec-head-title{font-size:12px;font-weight:700;color:#f8fafc}
    .khr-sec-head-hint{font-size:11px;color:#94a3b8}
    .khr-acc{background:var(--bg-surface,#12141d);border:1px solid rgba(255,255,255,.09);border-radius:16px;overflow:hidden;transition:border-color .15s}
    .khr-acc[open]{border-color:rgba(245,158,11,.5);box-shadow:0 8px 24px rgba(0,0,0,.25)}
    .khr-acc>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;min-height:48px;font-weight:700;font-size:13px;color:#f8fafc;cursor:pointer;user-select:none}
    .khr-acc>summary::-webkit-details-marker{display:none}
    .khr-acc-left{display:flex;align-items:center;gap:9px;min-width:0}
    .khr-acc-ico{width:28px;height:28px;border-radius:9px;background:rgba(255,255,255,.06);display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0}
    .khr-acc[open] .khr-acc-ico{background:rgba(245,158,11,.18)}
    .khr-acc-sub{font-size:11px;font-weight:500;color:#94a3b8;margin-left:auto;margin-right:4px;white-space:nowrap}
    .khr-acc-chev{color:#94a3b8;font-size:12px;transition:transform .18s}
    .khr-acc[open] .khr-acc-chev{transform:rotate(90deg);color:var(--accent,#f59e0b)}
    .khr-acc-body{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px;border-top:1px solid rgba(255,255,255,.06);padding-top:12px}
    .khr-grid2{display:grid;grid-template-columns:1fr;gap:10px}
    @media(min-width:420px){.khr-grid2{grid-template-columns:1fr 1fr}}
    .khr-field{display:flex;flex-direction:column;gap:5px;min-width:0}
    .khr-field-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:#cbd5e1;font-weight:600}
    .khr-val{font-size:11px;font-weight:700;color:var(--accent,#f59e0b);background:rgba(245,158,11,.12);padding:2px 8px;border-radius:999px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
    .khr-panel select,.khr-panel input[type=text],.khr-panel input:not([type]){width:100%;min-height:42px;padding:9px 11px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px solid rgba(255,255,255,.12);color:#f8fafc;font-size:14px;outline:none}
    .khr-panel select:focus,.khr-panel input:focus{border-color:rgba(245,158,11,.65)}
    .khr-panel select option{background:#12141d;color:#f8fafc}
    .khr-check{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 12px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px solid rgba(255,255,255,.09);cursor:pointer;font-size:13px;font-weight:600;color:#f1f5f9}
    .khr-check input[type=checkbox]{width:18px;height:18px;accent-color:var(--accent,#f59e0b);flex-shrink:0}
    .khr-color-row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:6px 12px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px solid rgba(255,255,255,.09);font-size:12px;font-weight:600;color:#cbd5e1}
    .khr-color-right{display:flex;align-items:center;gap:8px}
    .khr-color-row input[type=color]{width:36px;height:30px;border:none;background:none;padding:0;cursor:pointer;border-radius:8px}
    .khr-file-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:8px 12px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px dashed rgba(255,255,255,.2);cursor:pointer;font-size:12px;font-weight:600;color:#e2e8f0}
    .khr-file-btn input[type=file]{display:none}
    .khr-note{font-size:11px;line-height:1.45;color:#94a3b8;background:rgba(255,255,255,.04);border-radius:10px;padding:8px 10px}
  `;
  document.head.appendChild(st);
}
const RT=[['Free',0],['9:16',9/16],['1:1',1],['3:4',3/4],['4:3',4/3],['16:9',16/9]];
const rng=(id,l,a,b,v,s=1,u='')=>`<label class="khr-field"><span class="khr-field-top"><span>${l}</span><span class="khr-val" data-for="${id}" data-unit="${u}">${v}${u}</span></span><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`;
const sel=(id,l,o)=>`<label class="khr-field"><span class="khr-field-top"><span>${l}</span></span><select id="${id}">${o.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
const sec=(t,ico,subTxt,h)=>`<details class="khr-acc" data-sec="${t}"><summary><span class="khr-acc-left"><span class="khr-acc-ico">${ico}</span><span>${t}</span></span><span class="khr-acc-sub">${subTxt}</span><span class="khr-acc-chev">▸</span></summary><div class="khr-acc-body">${h}</div></details>`;
const wrap=document.createElement('div');wrap.className='khr-stage';wrap.innerHTML=`<div class="khr-canvas-frame"><canvas id="khCanvas" width="720" height="1280"></canvas><div class="khr-empty-hint" data-khr-empty><b>Video Preview</b><span>အောက်ကနေ Video ရွေးပြီး တိုက်ရိုက်ချိန်ညှိပါ</span></div></div>`;host.parentElement.after(wrap);host.parentElement.style.display='none';
const panel=document.createElement('div');panel.className='khr-panel';panel.innerHTML=`<div class="khr-card">
  <label class="khr-upload"><span class="khr-upload-ico">🎬</span><span class="khr-upload-txt"><span class="khr-upload-title" data-khr-fname>Video ဖိုင် ရွေးပါ</span><span class="khr-upload-sub" data-khr-fmeta>MP4 / MOV (၁၅ မိနစ်အထိ)</span></span><input type="file" id="khFile" accept="video/*"></label>
  <div class="khr-player-row">
    <button type="button" id="khPlay" class="khr-play-btn accent-bg text-black">▶ Preview</button>
    <div class="khr-seek-wrap">
      <input type="range" id="khSeek" min="0" max="1" step="0.1" value="0">
      <div class="khr-time-row"><span data-khr-cur>0:00</span><span data-khr-dur>--:--</span></div>
    </div>
  </div>
</div>
<div class="khr-sec-head"><span class="khr-sec-head-title">အသေးစိတ်ချိန်ညှိရန်</span><span class="khr-sec-head-hint">ကဏ္ဍဖွင့်ပြီး Preview ပေါ် ဆွဲပါ</span></div>`
+sec('Crop','✂️','ဖြတ် / အချိုး',`<div class="khr-grid2">${sel('khCr','ဖြတ်မည့်အချိုး',RT.map(([n,r])=>[r,n]))}${sel('khOut','ထွက်မည့်အချိုး',RT.slice(1).map(([n,r])=>[r,n]))}</div>`+sel('khBg','နောက်ခံ',[['blur','Video Blur'],['#000000','အမည်း']]))
+sec('Blur','💧','ဝါးအကွက်','<label class="khr-check"><span>Blur box ဖွင့်မယ်</span><input type="checkbox" id="khBon"></label>'+`<div class="khr-grid2">${rng('khBw','အကျယ်',10,100,80,1,'%')}${rng('khBh','အမြင့်',3,40,10,1,'%')}</div>`+rng('khBs','ဝါးအား',4,40,16,1,'px'))
+sec('စာတန်း','💬','Font / အရောင်','<label class="khr-field"><span class="khr-field-top"><span>နမူနာစာ</span></span><input type="text" id="khText" value="ဒါက စာတန်း နမူနာ"></label>'+sel('khFont','Font',[['sans-serif','ဖုန်း font'],['F1','Akkhayar Brush'],['F2','AJ 02'],['F3','KoZ 033 Black'],['F4','KoZ 033 Bold'],['F6','KoZ 033 Light'],['F8','KoZ 033 Medium'],['F13','Ponenyet']])+rng('khFs','စာလုံးအရွယ်',24,90,46,1,'px')+'<label class="khr-color-row"><span>စာတန်းအရောင်</span><span class="khr-color-right"><span class="khr-val" data-for="khCol">#ffff00</span><input type="color" id="khCol" value="#ffff00"></span></label>')
+sec('Logo / Flip','🏷️','တံဆိပ် / လှန်','<label class="khr-file-btn"><span data-khr-lname>Logo ပုံ ရွေးပါ (PNG / JPG)</span><span class="khr-val">ရွေးရန်</span><input type="file" id="khLogo" accept="image/*"></label>'+rng('khLw','Logo အရွယ်',8,40,16,1,'%')+'<label class="khr-check"><span>Video ဘယ်ညာလှန်မယ် (Flip)</span><input type="checkbox" id="khFlip"></label>')
+sec('Freeze Zoom','🔍','Auto Zoom','<label class="khr-check"><span>Auto Freeze Zoom ဖွင့်မယ်</span><input type="checkbox" id="khFz" checked></label>'+`<div class="khr-grid2">${rng('khEvery','ဘယ်နှစက္ကန့်တစ်ခါ',2,20,4,1,'s')}${rng('khDur','ရပ်ကြာချိန်',0.5,4,1.5,0.5,'s')}</div><div class="khr-grid2">${rng('khAmt','Zoom အဆ',1.1,2,1.4,0.1,'x')}${rng('khMax','အကြိမ် (0 = အကုန်)',0,30,0,1,'')}</div>`+'<div class="khr-note">ဖွင့်ထားချိန် Preview မျက်နှာပြင်ပေါ် နှိပ်ပြီး Zoom ချမည့်နေရာ ရွေးနိုင်ပါတယ် (မရွေးရင် အလယ်ကနေ Zoom ချပါမယ်)</div>');
$('studioTabContent').before(panel);
const fmtT=s=>{if(!Number.isFinite(s)||s<0)return'--:--';const m=Math.floor(s/60),sec=Math.floor(s%60);return `${m}:${String(sec).padStart(2,'0')}`};
const syncBadge=el=>{const b=panel.querySelector(`.khr-val[data-for="${el.id}"]`);if(!b)return;const u=b.dataset.unit||'';b.textContent=(el.id==='khMax'&&+el.value===0)?'အကုန်':`${el.value}${u}`};
panel.querySelectorAll('input[type=range],input[type=color]').forEach(el=>{syncBadge(el);el.addEventListener('input',()=>syncBadge(el))});
panel.querySelectorAll('details.khr-acc').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)panel.querySelectorAll('details.khr-acc').forEach(o=>{if(o!==d)o.open=false})}));
const c=$('khCanvas'),x=c.getContext('2d'),v=document.createElement('video'),tiny=document.createElement('canvas');v.playsInline=true;v.preload='auto';
for(const i of[1,2,3,4,6,8,13]){new FontFace('F'+i,`url(./${String(i).padStart(2,'0')}.ttf)`).load().then(f=>document.fonts.add(f)).catch(()=>{})}
let crop={x:0,y:0,w:1,h:1},bp={x:.5,y:.7},sub={y:.84},zp={x:.5,y:.5},logo=null,drag=null,hold=null,count=0,next=0;
const val=id=>+$(id).value,open=()=>panel.querySelector('details[open]')?.dataset.sec,cl=(n,a,b)=>Math.max(a,Math.min(b,n));
function size(){const a=val('khOut'),L=1280;c.width=(a>=1?(a===1?1080:L):L*a)&~1;c.height=(a>=1?(a===1?1080:L/a):L)&~1}
function draw(src=v,zoom=1,text=$('khText').value,editing=false){const vw=v.videoWidth,vh=v.videoHeight;if(!vw)return;const W=c.width,H=c.height;
const sx=crop.x*vw,sy=crop.y*vh,sw=crop.w*vw,sh=crop.h*vh;
if($('khBg').value==='blur'){tiny.width=64;tiny.height=Math.round(64*H/W);const t=tiny.getContext('2d'),k=Math.max(64/sw,tiny.height/sh);t.filter='blur(3px)';t.drawImage(src,sx,sy,sw,sh,(64-sw*k)/2,(tiny.height-sh*k)/2,sw*k,sh*k);x.drawImage(tiny,0,0,W,H)}else{x.fillStyle=$('khBg').value;x.fillRect(0,0,W,H)}
const k=Math.min(W/sw,H/sh),w=sw*k,h=sh*k,L=(W-w)/2,T=(H-h)/2;x.save();x.beginPath();x.rect(L,T,w,h);x.clip();x.translate(L+w*zp.x,T+h*zp.y);x.scale($('khFlip').checked?-zoom:zoom,zoom);x.translate(-w*zp.x,-h*zp.y);x.drawImage(src,sx,sy,sw,sh,0,0,w,h);x.restore();
if($('khBon').checked){const a=W*val('khBw')/100,b=H*val('khBh')/100,p=bp.x*W-a/2,q=bp.y*H-b/2;x.save();x.beginPath();x.rect(p,q,a,b);x.clip();x.filter=`blur(${val('khBs')}px)`;x.drawImage(c,0,0);x.restore();if(editing&&open()==='Blur'){x.strokeStyle='#ffd54a';x.lineWidth=W/150;x.setLineDash([20,12]);x.strokeRect(p,q,a,b);x.setLineDash([])}}
if(logo?.width){const a=W*val('khLw')/100;x.drawImage(logo,W-a-W*.04,W*.04,a,a*logo.height/logo.width)}
if(text){const F=val('khFs')*Math.min(W,H)/720;x.font=`700 ${F}px "${$('khFont').value}",sans-serif`;x.textAlign='center';x.lineJoin='round';x.lineWidth=F/6;x.strokeStyle='#000';x.fillStyle=$('khCol').value;const words=[...new Intl.Segmenter(undefined,{granularity:'word'}).segment(text)].map(s=>s.segment),lines=[''];for(const s of words){if(x.measureText(lines.at(-1)+s).width>W*.9&&lines.at(-1))lines.push('');lines[lines.length-1]+=s}lines.forEach((l,i)=>{const y=sub.y*H+(i-(lines.length-1)/2)*F*1.6;x.strokeText(l,W/2,y);x.fillText(l,W/2,y)})}}
function cropView(){const W=c.width=v.videoWidth,H=c.height=v.videoHeight,X=crop.x*W,Y=crop.y*H,w=crop.w*W,h=crop.h*H;x.drawImage(v,0,0);x.fillStyle='#000a';x.fillRect(0,0,W,Y);x.fillRect(0,Y+h,W,H);x.fillRect(0,Y,X,h);x.fillRect(X+w,Y,W,h);x.strokeStyle=x.fillStyle='#ffd54a';x.lineWidth=W/150;x.strokeRect(X,Y,w,h);for(const[p,q]of[[X,Y],[X+w,Y],[X,Y+h],[X+w,Y+h]])x.fillRect(p-W/40,q-W/40,W/20,W/20)}
function loop(now){requestAnimationFrame(loop);if(!v.videoWidth||KHR.busy)return;$('khPlay').textContent=!v.paused||hold?'❚❚ ရပ်':'▶ Preview';const curEl=panel.querySelector('[data-khr-cur]');if(curEl)curEl.textContent=fmtT(v.currentTime);if(open()==='Crop'&&v.paused&&!hold)return cropView();size();
let z=1;if(hold){const p=(now-hold)/(val('khDur')*1000);if(p>=1){hold=null;v.play()}else z=1+(val('khAmt')-1)*Math.sin(Math.PI*p)**2}else if(!v.paused&&$('khFz').checked&&v.currentTime>=next&&(!val('khMax')||count<val('khMax'))){v.pause();hold=now;count++;next+=val('khEvery')}
draw(v,z,$('khText').value,true);if(!v.paused)$('khSeek').value=v.currentTime}
const reset=t=>{hold=null;count=0;next=t+val('khEvery')};
$('khFile').onchange=e=>{const f=e.target.files[0];if(!f)return;v.src=URL.createObjectURL(f);KHR.file=f;const fnEl=panel.querySelector('[data-khr-fname]'),fmEl=panel.querySelector('[data-khr-fmeta]');if(fnEl)fnEl.textContent=f.name;if(fmEl)fmEl.textContent=`${(f.size/(1024*1024)).toFixed(1)} MB • ဖွင့်နေသည်...`;v.onloadedmetadata=()=>{if(v.duration>901){v.removeAttribute('src');v.load();if(fmEl)fmEl.textContent='၁၅ မိနစ်ထက် မပိုရပါ';return showToastSafe('၁၅ မိနစ်ထက် မပိုရပါ')}const emptyEl=wrap.querySelector('[data-khr-empty]');if(emptyEl)emptyEl.style.display='none';const durEl=panel.querySelector('[data-khr-dur]');if(durEl)durEl.textContent=fmtT(v.duration);if(fmEl)fmEl.textContent=`${(f.size/(1024*1024)).toFixed(1)} MB • ${fmtT(v.duration)} • ${v.videoWidth}×${v.videoHeight}`;crop={x:0,y:0,w:1,h:1};$('khSeek').max=v.duration;v.currentTime=.1;reset(0)}};
const showToastSafe=m=>window.showToast?showToast(m):alert(m);
$('khSeek').oninput=e=>{v.pause();v.currentTime=+e.target.value;const curEl=panel.querySelector('[data-khr-cur]');if(curEl)curEl.textContent=fmtT(v.currentTime);reset(v.currentTime)};
$('khPlay').onclick=()=>{if(!v.src)return showToastSafe('Video အရင်ရွေးပါ');if(hold){hold=null;return}if(v.paused){reset(v.currentTime);v.play();panel.querySelectorAll('details').forEach(d=>d.open=false)}else v.pause()};
$('khLogo').onchange=e=>{const f=e.target.files[0];if(f){logo=new Image();logo.src=URL.createObjectURL(f);const lnEl=panel.querySelector('[data-khr-lname]');if(lnEl)lnEl.textContent=f.name}};
function setRatio(){const r=val('khCr');if(!r||!v.videoWidth)return;const k=r*v.videoHeight/v.videoWidth,w=Math.min(1,k),h=w/k;crop={x:(1-w)/2,y:(1-h)/2,w,h}}
$('khCr').onchange=setRatio;
const pos=e=>{const r=c.getBoundingClientRect();return{x:cl((e.clientX-r.left)/r.width,0,1),y:cl((e.clientY-r.top)/r.height,0,1)}};
function move(p){const s=open();if(s==='Blur')bp=p;else if(s==='စာတန်း')sub.y=cl(p.y,.08,.95);else if(s==='Freeze Zoom')zp=p;else if(s==='Crop'&&drag){const{o,nx,ny,p0}=drag;if(nx<0||ny<0){crop={...o,x:cl(o.x+p.x-p0.x,0,1-o.w),y:cl(o.y+p.y-p0.y,0,1-o.h)};return}const ax=nx?o.x:o.x+o.w,ay=ny?o.y:o.y+o.h;let w=cl(Math.abs(p.x-ax),.1,nx?1-ax:ax),h=cl(Math.abs(p.y-ay),.1,ny?1-ay:ay),r=val('khCr');if(r){const k=r*v.videoHeight/v.videoWidth;w=Math.min(w,h*k);h=w/k}crop={x:nx?ax:ax-w,y:ny?ay:ay-h,w,h}}}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);const p=pos(e),near=(a,b)=>Math.abs(a-b)<.09;drag={p0:p,o:{...crop},nx:near(p.x,crop.x)?0:near(p.x,crop.x+crop.w)?1:-1,ny:near(p.y,crop.y)?0:near(p.y,crop.y+crop.h)?1:-1};move(p)};
c.onpointermove=e=>drag&&move(pos(e));c.onpointerup=c.onpointercancel=()=>drag=null;
/* The old Start button only played a fake progress bar */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.textContent.trim()==='Start'){e.stopImmediatePropagation();e.preventDefault();showToastSafe('One Click နဲ့ video ထုတ်ခြင်းက အဆင့် ၆ မှာ ပါပါမယ်')}},true);
window.KHR={video:v,canvas:c,draw,size,busy:false,get zoomPoint(){return zp}};requestAnimationFrame(loop)})();
