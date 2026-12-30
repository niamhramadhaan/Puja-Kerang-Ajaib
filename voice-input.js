/* Optional browser-provided speech recognition. No recording or application uploads. */
(() => {
 const form=document.getElementById('ask'),field=document.getElementById('q'),send=form.querySelector('button[type="submit"]');
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 const mic=document.createElement('button');mic.type='button';mic.id='voice-mic';mic.setAttribute('aria-label','Tahan untuk bicara');mic.setAttribute('aria-pressed','false');mic.setAttribute('aria-describedby','voice-hint');
 mic.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3M9 22h6"/></svg><span class="mic-ring" aria-hidden="true"></span>';
 const hint=document.createElement('div');hint.id='voice-hint';hint.className='voice-hint';hint.setAttribute('role','status');hint.setAttribute('aria-live','polite');hint.hidden=true;
 field.after(mic);form.append(hint);const guide=document.createElement("p");guide.className="voice-guide";guide.textContent="Tahan cincin untuk bicara, tarik untuk menjawab.";form.before(guide);const pulse=document.createElement("div");pulse.id="ring-voice-pulse";pulse.dataset.state="off";pulse.setAttribute("aria-hidden","true");pulse.innerHTML="<i></i><span>Mendengarkan&hellip;</span>";document.body.append(pulse);
 const baseTitle='Tahan untuk bicara (ID)';mic.title=baseTitle;
 let session=null,held=null,keyUntil=0,noticeTimer=null,permission=Recognition?"unknown":"unavailable",ringPressed=false;
 const syncPulse=()=>{
   const phase=session?.ring?session.phase:null;
   const state=!ringPressed?'off':phase==='listening'?'listening':phase==='opening'?'opening':phase==='finishing'?'finishing':'ready';
   pulse.dataset.state=state;
   pulse.querySelector('span').textContent=state==='listening'?'Mendengarkan\u2026':state==='opening'?'Menyiapkan mikrofon\u2026':state==='finishing'?'Menyiapkan teks\u2026':'Tarik untuk menjawab';
 };
 const setState=(phase,message='')=>{
   mic.dataset.state=phase;syncPulse();mic.setAttribute('aria-pressed',String(phase==='listening'));
   clearTimeout(noticeTimer);hint.textContent=message;hint.hidden=!message;
   if(phase==='idle'&&message)noticeTimer=setTimeout(()=>{hint.hidden=true;hint.textContent=''},4000);
 };
 const clearSession=(s,message='')=>{
   if(session!==s)return;clearTimeout(s.holdTimer);clearTimeout(s.finishTimer);
   session=null;held=null;s.resolve?.();setState('idle',message);refreshDisabled();
 };
 const refreshDisabled=()=>{mic.disabled=permission!=='granted'||field.disabled||!window.conchTokens?.canAsk();guide.hidden=permission!=='granted'||field.disabled;if(session&&mic.disabled&&!session.ring)cancel('');};
 const cancel=(message='')=>{
   const s=session;if(!s)return;clearSession(s,message);
   try{s.rec.abort()}catch{}
 };
 const stop=()=>{
   held=null;const s=session;if(!s||s.phase==='finishing')return;
   if(s.phase==='opening'){cancel('Tahan mikrofon lebih lama.');return}
   s.phase='finishing';setState('finishing','Menyiapkan teks…');
   try{s.rec.stop()}catch{cancel('Belum ada teks. Coba lagi.');return}
   s.finishTimer=setTimeout(()=>cancel('Pengenalan suara berakhir. Coba lagi atau ketik.'),4500);
 };
 const messages={'not-allowed':'Akses mikrofon ditolak. Kamu masih bisa mengetik.','service-not-allowed':'Pengenalan suara tidak tersedia. Ketik pertanyaanmu.','audio-capture':'Mikrofon tidak tersedia.','network':'Pengenalan suara tidak terhubung. Coba ketik.','no-speech':'Belum ada suara terdengar. Coba lagi.','aborted':''};
 const begin=(source,ring=false)=>{
   if(session||permission!=='granted'||document.hidden||document.body.classList.contains('entry-blocked')||(!ring&&(mic.disabled||!window.conchTokens?.canAsk())))return false;
   let rec;try{rec=new Recognition()}catch{setState('idle','Pengenalan suara tidak tersedia.');return false}
   const s={rec,ring,phase:'opening',final:'',holdTimer:0,finishTimer:0};s.done=new Promise(resolve=>{s.resolve=resolve});session=s;held=source;
   rec.lang='id-ID';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
   rec.onaudiostart=()=>{if(session!==s)return;if(!held||document.hidden){cancel();return}s.phase='listening';setState('listening','Mendengarkan\u2026')};
   rec.onaudioend=()=>{if(session===s&&s.phase!=='finishing'){s.phase='finishing';held=null;setState('finishing','Menyiapkan teks…');s.finishTimer=setTimeout(()=>cancel('Pengenalan suara berakhir.'),4500)}};
   rec.onresult=event=>{
     if(session!==s)return;
     const parts=[];for(let i=0;i<event.results.length;i++){const result=event.results[i];if(result.isFinal)parts.push(result[0].transcript)}
     s.final=parts.join(' ').trim();
   };
   rec.onerror=event=>{if(session===s){if(event.error==='not-allowed'||event.error==='service-not-allowed')permission='denied';cancel(messages[event.error]??'Pengenalan suara gagal. Coba ketik.')}};
   rec.onend=()=>{
     if(session!==s)return;
     if(s.final&&!field.disabled){field.value=s.final.slice(0,field.maxLength>0?field.maxLength:120);field.dispatchEvent(new Event('input',{bubbles:true}));clearSession(s,'Pertanyaan siap. Tarik tali untuk menjawab.')}
     else clearSession(s,'Belum ada teks. Tahan dan bicara lagi.');
   };
   setState('opening','Menyiapkan mikrofon…');
   try{rec.start()}catch{clearSession(s,'Pengenalan suara tidak tersedia.');return false}
   s.holdTimer=setTimeout(stop,20000);return true;
 };
 if(!Recognition){mic.disabled=true;mic.title='Browser ini belum mendukung suara. Ketik pertanyaanmu.';mic.setAttribute('aria-label',mic.title)}
 mic.addEventListener('pointerdown',e=>{if(!e.isTrusted||!e.isPrimary||e.button!==0)return;e.preventDefault();if(session&&held==='toggle'){stop();return}if(begin(e.pointerId)){try{mic.setPointerCapture(e.pointerId)}catch{}}});
 mic.addEventListener('pointerup',e=>{if(held===e.pointerId)stop()});
 mic.addEventListener('pointercancel',e=>{if(held===e.pointerId)cancel()});
 mic.addEventListener('lostpointercapture',e=>{if(held===e.pointerId)cancel()});
 mic.addEventListener('keydown',e=>{if(!e.isTrusted||![' ','Enter'].includes(e.key))return;e.preventDefault();e.stopPropagation();keyUntil=performance.now()+500;if(!e.repeat)begin('key')});
 mic.addEventListener('keyup',e=>{if(![' ','Enter'].includes(e.key))return;e.preventDefault();e.stopPropagation();keyUntil=performance.now()+500;if(held==='key')stop()});
 // Assistive-technology click fallback: press once to listen, press again to stop.
 mic.addEventListener('click',e=>{e.preventDefault();if(!e.isTrusted||e.detail!==0||performance.now()<keyUntil)return;if(session)stop();else begin('toggle')});
 mic.addEventListener('blur',()=>{if(session&&!session.ring)cancel()});
 window.addEventListener('blur',()=>{ringPressed=false;syncPulse();cancel()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){ringPressed=false;syncPulse();cancel()}});
 window.addEventListener('pagehide',()=>{ringPressed=false;syncPulse();cancel()});
 new MutationObserver(refreshDisabled).observe(field,{attributes:true,attributeFilter:['disabled']});
 if(send)new MutationObserver(refreshDisabled).observe(send,{attributes:true,attributeFilter:['disabled']});
 const requestPermission=async event=>{
   if(!event?.isTrusted||permission!=='unknown')return;
   if(!Recognition||!navigator.mediaDevices?.getUserMedia){permission='unavailable';refreshDisabled();return}
   permission='pending';refreshDisabled();
   try{
     const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
     // Permission-only preflight: never record, retain or use the acquired stream.
     stream.getTracks().forEach(track=>track.stop());
     permission='granted';setState('idle','Tahan cincin untuk bicara, tarik untuk menjawab.');
   }catch{permission='denied';setState('idle','Mikrofon tidak tersedia. Kamu masih bisa mengetik.')}
   refreshDisabled();
 };
 window.conchVoice=Object.freeze({
   active:()=>Boolean(session),
   requestPermission,
   beginRing:(x,y)=>{ringPressed=true;pulse.style.left=x+'px';pulse.style.top=y+'px';syncPulse();return begin('ring',true)},
   stopRing:()=>{ringPressed=false;syncPulse();const s=session;if(!s?.ring)return Promise.resolve();stop();return s.done},
   cancelRing:()=>{ringPressed=false;syncPulse();if(session?.ring)cancel()},
   ringListening:()=>Boolean(session?.ring&&session.phase==='listening'),ringGestureActive:()=>ringPressed,
   placeRing:(x,y)=>{if(ringPressed){pulse.style.left=x+'px';pulse.style.top=y+'px'}}
 });
 refreshDisabled();
})();