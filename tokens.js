/* Free virtual tokens and an in-world sprite ritual; no accounts or purchases. */
(() => {
 const MAX=5; let count=MAX,charging=false,busy=false;
 const form=document.getElementById('ask'),answerButton=form.querySelector('button'),input=form.querySelector('input'),header=document.querySelector('header');
 const meter=document.createElement('div');meter.id='token-meter';meter.setAttribute('role','status');
 meter.removeAttribute('role');meter.innerHTML='<span class="token-copy"><span class="token-label">Kesempatan bertanya</span><span id="token-count"></span></span><span class="token-pips" aria-hidden="true">'+ '<i class="token-pip"></i>'.repeat(MAX)+'</span><span id="token-notice" role="status" aria-live="polite" aria-atomic="true"></span>';header.append(meter);const trial=document.createElement("div");trial.className="token-trial";trial.innerHTML="Free Trial <b>$0</b>";header.append(trial);
 const actions=document.createElement('div');actions.id='token-actions';actions.hidden=true;
 const recharge=document.createElement('button');recharge.id='recharge';recharge.type='button';recharge.textContent='Puja Kerang Ajaib';
 const purchase=document.createElement('button');purchase.id='buy-credits';purchase.type='button';purchase.textContent='Beli Kredit';
 actions.append(recharge,purchase);form.after(actions);
 const checkout=document.createElement('dialog');checkout.id='credit-checkout';checkout.setAttribute('aria-labelledby','checkout-title');
 checkout.innerHTML='<div class="shop-heading"><div class="shop-kicker">TOKO KERANG</div><button type="button" class="shop-close" aria-label="Tutup">×</button></div><h2 id="checkout-title">Beli kredit</h2><p class="shop-intro">Pilih jumlah kredit dan metode pembayaran.</p><div class="shop-view"><fieldset class="shop-packs"><legend>Pilih paket</legend><label><input type="radio" name="demo-pack" value="0.99" checked><svg class="shop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="9" cy="7" rx="6" ry="3.5"/><path d="M3 7v6c0 2 2.7 3.5 6 3.5M3 10c0 2 2.7 3.5 6 3.5"/><circle cx="15.8" cy="15.3" r="5.2"/><path d="M15.8 12.9v4.8M14.4 14h2.1"/></svg><span><b>5 kredit</b><small>Paket kerang mini</small></span><strong>$0.99</strong></label><label><input type="radio" name="demo-pack" value="2.49"><svg class="shop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="9" cy="7" rx="6" ry="3.5"/><path d="M3 7v6c0 2 2.7 3.5 6 3.5M3 10c0 2 2.7 3.5 6 3.5"/><circle cx="15.8" cy="15.3" r="5.2"/><path d="M15.8 12.9v4.8M14.4 14h2.1"/></svg><span><b>15 kredit</b><small>Paket kerang raya</small></span><strong>$2.49</strong></label></fieldset><fieldset class="shop-method"><legend>Metode pembayaran</legend><label><input name="demo-method" type="radio" checked value="bank-transfer-preview"><svg class="shop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 8V5a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V6"/><path d="M15 15h6"/><circle cx="16" cy="15" r="1"/></svg><span><b>Transfer BCA</b><small>Transfer bank</small></span></label><label><input name="demo-method" type="radio" value="loan-preview"><svg class="shop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M3 9h18M6.5 15h4M14 15h3.5"/></svg><span><b>Pinjaman Online</b><small>Pembayaran alternatif</small></span></label></fieldset><div class="shop-total"><span>Total</span><strong id="demo-total">$0.99</strong></div><button type="button" class="shop-proceed">Lanjutkan pembayaran</button></div><div class="shop-connecting" hidden><div class="shop-spinner" aria-hidden="true"></div><h3 role="status" aria-live="polite">Menghubungkan&hellip;</h3><p>Mohon tunggu sebentar.</p><button type="button" class="shop-cancel">Batalkan</button></div><div class="shop-result" role="status" aria-live="polite" hidden><div class="shop-pearl" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M20 7.8a6.1 6.1 0 0 0-7.4 7.9l-5.2 5.2a2.3 2.3 0 0 0 3.2 3.2l5.2-5.2a6.1 6.1 0 0 0 7.9-7.4l-3.9 3.9-3.7-3.7Z"/><circle cx="9.3" cy="22.3" r=".65"/></svg></div><h3>Maaf, pembayaran sedang dalam maintenance.</h3><p>Sepertinya Kerang sedang bermeditasi. Tidak ada pembayaran yang diproses atau kredit yang ditambahkan.</p><button type="button" class="shop-return">Kembali ke kerang</button></div><footer class="shop-preview">Preview <span>&middot;</span> transaksi nonaktif</footer>';
 document.body.append(checkout);
 const shopView=checkout.querySelector('.shop-view'),shopResult=checkout.querySelector('.shop-result'),shopClose=checkout.querySelector('.shop-close'),shopReturn=checkout.querySelector('.shop-return'),shopConnecting=checkout.querySelector('.shop-connecting'),shopIntro=checkout.querySelector('.shop-intro'),shopProceed=checkout.querySelector('.shop-proceed'),shopCancel=checkout.querySelector('.shop-cancel');let connectTimer=null;
 checkout.addEventListener('change',event=>{if(event.target.name==='demo-pack'){checkout.querySelector('#demo-total').textContent='$'+event.target.value;window.conchUiSound?.play('press',true)}else if(event.target.name==='demo-method')window.conchUiSound?.play('press',true)});
 purchase.addEventListener('click',async()=>{const blocked=()=>count!==0||charging||busy||checkout.open;if(blocked())return;window.conchUiSound?.play('press',true);if(!await window.conchLoading(purchase,'Membuka toko',900)||blocked())return;shopView.hidden=false;shopIntro.hidden=false;shopResult.hidden=true;shopConnecting.hidden=true;shopProceed.disabled=false;checkout.showModal()});
 shopProceed.addEventListener('click',()=>{if(connectTimer!==null||!checkout.open||shopProceed.disabled)return;window.conchUiSound?.play('press',true);shopProceed.disabled=true;shopView.hidden=true;shopIntro.hidden=true;shopResult.hidden=true;shopConnecting.hidden=false;shopCancel.focus();connectTimer=setTimeout(()=>{connectTimer=null;if(!checkout.open)return;shopConnecting.hidden=true;shopResult.hidden=false;shopReturn.focus();window.conchAwards.unlock('dompet')},1800)});
 const closeCheckout=()=>{if(connectTimer!==null){clearTimeout(connectTimer);connectTimer=null}window.conchUiSound?.play('back',true);checkout.close();purchase.focus()};
 shopClose.addEventListener('click',closeCheckout);shopCancel.addEventListener('click',closeCheckout);shopReturn.addEventListener('click',closeCheckout);
 checkout.addEventListener('cancel',event=>{event.preventDefault();closeCheckout()});
 const ritual=document.createElement('div');ritual.id='token-ritual';ritual.className='layer';ritual.dataset.depth='40';ritual.setAttribute('aria-hidden','true');
 ritual.innerHTML='<div class="ritual-actor ritual-sponge"><div class="ritual-shadow"></div><div class="ritual-sprite"></div><div class="ritual-speech">Puja Kerang Ajaib!</div></div><div class="ritual-actor ritual-patrick"><div class="ritual-shadow"></div><div class="ritual-sprite"></div><div class="ritual-speech">Puja Kerang Ajaib!</div></div>';
 // current.js wraps the foreground img with a .layer; insert before that
 // so the sprites sit within the painted world, not above UI or foreground.
 const foreground=[...document.querySelectorAll('.layer')].find(l=>l.dataset.depth==='70');
 (foreground||header).before(ritual);
 const sprites=[...ritual.querySelectorAll('.ritual-sprite')];
 const paths=['sponge','patrick'].map(name=>Array.from({length:8},(_,i)=>'bg/puja-frames/'+name+'-'+i+'.webp'));
 const preload=paths.flat().map(src=>{const image=new Image();image.src=src;return image});
 const headTops=[[151,151,148,165,180,144,148,151],[42,47,39,119,130,36,43,41]];
 const showFrame=i=>sprites.forEach((sprite,row)=>{sprite.style.backgroundImage='url("'+paths[row][i]+'")';sprite.parentElement.style.setProperty('--head-top',(headTops[row][i]/576*100)+'%')});
 const sparks=document.createElement('div');sparks.className='ritual-sparks';sparks.setAttribute('aria-hidden','true');
 for(let i=0;i<12;i++){const dot=document.createElement('i');const angle=i*2.399;const r=72+(i%4)*28;dot.style.setProperty('--x',Math.round(Math.cos(angle)*r)+'px');dot.style.setProperty('--y',Math.round(Math.sin(angle)*r*.77)+'px');dot.style.setProperty('--delay',-(i*.19)+'s');dot.style.setProperty('--size',(5+i%4*1.8)+'px');sparks.append(dot)}
 ritual.prepend(sparks);showFrame(0);
 const pips=[...meter.querySelectorAll('.token-pip')],countLabel=meter.querySelector('#token-count'),notice=meter.querySelector('#token-notice');let lastNotice='';
 const conch=document.getElementById('c');
 const draw=()=>{if(!charging&&conch.classList.contains('recharging'))conch.animate([{filter:getComputedStyle(conch).filter},{filter:'none'}],{duration:900,easing:'ease-out'});conch.classList.toggle('recharging',charging);conch.style.setProperty('--charge',count);pips.forEach((p,i)=>p.classList.toggle('full',i<count));countLabel.textContent=count+' / '+MAX;const message=!charging&&count>0&&count<=2?'Sisa '+count+' pertanyaan':'';if(message!==lastNotice){notice.textContent=message;lastNotice=message}meter.classList.toggle('low',!!message);meter.dataset.state=charging?'charging':count===0?'empty':count===1?'last':count===2?'low':'ready';meter.dataset.count=String(count);form.classList.toggle('exhausted',count===0);actions.hidden=count!==0||charging;recharge.classList.toggle('visible',count===0&&!charging);recharge.disabled=charging;purchase.disabled=charging;answerButton.disabled=busy||charging||!count;input.disabled=charging||!count};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const speech=[...ritual.querySelectorAll('.ritual-speech')];
 // Only one character chants at once; the speaker changes at the lifted-hands poses.
 const chant=who=>speech.forEach((bubble,i)=>bubble.classList.toggle('chant',i===who));
 recharge.addEventListener('click',async()=>{
   if(count||charging||busy)return;window.conchUiSound?.play('recharge',true);
   charging=true;draw();document.getElementById('answer').textContent='';ritual.classList.add('active');chant(0);
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   let start=performance.now(), frame=0, raf=0;
   const motion=now=>{
     if(!charging)return;
     const elapsed=now-start;
     // One eight-frame cycle every 2.08s; chanting coincides with lifted hands.
     const next=Math.floor(Math.max(0,elapsed-480)/260)%8;
     if(next!==frame){frame=next;showFrame(next);chant(next===0||next===1||next===2?0:next===5||next===6?1:-1)}
     raf=requestAnimationFrame(motion);
   };
   showFrame(0);
   if(!reduced)raf=requestAnimationFrame(motion);else showFrame(1);
   // 550 + 5 x 1040 + 240 ms matches the 6 s chant in audio/ritual-chant.mp3.
   try{await wait(reduced?180:550);for(let i=1;i<=MAX;i++){count=i;draw();window.conchUiSound?.play(i===MAX?'full':'tick');pips[i-1].classList.add("refilling");await wait(reduced?180:1040);pips[i-1].classList.remove("refilling")}await wait(reduced?100:240);window.conchAwards.unlock('puja')}
   finally{cancelAnimationFrame(raf);showFrame(0);count=MAX;charging=false;ritual.classList.remove('active');chant(-1);draw();if(!matchMedia('(pointer:coarse)').matches)input.focus({preventScroll:true})}
 });
 window.conchTokens={canAsk:()=>count>0&&!charging&&!busy,begin(){if(!this.canAsk())return false;busy=true;draw();return true},finish(success){if(busy&&success)count=Math.max(0,count-1);busy=false;draw();if(success&&!count)window.conchAwards.unlock('habis');if(!count)recharge.focus({preventScroll:true})}};
 draw();
})();
