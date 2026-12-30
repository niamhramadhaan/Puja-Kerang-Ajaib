/* Pretend loading on buttons, and achievements kept only in this browser. */
(() => {
 // Resolves true when done, or false if this button was already loading. keep leaves the loading label up.
 window.conchLoading=(button,label,ms,keep=false)=>{
   if(button.getAttribute('aria-busy')==='true')return Promise.resolve(false);
   const original=button.textContent;
   button.style.minWidth=button.offsetWidth+'px';button.setAttribute('aria-busy','true');
   button.textContent=label;
   const dots=document.createElement('span');dots.className='loading-dots';dots.setAttribute('aria-hidden','true');dots.innerHTML='<i></i><i></i><i></i>';button.append(dots);
   return new Promise(resolve=>setTimeout(()=>{
     if(!keep){button.textContent=original;button.style.minWidth='';button.removeAttribute('aria-busy')}
     resolve(true);
   },ms));
 };

 const AWARDS=[
   ['masuk','Salam, Kerang','Masuk ke dasar laut untuk pertama kali.'],
   ['tamu','Bukan Orang Asing','Kenalkan namamu kepada kerang.'],
   ['pertama','Sabda Pertama','Dapatkan jawaban pertamamu.'],
   ['ragu','Tarikan Ragu-ragu','Tarik cincin terlalu pendek. Kerang pura-pura tidak lihat.'],
   ['habis','Kebanyakan Tanya','Habiskan semua kesempatan bertanya.'],
   ['puja','Ululululu!','Selesaikan satu ritual Puja Kerang Ajaib.'],
   ['dompet','Dompet Nyaris Melayang','Coba bayar kerang dengan uang sungguhan.'],
   ['tidakada','Tidak Ada.','Terima jawaban paling bijak dari kerang.'],
   ['setia','Umat Setia','Dapatkan 10 jawaban.'],
   ['kolektor','Kolektor Sabda','Dengar semua jawaban yang dimiliki kerang.'],
 ];
 const KEY='kerang-pencapaian';
 let saved={};
 try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 const got=new Set(Array.isArray(saved.got)?saved.got.filter(id=>AWARDS.some(a=>a[0]===id)):[]);
 const heard=new Set(Array.isArray(saved.heard)?saved.heard:[]);
 let asked=Number.isInteger(saved.asked)?saved.asked:0;
 // Storage can be blocked; achievements then last until reload.
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({got:[...got],heard:[...heard],asked}))}catch{}};

 const opener=document.createElement('button');opener.type='button';opener.id='awards-open';opener.setAttribute('aria-haspopup','dialog');
 document.querySelector('header').append(opener);
 const dialog=document.createElement('dialog');dialog.id='awards';dialog.setAttribute('aria-labelledby','awards-title');
 dialog.innerHTML='<div class="shop-heading"><h2 id="awards-title">Pencapaian</h2><button type="button" class="shop-close" aria-label="Tutup">&times;</button></div><p id="awards-count"></p><ul></ul>';
 const toast=document.createElement('div');toast.id='award-toast';toast.setAttribute('role','status');toast.popover='manual';
 document.body.append(dialog,toast);
 const draw=()=>{
   opener.textContent='★ Pencapaian '+got.size+'/'+AWARDS.length;
   dialog.querySelector('#awards-count').textContent=got.size+' dari '+AWARDS.length+' terbuka';
   dialog.querySelector('ul').innerHTML=AWARDS.map(([id,name,how])=>'<li class="'+(got.has(id)?'got':'')+'"><span class="award-star" aria-hidden="true">'+(got.has(id)?'★':'?')+'</span><span><b>'+(got.has(id)?name:'Belum terbuka')+'</b><small>'+how+'</small></span></li>').join('');
 };
 opener.addEventListener('click',()=>{window.conchUiSound?.play('press',true);dialog.showModal()});
 const close=()=>{window.conchUiSound?.play('back',true);dialog.close()};
 dialog.querySelector('.shop-close').addEventListener('click',close);
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});

 const queue=[];let showing=false;
 const next=()=>{
   const name=queue.shift();showing=Boolean(name);if(!name)return;
   // Popover puts it above the title screen and open dialogs.
   toast.showPopover?.();toast.classList.add('show');
   toast.innerHTML='<span class="award-star" aria-hidden="true">★</span><span><small>Pencapaian terbuka</small><b>'+name+'</b></span>';
   window.conchUiSound?.play('award');
   setTimeout(()=>{toast.classList.remove('show');toast.hidePopover?.();toast.textContent='';setTimeout(next,250)},3200);
 };
 const unlock=id=>{
   const award=AWARDS.find(a=>a[0]===id);console.assert(award,'Unknown achievement: '+id);
   if(!award||got.has(id))return;
   got.add(id);save();draw();queue.push(award[1]);if(!showing)next();
 };
 window.conchAwards=Object.freeze({unlock,answered(text,total){
   asked++;heard.add(text);save();
   unlock('pertama');
   if(text==='Tidak ada.')unlock('tidakada');
   if(asked>=10)unlock('setia');
   if(heard.size>=total)unlock('kolektor');
 }});
 draw();
})();
