(() => {
 const overlay=document.getElementById('conch-entry'),start=document.getElementById('entry-start'),header=document.querySelector('header'),main=document.querySelector('main'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const credit=document.getElementById('entry-credits'),back=document.getElementById('entry-credit-back'),content=overlay.querySelector('.entry-content'),panel=overlay.querySelector('.entry-credit-panel');
 let leaving=false,creditOpen=false,guestOpen=false,guestVisit=0;
 const guestBtn=document.createElement('button');guestBtn.id='entry-guest';guestBtn.type='button';guestBtn.textContent='Masuk';
 const guestFooter=document.createElement("footer");guestFooter.className="entry-guest-footer";const footerGreeting=document.createElement("p");footerGreeting.className="entry-guest-welcome";footerGreeting.hidden=true;guestFooter.append(guestBtn,footerGreeting);overlay.append(guestFooter);
 const guestPanel=document.createElement('section');guestPanel.className='entry-guest-panel';guestPanel.hidden=true;
 guestPanel.innerHTML='<div class="guest-heading"><span>MODE TAMU</span><button type="button" class="guest-close" aria-label="Tutup">&times;</button></div><h2 id="entry-guest-title">Masuk</h2><p class="guest-subtitle">Gunakan nama panggilanmu.</p><div class="guest-fields"><label for="guest-nickname">Username</label><input id="guest-nickname" type="text" inputmode="text" maxlength="24" autocomplete="off" spellcheck="false" placeholder="Nama panggilan"><label class="guest-field-label" for="guest-mask">Password <small>Gunakan sandi contoh</small></label><input class="guest-mask" id="guest-mask" type="password" maxlength="32" autocomplete="new-password" spellcheck="false" autocapitalize="off" data-lpignore="true" data-1p-ignore data-bwignore placeholder="Sandi contoh"><button type="button" class="guest-submit">Masuk</button><button type="button" class="guest-skip">Lewati / kembali</button></div><div class="guest-greeting" role="status" aria-live="polite" hidden><h3 id="guest-welcome"></h3><button type="button" class="guest-done">Kembali ke menu</button></div>';
 overlay.append(guestPanel);
 const guestInput=guestPanel.querySelector('#guest-nickname'),guestDemoMask=guestPanel.querySelector('#guest-mask'),guestFields=guestPanel.querySelector('.guest-fields'),guestGreeting=guestPanel.querySelector('.guest-greeting'),guestDone=guestPanel.querySelector('.guest-done'),guestSubmit=guestPanel.querySelector('.guest-submit');
 const showGuest=(show)=>{
   if(leaving||creditOpen)return;if(!show)window.conchUiSound?.play('back',true);guestOpen=show;guestVisit++;content.hidden=show;guestFooter.hidden=show;guestPanel.hidden=!show;
   guestDemoMask.value='';if(show){guestInput.value='';guestFields.hidden=false;guestPanel.querySelector(".guest-subtitle").hidden=false;guestGreeting.hidden=true}
   else{guestInput.value='';guestPanel.querySelector('#guest-welcome').textContent=''}
   overlay.setAttribute('aria-labelledby',show?'entry-guest-title':'entry-title');
   (show?guestInput:guestBtn.hidden?start:guestBtn).focus({preventScroll:true});
 };
 const greetGuest=async()=>{
   if(!guestOpen||guestFields.hidden)return;
   window.conchUiSound?.play('press',true);const visit=guestVisit;
   // The panel may be closed, or closed and reopened, while this waits.
   if(!await window.conchLoading(guestSubmit,'Mengetuk cangkang',1300)||visit!==guestVisit)return;
   guestDemoMask.value='';const nickname=guestInput.value.trim().replace(/[\u0000-\u001f\u007f]/g,'').slice(0,24);
   guestPanel.querySelector('#guest-welcome').textContent='Selamat Datang '+(nickname||'tamu')+', PUJA KERANG AJAIB!';if(nickname){footerGreeting.textContent='Selamat Datang '+nickname+', PUJA KERANG AJAIB!';guestBtn.hidden=true;footerGreeting.hidden=false;window.conchAwards.unlock('tamu')}
   guestInput.value='';guestFields.hidden=true;guestPanel.querySelector('.guest-subtitle').hidden=true;guestGreeting.hidden=false;guestDone.focus({preventScroll:true});
 };
 guestBtn.addEventListener('click',async()=>{window.conchUiSound?.play('press',true);if(await window.conchLoading(guestBtn,'Membuka pintu',700))showGuest(true)});
 guestSubmit.addEventListener('click',greetGuest);
 guestPanel.querySelector('.guest-close').addEventListener('click',()=>showGuest(false));
 guestPanel.querySelector('.guest-skip').addEventListener('click',()=>showGuest(false));
 guestDone.addEventListener('click',()=>showGuest(false));window.addEventListener('pagehide',()=>{guestDemoMask.value=''})
 header.inert=main.inert=true;
 const showCredit=(show)=>{
   if(leaving||guestOpen)return;window.conchUiSound?.play(show?'credits':'back',true);creditOpen=show;content.hidden=show;guestFooter.hidden=show;panel.hidden=!show;
   overlay.setAttribute('aria-labelledby',show?'entry-credit-title':'entry-title');
   (show?back:credit).focus({preventScroll:true});
 };
 credit.addEventListener('click',()=>showCredit(true));back.addEventListener('click',()=>showCredit(false));
 const finish=()=>{
   if(!document.body.classList.contains('entry-blocked'))return;
   document.body.classList.remove('entry-blocked','entry-open');header.inert=main.inert=false;overlay.hidden=true;setTimeout(()=>window.conchAwards.unlock('masuk'),1200);
   if(!matchMedia('(pointer:coarse)').matches)main.querySelector('button').focus({preventScroll:true});
 };
 // A bubble curtain rises over the screen; onCovered swaps the scene while nothing shows through.
 const bubbleWipe=onCovered=>{
   const c=document.createElement('canvas'),ctx=c.getContext('2d');
   if(!ctx){onCovered();return}
   const W=innerWidth,H=innerHeight,dpr=Math.min(devicePixelRatio,2),unit=Math.max(70,Math.min(W,H)*.15);
   c.id='bubble-wipe';c.setAttribute('aria-hidden','true');c.width=W*dpr;c.height=H*dpr;
   // One bubble, painted once and stamped at every size.
   const S=256,sprite=document.createElement('canvas'),s=sprite.getContext('2d');sprite.width=sprite.height=S;
   const body=s.createRadialGradient(S*.42,S*.38,S*.05,S/2,S/2,S*.47);
   body.addColorStop(0,'#d9f6f433');body.addColorStop(.62,'#a5e0e066');body.addColorStop(.9,'#d8fbf5cc');body.addColorStop(1,'#f4fffb');
   s.fillStyle=body;s.strokeStyle='#2f7f8c';s.lineWidth=6;s.beginPath();s.arc(S/2,S/2,S*.47,0,7);s.fill();s.stroke();
   s.strokeStyle='#ffffffe6';s.lineCap='round';s.lineWidth=15;s.beginPath();s.arc(S/2,S/2,S*.34,3.45,4.35);s.stroke();
   s.fillStyle='#ffffffe6';s.beginPath();s.arc(S*.68,S*.7,S*.035,0,7);s.fill();
   // Positions are in screen heights from the curtain's top edge; BAND is its solid part.
   const BAND=1.4,FRINGE=.4,rand=(a,b)=>a+Math.random()*(b-a),bubbles=[];
   const add=(x,y,r,solid=false)=>bubbles.push({x,y,r,solid,phase:rand(0,6.3)});
   for(let i=0,n=Math.ceil(W*H*BAND/(unit*unit*.4));i<n;i++)add(rand(0,W),rand(0,BAND),unit*rand(.25,.85));
   for(const edge of [0,BAND]){
     for(let x=0;x<=W+unit;x+=unit*.8)add(x,edge+rand(-.02,.02),unit*rand(.75,1.05),true);
     for(let i=0,n=Math.ceil(W/unit);i<n;i++){const d=rand(.3,1)*unit/H;add(rand(0,W),edge+(edge?d:-d),unit*rand(.5,.95),true)}
     for(let i=0,n=Math.ceil(W/unit*3);i<n;i++){const d=Math.random()**1.6*(FRINGE-.1);add(rand(0,W),edge+(edge?d:-d),unit*rand(.12,.5))}
   }
   document.body.append(c);
   let elapsed=0,previous=performance.now(),covered=false;
   const frame=now=>{
     // Capped steps: a slow frame cannot jump past the covered part.
     elapsed+=Math.min(50,Math.max(0,now-previous));previous=now;
     const p=elapsed/1600;if(p>=1){c.remove();return}
     const top=1+FRINGE-p*(1+BAND+2*FRINGE);
     ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
     ctx.fillStyle='#7cc9cf';ctx.fillRect(0,top*H,W,BAND*H);
     const place=b=>[b.x+Math.sin(elapsed/260+b.phase)*unit*.08,(top+b.y)*H];
     ctx.beginPath();for(const b of bubbles)if(b.solid){const [x,y]=place(b);ctx.moveTo(x+b.r*.93,y);ctx.arc(x,y,b.r*.93,0,7)}ctx.fill();
     for(const b of bubbles){const [x,y]=place(b);if(y>-b.r&&y<H+b.r)ctx.drawImage(sprite,x-b.r,y-b.r,b.r*2,b.r*2)}
     if(!covered&&top<=-.05){covered=true;onCovered()}
     requestAnimationFrame(frame);
   };
   requestAnimationFrame(frame);
 };
 const open=async event=>{
   if(leaving||creditOpen||guestOpen)return;window.conchVoice?.requestPermission(event);window.conchUiSound?.play('press',true);leaving=true;start.disabled=true;credit.disabled=true;guestBtn.disabled=true;
   await window.conchLoading(start,'Memanggil kerang',1600,true);
   if(!reduced.matches)window.conchUiSound?.play('start');window.conchUiSound?.stopMusic();
   if(reduced.matches)finish();else bubbleWipe(finish);
 };
 start.addEventListener('click',open);
 document.addEventListener('keydown',e=>{
   if(!document.body.classList.contains('entry-blocked'))return;
   if(e.key==='Escape'&&guestOpen){e.preventDefault();showGuest(false);return}
   if(e.key==='Enter'&&guestOpen&&(document.activeElement===guestInput||document.activeElement===guestDemoMask)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)greetGuest();return}
   if(e.key==='Escape'&&creditOpen){e.preventDefault();showCredit(false);return}
   if(e.key==='Tab'){
     const options=[...(creditOpen?panel:guestOpen?guestPanel:overlay).querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)')] .filter(el=>!el.closest('[hidden]'));if(!options.length){e.preventDefault();return}
     const first=options[0],last=options.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
   }
   if(e.key==='Enter'&&!creditOpen&&!guestOpen&&document.activeElement!==credit&&document.activeElement!==guestBtn){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)open(e)}
 },true);
 start.focus({preventScroll:true});
})();
