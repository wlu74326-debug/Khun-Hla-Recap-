/* Stage 6: one click. Groq listen -> Gemini script -> Gemini voice -> render on KHR.draw */
(()=>{
  if(!window.KHR)return;
  const $=id=>document.getElementById(id),v=KHR.video,c=KHR.canvas,sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const toast=m=>window.showToast?window.showToast(m):null;
  const copySafe=(txt,okMsg)=>{
    if(window.copyText)return window.copyText(txt,okMsg);
    if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(txt).then(()=>toast(okMsg||'Copy ကူးပြီးပါပြီ')).catch(()=>{});
  };

  if(!document.getElementById('khRenderUiStyle')){
    const st=document.createElement('style');
    st.id='khRenderUiStyle';
    st.textContent=`
      .k6-wrap{padding:0 12px 16px;display:flex;flex-direction:column;gap:10px;font-size:12px;color:#e2e8f0}
      .k6-card{background:var(--bg-surface,#12141d);border:1px solid rgba(255,255,255,.09);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px}
      .k6-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      .k6-title{font-size:13px;font-weight:800;color:#f8fafc}
      .k6-badge{font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(245,158,11,.14);color:var(--accent,#f59e0b);white-space:nowrap}
      .k6-grid{display:grid;grid-template-columns:1fr;gap:8px}
      @media(min-width:420px){.k6-grid{grid-template-columns:1fr 1fr}}
      .k6-field{display:flex;flex-direction:column;gap:4px;min-width:0}
      .k6-label{font-size:11px;font-weight:600;color:#94a3b8}
      .k6-wrap select{width:100%;min-height:42px;padding:9px 11px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px solid rgba(255,255,255,.12);color:#f8fafc;font-size:14px;outline:none}
      .k6-wrap select:focus{border-color:rgba(245,158,11,.65)}
      .k6-wrap select option{background:#12141d;color:#f8fafc}
      .k6-ext-row{display:flex;align-items:center;gap:8px}
      .k6-ext-btn{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:8px 12px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px dashed rgba(255,255,255,.2);cursor:pointer;font-size:12px;font-weight:600;color:#e2e8f0}
      .k6-ext-btn input[type=file]{display:none}
      .k6-ext-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .k6-ext-clear{min-height:44px;padding:0 12px;border-radius:12px;background:rgba(244,63,94,.14);border:1px solid rgba(244,63,94,.35);color:#fda4af;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap;flex-shrink:0}
      .k6-go{width:100%;min-height:48px;padding:12px 16px;border-radius:14px;background:linear-gradient(135deg,var(--accent,#f59e0b),var(--accent-2,#ea580c));color:#111;font-weight:800;font-size:14px;border:none;cursor:pointer;transition:transform .12s,opacity .15s}
      .k6-go:active{transform:scale(.99)}
      .k6-go.is-stop{background:linear-gradient(135deg,#ef4444,#dc2626);color:#fff}
      .k6-prog-wrap{display:none;flex-direction:column;gap:6px;background:var(--bg-main,#0b0c10);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:10px}
      .k6-prog-wrap.show{display:flex}
      .k6-prog-top{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}
      #k6Msg{color:#f8fafc;font-weight:600;min-width:0;word-break:break-word}
      #k6Bar{width:100%;height:8px;border-radius:999px;overflow:hidden;appearance:none;background:rgba(255,255,255,.08)}
      #k6Bar::-webkit-progress-bar{background:rgba(255,255,255,.08);border-radius:999px}
      #k6Bar::-webkit-progress-value{background:linear-gradient(90deg,var(--accent,#f59e0b),var(--accent-2,#ea580c));border-radius:999px;transition:width .2s}
      #k6Bar::-moz-progress-bar{background:linear-gradient(90deg,var(--accent,#f59e0b),var(--accent-2,#ea580c));border-radius:999px}
      .k6-jobs-head{display:none;align-items:center;justify-content:space-between;font-size:12px;font-weight:700;color:#cbd5e1;padding:2px 2px 0}
      .k6-jobs-head.show{display:flex}
      #k6Jobs{display:flex;flex-direction:column;gap:10px}
      .k6-job{background:var(--bg-surface,#12141d);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px}
      .k6-job-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:#94a3b8}
      .k6-job video{width:100%;max-height:42vh;border-radius:12px;background:#000}
      .k6-job-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .k6-btn{min-height:40px;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:var(--bg-elevated,#1a1d29);color:#f8fafc;font-size:12px;font-weight:700;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center;gap:4px;cursor:pointer}
      .k6-btn-primary{background:linear-gradient(135deg,var(--accent,#f59e0b),var(--accent-2,#ea580c));color:#111;border:none}
      .k6-btn-danger{background:rgba(244,63,94,.12);border-color:rgba(244,63,94,.35);color:#fda4af}
      .k6-job textarea{width:100%;min-height:110px;padding:10px;border-radius:12px;background:var(--bg-main,#0b0c10);border:1px solid rgba(255,255,255,.1);color:#f1f5f9;font-size:13px;line-height:1.45;resize:vertical}
    `;
    document.head.appendChild(st);
  }

  const sel=(id,l,o)=>`<label class="k6-field"><span class="k6-label">${l}</span><select id="${id}">${o.map(x=>`<option>${x}</option>`).join('')}</select></label>`;
  const box=document.createElement('div');
  box.className='k6-wrap';
  box.innerHTML=`<div class="k6-card">
    <div class="k6-head"><span class="k6-title">⚡ One Click Render</span><span class="k6-badge">Auto Pipeline</span></div>
    <div class="k6-grid">
      ${sel('k6Mode','Mode',['Recap','Story Recap','Subtitle'])}
      ${sel('k6Lang','ဘာသာ',['Burmese','English','Thai','Chinese','Japanese','Korean','Hindi','Vietnamese'])}
      ${sel('k6Style','စတိုင်',['ပုံမှန်','ဒရာမာ','ဟာသ','သည်းထိတ်ရင်ဖို','သတင်း'])}
      ${sel('k6Voice','Gemini အသံ',Object.keys(window.BUNDLED_VOICE_PREVIEWS||{Kore:1}))}
    </div>
    ${sel('k6Speed','အမြန်နှုန်း',['1.0','1.1','1.2','0.9'])}
    <div class="k6-field">
      <span class="k6-label">ပြင်ပအသံ (ထည့်ရင် AI အသံ မထုတ်ပါ)</span>
      <div class="k6-ext-row">
        <label class="k6-ext-btn"><span class="k6-ext-name" id="k6ExtName">အသံဖိုင် ရွေးရန် (မထည့်လည်းရ)</span><span class="k6-badge">ရွေးရန်</span><input type="file" id="k6Ext" accept="audio/*"></label>
        <button type="button" id="k6ExtClear" class="k6-ext-clear" style="display:none">ဖယ်မယ်</button>
      </div>
    </div>
    <button type="button" id="k6Go" class="k6-go">⚡ One Click ထုတ်မယ်</button>
    <div id="k6ProgWrap" class="k6-prog-wrap">
      <div class="k6-prog-top"><div id="k6Msg"></div></div>
      <progress id="k6Bar" max="100" value="0"></progress>
    </div>
    <div id="k6Out"></div>
  </div>
  <div id="k6JobsHead" class="k6-jobs-head"><span>ပြီးစီးထားသော Video များ</span><span id="k6JobsCount">0</span></div>
  <div id="k6Jobs"></div>`;
  $('studioTabContent').before(box);

  $('k6Ext').addEventListener('change',e=>{
    const f=e.target.files[0];
    if(f){
      const mb=(f.size/(1024*1024)).toFixed(1);
      $('k6ExtName').textContent=`${f.name} (${mb} MB)`;
      $('k6ExtClear').style.display='inline-flex';
    }else{
      $('k6ExtName').textContent='အသံဖိုင် ရွေးရန် (မထည့်လည်းရ)';
      $('k6ExtClear').style.display='none';
    }
  });
  $('k6ExtClear').addEventListener('click',()=>{
    $('k6Ext').value='';
    $('k6ExtName').textContent='အသံဖိုင် ရွေးရန် (မထည့်လည်းရ)';
    $('k6ExtClear').style.display='none';
    toast('ပြင်ပအသံ ဖယ်လိုက်ပါပြီ');
  });

  const syncJobsHead=()=>{
    const n=$('k6Jobs').children.length;
    $('k6JobsCount').textContent=`${n} ဖိုင်`;
    $('k6JobsHead').classList.toggle('show',n>0);
  };

  let abort=null;
  const msg=(n,p,t)=>{
    const pct=Math.max(0,Math.min(100,Math.round(Number.isFinite(p)?p:0)));
    $('k6ProgWrap').classList.add('show');
    $('k6Msg').textContent=`${n?`အဆင့် ${n}/5 · `:''}${t} ${pct}%`;
    $('k6Bar').value=pct;
  };
  const check=()=>{if(abort?.signal.aborted)throw Error('ရပ်လိုက်ပါပြီ')};
  function wav(d){const h=new DataView(new ArrayBuffer(44+d.length*2)),w=(o,t)=>[...t].forEach((q,i)=>h.setUint8(o+i,q.charCodeAt(0)));w(0,'RIFF');h.setUint32(4,36+d.length*2,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,16000,true);h.setUint32(28,32000,true);h.setUint16(32,2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,d.length*2,true);for(let i=0;i<d.length;i++)h.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([h],{type:'audio/wav'})}
  const fail=(s,r)=>{if(!r.ok)throw Object.assign(Error(s+' error '+r.status),{status:r.status});return r.json()};
  const parseJson=raw=>{const cleaned=String(raw||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim();return JSON.parse(cleaned)};

  async function listen(file){
    if(!file)throw Error('ဖိုင် မရှိပါ');
    const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(!OAC)throw Error('ဒီ Browser မှာ Audio decode မထောက်ပံ့ပါ');
    let b;
    try{b=await new OAC(1,1,16000).decodeAudioData(await file.arrayBuffer())}catch{throw Error('အသံ ဖတ်မရပါ')}
    if(!b||!Number.isFinite(b.duration)||b.duration<=0)throw Error('အသံဒေတာ မတွေ့ပါ');
    const o=new OAC(1,Math.max(1,Math.ceil(b.duration*16000)),16000),s=o.createBufferSource();
    s.buffer=b;s.connect(o.destination);s.start();
    const pcm=(await o.startRendering()).getChannelData(0);
    if(!pcm.length)throw Error('အသံဒေတာ မတွေ့ပါ');
    const N=4800000,n=Math.max(1,Math.ceil(pcm.length/N));let done=0;
    const res=await KH_run(KH_load('groqKeys'),Array.from({length:n},(_,i)=>async key=>{
      check();
      const f=new FormData();
      f.append('file',wav(pcm.subarray(i*N,(i+1)*N)),'a.wav');
      f.append('model','whisper-large-v3-turbo');
      f.append('response_format','verbose_json');
      const j=await fail('Groq',await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+key},body:f,signal:abort.signal}));
      msg(1,++done/n*20,'Groq နားထောင်နေတယ်');
      return(j.segments||[]).map(q=>{const a=+(i*300+(Number(q.start)||0)).toFixed(1),b=Math.max(a+0.1,+(i*300+(Number(q.end)||0)).toFixed(1));return{a,b,t:String(q.text||'').trim()}}).filter(q=>q.t);
    }));
    return res.flat();
  }

  async function gem(models,body,key){
    let st;
    for(const m of models){
      const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',signal:abort.signal,headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(body)});
      if(r.ok)return(await r.json()).candidates?.[0]?.content?.parts||[];
      st=r.status;
      if(st!==404&&st!==400)break;
    }
    throw Object.assign(Error('Gemini error '+st),{status:st});
  }

  const ask=async prompt=>(await KH_run(KH_load('geminiKeys'),[async key=>{
    const parts=await gem(['gemini-3.5-flash-lite','gemini-3.8-flash','gemini-2.5-flash'],{contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}},key);
    return parseJson(parts.map(p=>p.text||'').join(''));
  }]))[0];

  function settings(){
    const on=$('khFz').checked,E=Math.max(1,+$('khEvery').value||4),D=Math.max(0.2,+$('khDur').value||1.5),max=+$('khMax').value||1e9,amt=Math.max(1,+$('khAmt').value||1.4),n=t=>on?Math.min(max,Math.floor(t/E)):0;
    return{
      toOut:a=>a+n(a)*D,
      at(t){
        if(!on)return{vt:t,z:1};
        const k=Math.min(max,Math.floor(t/(E+D))),r=t-k*(E+D);
        if(k<max&&r>=E)return{vt:(k+1)*E,z:1+(amt-1)*Math.sin(Math.PI*(r-E)/D)**2};
        return{vt:k<max?k*E+r:t-max*D,z:1};
      }
    };
  }

  async function voice(lines,F,ac){
    const blocks=[];
    for(const l of lines){
      const q=blocks.at(-1);
      if(q&&(q.text+l.t).length<700&&l.b-q.a<60){q.text+=' '+l.t;q.lines.push(l);q.b=l.b}
      else blocks.push({a:l.a,b:l.b,text:l.t,lines:[l]});
    }
    if(!blocks.length)throw Error('Script မရပါ');
    let done=0;const name=$('k6Voice').value,sp=$('k6Speed').value;
    const clips=await KH_run(KH_load('geminiKeys'),blocks.map(q=>async key=>{
      check();
      const p=await gem(['gemini-3.8-flash-tts','gemini-2.5-flash-preview-tts'],{contents:[{parts:[{text:`Narrate at ${sp}x pace. Read only the text after the colon:\n${q.text}`}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:name}}}}},key);
      const d=p.find(x=>x.inlineData)?.inlineData;
      if(!d||!d.data)throw Error('အသံ ပြန်မရပါ');
      msg(3,35+ ++done/blocks.length*25,`Gemini အသံထုတ်နေတယ် ${done}/${blocks.length}`);
      return d;
    }));
    let end=0;const plan=[],subs=[];
    blocks.forEach((q,i)=>{
      const u=Uint8Array.from(atob(clips[i].data),x=>x.charCodeAt(0));
      const skip=u.length>44&&u[0]===82&&u[1]===73?44:0;
      const samples=(u.length-skip)>>1;
      if(samples<1)return;
      const pcm=new Int16Array(u.buffer,skip,samples);
      const rate=Number(/rate=(\d+)/.exec(clips[i].mimeType||'')?.[1])||24000;
      const buf=ac.createBuffer(1,pcm.length,rate),f=buf.getChannelData(0);
      for(let j=0;j<pcm.length;j++)f[j]=pcm[j]/32768;
      const a=Math.max(F.toOut(q.a),end),slot=F.toOut(q.b)-a,r=Math.min(1.2,Math.max(1,buf.duration/Math.max(1,slot))),len=buf.duration/r;
      plan.push({buf,a,r});end=a+len;
      let t=a;const total=q.lines.reduce((s,l)=>s+l.t.length,0)||1;
      q.lines.forEach(l=>{const d=len*l.t.length/total;subs.push({a:t,b:t+d,t:l.t});t+=d});
    });
    if(!plan.length)throw Error('အသံဒေတာ မရပါ');
    return{plan,subs,end};
  }

  async function record(plan,subs,T,F,ac){
    if(typeof MediaRecorder==='undefined')throw Error('ဒီ Browser မှာ Video Render (MediaRecorder) မထောက်ပံ့ပါ');
    if(!Number.isFinite(T)||T<=0)T=v.duration||1;
    const dest=ac.createMediaStreamDestination(),st=c.captureStream(30);
    dest.stream.getAudioTracks().forEach(t=>st.addTrack(t));
    const type=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    const opts=type?{mimeType:type,videoBitsPerSecond:4e6}:{videoBitsPerSecond:4e6};
    const r=new MediaRecorder(st,opts),parts=[];
    r.ondataavailable=e=>e.data&&e.data.size&&parts.push(e.data);
    v.pause();v.muted=true;v.loop=true;v.currentTime=0;await sleep(400);
    KHR.size();KHR.draw(v,1,'');
    const t0=ac.currentTime+.15,nodes=plan.map(p=>{const n=ac.createBufferSource();n.buffer=p.buf;n.playbackRate.value=p.r;n.connect(dest);n.start(t0+p.a);return n});
    r.start(1000);
    try{
      await new Promise((ok,no)=>{
        const tick=setInterval(()=>{
          try{
            check();
            if(document.hidden)throw Error('app ကနေ ထွက်သွားလို့ ရပ်သွားပါတယ်');
            const t=Math.max(0,ac.currentTime-t0);
            if(t>=T){clearInterval(tick);return ok()}
            const{vt,z}=F.at(t),want=v.duration>0?(vt%v.duration):0;
            if(z!==1)v.pause();
            else{if(v.paused)v.play().catch(()=>{});if(Math.abs(v.currentTime-want)>.35)v.currentTime=want}
            KHR.draw(v,z,subs.find(s=>t>=s.a&&t<s.b)?.t||'');
            msg(4,60+Math.min(1,t/T)*35,'Render လုပ်နေတယ်');
          }catch(e){clearInterval(tick);no(e)}
        },33);
      });
    }finally{
      if(r.state!=='inactive'){
        await new Promise(q=>{
          const tm=setTimeout(q,3000);
          r.onstop=()=>{clearTimeout(tm);q()};
          try{r.stop()}catch{clearTimeout(tm);q()}
        });
      }
      nodes.forEach(n=>{try{n.stop()}catch{}});
      st.getTracks().forEach(t=>{try{t.stop()}catch{}});
      v.pause();v.muted=false;v.loop=false;
    }
    return new Blob(parts,{type:r.mimeType||type||'video/webm'});
  }

  const db=new Promise(r=>{
    try{
      const q=indexedDB.open('kh_jobs',1);
      q.onupgradeneeded=()=>q.result.createObjectStore('j',{keyPath:'id'});
      q.onsuccess=()=>r(q.result);
      q.onerror=()=>r(null);
    }catch{r(null)}
  });
  const store=async(mode,fn)=>{
    const d=await db;
    if(!d)return null;
    return new Promise((ok,no)=>{
      const t=d.transaction('j',mode),q=fn(t.objectStore('j'));
      t.oncomplete=()=>ok(q.result);
      t.onerror=t.onabort=()=>no(t.error);
    });
  };

  function card(j){
    const d=document.createElement('div');
    d.className='k6-job';
    const url=URL.createObjectURL(j.blob);
    const isMp4=(j.blob.type||'').includes('mp4');
    const name=`khunhla-${j.id}.${isMp4?'mp4':'webm'}`;
    const mb=(j.blob.size/(1024*1024)).toFixed(1);
    const dt=new Date(j.id);
    const timeStr=Number.isNaN(dt.getTime())?'':dt.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
    d.innerHTML=`<div class="k6-job-meta"><span>${isMp4?'MP4':'WEBM'} • ${mb} MB</span><span>${timeStr}</span></div>
      <video controls playsinline src="${url}"></video>
      <div class="k6-job-actions">
        <a href="${url}" download="${name}" class="k6-btn k6-btn-primary">⬇ Video သိမ်း</a>
        <button type="button" data-s class="k6-btn">Share</button>
        <button type="button" data-c class="k6-btn">Copy Caption</button>
        <button type="button" data-d class="k6-btn k6-btn-danger">ဖျက်</button>
      </div>
      <textarea rows="5" placeholder="Hook / Caption / Hashtags"></textarea>`;
    const ta=d.querySelector('textarea');
    ta.value=j.caption||'';
    d.querySelector('[data-s]').onclick=()=>{
      if(!navigator.share)return toast('ဒီ Browser မှာ Share မထောက်ပံ့ပါ — Video သိမ်း ကိုသုံးပါ');
      navigator.share({files:[new File([j.blob],name,{type:(j.blob.type||'video/webm').split(';')[0]})],text:ta.value}).catch(()=>{});
    };
    d.querySelector('[data-c]').onclick=()=>{
      if(!ta.value.trim())return toast('Caption မရှိပါ');
      copySafe(ta.value,'Caption Copy ကူးပြီးပါပြီ');
    };
    d.querySelector('[data-d]').onclick=async e=>{
      if(!e.target.dataset.ok){e.target.dataset.ok=1;return e.target.textContent='သေချာရင် ထပ်နှိပ်ပါ'}
      try{await store('readwrite',s=>s.delete(j.id))}catch{}
      URL.revokeObjectURL(url);
      d.remove();
      syncJobsHead();
    };
    return d;
  }

  store('readonly',s=>s.getAll()).then(a=>{
    if(Array.isArray(a)&&a.length){
      $('k6Jobs').append(...a.reverse().map(card));
      syncJobsHead();
    }
  }).catch(()=>{});

  $('k6Go').onclick=async()=>{
    if(abort){abort.abort();return}
    if(!v.videoWidth||!Number.isFinite(v.duration)||v.duration<=0)return msg(0,0,'Video အရင်ရွေးပါ');
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return msg(0,0,'ဒီ Browser မှာ AudioContext မထောက်ပံ့ပါ');
    const ac=new AC();await ac.resume().catch(()=>{});
    abort=new AbortController();KHR.busy=true;
    $('k6Go').textContent='■ ရပ်မယ်';$('k6Go').classList.add('is-stop');
    let lock;
    try{
      try{lock=await navigator.wakeLock?.request('screen')}catch{}
      const F=settings(),ext=$('k6Ext').files[0],mode=$('k6Mode').value,lang=$('k6Lang').value;
      msg(1,1,'Groq နားထောင်နေတယ်');
      let plan,subs,T,script;
      if(ext){
        let buf;
        try{buf=await ac.decodeAudioData(await ext.arrayBuffer())}catch{throw Error('ပြင်ပအသံဖိုင်ကို ဖတ်မရပါ')}
        plan=[{buf,a:0,r:1}];T=buf.duration;
        try{subs=await listen(ext)}catch(e){check();subs=[]}
        script=subs.map(s=>s.t).join(' ');
      }else{
        const heard=await listen(KHR.file);
        if(!heard.length)throw Error('စကားသံ မတွေ့ပါ');
        msg(2,22,'Gemini Script ရေးနေတယ်');
        const rawLines=await ask(`${mode==='Subtitle'?'Translate each line faithfully as subtitles':`Write a ${mode==='Story Recap'?'story-style retelling':'movie recap narration'} in third person, style: ${$('k6Style').value}`}. Output language: ${lang}. Video is ${Math.round(v.duration)} seconds. Return a JSON array of {"a":startSeconds,"b":endSeconds,"t":sentence} in order, no overlap, short enough to speak in its time. Use only this transcript:\n${JSON.stringify(heard)}`);
        if(!Array.isArray(rawLines))throw Error('Script JSON ပုံစံ မမှန်ပါ');
        const lines=rawLines.filter(l=>l&&l.t&&Number.isFinite(+l.a)&&+l.a<v.duration).map(l=>({a:Math.max(0,+l.a),b:Math.min(v.duration,Math.max(+l.a+0.2,+l.b||(+l.a+2))),t:String(l.t).trim()})).filter(l=>l.t);
        if(!lines.length)throw Error('Script မရပါ');
        script=lines.map(l=>l.t).join(' ');
        if(mode==='Subtitle'){
          let buf;
          try{buf=await ac.decodeAudioData(await KHR.file.arrayBuffer())}catch{throw Error('Video အသံကို ဖတ်မရပါ')}
          plan=[{buf,a:0,r:1}];subs=lines;T=v.duration;F.at=t=>({vt:t,z:1});
        }else{
          msg(3,35,'Gemini အသံထုတ်နေတယ်');
          const o=await voice(lines,F,ac);
          plan=o.plan;subs=o.subs;T=Math.max(o.end,F.toOut(v.duration));
        }
      }
      check();
      const blob=await record(plan,subs,T,F,ac);
      msg(5,96,'Hook နဲ့ Caption ရေးနေတယ်');
      let caption='';
      try{
        const j=await ask(`From this script write in ${lang}: JSON {"hook":"...","tiktok":"caption","facebook":"caption","hashtags":["exactly 5"]}.\n${script.slice(0,6000)}`);
        const tags=(Array.isArray(j?.hashtags)?j.hashtags:[]).slice(0,5).map(h=>'#'+String(h).replace(/^#|\s/g,'')).filter(h=>h.length>1).join(' ');
        caption=`Hook: ${j?.hook||''}\n\nTikTok: ${j?.tiktok||''}\n\nFacebook: ${j?.facebook||''}${tags?'\n\n'+tags:''}`;
      }catch(e){caption='Caption မရပါ: '+e.message}
      const job={id:Date.now(),blob,caption};
      try{await store('readwrite',s=>s.put(job))}catch{}
      $('k6Jobs').prepend(card(job));syncJobsHead();
      msg(0,100,'✓ ပြီးပါပြီ');toast('✓ Video ထုတ်ပြီးပါပြီ');
    }catch(e){
      $('k6ProgWrap').classList.add('show');
      $('k6Msg').textContent='မအောင်မြင်ပါ: '+e.message;
      toast('မအောင်မြင်ပါ: '+e.message);
    }
    lock?.release?.().catch(()=>{});
    ac.close().catch(()=>{});
    abort=null;KHR.busy=false;
    $('k6Go').textContent='⚡ One Click ထုတ်မယ်';$('k6Go').classList.remove('is-stop');
  };

  document.addEventListener('click',e=>{
    const topStart=e.target.closest('#oneClickStartBtn');
    if(topStart){
      e.preventDefault();e.stopImmediatePropagation();
      if(window.switchRoom)window.switchRoom(4);
      const go=$('k6Go');
      if(go){go.scrollIntoView({behavior:'smooth',block:'center'});go.click()}
      return;
    }
    const b=e.target.closest('#room-4 button');
    if(b&&b.textContent.trim()==='Start'){e.stopImmediatePropagation();$('k6Go').click()}
  },true);
})();
